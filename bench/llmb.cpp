// llmb <модель> <задания.tsv> <выход.tsv> потоки часть всего: gen id система текст макс | score id слева вариант|вариант справа
#include "llm.h"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
static std::vector<std::string> cut(const std::string & s, char c) { std::vector<std::string> v(1); for (char x : s) if (x == c) v.emplace_back(); else v.back() += x; return v; }
int main(int, char ** v) {
    soz::Llm m; double t0 = now(); if (!m.load(v[1], atoi(v[4]))) { puts(m.err.c_str()); return 1; } printf("загрузка %.1f c\n", now() - t0);
    std::ifstream f(v[2]); std::ofstream o(v[3]); std::string l; int k = 0, part = atoi(v[5]), all = atoi(v[6]); double T[2] = {0, 0}; int N[2] = {0, 0};
    while (std::getline(f, l)) { if (k++ % all != part) continue; auto a = cut(l, '\t'); double t = now(); int w = a[0] == "gen" ? 0 : 1;
        if (!w) { std::string r = m.gen(a[2], a[3], atoi(a[4].c_str())); for (auto & c : r) if (c == '\n' || c == '\t') c = ' '; o << a[1] << "\tgen\t" << r; }
        else { auto s = m.score(a[2], cut(a[3], '|'), a[4]); o << a[1] << "\tscore\t"; for (size_t i = 0; i < s.size(); i++) o << (i ? "|" : "") << s[i]; }
        t = now() - t; T[w] += t; N[w]++; o << '\t' << t << '\n'; o.flush(); }
    printf("RES %s gen %d по %.2f c, score %d по %.2f c\n", v[1], N[0], T[0] / std::max(1, N[0]), N[1], T[1] / std::max(1, N[1]));
}
