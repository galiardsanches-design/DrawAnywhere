// e9 <модель> <данные> <куски и слова.tsv> <выход.tsv> — точный проход с разной ценой молчания, без возврата фраз и с ним
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include "transcribe.h"
extern "C" void transcribe_soz_blank(float);
extern "C" const char * transcribe_soz_decode(transcribe_session *, const char *, float, int, int);
static std::vector<float> wav(const std::string & p) { std::ifstream f(p, std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {}); size_t d = s.find("data"); std::vector<float> o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
struct W { std::string t; long a, b; float p; };
static std::vector<W> hear(transcribe_session * S, const std::vector<float> & x, long a, long b) {
    std::vector<W> o; transcribe_run_params r; transcribe_run_params_init(&r); if (b - a < 1600 || transcribe_run(S, x.data() + a, b - a, &r)) return o; std::string q = transcribe_soz_decode(S, nullptr, 0, 4, 0); size_t k = 0;
    while ((k = q.find("{\"t\":\"", k)) != std::string::npos) { k += 6; size_t e = k; while (q[e] != '"') e += q[e] == '\\' ? 2 : 1; W w; w.t = q.substr(k, e - k); sscanf(q.c_str() + e, "\",\"a\":%ld,\"b\":%ld,\"p\":%f", &w.a, &w.b, &w.p); w.a += a / 16; w.b += a / 16; o.push_back(w); k = e; } return o; }
// Три и больше слов подряд, которые быстрый движок услышал там, где точный промолчал
static std::vector<std::vector<W>> lost(const std::vector<W> & w, const std::vector<W> & old, long from, long to) {
    std::vector<std::vector<W>> o; for (size_t k = 0; k <= w.size(); k++) { const long a = k ? w[k - 1].b : from, b = k < w.size() ? w[k].a : to; if (b - a < 900) continue; std::vector<W> h; for (auto & q : old) { const long m = (q.a + q.b) / 2; if (m > a + (k ? 250 : 0) && m < b - (k < w.size() ? 100 : 0)) h.push_back(q); } if (h.size() >= 3) o.push_back(h); } return o; }
int main(int, char ** v) {
    transcribe_log_set(nullptr, nullptr); transcribe_model_load_params lp; transcribe_model_load_params_init(&lp); transcribe_model * M = nullptr; if (transcribe_model_load_file(v[1], &lp, &M)) return 1; transcribe_session_params sp; transcribe_session_params_init(&sp); sp.n_threads = 4; transcribe_session * S; if (transcribe_session_init(M, &sp, &S)) return 1;
    std::ifstream f(v[3]); std::ofstream o(v[4]); std::string l;
    while (std::getline(f, l)) { std::vector<std::string> c(1); for (char z : l) if (z == '\t') c.emplace_back(); else c.back() += z; auto x = wav(std::string(v[2]) + "/" + c[1]); struct P { long a, b; }; std::vector<P> p; std::vector<W> old; for (size_t i = 2; i + 3 < c.size(); i += 4) { p.push_back({atol(c[i].c_str()), atol(c[i + 1].c_str())}); std::vector<std::string> u(1); for (char z : c[i + 3]) if (z == '|') u.emplace_back(); else u.back() += z; for (size_t k = 0; k + 3 < u.size(); k += 4) old.push_back({u[k], atol(u[k + 1].c_str()), atol(u[k + 2].c_str()), (float) atof(u[k + 3].c_str())}); }
        { auto loud = [&](long a, long b) { double e = 0; b = std::min<long>(b, x.size()); for (long i = a; i < b; i++) e += x[i] * x[i]; return b > a ? std::sqrt(e / (b - a)) : 0; }; std::vector<double> q; for (auto & z : p) q.push_back(loud(z.a, z.b)); std::sort(q.begin(), q.end()); const double voice = q.empty() ? 0 : q[q.size() / 2]; std::vector<P> n; long at = 0;
            auto add = [&](long a, long b) { if (b - a < 6400 || loud(a, b) < std::max(voice * .12, .0008)) return; while (a < b) { long e = b - a < 24 * 16000 ? b : a + 20 * 16000; n.push_back({a, e}); a = e; } }; for (auto & z : p) { add(at, z.a); n.push_back(z); at = std::max(at, z.b); } add(at, x.size()); p = n; }
        for (float cost : {0.f, .5f, 1.f, 2.f, 3.f}) { transcribe_soz_blank(cost); std::string plain, retry, fast; int holes = 0, nr = 0; for (size_t i = 0; i < p.size();) { size_t j = i; while (j + 1 < p.size() && p[j + 1].b - p[i].a <= 24 * 16000 && p[j + 1].a - p[j].b < 4 * 16000) j++;
            long a = std::max(p[i].a - 2400, i ? p[i - 1].b : 0L), b = std::min<long>(p[j].b + 2400, x.size());
            if (b - a >= 1600) { auto w = hear(S, x, a, b); std::vector<W> o1; for (auto & q : old) { long m = (q.a + q.b) * 8; if (m >= p[i].a && m <= p[j].b) o1.push_back(q); }
                auto w1 = w, w2 = w; for (auto & h : lost(w, o1, a / 16, b / 16)) { holes++; auto r = hear(S, x, std::max(a, h.front().a * 16 - 3200), std::min(b, h.back().b * 16 + 3200)); size_t n = r.size(); auto & y = n * 10 >= h.size() * 6 ? r : h; if (&y == &r) nr++; w1.insert(w1.end(), y.begin(), y.end()); w2.insert(w2.end(), h.begin(), h.end()); }
                auto by = [](const W & a, const W & b) { return a.a < b.a; }; std::stable_sort(w1.begin(), w1.end(), by); std::stable_sort(w2.begin(), w2.end(), by); for (auto & q : w) plain += q.t + " "; for (auto & q : w1) retry += q.t + " "; for (auto & q : w2) fast += q.t + " "; } i = j + 1; }
        o << c[0] << '\t' << cost << '\t' << plain << '\t' << retry << '\t' << fast << '\t' << holes << '\t' << nr << '\n'; o.flush(); } }
}
