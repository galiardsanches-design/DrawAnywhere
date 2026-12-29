// diar <модель> <папка> потоки: по каждому wav печатает отрезки говорящих
#include "transcribe/diarize.h"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
static std::vector<float> wav(const std::string & p) { std::ifstream f(p, std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {}); size_t d = s.find("data"); std::vector<float> o; const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; o.resize(n); for (size_t i = 0; i < n; i++) o[i] = x[i] / 32768.f; return o; }
int main(int, char ** v) {
    transcribe_log_set(nullptr, nullptr); transcribe_model_load_params lp; transcribe_model_load_params_init(&lp); transcribe_model * M; int e = transcribe_model_load_file(v[1], &lp, &M); if (e) { puts(transcribe_status_string(e)); return 1; }
    transcribe_diarize_session_params sp; transcribe_diarize_session_params_init(&sp); sp.n_threads = atoi(v[3]); transcribe_diarize_session * S; e = transcribe_diarize_session_init(M, &sp, &S); if (e) { puts(transcribe_status_string(e)); return 1; }
    std::ifstream f(std::string(v[2]) + "/list"); std::string l; while (std::getline(f, l)) { auto x = wav(std::string(v[2]) + "/" + l + ".wav"); auto t = std::chrono::steady_clock::now(); e = transcribe_diarize_run(S, x.data(), x.size(), nullptr);
        double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count(); printf("%s\t%.0f\t%.2f\t", l.c_str(), ms, x.size() / 16000.); if (e) printf("ERR%d", e);
        for (int i = 0; i < transcribe_diarize_n_segments(S); i++) { transcribe_speaker_segment s{}; s.struct_size = sizeof s; transcribe_diarize_get_segment(S, i, &s); printf("%s%lld,%lld,%d", i ? " " : "", (long long) s.t0_ms, (long long) s.t1_ms, s.speaker_id); } puts(""); }
}
