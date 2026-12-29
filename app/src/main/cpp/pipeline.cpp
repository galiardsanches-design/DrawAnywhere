#include "pipeline.h"
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <fstream>

namespace soz {

static const int SR = 16000, FR = 512;
Tune tune;

std::string esc(const std::string & s) {
    std::string o;
    for (unsigned char c : s) {
        if (c == '"' || c == '\\') { o += '\\'; o += c; }
        else if (c == '\n') o += "\\n";
        else if (c < 32) o += ' ';
        else o += c;
    }
    return o;
}

static std::string slurp(const std::string & p) {
    std::ifstream f(p, std::ios::binary);
    return std::string((std::istreambuf_iterator<char>(f)), {});
}

bool Fast::init(const std::string & d, int thr) {
    dir = d + "/"; threads = thr;
    tinyasr_soz_blank(tune.blank);
    vad_bytes = slurp(dir + "silero_vad.onnx");
    std::string l = slurp(dir + "tinylid.bin");
    lid = tinylid_load((const uint8_t *) l.data(), l.size());
    if (!lid) { err = "tinylid"; return false; }
    tinylid_set_threads(lid, thr);
    return tinylid_set_vad(lid, (const uint8_t *) vad_bytes.data(), vad_bytes.size()) == 0;
}

tinyasr_models * Fast::get(const std::string & lang) {
    std::lock_guard<std::mutex> g(mu);
    const std::string pack = lang == "kk" ? "kk-ky" : "en-ru-uk";
    auto it = m.find(pack);
    if (it != m.end()) return it->second;
    char e[512] = "";
    auto * x = tinyasr_load_file((dir + pack + ".tzf").c_str(), (dir + "silero_vad.onnx").c_str(), e, sizeof e);
    if (!x) { err = e; return nullptr; }
    tinyasr_set_threads(x, threads);
    return m[pack] = x;
}

std::string Fast::detect(const float * pcm, int n, const std::string & cand, float * p) {
    char b[32] = "";
    return tinylid_detect(lid, pcm, n, cand.c_str(), b, sizeof b, p) == 1 ? b : "";
}

static void words(const char * p, const char * end, std::vector<Wd> & out, double * last);
std::string join(const std::vector<Wd> & w) { std::string o; for (auto & x : w) { if (!o.empty()) o += ' '; o += x.t; } return o; }

std::vector<Wd> Fast::once(const std::string & lang, const float * pcm, int n, int beam, const std::string & lex, float bias) {
    std::vector<Wd> o; char e[512] = "";
    auto * m = get(lang);
    tinyasr_file * t = m ? tinyasr_file_new(m, lang.c_str(), beam, e, sizeof e) : nullptr;
    if (!t) return o;
    if (!lex.empty() && bias > 0) tinyasr_file_set_phrases(t, lex.c_str(), bias);
    tinyasr_file_push(t, pcm, n); tinyasr_file_finish(t);
    while (const char * j = tinyasr_file_next(t)) words(j, j + strlen(j), o, nullptr);
    tinyasr_file_free(t);
    return o;
}

// Доля казахских букв среди всех кириллических
static float kazakh(const std::string & s, int * letters) {
    int k = 0, all = 0;
    for (size_t i = 0; i + 1 < s.size(); i++) {
        const int a = (unsigned char) s[i], b = (unsigned char) s[i + 1];
        if (a < 0xD0 || a > 0xD3) continue;
        const int u = (a & 31) << 6 | (b & 63); i++; all++;
        for (int c : {0x4D8, 0x4D9, 0x492, 0x493, 0x49A, 0x49B, 0x4A2, 0x4A3, 0x4E8, 0x4E9, 0x4B0, 0x4B1, 0x4AE, 0x4AF, 0x4BA, 0x4BB, 0x406, 0x456}) if (u == c) { k++; break; }
    }
    *letters = all;
    return all ? (float) k / all : 0;
}

std::string Fast::settle(const float * pcm, int n, const std::string & cand, float * p) {
    std::string l = detect(pcm, n, cand, p);
    if (l.empty() || *p >= tune.sure || cand.find("kk") == std::string::npos || cand.find("ru") == std::string::npos) return l;
    if (l == "en" && *p >= 0.5f) return l;
    int m = 0; const float k = kazakh(join(once("kk", pcm, n, 1)), &m);
    if (m < 8) return l;
    if (k >= 0.03f) { *p = std::max(*p, 0.95f); return "kk"; }
    if (k <= 0.006f && l != "en") { *p = std::max(*p, 0.95f); return "ru"; }
    return l;
}

Fast::~Fast() { for (auto & x : m) tinyasr_free(x.second); if (lid) tinylid_free(lid); }

// ---------- паузы

void Chunker::emit(long a, long b, std::vector<Span> & out) {
    if (b - a >= SR / 4) out.push_back({(int) a, (int) b});
    from = b; start = -1; best_p = 2; best_cut = -1;
}

void Chunker::frame(float p, std::vector<Span> & out) {
    const long t = pos; pos += FR;
    if (speech ? p > 0.35f : p > 0.5f) {
        speech = true; last_voice = t + FR;
        if (start < 0) start = std::max(from, t - SR / 5);
    } else speech = false;
    if (start < 0) return;
    const long len = last_voice - start, quiet = pos - last_voice;
    if (len > max_s * SR / 2 && p <= best_p) { best_p = p; best_cut = t; }
    const bool full = len >= min_s * SR && quiet >= SR * 2 / 5;
    const bool rest = quiet >= (len < 2 * SR ? SR * 2 : SR * 6 / 5);
    if (full || rest) emit(start, std::min(pos, last_voice + SR / 5), out);
    else if (pos - start >= max_s * SR) {
        const long cut = best_cut > start ? best_cut : pos;
        const bool more = last_voice > cut;
        emit(start, cut, out);
        if (more) start = cut;
    }
}

void Chunker::push(const float * x, int n, std::vector<Span> & out) {
    rest.insert(rest.end(), x, x + n);
    const int k = (int) rest.size() / FR;
    if (!k) return;
    if (whisper_vad_detect_speech_no_reset(v, rest.data(), k * FR)) {
        const float * p = whisper_vad_probs(v);
        const int m = std::min(k, whisper_vad_n_probs(v));
        for (int i = 0; i < m; i++) frame(p[i], out);
    } else pos += (long) k * FR;
    rest.erase(rest.begin(), rest.begin() + k * FR);
}

void Chunker::finish(std::vector<Span> & out) {
    if (!rest.empty()) { std::vector<float> z(FR - rest.size() % FR, 0.f); push(z.data(), (int) z.size(), out); }
    if (start >= 0) emit(start, std::min(pos, last_voice + SR / 5), out);
}

// ---------- запись

FilePass::FilePass(Fast & f, whisper_vad_context * v, const std::string & md, const std::string & cn)
    : f(f), mode(md), ch(v, tune.min_s, 24.f), cand(cn) {}

const float * Gain::run(const float * x, int n) {
    o.resize(n);
    for (int a = 0; a < n; a += 160) {
        const int m = std::min(160, n - a); float pk = 0; for (int i = 0; i < m; i++) pk = std::max(pk, std::fabs(x[a + i]));
        env = std::max(pk, env * 0.9995f);                                  // спад вдвое примерно за 14 с
        const float w = std::min(std::max(0.4f / std::max(env, 1e-6f), 1.f), std::min(60.f, 1 + env * 20000));   // почти полную тишину не раздуваем
        for (int i = 0; i < m; i++) { const float q = g + (w - g) * std::min(1.f, (i + 1) / 80.f); o[a + i] = std::max(-1.f, std::min(1.f, x[a + i] * q)); }
        g = w;
    }
    return o.data();
}

void FilePass::push(const float * x, int n) {
    x = gain.run(x, n);
    buf.insert(buf.end(), x, x + n);
    std::vector<Span> s; ch.push(x, n, s);
    route(s, false);
}

void FilePass::finish() {
    std::vector<Span> s; ch.finish(s);
    route(s, true);
}

void FilePass::close() {
    if (!t) return;
    tinyasr_file_finish(t);
    drain();
    tinyasr_file_free(t); t = nullptr;
    for (size_t i = first; i < routed; i++) if (!pieces[i].done) pieces[i].done = pieces[i].dirty = true;
}

void FilePass::drain() {
    double upto = -1;
    while (const char * js = tinyasr_file_next(t)) {
        const char * p = js;
        // {"text":"...","start":1.2,"end":1.5}
        while ((p = strstr(p, "\"text\":\""))) {
            p += 8; std::string w;
            for (; *p && *p != '"'; p++) {
                if (*p == '\\' && p[1]) { p++; w += *p == 'n' ? ' ' : *p; } else w += *p;
            }
            double a = 0, b = 0, c = 1;
            if (const char * q = strstr(p, "\"start\":")) a = atof(q + 8);
            if (const char * q = strstr(p, "\"end\":")) b = atof(q + 6);
            if (const char * q = strstr(p, "\"p\":")) c = atof(q + 4);
            upto = b;
            const long mid = t0 + (long) ((a + b) / 2 * SR);
            size_t k = first;
            while (k + 1 < routed && mid >= (pieces[k].b + pieces[k + 1].a) / 2) k++;
            if (k < routed && !w.empty() && w != " ") {
                auto & x = pieces[k];
                if (!x.text.empty()) x.text += ' ';
                x.text += w; x.dirty = true;
                x.ws.push_back({w, (int) (t0 / 16 + a * 1000), (int) (t0 / 16 + b * 1000), (float) c});
            }
        }
    }
    if (upto >= 0) for (size_t i = first; i < routed; i++)
        if (!pieces[i].done && t0 + (long) (upto * SR) > pieces[i].b) pieces[i].done = pieces[i].dirty = true;
}

void FilePass::route(const std::vector<Span> & s, bool last) {
    for (auto & x : s) {
        Piece q; q.a = x.a; q.b = x.b;
        const float * a = buf.data() + (x.a - buf0);
        const int n = (int) std::min<long>(x.b - x.a, (long) buf.size() - (x.a - buf0));
        if (n <= 0) continue;
        if (mode == "auto") {
            float p = 0; std::string l = f.settle(a, n, cand, &p);
            const bool shrt = n < 2 * SR;
            // Короткое или неуверенное продолжает прежний язык
            if (!cur.empty() && (l.empty() || (l != cur && p < (shrt ? tune.keep_short : tune.keep)))) l = cur;
            if (l.empty()) continue;             // речи нет
            q.lang = l; q.p = p;
        } else q.lang = mode;
        if (t && q.lang != cur) close();
        if (!t) {
            auto * m = f.get(q.lang); char e[512] = "";
            if (!m || !(t = tinyasr_file_new(m, q.lang.c_str(), beam, e, sizeof e))) { f.err = e; return; }
            if (!lex.empty() && bias > 0) tinyasr_file_set_phrases(t, lex.c_str(), bias);
            cur = q.lang; t0 = fed = q.a; first = pieces.size();
        }
        Piece * l = pieces.size() > first ? &pieces.back() : nullptr;
        if (l && q.lang == l->lang && q.b - l->a <= tune.merge_s * SR && q.a - l->b < SR * 6 / 5) { l->b = q.b; l->p = std::min(l->p, q.p); l->done = false; l->dirty = true; }
        else pieces.push_back(q);
        routed = pieces.size();
        // длинную тишину между кусками укорачивать нельзя: по ней движок ставит точку, но больше 3 с ему не нужно
        tinyasr_file_push(t, buf.data() + (fed - buf0), q.b - fed);
        fed = q.b;
        drain();
    }
    if (last) close();
    // Забываем разобранный звук
    long keep = ch.start >= 0 ? ch.start : ch.pos - SR;
    if (t) keep = std::min(keep, fed);
    if (keep - buf0 > 30 * SR) { buf.erase(buf.begin(), buf.begin() + (keep - buf0)); buf0 = keep; }
}

std::string FilePass::events() {
    std::string o = "[";
    char b[160];
    for (size_t i = 0; i < pieces.size(); i++) {
        auto & x = pieces[i];
        if (!x.dirty) continue;
        x.dirty = false;
        snprintf(b, sizeof b, "%s{\"i\":%zu,\"a\":%ld,\"b\":%ld,\"done\":%s,\"p\":%.2f,\"lang\":\"%s\",\"text\":\"", o.size() > 1 ? "," : "", i, x.a, x.b, x.done ? "true" : "false", x.p, x.lang.c_str());
        o += b; o += esc(x.text); o += "\",\"ws\":[";
        for (size_t k = 0; k < x.ws.size(); k++) { auto & w = x.ws[k]; snprintf(b, sizeof b, "\",%d,%d,%.3f]", w.a, w.b, w.p); o += k ? ",[\"" : "[\""; o += esc(w.t); o += b; }
        o += "]}";
    }
    return o + "]";
}

// ---------- диктовка

static double mono() { return now_ms() / 1000; }

Live::Live(Fast & f, whisper_vad_context * v, const std::string & md, const std::string & cn, const std::string & fst, bool lw, const std::string & lx, float bs)
    : f(f), v(v), mode(md), cand(cn), lang(md == "auto" ? fst : md), lex(lx), bias(bs), low(lw) { whisper_vad_reset_state(v); open(0); }

void Live::open(long at) {
    if (s) tinyasr_session_free(s);
    s = nullptr; char e[512] = "";
    auto * m = f.get(lang);
    if (m) s = tinyasr_session_new(m, lang.c_str(), mono, 0, low, e, sizeof e);
    if (!s && e[0]) f.err = e;
    if (s && !lex.empty() && bias > 0) tinyasr_session_set_phrases(s, lex.c_str(), bias);
    sess0 = at;
}

static void words(const char * p, const char * end, std::vector<Wd> & out, double * last) {
    while (p < end && (p = strstr(p, "\"text\":\"")) && p < end) {
        p += 8; std::string w;
        for (; *p && *p != '"'; p++) { if (*p == '\\' && p[1]) { p++; w += *p == 'n' ? ' ' : *p; } else w += *p; }
        if (last) if (const char * q = strstr(p, "\"end\":")) if (q < end) *last = atof(q + 6);
        if (w.empty() || w == " ") continue;
        double c = 1; if (const char * q = strstr(p, "\"p\":")) if (q < end) c = atof(q + 4);
        out.push_back({w, 0, 0, (float) c});
    }
}

std::vector<Wd> Live::whole(const std::string & l, long a, long b) {
    a = std::max(a, turn0); b = std::min(b, turn0 + (long) turn.size());
    return b - a > SR / 5 ? f.once(l, turn.data() + (a - turn0), (int) (b - a), 4) : std::vector<Wd>();
}

// a…b — звук этой фразы
void Live::add(const std::vector<Wd> & w, long a, long b) {
    if (w.empty()) return;
    Said s; s.w = w; a = std::max(a, turn0); b = std::min(b, turn0 + (long) turn.size());
    bool weak = false; for (auto & x : w) if (x.p < 0.95f) weak = true;
    if (weak && !soft.empty() && b - a > SR / 5) s.x = f.once(lang, turn.data() + (a - turn0), (int) (b - a), 5, soft, soft_bias);
    commit.push_back(std::move(s));
}

void Live::take(const char * js) {
    if (!js) return;
    std::vector<Wd> got, part; bool any = false; double last = -1;
    const char * p = js, * end = js + strlen(js);
    while ((p = strstr(p, "\"type\":\""))) {
        const char * n = strstr(p + 8, "\"type\":\""); if (!n) n = end;
        if (!strncmp(p + 8, "commit", 6)) { words(p, n, got, &last); part.clear(); any = true; }
        else if (!strncmp(p + 8, "partial", 7)) { part.clear(); words(p, n, part, nullptr); any = true; }
        if ((p = n) >= end) break;
    }
    if (any) partial = part;
    if (got.empty()) return;
    long cut = last > 0 ? sess0 + (long) (last * SR) + SR / 10 : now;
    cut = std::min(std::max(cut, turn0), turn0 + (long) turn.size());
    // Фраза закончена: перепроверяем язык на ней целиком, при ошибке пишем заново на верном
    const long n = cut - turn0;
    if (mode == "auto" && n > SR * 8 / 10) {
        float pr = 0; std::string l = f.settle(turn.data(), (int) n, cand, &pr);
        if (!l.empty() && l != lang && pr >= (n < 2 * SR ? 0.9f : tune.commit)) {
            auto w = whole(l, turn0, cut);
            if (!w.empty()) got = w;
        }
    }
    add(got, turn0, cut);
    turn.erase(turn.begin(), turn.begin() + n); turn0 = cut;
}

void Live::hear(const float * x, int n) {
    rest.insert(rest.end(), x, x + n);
    const int k = (int) rest.size() / FR; if (!k) return;
    if (whisper_vad_detect_speech_no_reset(v, rest.data(), k * FR)) {
        const float * p = whisper_vad_probs(v); const int m = std::min(k, whisper_vad_n_probs(v));
        long t = now - (long) rest.size();
        for (int i = 0; i < m; i++, t += FR) {
            if (talk ? p[i] > 0.35f : p[i] > 0.5f) {
                if (utt < 0 || t - voice > SR * 6 / 10) { utt = std::max(0L, t - SR / 5); spoken = checked = 0; }
                talk = true; voice = t + FR; spoken += FR;
            } else talk = false;
        }
    }
    rest.erase(rest.begin(), rest.begin() + k * FR);
}

void Live::check() {
    if (mode != "auto" || utt < 0 || checked > 1 || spoken < (checked ? 4 * SR : tune.first * SR)) return;
    checked++;
    const long a = std::max(utt, turn0), b = turn0 + (long) turn.size();
    if (b - a < SR) return;
    std::string l = f.settle(turn.data() + (a - turn0), (int) (b - a), cand, &lang_p);
    if (l.empty() || l == lang || lang_p < tune.live) return;
    // Сказанное до паузы дописываем на прежнем языке, реплику начинаем на новом
    if (a - turn0 > SR / 2 && !partial.empty()) add(whole(lang, turn0, a), turn0, a);
    partial.clear();
    turn.erase(turn.begin(), turn.begin() + (a - turn0)); turn0 = a;
    lang = l; open(a);
    if (s) take(tinyasr_session_push(s, turn.data(), turn.size()));
}

void Live::push(const float * x, int n) {
    double e = 0; for (int i = 0; i < n; i++) e += x[i] * x[i];
    level = (float) std::sqrt(e / std::max(1, n));
    if (!s) return;
    x = gain.run(x, n);
    turn.insert(turn.end(), x, x + n); now += n;
    if (mode == "auto") hear(x, n);
    take(tinyasr_session_push(s, x, n));
    check();
    if (turn.size() > (size_t) 60 * SR) { const long d = (long) turn.size() - 40 * SR; turn.erase(turn.begin(), turn.begin() + d); turn0 += d; }
}

void Live::finish() {
    if (!s) return;
    if (checked == 0 && spoken > SR / 2) { checked = 1; spoken = 1 << 30; check(); }
    take(tinyasr_session_finish(s));
    add(partial, turn0, now); partial.clear();
}

std::string Live::events() {
    char b[32]; auto list = [&](const std::vector<Wd> & w) { std::string o = "["; for (auto & x : w) { snprintf(b, sizeof b, "\",%.3f]", x.p); o += (o.size() > 1 ? ",[\"" : "[\"") + esc(x.t) + b; } return o + "]"; };
    std::string o = "{\"lang\":\"" + lang + "\",\"said\":[";
    for (size_t i = 0; i < commit.size(); i++) o += (i ? ",{\"w\":" : "{\"w\":") + list(commit[i].w) + ",\"x\":" + list(commit[i].x) + "}";
    o += "],\"partial\":\"" + esc(join(partial)) + "\",\"level\":" + std::to_string(level) + "}";
    commit.clear();
    return o;
}
}

