// e1w <модели> <vad> <данные> <выход.tsv> часть всего — быстрый проход: куски речи и слова со временем
#include "pipeline.h"
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
static std::vector<float> wav(const std::string & p) { std::ifstream f(p, std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {}); size_t d = s.find("data"); std::vector<float> o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
int main(int, char ** v) {
    whisper_log_set([](ggml_log_level, const char *, void *) {}, nullptr); soz::Fast F; if (!F.init(v[1], 4)) { puts(F.err.c_str()); return 1; }
    auto vp = whisper_vad_default_context_params(); vp.n_threads = 1; auto * vad = whisper_vad_init_from_file_with_params(v[2], vp); std::ifstream f(std::string(v[3]) + "/list.tsv"); std::ofstream o(v[4]); std::string l; int k = 0;
    while (std::getline(f, l)) { if (k++ % atoi(v[6]) != atoi(v[5])) continue; std::istringstream is(l); std::string id, lang, p; is >> id >> lang >> p; auto x = wav(std::string(v[3]) + "/" + p);
        soz::FilePass q(F, vad, "auto", "ru,kk,en"); for (size_t i = 0; i < x.size(); i += 8000) { q.push(x.data() + i, std::min<size_t>(8000, x.size() - i)); q.events(); } q.finish();
        o << id << '\t' << p; for (auto & z : q.pieces) { o << '\t' << z.a << '\t' << z.b << '\t' << z.lang << '\t'; for (auto & w : z.ws) { std::string t = w.t; for (auto & c : t) if (c == '\t' || c == '\n' || c == '|') c = ' '; o << t << '|' << w.a << '|' << w.b << '|' << w.p << '|'; } } o << '\n'; }
}
