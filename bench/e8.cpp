// e8 <модели> <vad> <данные> <выход.jsonl> часть всего — TinyASR с разной ценой молчания: записи и живая диктовка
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
    const bool live = getenv("LIVE");
    while (std::getline(f, l)) { std::istringstream is(l); std::string id, lang, p; is >> id >> lang >> p; if (live && id.rfind("aralas", 0) && id.rfind("csw", 0) && id.rfind("med", 0) && id.rfind("golos", 0) && id.rfind("sova", 0) && id.rfind("podlodka", 0) && id.rfind("none", 0) && !(id.rfind("fleurs", 0) == 0 && id.back() % 3 == 0)) continue; if (k++ % atoi(v[6]) != atoi(v[5])) continue; auto x = wav(std::string(v[3]) + "/" + p);
        o << "{\"id\":\"" << id << "\"";
        for (float c : live ? std::vector<float>{0, .3f, .5f} : std::vector<float>{0, .5f, 1, 1.5f, 2, 3}) { tinyasr_soz_blank(c); char n[16]; snprintf(n, 16, "%.1f", c);
            if (!live) { soz::FilePass r(F, vad, "auto", "ru,kk,en"); for (size_t i = 0; i < x.size(); i += 8000) r.push(x.data() + i, std::min<size_t>(8000, x.size() - i)); r.finish(); o << ",\"f" << n << "\":" << r.events(); }
            else { std::string t; soz::Live r(F, vad, "auto", "ru,kk,en", lang, false); auto put = [&] { for (auto & s : r.commit) t += soz::join(s.w) + " "; }; for (size_t i = 0; i < x.size(); i += 1600) { r.push(x.data() + i, std::min<size_t>(1600, x.size() - i)); put(); r.events(); } r.finish(); put(); o << ",\"l" << n << "\":\"" << soz::esc(t) << "\""; } }
        o << "}\n"; o.flush(); }
}
