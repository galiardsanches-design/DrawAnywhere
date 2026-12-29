// eng giga|whisper|tiny <модель или папка> <данные> <выход.jsonl> доля всего потоков [варианты]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <functional>
#include <sstream>
#include <string>
#include <vector>
#include <chrono>
static double now() { return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
static std::string rd(const std::string & p) { std::ifstream f(p, std::ios::binary); return std::string((std::istreambuf_iterator<char>(f)), {}); }
static std::vector<float> wav(const std::string & p) { std::string s = rd(p); size_t d = s.find("data"); std::vector<float> o; if (d == std::string::npos) return o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
typedef std::function<void(const char *, double, const std::string &)> Out;   // вариант, мс, JSON
#if defined(GIGA)
#include "transcribe.h"
extern "C" const char * transcribe_soz_decode(transcribe_session *, const char *, float, int, int);
static transcribe_session * S;
static void init(const char * m, int th) { transcribe_log_set(nullptr, nullptr); transcribe_model_load_params lp; transcribe_model_load_params_init(&lp); transcribe_model * M = nullptr; int e = transcribe_model_load_file(m, &lp, &M); if (e) { puts(transcribe_status_string(e)); exit(1); }
    transcribe_session_params sp; transcribe_session_params_init(&sp); sp.n_threads = th; e = transcribe_session_init(M, &sp, &S); if (e) { puts(transcribe_status_string(e)); exit(1); } }
static void go(const std::vector<float> & x, const std::string & lang, const std::string & dict, const Out & o) {
    transcribe_run_params r; transcribe_run_params_init(&r); double t = now(); int e = transcribe_run(S, x.data(), x.size(), &r); double d = now() - t; if (e) { o("err", d, "{}"); return; }
    static const bool Q = getenv("QUICK"); std::string g = transcribe_full_text(S), q; for (char c : g) { if (c == '"' || c == '\\') q += '\\'; q += c; } o("greedy", d, "{\"text\":\"" + q + "\"}");
    if (Q) return;
    for (int b : getenv("ONLY4") ? std::vector<int>{4} : std::vector<int>{1, 4, 10}) { t = now(); std::string j = transcribe_soz_decode(S, nullptr, 0, b, 5); o(("b" + std::to_string(b)).c_str(), now() - t, j); }
    if (!dict.empty()) for (float w : {.6f, 1.f, 1.5f, 2.2f, 3.f}) { t = now(); std::string j = transcribe_soz_decode(S, dict.c_str(), w, 5, 3); char n[20]; snprintf(n, 20, "dict%.1f", w); o(n, now() - t, j); }
}
#elif defined(WHISPER)
#include "engine.h"
static whisper_context * C; static int TH;
static void init(const char * m, int th) { whisper_log_set([](ggml_log_level, const char *, void *) {}, nullptr); C = soz::load(m, true); TH = th; if (!C) exit(1); }
static std::string js(const std::string & s) { std::string q; for (unsigned char c : s) { if (c == '"' || c == '\\') q += '\\'; if (c >= 32) q += (char) c; } return q; }
static void go(const std::vector<float> & x, const std::string & lang, const std::string & dict, const Out & o) {
    soz::Opts p; p.threads = TH; p.langs = {lang}; std::string d = dict; for (auto & c : d) if (c == '\n') c = ',';
    const char * V = getenv("VARS"); std::string vars = V ? V : "b1,b5,prompt";
    auto one = [&](const char * n, int beam, const std::string & pr) { p.beam = beam; p.prompt = pr; double t = now(); auto r = soz::run(C, x.data(), x.size(), p); t = now() - t; std::string w = "{\"nsp\":" + std::to_string(r.no_speech) + ",\"p\":" + std::to_string(r.avg_p) + ",\"tok\":[";
        for (int i = 0, k = 0; i < whisper_full_n_segments(C); i++) for (int j = 0; j < whisper_full_n_tokens(C, i); j++) { auto a = whisper_full_get_token_data(C, i, j); if (a.id >= whisper_token_eot(C)) continue; char q[32]; snprintf(q, 32, "\",%.3f]", a.p); w += std::string(k++ ? ",[\"" : "[\"") + js(whisper_full_get_token_text(C, i, j)) + q; }
        o(n, t, w + "],\"text\":\"" + js(r.text) + "\"}"); };
    if (vars.find("b1") != std::string::npos) one("b1", 1, ""); if (vars.find("b5") != std::string::npos) one("b5", 5, ""); if (!dict.empty() && vars.find("prompt") != std::string::npos) one("prompt", 1, d.substr(0, 700));
}
#else
#include "tinyasr.h"
static tinyasr_models * R, * K;
static void init(const char * m, int th) { std::string d = std::string(m) + "/"; char e[512]; R = tinyasr_load_file((d + "en-ru-uk.tzf").c_str(), (d + "silero_vad.onnx").c_str(), e, 512); K = tinyasr_load_file((d + "kk-ky.tzf").c_str(), (d + "silero_vad.onnx").c_str(), e, 512); if (!R || !K) { puts(e); exit(1); } tinyasr_set_threads(R, th); tinyasr_set_threads(K, th); }
static void go(const std::vector<float> & x, const std::string & lang, const std::string & dict, const Out & o) {
    auto one = [&](const char * n, const char * l, int beam, const char * ph, float w) { char e[512]; double t = now(); auto * f = tinyasr_file_new(!strcmp(l, "kk") ? K : R, l, beam, e, 512); if (ph) tinyasr_file_set_phrases(f, ph, w); tinyasr_file_push(f, x.data(), x.size()); tinyasr_file_finish(f); std::string a; while (const char * j = tinyasr_file_next(f)) { if (!a.empty()) a += ","; a += j; } tinyasr_file_free(f); o(n, now() - t, "[" + a + "]"); };
    one("b4", lang.c_str(), 4, nullptr, 0); if (getenv("QUICK")) return; one("b10", lang.c_str(), 10, nullptr, 0); if (lang == "kk") one("asru", "ru", 4, nullptr, 0); if (lang == "ru") one("askk", "kk", 4, nullptr, 0);
    if (!dict.empty()) for (float w : {.6f, 1.f, 1.5f, 2.2f, 3.f}) { char n[20]; snprintf(n, 20, "dict%.1f", w); one(n, lang.c_str(), 5, dict.c_str(), w); }
}
#endif
int main(int c, char ** v) {
    std::string dir = std::string(v[2]) + "/"; int part = atoi(v[4]), all = atoi(v[5]); init(v[1], atoi(v[6])); std::ifstream f(dir + "list.tsv"); std::ofstream o(v[3]); std::string line; int k = 0; double T = 0, W = 0;
    while (std::getline(f, line)) { std::istringstream is(line); std::string id, lang, p; is >> id >> lang >> p; if (k++ % all != part) continue; auto x = wav(dir + p);
        std::string d = id.rfind("fleurs", 0) == 0 ? rd(dir + "dict-" + lang + ".txt") : ""; o << "{\"id\":\"" << id << "\",\"dur\":" << x.size() / 16000.; double first = -1;
        go(x, lang, d, [&](const char * n, double ms, const std::string & j) { if (first < 0) first = ms; o << ",\"" << n << "\":{\"ms\":" << (int) ms << ",\"r\":" << j << "}"; }); o << "}\n"; o.flush(); T += x.size() / 16000.; W += first / 1000; }
    printf("RES %s %.0f c звука, первый вариант %.0f c, %.3f с на секунду\n", v[1], T, W, W / T);
}
