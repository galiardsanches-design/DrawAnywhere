// Söz: языковая модель оценивает, какое из услышанных слов лучше подходит к фразе
#include <jni.h>
#include <cstdlib>
#include "../../../../app/src/main/cpp/cores.h"
#include "llm.h"
static soz::Llm * L = nullptr;
// Через байты: GetStringUTFChars отдаёт четырёхбайтные знаки по-своему
static std::string str(JNIEnv * e, jbyteArray a) { std::string s(e->GetArrayLength(a), 0); e->GetByteArrayRegion(a, 0, s.size(), (jbyte *) s.data()); return s; }
#define J(ret, name) extern "C" JNIEXPORT ret JNICALL Java_app_soz_Llm_##name
J(jboolean, load)(JNIEnv * e, jobject, jbyteArray path, jint thr) { delete L; L = new soz::Llm(); if (L->load(str(e, path), std::max(1, std::abs(thr)), 1024)) return true; delete L; L = nullptr; return false; }
J(jfloatArray, score)(JNIEnv * e, jobject, jbyteArray left, jobjectArray c, jbyteArray right, jboolean big) {
    if (!L) return nullptr; std::vector<std::string> v; for (int i = 0; i < e->GetArrayLength(c); i++) v.push_back(str(e, (jbyteArray) e->GetObjectArrayElement(c, i)));
    if (big) soz::pin_big(); auto r = L->score(str(e, left), v, str(e, right)); soz::unpin(); if (r.size() != v.size()) return nullptr;
    jfloatArray f = e->NewFloatArray(r.size()); e->SetFloatArrayRegion(f, 0, r.size(), r.data()); return f;
}
J(void, stop)(JNIEnv *, jobject) { if (L) L->stop = true; }
J(void, free)(JNIEnv *, jobject) { delete L; L = nullptr; }
