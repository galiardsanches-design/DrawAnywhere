#include <jni.h>
#include <algorithm>
#include <atomic>
#include <cmath>
#include <mutex>
#include <unistd.h>
#include "pipeline.h"

using namespace soz;
static Fast * F = nullptr;
static std::string VAD;
static std::mutex IM;
static std::atomic<bool> CANCEL{false};

static std::string str(JNIEnv * e, jstring s) { const char * c = e->GetStringUTFChars(s, nullptr); std::string o(c); e->ReleaseStringUTFChars(s, c); return o; }
// Через байты: NewStringUTF не переносит четырёхбайтные знаки
static jbyteArray out(JNIEnv * e, const std::string & s) { jbyteArray a = e->NewByteArray(s.size()); e->SetByteArrayRegion(a, 0, s.size(), (const jbyte *) s.data()); return a; }
static whisper_vad_context * vad() { auto p = whisper_vad_default_context_params(); p.n_threads = 1; p.use_gpu = false; return whisper_vad_init_from_file_with_params(VAD.c_str(), p); }

struct FileH { whisper_vad_context * v; FilePass * p; };
struct LiveH { whisper_vad_context * v; Live * p; };
static const char * CAND = "ru,kk,en";

#define J(ret, name) extern "C" JNIEXPORT ret JNICALL Java_app_soz_Native_##name
J(jstring, init)(JNIEnv * e, jobject, jstring dir) {
    std::lock_guard<std::mutex> g(IM);
    if (F) return nullptr;
    whisper_log_set([](ggml_log_level, const char *, void *) {}, nullptr);
    const std::string d = str(e, dir); VAD = d + "/vad.bin";
    int big = pin_big(); unpin();
    auto * f = new Fast();
    if (!f->init(d, big > 0 ? std::min(big, 4) : 2)) { std::string x = f->err; delete f; return e->NewStringUTF(x.empty() ? "init" : x.c_str()); }
    F = f; return nullptr;
}
J(void, pin)(JNIEnv *, jobject) { pin_big(); }
J(jstring, error)(JNIEnv * e, jobject) { std::string s = F ? F->err : "нет моделей"; if (F) F->err.clear(); return e->NewStringUTF(s.c_str()); }
J(void, warm)(JNIEnv * e, jobject, jstring lang) { if (F) F->get(str(e, lang)); }

J(jlong, fileNew)(JNIEnv * e, jobject, jstring mode, jstring lex, jfloat bias) { if (!F) return 0; auto * h = new FileH; h->v = vad(); if (!h->v) { delete h; return 0; } h->p = new FilePass(*F, h->v, str(e, mode), CAND); h->p->lex = str(e, lex); h->p->bias = bias; return (jlong) h; }
J(jbyteArray, filePush)(JNIEnv * e, jobject, jlong x, jfloatArray a, jint n) {
    auto * h = (FileH *) x; std::vector<float> b(n); e->GetFloatArrayRegion(a, 0, n, b.data()); h->p->push(b.data(), n); return out(e, h->p->events()); }
J(jbyteArray, fileFinish)(JNIEnv * e, jobject, jlong x) { auto * h = (FileH *) x; h->p->finish(); return out(e, h->p->events()); }
J(void, fileFree)(JNIEnv *, jobject, jlong x) { auto * h = (FileH *) x; delete h->p; whisper_vad_free(h->v); delete h; }

J(jlong, liveNew)(JNIEnv * e, jobject, jstring mode, jstring first, jboolean low, jstring lex, jfloat bias, jboolean soft) { if (!F) return 0; auto * h = new LiveH; h->v = vad(); if (!h->v) { delete h; return 0; } h->p = new Live(*F, h->v, str(e, mode), CAND, str(e, first), low, soft ? "" : str(e, lex), bias); if (soft) { h->p->soft = str(e, lex); h->p->soft_bias = bias; } return (jlong) h; }
J(jbyteArray, livePush)(JNIEnv * e, jobject, jlong x, jfloatArray a, jint n) {
    auto * h = (LiveH *) x; std::vector<float> b(n); e->GetFloatArrayRegion(a, 0, n, b.data()); h->p->push(b.data(), n); return out(e, h->p->events()); }
J(jbyteArray, liveFinish)(JNIEnv * e, jobject, jlong x) { auto * h = (LiveH *) x; h->p->finish(); return out(e, h->p->events()); }
J(void, liveFree)(JNIEnv *, jobject, jlong x) { auto * h = (LiveH *) x; delete h->p; whisper_vad_free(h->v); delete h; }

