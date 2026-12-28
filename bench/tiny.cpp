// tiny <папка моделей> <list.tsv> <выход> file|live threads beam auto|given [сколько]
#include "tinyasr.h"
#include "tinylid.h"
#include <chrono>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <map>
#include <sstream>
#include <string>
#include <vector>
static double now() { return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
static double secs() { return now() / 1000; }
static std::string rd(const std::string & p) { std::ifstream f(p, std::ios::binary); return std::string((std::istreambuf_iterator<char>(f)), {}); }
static std::vector<float> wav(const std::string & p) {
    std::string s = rd(p); size_t d = s.find("data"); std::vector<float> o; if (d == std::string::npos) return o;
    const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2;
    o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o;
}
// Слова "text":"..." подряд
static void words(const std::string & j, std::string & out) {
    for (size_t p = 0; (p = j.find("\"text\":\"", p)) != std::string::npos;) {
        p += 8; std::string w;
        for (; p < j.size() && j[p] != '"'; p++) { if (j[p] == '\\') { p++; w += j[p] == 'n' ? ' ' : j[p]; } else w += j[p]; }
        if (!out.empty()) out += ' '; out += w;
    }
}
int main(int argc, char ** v) {
    std::string d = std::string(v[1]) + "/", vad = rd(d + "silero_vad.onnx"), lid = rd(d + "tinylid.bin"); char err[512] = "";
    auto * L = tinylid_load((const uint8_t *) lid.data(), lid.size()); tinylid_set_vad(L, (const uint8_t *) vad.data(), vad.size());
    int th = atoi(v[5]), beam = atoi(v[6]); bool live = !strcmp(v[4], "live"), au = !strcmp(v[7], "auto"); int lim = argc > 8 ? atoi(v[8]) : 1 << 30;
    std::map<std::string, tinyasr_models *> M;
    M["ru"] = M["en"] = tinyasr_load_file((d + "en-ru-uk.tzf").c_str(), (d + "silero_vad.onnx").c_str(), err, 512);
    M["kk"] = tinyasr_load_file((d + "kk-ky.tzf").c_str(), (d + "silero_vad.onnx").c_str(), err, 512);
    if (!M["ru"] || !M["kk"] || !L) { puts(err); return 1; }
    for (auto k : {"ru", "kk"}) tinyasr_set_threads(M[k], th);
    std::ifstream f(v[2]); std::ofstream out(v[3]); std::string line, last, dir = v[2]; dir = dir.substr(0, dir.rfind('/') + 1); int k = 0;
    while (std::getline(f, line)) {
        std::istringstream is(line); std::string id, lang, path; is >> id >> lang >> path;
        std::string set = id.substr(0, id.find('_')); if (set != last) { last = set; k = 0; } if (k++ >= lim) continue;
        auto pcm = wav(dir + path); std::string use = lang, text; float p = 1; double t0 = now(), tl = 0;
        if (au) { char b[32]; if (tinylid_detect(L, pcm.data(), pcm.size(), "ru,kk,en", b, 32, &p) == 1) use = b; tl = now() - t0; }
        if (live) {
            auto * s = tinyasr_session_new(M[use], use.c_str(), secs, beam, 0, err, 512);
            for (size_t i = 0; i < pcm.size(); i += 1600) { std::string j = tinyasr_session_push(s, pcm.data() + i, std::min<size_t>(1600, pcm.size() - i));
                for (size_t q = 0; (q = j.find("\"type\":\"commit\"", q)) != std::string::npos;) { size_t e = j.find("\"type\":", q + 8); words(j.substr(q, e - q), text); q = e == std::string::npos ? j.size() : e - 1; } }
            std::string j = tinyasr_session_finish(s);
            for (size_t q = 0; (q = j.find("\"type\":\"commit\"", q)) != std::string::npos;) { size_t e = j.find("\"type\":", q + 8); words(j.substr(q, e - q), text); q = e == std::string::npos ? j.size() : e - 1; }
            tinyasr_session_free(s);
        } else {
            auto * s = tinyasr_file_new(M[use], use.c_str(), beam, err, 512); tinyasr_file_push(s, pcm.data(), pcm.size()); tinyasr_file_finish(s);
            while (const char * j = tinyasr_file_next(s)) words(j, text);
            tinyasr_file_free(s);
        }
        out << id << '\t' << lang << '\t' << use << '\t' << p << '\t' << pcm.size() / 16000.0 << '\t' << tl << '\t' << now() - t0 << "\t0\t" << text << '\n';
    }
}
