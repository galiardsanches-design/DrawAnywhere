// Söz: словарь пользователя для поиска по лучу. Автомат Ахо — Корасик над кусками слов: недосказанное слово отдаёт премию назад
#pragma once
#include <algorithm>
#include <map>
#include <queue>
#include <string>
#include <unordered_map>
#include <vector>
namespace soz {
struct Bias {
    struct Node { std::map<int, int> to; int fail = 0; float sum = 0, out = 0; bool end = false; };
    std::vector<Node> n{Node{}};
    bool empty() const { return n.size() < 2; }
    void add(const std::vector<int> & s, float w) {
        int c = 0;
        for (int t : s) { auto it = n[c].to.find(t); if (it == n[c].to.end()) { n.push_back({}); n[n.size() - 1].sum = n[c].sum + w; n[c].to[t] = (int) n.size() - 1; c = (int) n.size() - 1; } else c = it->second; }
        if (c) n[c].end = true;
    }
    void build() {
        std::vector<int> st{0}; while (!st.empty()) { int u = st.back(); st.pop_back(); for (auto & e : n[u].to) { n[e.second].out = n[u].end ? n[u].sum : n[u].out; st.push_back(e.second); } }
        std::queue<int> q; for (auto & e : n[0].to) q.push(e.second);
        while (!q.empty()) { int u = q.front(); q.pop();
            for (auto & e : n[u].to) { int f = n[u].fail; while (f && !n[f].to.count(e.first)) f = n[f].fail; auto it = n[f].to.find(e.first); n[e.second].fail = it != n[f].to.end() && it->second != e.second ? it->second : 0; q.push(e.second); } }
    }
    // Премия, выданная авансом: у законченного слова она уже заработана
    float held(int s) const { return s == 0 || n[s].end ? 0 : n[s].sum - earned(s); }
    float earned(int s) const { return n[s].out; }
    // Новое состояние и поправка к счёту
    int step(int s, int t, float * d) const {
        int c = s;
        while (c && !n[c].to.count(t)) c = n[c].fail;
        auto it = n[c].to.find(t); const int k = it == n[c].to.end() ? 0 : it->second;
        *d = (k ? n[k].sum - n[k].out : 0) - held(s);
        return k;
    }
};

// Слово -> куски словаря модели: как можно меньше кусков, при равенстве более частые
struct Pieces {
    std::unordered_map<std::string, int> id; size_t longest = 0;
    void add(const std::string & s, int i) { if (s.empty() || s[0] == '<') return; id.emplace(s, i); longest = std::max(longest, s.size()); }
    bool word(const std::string & w, std::vector<int> & out) const {
        const std::string s = "\xe2\x96\x81" + w; const int N = (int) s.size(); std::vector<std::pair<int, long>> b(N + 1, {1 << 30, 0}); std::vector<std::pair<int, int>> from(N + 1); b[0] = {0, 0};
        for (int i = 0; i < N; i++) if (b[i].first < 1 << 30) for (int l = 1; l <= (int) std::min<size_t>(longest, N - i); l++) {
            auto it = id.find(s.substr(i, l)); if (it == id.end()) continue;
            std::pair<int, long> c{b[i].first + 1, b[i].second + it->second}; if (c < b[i + l]) { b[i + l] = c; from[i + l] = {i, it->second}; } }
        if (b[N].first >= 1 << 30) return false;
        std::vector<int> r; for (int i = N; i > 0; i = from[i].first) r.push_back(from[i].second);
        out.insert(out.end(), r.rbegin(), r.rend()); return true;
    }
    bool phrase(const std::string & p, std::vector<int> & out) const { size_t i = 0; while (i < p.size()) { size_t j = p.find(' ', i); if (j == std::string::npos) j = p.size(); if (j > i && !word(p.substr(i, j - i), out)) return false; i = j + 1; } return !out.empty(); }
};

// Кириллица (с казахскими буквами) и латиница: строчные и «С Большой»
inline std::string fold(const std::string & s, bool up1) {
    std::string o; bool first = true;
    for (size_t i = 0; i < s.size();) {
        unsigned c = (unsigned char) s[i], u = c, l = 1; if (c >= 0xC0 && i + 1 < s.size()) { u = (c & 31) << 6 | (s[i + 1] & 63); l = 2; } if (c >= 0xE0) { o.append(s, i, 3); i += 3; first = false; continue; }
        const bool up = up1 && first;
        if (u < 128) u = up ? (u >= 'a' && u <= 'z' ? u - 32 : u) : (u >= 'A' && u <= 'Z' ? u + 32 : u);
        else if (u >= 0x410 && u <= 0x42F) u = up ? u : u + 32; else if (u >= 0x430 && u <= 0x44F) u = up ? u - 32 : u;
        else if (u >= 0x400 && u <= 0x40F) u = up ? u : u + 80; else if (u >= 0x450 && u <= 0x45F) u = up ? u - 80 : u;
        else if (u >= 0x48A && u <= 0x52F && u != 0x4C0) u = up ? u & ~1u : u | 1u;
        if (u < 128) o += (char) u; else { o += (char) (0xC0 | u >> 6); o += (char) (0x80 | (u & 63)); }
        first = c == ' '; i += l;
    }
    return o;
}
}
