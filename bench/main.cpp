// bench <модель> <список.tsv: id lang wav> <выход.tsv> threads ctx_margin beam auto|given [сколько]
#include "engine.h"
#include <cstdio>
#include <fstream>
#include <sstream>
#include <cstring>
static std::vector<float> wav(const std::string & p) {
    std::ifstream f(p, std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {});
    size_t d = s.find("data"); std::vector<float> o; if (d == std::string::npos) return o;
    const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2;
    o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o;
}
static void quiet(ggml_log_level l, const char * t, void *) { if (l == GGML_LOG_LEVEL_ERROR) fputs(t, stderr); }
int main(int argc, char ** v) {
    whisper_log_set(quiet, nullptr);
    double t0 = soz::now_ms();
    auto * c = soz::load(v[1], true); if (!c) return 1;
    fprintf(stderr, "load %.0f ms\n%s\n", soz::now_ms() - t0, whisper_print_system_info());
    soz::Opts o; o.threads = atoi(v[4]); o.ctx_margin = atoi(v[5]); o.beam = atoi(v[6]);
    bool au = !strcmp(v[7], "auto"); int lim = argc > 8 ? atoi(v[8]) : 1 << 30;
    std::ifstream f(v[2]); std::ofstream out(v[3]); std::string line, last, dir = std::string(v[2]); dir = dir.substr(0, dir.rfind('/') + 1); int k = 0;
    while (std::getline(f, line)) {
        std::istringstream is(line); std::string id, lang, path; is >> id >> lang >> path;
        std::string set = id.substr(0, id.find('_'));
        if (set != last) { last = set; k = 0; }
        if (k++ >= lim) continue;
        auto pcm = wav(dir + path);
        o.langs = au ? std::vector<std::string>{"ru", "kk", "en"} : std::vector<std::string>{lang};
        t0 = soz::now_ms(); auto r = soz::run(c, pcm.data(), pcm.size(), o); double t = soz::now_ms() - t0;
        out << id << '\t' << lang << '\t' << r.lang << '\t' << r.lang_p << '\t' << pcm.size() / 16000.0 << '\t' << r.enc_ms << '\t' << t << '\t' << r.avg_p << '\t' << r.text << '\n';
    }
    whisper_free(c);
}
