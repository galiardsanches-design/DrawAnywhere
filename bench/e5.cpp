// e5 <модель> <данные> <куски.tsv> <выход.jsonl> — точный проход со словарём и без
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include "transcribe.h"
extern "C" const char * transcribe_soz_decode(transcribe_session *, const char *, float, int, int);
static std::vector<float> wav(const std::string & p) { std::ifstream f(p, std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {}); size_t d = s.find("data"); std::vector<float> o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
int main(int, char ** v) {
    transcribe_log_set(nullptr, nullptr); transcribe_model_load_params lp; transcribe_model_load_params_init(&lp); transcribe_model * M = nullptr; if (transcribe_model_load_file(v[1], &lp, &M)) return 1; transcribe_session_params sp; transcribe_session_params_init(&sp); sp.n_threads = 4; transcribe_session * S; if (transcribe_session_init(M, &sp, &S)) return 1;
    auto rd = [](const std::string & p) { std::ifstream f(p, std::ios::binary); return std::string((std::istreambuf_iterator<char>(f)), {}); }; const std::string A = rd("bench/lex-packs.txt"), B = rd("bench/lex-own.txt"), E, D0 = rd(std::string(v[2]) + "/dict-ru.txt") + "\n" + rd(std::string(v[2]) + "/dict-kk.txt") + "\n" + rd(std::string(v[2]) + "/dict-en.txt"); struct V { const char * n; const std::string * d; float w; }; std::vector<V> vs{{"none", &E, 0}, {"packs", &A, 1.5f}, {"half", &A, .75f}, {"own", &B, 1.5f}, {"names", &D0, 1.5f}, {"names25", &D0, 2.5f}};
    std::ifstream f(v[3]); std::ofstream o(v[4]); std::string l;
    while (std::getline(f, l)) { std::vector<std::string> c(1); for (char z : l) if (z == '\t') c.emplace_back(); else c.back() += z; auto x = wav(std::string(v[2]) + "/" + c[1]); struct P { long a, b; }; std::vector<P> p; for (size_t i = 2; i + 3 < c.size(); i += 4) p.push_back({atol(c[i].c_str()), atol(c[i + 1].c_str())});
        { auto loud = [&](long a, long b) { double e = 0; b = std::min<long>(b, x.size()); for (long i = a; i < b; i++) e += x[i] * x[i]; return b > a ? std::sqrt(e / (b - a)) : 0; }; std::vector<double> q; for (auto & z : p) q.push_back(loud(z.a, z.b)); std::sort(q.begin(), q.end()); const double voice = q.empty() ? 0 : q[q.size() / 2]; std::vector<P> n; long at = 0;
            auto add = [&](long a, long b) { if (b - a < 6400 || loud(a, b) < std::max(voice * .12, .0008)) return; while (a < b) { long e = b - a < 24 * 16000 ? b : a + 20 * 16000; n.push_back({a, e}); a = e; } }; for (auto & z : p) { add(at, z.a); n.push_back(z); at = std::max(at, z.b); } add(at, x.size()); p = n; }
        std::vector<std::string> out(vs.size(), "["); for (size_t i = 0; i < p.size();) { size_t j = i; while (j + 1 < p.size() && p[j + 1].b - p[i].a <= 24 * 16000 && p[j + 1].a - p[j].b < 4 * 16000) j++;
            long a = std::max(p[i].a - 2400, i ? p[i - 1].b : 0L), b = std::min<long>(p[j].b + 2400, x.size()); if (b - a >= 1600) { transcribe_run_params r; transcribe_run_params_init(&r); if (!transcribe_run(S, x.data() + a, b - a, &r)) for (size_t k = 0; k < vs.size(); k++) { if (out[k].size() > 1) out[k] += ","; out[k] += transcribe_soz_decode(S, vs[k].w > 0 ? vs[k].d->c_str() : nullptr, vs[k].w, 4, vs[k].w > 0 ? 0 : 4); } } i = j + 1; }
        o << "{\"id\":\"" << c[0] << "\""; for (size_t k = 0; k < vs.size(); k++) o << ",\"" << vs[k].n << "\":" << out[k] << "]"; o << "}\n"; o.flush(); }
}