namespace soz {
Resampler::Resampler(int rate, int channels) : in(rate), ch(std::max(1, channels)) {
    step = rate / 16000.0;
    const double cut = std::min(1.0, 1.0 / step) * 0.94;      // ниже новой половины частоты
    half = (int) std::ceil(12 / cut);
    tab.resize((PH + 1) * 2 * half);
    for (int p = 0; p <= PH; p++) {
        double sum = 0; float * t = &tab[p * 2 * half];
        for (int i = 0; i < 2 * half; i++) {
            const double d = i - half + 1 - p / (double) PH, a = M_PI * d * cut;
            const double w = std::fabs(d) >= half ? 0 : 0.42 + 0.5 * std::cos(M_PI * d / half) + 0.08 * std::cos(2 * M_PI * d / half);
            t[i] = (float) ((std::fabs(a) < 1e-9 ? 1 : std::sin(a) / a) * w); sum += t[i];
        }
        for (int i = 0; i < 2 * half; i++) t[i] /= (float) sum;
    }
    h.assign(half - 1, 0.f); pos = half - 1;
}
void Resampler::push(const short * x, int frames, std::vector<float> & out) {
    const float k = 1.f / (32768.f * ch);
    for (int i = 0; i < frames; i++) { int s = 0; for (int c = 0; c < ch; c++) s += x[i * ch + c]; h.push_back(s * k); }
    if (in == 16000) { out.insert(out.end(), h.begin() + (half - 1), h.end()); h.resize(half - 1); return; }
    while ((long) pos + half < (long) h.size()) {
        const long b = (long) pos; const double f = (pos - b) * PH; const int p = (int) f; const float r = (float) (f - p);
        const float * s = &h[b - half + 1], * t = &tab[p * 2 * half], * u = t + 2 * half;
        float a = 0, c = 0; for (int i = 0; i < 2 * half; i++) { a += s[i] * t[i]; c += s[i] * u[i]; }
        out.push_back(a + (c - a) * r); pos += step;
    }
    const long drop = std::max(0L, std::min((long) pos - half + 1, (long) h.size()));
    h.erase(h.begin(), h.begin() + drop); pos -= drop;
}
void Resampler::finish(std::vector<float> & out) {
    if (in == 16000) return;
    std::vector<short> z((half + 1) * ch, 0); push(z.data(), half + 1, out);
}
}
