#include "engine.h"
#include <algorithm>
#include <chrono>
#include <cctype>
#include <cmath>
#include <cstring>

namespace soz {

double now_ms() {
    using namespace std::chrono;
    return duration<double, std::milli>(steady_clock::now().time_since_epoch()).count();
}

whisper_context * load(const std::string & path, bool flash) {
    whisper_context_params p = whisper_context_default_params();
    p.use_gpu = false;
    p.flash_attn = flash;
    return whisper_init_from_file_with_params(path.c_str(), p);
}

static bool abort_cb(void * d) { return d && ((std::atomic<bool> *) d)->load(); }

Result run(whisper_context * c, const float * pcm, int n, const Opts & o) {
    Result r;
    int ctx = 0;
    const int full = whisper_model_n_audio_ctx(c);
    if (o.ctx_margin >= 0) {
        ctx = (int) std::ceil(n / 320.0) + o.ctx_margin;
        ctx = (ctx + 63) / 64 * 64;
        if (ctx >= full) ctx = 0;
    }
    std::string lang = o.langs.empty() ? "ru" : o.langs[0];
    if (whisper_pcm_to_mel(c, pcm, n, o.threads) != 0) { r.code = -2; return r; }
    whisper_soz_prepare(c, ctx, false);
    double t0 = now_ms();
    bool encoded = false;
    if (o.langs.size() > 1 && whisper_is_multilingual(c)) {
        std::vector<float> p(whisper_lang_max_id() + 1, 0.f);
        if (whisper_lang_auto_detect(c, 0, o.threads, p.data()) < 0) { r.code = -3; return r; }
        float sum = 0, best = -1;
        for (auto & l : o.langs) {
            float q = p[whisper_lang_id(l.c_str())];
            sum += q;
            if (q > best) { best = q; lang = l; }
        }
        r.lang_p = sum > 0 ? best / sum : 0;
        encoded = true;
        r.enc_ms = now_ms() - t0;
        if (o.cancel && o.cancel->load()) { r.code = -9; return r; }
    }
    whisper_soz_prepare(c, ctx, encoded);

    whisper_full_params f = whisper_full_default_params(o.beam > 1 ? WHISPER_SAMPLING_BEAM_SEARCH : WHISPER_SAMPLING_GREEDY);
    f.n_threads = o.threads;
    f.language = lang.c_str();
    f.translate = false;
    f.no_context = true;
    f.single_segment = false;
    f.no_timestamps = false;
    f.print_progress = f.print_realtime = f.print_timestamps = f.print_special = false;
    f.suppress_blank = true;
    f.suppress_nst = true;
    f.audio_ctx = ctx;
    f.greedy.best_of = 1;
    f.beam_search.beam_size = o.beam;
    f.temperature_inc = 0.4f;
    f.initial_prompt = o.prompt.empty() ? nullptr : o.prompt.c_str();
    f.abort_callback = abort_cb;
    f.abort_callback_user_data = o.cancel;
    double t1 = now_ms();
    int rc = whisper_full(c, f, nullptr, 0);
    r.dec_ms = now_ms() - t1;
    r.lang = lang;
    if (o.cancel && o.cancel->load()) { r.code = -9; return r; }
    if (rc != 0) { r.code = rc; return r; }
    const int k = whisper_full_n_segments(c);
    double sp = 0; int nt = 0;
    for (int i = 0; i < k; i++) {
        r.text += whisper_full_get_segment_text(c, i);
        r.segs.push_back({(int) whisper_full_get_segment_t0(c, i), (int) whisper_full_get_segment_t1(c, i), whisper_full_get_segment_text(c, i)});
        r.no_speech = std::max(r.no_speech, whisper_full_get_segment_no_speech_prob(c, i));
        for (int j = 0; j < whisper_full_n_tokens(c, i); j++) {
            const float q = whisper_full_get_token_p(c, i, j); sp += q; nt++;
            if (whisper_full_get_token_id(c, i, j) >= whisper_token_eot(c)) continue;
            const char * t = whisper_full_get_token_text(c, i, j);
            if (*t == ' ' || r.words.empty()) { r.words.push_back({t + (*t == ' '), 1.f}); }
            else r.words.back().t += t;
            // Знаки препинания в уверенность слова не идут
            bool punct = true; for (const char * z = t; *z; z++) if ((unsigned char) *z >= 0x80 || std::isalnum((unsigned char) *z)) punct = false;
            if (!punct) r.words.back().p = std::min(r.words.back().p, q);
        }
    }
    r.avg_p = nt ? sp / nt : 0;
    size_t a = r.text.find_first_not_of(" \n\t"), b = r.text.find_last_not_of(" \n\t");
    r.text = a == std::string::npos ? "" : r.text.substr(a, b - a + 1);
    return r;
}

std::vector<Span> split(whisper_vad_context * v, const float * pcm, int n, float min_s, float max_s) {
    const int sr = 16000;
    whisper_vad_params p = whisper_vad_default_params();
    p.threshold = 0.45f;
    p.min_speech_duration_ms = 150;
    p.min_silence_duration_ms = 250;
    p.max_speech_duration_s = max_s - 0.5f;
    p.speech_pad_ms = 120;
    std::vector<Span> s, out;
    if (whisper_vad_segments * g = whisper_vad_segments_from_samples(v, p, pcm, n)) {
        for (int i = 0; i < whisper_vad_segments_n_segments(g); i++) {
            int a = (int) (whisper_vad_segments_get_segment_t0(g, i) * sr / 100);   // сотые доли секунды
            int b = (int) (whisper_vad_segments_get_segment_t1(g, i) * sr / 100);
            a = std::max(0, a); b = std::min(n, b);
            if (b > a) s.push_back({a, b});
        }
        whisper_vad_free_segments(g);
    }
    // Склеиваем соседние куски, пока не наберём min_s; длинная пауза рвёт раньше
    for (auto & x : s) {
        if (!out.empty()) {
            Span & l = out.back();
            const float len = (l.b - l.a) / (float) sr, gap = (x.a - l.b) / (float) sr, tot = (x.b - l.a) / (float) sr;
            const bool want = len < min_s && gap < (len < 2.f ? 3.0f : 1.2f);
            if (tot <= max_s && want) { l.b = x.b; continue; }
        }
        out.push_back(x);
    }
    return out;
}

bool is_phantom(const std::string & t) {
    static const char * bad[] = { "DimaTorzok", "Субтитры сделал", "Субтитры создавал", "Субтитры добавил", "Редактор субтитров", "Корректор А.",
        "Продолжение следует", "Спасибо за просмотр", "Thanks for watching", "Thank you for watching", "Subtitles by", "Amara.org", "Қарағандарыңызға рахмет", nullptr };
    if (t.size() > 160) return false;
    for (int i = 0; bad[i]; i++) if (t.find(bad[i]) != std::string::npos) return true;
    return false;
}
}
