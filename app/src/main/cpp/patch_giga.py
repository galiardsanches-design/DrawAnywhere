#!/usr/bin/env python3
"""transcribe.cpp 0.6.0: к модели GigaAM добавлен поиск по лучу со словарём (soz_giga.inc) и вход для него в C."""
import os, shutil, sys
root = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); G = root + '/src/arch/gigaam/'
def sub(path, old, new):
    s = open(path, encoding='utf-8').read()
    if new in s: return
    assert s.count(old) == 1, (path, old, s.count(old))
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))
for f in ('soz_giga.inc', 'soz_bias.h'): shutil.copy(here + '/' + f, G + f)
sub(G + 'decoder.cpp', '#include <vector>\n\nnamespace transcribe::gigaam {', '#include <vector>\n#include <cctype>\n#include <memory>\n#include <string>\n#include "soz_bias.h"\n#include "transcribe-tokenizer.h"\n\nnamespace transcribe::gigaam {')
s = open(G + 'decoder.cpp', encoding='utf-8').read()
if 'soz_giga.inc' not in s:
    k = s.rindex('}  // namespace transcribe::gigaam'); open(G + 'decoder.cpp', 'w', encoding='utf-8').write(s[:k] + '#include "soz_giga.inc"\n' + s[k:])
sub(G + 'decoder.h', '#include <vector>\n', '#include <vector>\n#include <string>\n')
sub(G + 'decoder.h', 'namespace transcribe::gigaam {\n', 'namespace transcribe { class Tokenizer; }\nnamespace transcribe::gigaam {\n')
s = open(G + 'decoder.h', encoding='utf-8').read()
if 'soz_decode' not in s:
    k = s.rindex('}  // namespace transcribe::gigaam')
    open(G + 'decoder.h', 'w', encoding='utf-8').write(s[:k] + 'std::string soz_decode(const HostDecoderWeights & host, const GigaamHParams & hp, const transcribe::Tokenizer & tk, const float * encoded, int T, const char * phrases, float bias, int beam, int n_alts);\nextern float soz_blank_cost;\n' + s[k:])
s = open(G + 'model.cpp', encoding='utf-8').read()
if 'transcribe_soz_decode' not in s:
    open(G + 'model.cpp', 'a', encoding='utf-8').write('''
extern "C" TRANSCRIBE_API void transcribe_soz_blank(float x) { transcribe::gigaam::soz_blank_cost = x; }
// Söz: ещё один проход декодера по уже закодированному звуку последнего transcribe_run. JSON живёт до следующего вызова
extern "C" TRANSCRIBE_API const char * transcribe_soz_decode(transcribe_session * s, const char * phrases, float bias, int beam, int n_alts) {
    using namespace transcribe::gigaam; static std::string out; auto * g = static_cast<GigaamSession *>(s); auto * m = static_cast<GigaamModel *>(g->model);
    const int D = m->hparams.enc_d_model; const int T = static_cast<int>(g->enc_host.size() / D);
    out = soz_decode(m->host_decoder, m->hparams, m->tok, g->enc_host.data(), T, phrases, bias, beam, n_alts); return out.c_str();
}
''')
print('transcribe.cpp: правка на месте')
sub(root + '/src/CMakeLists.txt', '$<BUILD_INTERFACE:${CMAKE_SOURCE_DIR}/include>', '$<BUILD_INTERFACE:${PROJECT_SOURCE_DIR}/include>')
