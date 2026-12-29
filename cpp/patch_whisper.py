#!/usr/bin/env python3
"""Маленькая правка whisper.cpp v1.9.6: язык определяется по тому же проходу кодировщика,
по которому потом идёт расшифровка (иначе кодировщик, самая долгая часть, работает дважды)."""
import sys
root = sys.argv[1]
def sub(path, old, new):
    s = open(path, encoding='utf-8').read()
    if new in s: return
    assert s.count(old) == 1, (path, old, s.count(old))
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))
h, c = root + '/include/whisper.h', root + '/src/whisper.cpp'
sub(h, '    WHISPER_API int whisper_full_with_state(',
       '    // Söz: длина окна кодировщика до определения языка и повтор готового прохода\n'
       '    WHISPER_API void whisper_soz_prepare(struct whisper_context * ctx, int audio_ctx, bool reuse_encoded);\n\n'
       '    WHISPER_API int whisper_full_with_state(')
sub(c, '    int32_t exp_n_audio_ctx = 0; // 0 - use default',
       '    int32_t exp_n_audio_ctx = 0; // 0 - use default\n    bool soz_reuse_encoded = false;')
sub(c, 'int whisper_full_with_state(\n        struct whisper_context * ctx,',
       'void whisper_soz_prepare(struct whisper_context * ctx, int audio_ctx, bool reuse_encoded) {\n'
       '    ctx->state->exp_n_audio_ctx = audio_ctx;\n    ctx->state->soz_reuse_encoded = reuse_encoded;\n}\n\n'
       'int whisper_full_with_state(\n        struct whisper_context * ctx,')
sub(c, '        if (!whisper_encode_internal(*ctx, *state, seek, params.n_threads, params.abort_callback, params.abort_callback_user_data)) {\n            WHISPER_LOG_ERROR("%s: failed to encode\\n", __func__);\n            return -6;',
       '        if (state->soz_reuse_encoded) {\n            state->soz_reuse_encoded = false;\n        } else\n'
       '        if (!whisper_encode_internal(*ctx, *state, seek, params.n_threads, params.abort_callback, params.abort_callback_user_data)) {\n            WHISPER_LOG_ERROR("%s: failed to encode\\n", __func__);\n            return -6;')
print('whisper.cpp: правка на месте')
