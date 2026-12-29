// ex <модель> <wav> [модель голосов] — библиотека точного движка из APK на настоящем ARM
#include <cstdio>
#include <cstdlib>
#include <chrono>
#include <fstream>
#include <string>
#include <vector>
#include "transcribe.h"
#include "transcribe/diarize.h"
extern "C" const char * transcribe_soz_decode(transcribe_session *, const char *, float, int, int);
static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
static transcribe_model * open(const char * p) { transcribe_model_load_params l; transcribe_model_load_params_init(&l); transcribe_model * m = nullptr; int e = transcribe_model_load_file(p, &l, &m); if (e) { puts(transcribe_status_string(e)); exit(1); } return m; }
int main(int c, char ** v) {
    transcribe_log_set(nullptr, nullptr); std::ifstream f(v[2], std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {}); size_t d = s.find("data"); const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2; std::vector<float> p(n); for (size_t i = 0; i < n; i++) p[i] = x[i] / 32768.f;
    { auto * m = open(v[1]); transcribe_session_params sp; transcribe_session_params_init(&sp); sp.n_threads = 4; transcribe_session * S; if (transcribe_session_init(m, &sp, &S)) return 1;
      for (size_t a = 0; a < n; a += 16000 * 22) { size_t k = std::min<size_t>(16000 * 22, n - a); transcribe_run_params r; transcribe_run_params_init(&r); double t = now(); int e = transcribe_run(S, p.data() + a, k, &r); printf("%d %.2f c на %.1f c: %s\n", e, now() - t, k / 16000., transcribe_soz_decode(S, "Камри\nавтодром", 1.5f, 4, 2)); }
      transcribe_session_free(S); transcribe_model_free(m); }
    if (c > 3) { auto * m = open(v[3]); transcribe_diarize_session_params q; transcribe_diarize_session_params_init(&q); q.n_threads = 4; transcribe_diarize_session * S; if (transcribe_diarize_session_init(m, &q, &S)) return 1; double t = now(); int e = transcribe_diarize_run(S, p.data(), n, nullptr); printf("голоса %d %.2f c\n", e, now() - t);
      for (int i = 0; i < transcribe_diarize_n_segments(S); i++) { transcribe_speaker_segment g{}; g.struct_size = sizeof g; transcribe_diarize_get_segment(S, i, &g); printf("  %.1f–%.1f %d\n", g.t0_ms / 1000., g.t1_ms / 1000., g.speaker_id); } }
}
