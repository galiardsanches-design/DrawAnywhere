// Söz: точный движок (GigaAM) и разделение голосов поверх transcribe.cpp
#include <jni.h>
#include <atomic>
#include <cstdlib>
#include <string>
#include <unistd.h>
#include <chrono>
#include "../../../../app/src/main/cpp/cores.h"
#include "transcribe/diarize.h"
extern "C" void transcribe_soz_blank(float);
static const float BLANK = 1.0f;   // цена молчания, см. soz_giga.inc
extern "C" const char * transcribe_soz_decode(transcribe_session *, const char *, float, int, int);
static std::atomic<bool> STOP{false};
static bool halted(void *) { return STOP.load(); }
static std::string str(JNIEnv * e, jstring s) { const char * c = e->GetStringUTFChars(s, nullptr); std::string o(c); e->ReleaseStringUTFChars(s, c); return o; }
static jbyteArray out(JNIEnv * e, const std::string & s) { jbyteArray a = e->NewByteArray(s.size()); e->SetByteArrayRegion(a, 0, s.size(), (const jbyte *) s.data()); return a; }
static double now() { return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
struct Asr { transcribe_model * m = nullptr; transcribe_session * s = nullptr; int thr = 4; };
struct Dia { transcribe_model * m = nullptr; transcribe_diarize_session * s = nullptr; };
static transcribe_model * open(const std::string & p) { transcribe_log_set(nullptr, nullptr); transcribe_model_load_params l; transcribe_model_load_params_init(&l); transcribe_model * m = nullptr; return transcribe_model_load_file(p.c_str(), &l, &m) ? nullptr : m; }
static bool session(Asr * a, int thr) { if (a->s) transcribe_session_free(a->s); a->s = nullptr; a->thr = thr; transcribe_session_params p; transcribe_session_params_init(&p); p.n_threads = std::abs(thr); if (transcribe_session_init(a->m, &p, &a->s)) return false; transcribe_set_abort_callback(a->s, halted, nullptr); return true; }
#define J(ret, name) extern "C" JNIEXPORT ret JNICALL Java_app_soz_Exact_##name
J(void, stop)(JNIEnv *, jobject, jboolean on) { STOP = on; }
J(jlong, load)(JNIEnv * e, jobject, jstring path, jint thr) { STOP = false; auto * a = new Asr; a->m = open(str(e, path)); if (!a->m || !session(a, thr ? thr : 4)) { if (a->m) transcribe_model_free(a->m); delete a; return 0; } transcribe_soz_blank(BLANK); return (jlong) a; }
J(void, free)(JNIEnv *, jobject, jlong h) { auto * a = (Asr *) h; transcribe_session_free(a->s); transcribe_model_free(a->m); delete a; }
static void run(Asr * a, const float * x, int n, const char * lang) { if (a->thr < 0) soz::pin_big(); else soz::unpin(); transcribe_run_params r; transcribe_run_params_init(&r); r.language = lang; transcribe_run(a->s, x, n, &r); }
// Сколько потоков быстрее именно здесь. Отрицательное число — только быстрые ядра
J(jint, tune)(JNIEnv *, jobject, jlong h) {
    auto * a = (Asr *) h; std::vector<float> x(16000 * 3); unsigned s = 1; for (auto & v : x) { s = s * 1103515245 + 12345; v = ((s >> 16) & 1023) / 5000.f - .1f; }
    const int big = soz::pin_big(); soz::unpin(); const int cpu = (int) sysconf(_SC_NPROCESSORS_ONLN); std::vector<int> t; if (big > 1) t.push_back(-big); for (int k : {4, 6, 8}) if (k <= cpu) t.push_back(k); if (t.empty()) t.push_back(std::max(1, cpu));
    int best = t[0]; double bt = 1e18; run(a, x.data(), x.size(), nullptr);
    for (int k : t) { if (!session(a, k)) continue; double q = now(); run(a, x.data(), x.size(), nullptr); q = now() - q; if (STOP) break; if (q < bt) { bt = q; best = k; } }
    session(a, best); soz::unpin(); return best;
}
J(jbyteArray, run)(JNIEnv * e, jobject, jlong h, jfloatArray w, jstring lang, jstring lex, jfloat bias, jboolean soft, jint beam, jint alts) {
    auto * a = (Asr *) h; const int n = e->GetArrayLength(w); std::vector<float> x(n); e->GetFloatArrayRegion(w, 0, n, x.data()); const std::string l = str(e, lang), d = str(e, lex);
    double t = now(); if (a->thr < 0) soz::pin_big(); else soz::unpin(); transcribe_run_params r; transcribe_run_params_init(&r); r.language = l.empty() ? nullptr : l.c_str(); const int c = transcribe_run(a->s, x.data(), n, &r);
    std::string o = c ? "{\"words\":[],\"alts\":[]" : std::string(transcribe_soz_decode(a->s, d.empty() || soft ? nullptr : d.c_str(), bias, beam, alts)); if (!c) o.pop_back();
    // Мягкий словарь: звук уже разобран, второй проход со словарём почти ничего не стоит, а что из него взять, решает приложение
    if (!c && soft && !d.empty()) { std::string l = transcribe_soz_decode(a->s, d.c_str(), bias, beam, 0); const size_t k = l.find("\"words\":"), z = l.rfind(",\"alts\""); if (k != std::string::npos && z != std::string::npos) o += ",\"lex\":" + l.substr(k + 8, z - k - 8); } soz::unpin();
    char q[64]; snprintf(q, sizeof q, ",\"code\":%d,\"ms\":%.0f}", c, now() - t); return out(e, o + q);
}
J(jlong, voices)(JNIEnv * e, jobject, jstring path, jint thr) { STOP = false; auto * d = new Dia; d->m = open(str(e, path)); transcribe_diarize_session_params p; transcribe_diarize_session_params_init(&p); p.n_threads = std::max(1, std::abs(thr)); if (!d->m || transcribe_diarize_session_init(d->m, &p, &d->s)) { if (d->m) transcribe_model_free(d->m); delete d; return 0; } transcribe_diarize_set_abort_callback(d->s, halted, nullptr); return (jlong) d; }
// Отрезки подряд: начало, конец в миллисекундах, номер говорящего
J(jintArray, split)(JNIEnv * e, jobject, jlong h, jfloatArray w) {
    auto * d = (Dia *) h; const int n = e->GetArrayLength(w); std::vector<float> x(n); e->GetFloatArrayRegion(w, 0, n, x.data()); if (transcribe_diarize_run(d->s, x.data(), n, nullptr)) return nullptr;
    std::vector<jint> o; for (int i = 0; i < transcribe_diarize_n_segments(d->s); i++) { transcribe_speaker_segment s{}; s.struct_size = sizeof s; transcribe_diarize_get_segment(d->s, i, &s); o.push_back((jint) s.t0_ms); o.push_back((jint) s.t1_ms); o.push_back(s.speaker_id); }
    jintArray r = e->NewIntArray(o.size()); e->SetIntArrayRegion(r, 0, o.size(), o.data()); return r;
}
J(void, quiet)(JNIEnv *, jobject, jlong h) { auto * d = (Dia *) h; transcribe_diarize_session_free(d->s); transcribe_model_free(d->m); delete d; }
