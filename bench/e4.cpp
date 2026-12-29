// e4 <модели> <vad> <данные> <выход.jsonl> часть всего — TinyASR приложения со словарём и без: записи и живая диктовка
#include "pipeline.h"
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
static std::string rd(const std::string & p) { std::ifstream f(p, std::ios::binary); return std::string((std::istreambuf_iterator<char>(f)), {}); }
static std::vector<float> wav(const std::string & p) { std::string s = rd(p); size_t d = s.find("data"); std::vector<float> o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
int main(int, char ** v) {
    whisper_log_set([](ggml_log_level, const char *, void *) {}, nullptr); soz::Fast F; if (!F.init(v[1], 4)) { puts(F.err.c_str()); return 1; }
    auto vp = whisper_vad_default_context_params(); vp.n_threads = 1; auto * vad = whisper_vad_init_from_file_with_params(v[2], vp); std::ifstream f(std::string(v[3]) + "/list.tsv"); std::ofstream o(v[4]); std::string l; int k = 0;
    const std::string A = rd("bench/lex-packs.txt"), B = rd("bench/lex-own.txt"); struct V { const char * n; const std::string * d; float w; }; const std::string E, D0 = rd(std::string(v[3]) + "/dict-ru.txt") + "\n" + rd(std::string(v[3]) + "/dict-kk.txt") + "\n" + rd(std::string(v[3]) + "/dict-en.txt"); std::vector<V> vs{{"none", &E, 0}, {"packs", &A, 1.5f}, {"half", &A, .75f}, {"own", &B, 1.5f}, {"names", &D0, 1.5f}};
    while (std::getline(f, l)) { if (k++ % atoi(v[6]) != atoi(v[5])) continue; std::istringstream is(l); std::string id, lang, p; is >> id >> lang >> p; auto x = wav(std::string(v[3]) + "/" + p);
        o << "{\"id\":\"" << id << "\"";
        for (auto & q : vs) { soz::FilePass r(F, vad, "auto", "ru,kk,en"); r.lex = *q.d; r.bias = q.w; for (size_t i = 0; i < x.size(); i += 8000) r.push(x.data() + i, std::min<size_t>(8000, x.size() - i)); r.finish(); o << ",\"f-" << q.n << "\":" << r.events(); }
        if (!getenv("NOLIVE")) for (auto & q : vs) { std::string t; soz::Live r(F, vad, "auto", "ru,kk,en", lang, false, *q.d, q.w); for (size_t i = 0; i < x.size(); i += 1600) { r.push(x.data() + i, std::min<size_t>(1600, x.size() - i)); if (!r.commit.empty()) t += r.commit + " "; r.events(); } r.finish(); t += r.commit; o << ",\"l-" << q.n << "\":\"" << soz::esc(t) << "\""; }
        o << "}\n"; o.flush(); }
}