// Отрезок записи ещё раз, со словарём
J(jbyteArray, phrase)(JNIEnv * e, jobject, jstring lang, jfloatArray a, jstring lex, jfloat bias) {
    if (!F) return out(e, "[]"); const int n = e->GetArrayLength(a); std::vector<float> x(n); e->GetFloatArrayRegion(a, 0, n, x.data()); Gain g; const float * y = g.run(x.data(), n); std::string o = "["; char b[32];
    for (auto & w : F->once(str(e, lang), y, n, 5, str(e, lex), bias)) { snprintf(b, sizeof b, "\",%.3f]", w.p); o += (o.size() > 1 ? ",[\"" : "[\"") + esc(w.t) + b; } return out(e, o + "]"); }

J(jlong, rsNew)(JNIEnv *, jobject, jint rate, jint ch) { return (jlong) new Resampler(rate, ch); }
J(jfloatArray, rsPush)(JNIEnv * e, jobject, jlong x, jshortArray a, jint n) {
    auto * r = (Resampler *) x; std::vector<short> b(n); if (n) e->GetShortArrayRegion(a, 0, n, b.data());
    std::vector<float> o; if (n) r->push(b.data(), n / r->ch, o); else r->finish(o);
    jfloatArray f = e->NewFloatArray(o.size()); e->SetFloatArrayRegion(f, 0, o.size(), o.data()); return f; }
J(void, rsFree)(JNIEnv *, jobject, jlong x) { delete (Resampler *) x; }

J(jlong, wLoad)(JNIEnv * e, jobject, jstring path) { CANCEL = false; return (jlong) load(str(e, path), true); }
J(void, wFree)(JNIEnv *, jobject, jlong x) { whisper_free((whisper_context *) x); }
J(void, wCancel)(JNIEnv *, jobject, jboolean on) { CANCEL = on; }
// Замер на самом телефоне: сколько потоков быстрее. Отрицательное число — только быстрые ядра
J(jint, wTune)(JNIEnv *, jobject, jlong x) {
    auto * c = (whisper_context *) x; std::vector<float> n(16000 * 4); unsigned s = 1;
    for (auto & v : n) { s = s * 1103515245 + 12345; v = ((s >> 16) & 1023) / 5000.f - 0.1f; }
    if (whisper_pcm_to_mel(c, n.data(), n.size(), 4) != 0) return 4;
    whisper_soz_prepare(c, 192, false);
    int big = pin_big(); unpin();
    const int cpu = (int) sysconf(_SC_NPROCESSORS_ONLN);
    std::vector<int> t; if (big > 1) t.push_back(-big); for (int k : {4, 6, 8}) if (k <= cpu) t.push_back(k); if (t.empty()) t.push_back(std::max(1, cpu));
    int best = t[0]; double bt = 1e18;
    for (int k : t) { if (k < 0) pin_big(); else unpin(); double a = now_ms(); whisper_encode(c, 0, std::abs(k)); double d = now_ms() - a; if (CANCEL) break; if (d < bt) { bt = d; best = k; } }
    unpin(); return best;
}
J(jbyteArray, wRun)(JNIEnv * e, jobject, jlong x, jfloatArray a, jstring lang, jint threads, jint ctx, jint beam) {
    const int n = e->GetArrayLength(a); std::vector<float> b(n); e->GetFloatArrayRegion(a, 0, n, b.data());
    Opts o; o.threads = std::abs(threads); o.ctx_margin = ctx; o.beam = beam; o.cancel = &CANCEL;
    const std::string l = str(e, lang); if (l == "auto") o.langs = {"ru", "kk", "en"}; else o.langs = {l};
    if (threads < 0) pin_big(); else unpin();
    double t = now_ms(); Result r = run((whisper_context *) x, b.data(), n, o); t = now_ms() - t; unpin();
    if (is_phantom(r.text)) { r.text.clear(); r.segs.clear(); r.words.clear(); }
    char q[200]; snprintf(q, sizeof q, "{\"code\":%d,\"lang\":\"%s\",\"p\":%.2f,\"ms\":%.0f,\"text\":\"", r.code, r.lang.c_str(), r.avg_p, t);
    std::string js = q + esc(r.text) + "\",\"words\":[";
    for (size_t i = 0; i < r.words.size(); i++) { snprintf(q, sizeof q, "\",%.3f]", r.words[i].p); js += (i ? ",[\"" : "[\"") + esc(r.words[i].t) + q; }
    return out(e, js + "]}");
}
