#!/usr/bin/env python3
"""Маленькая правка TinyASR (39021c5): у каждого слова есть уверенность ("p"), а словарь можно передать готовым списком."""
import re, sys
root = sys.argv[1]
def sub(path, old, new, n=1):
    s = open(root + path, encoding='utf-8').read()
    if new in s: return
    assert s.count(old) == n, (path, old, s.count(old))
    open(root + path, 'w', encoding='utf-8').write(s.replace(old, new))
# Уверенность слова: самая слабая из его частей, знаки препинания не считаются
sub('/src/text.rs', '                last.lp = k.logp;\n', '                if p.chars().any(char::is_alphanumeric) { last.lp = last.lp.min(k.logp); }\n')
sub('/src/lib.rs', '    pub end: f32,\n    pub join: bool,\n}', '    pub end: f32,\n    pub join: bool,\n    /// Söz: probability of the weakest piece\n    pub p: f32,\n}')
for f in ('file', 'session'):
    sub(f'/src/{f}.rs', 'ws.into_iter().zip(sp).map(|(w, (start, end))| Word { text: show_quotes(w.w, &self.m.asr.langs[self.lang]), start, end, join: w.join })',
        'ws.into_iter().zip(sp).map(|(w, (start, end))| Word { p: exp32(w.lp), text: show_quotes(w.w, &self.m.asr.langs[self.lang]), start, end, join: w.join })')
    s = open(root + f'/src/{f}.rs', encoding='utf-8').read()
    if 'fn exp32' not in s: open(root + f'/src/{f}.rs', 'a', encoding='utf-8').write('\nfn exp32(x: f32) -> f32 { x.min(0.0).exp() }\n')
sub('/src/session.rs', "Word { text: \"\\0\".into(), start: 0.0, end: 0.0, join: false }", "Word { p: 1.0, text: \"\\0\".into(), start: 0.0, end: 0.0, join: false }")
s = open(root + '/src/tinypar.rs', encoding='utf-8').read()
if 'p: 1.0, text' not in s and 'p: 1.0,\n' not in s:
    s = s.replace('out.push(Word {\n', 'out.push(Word {\n                    p: 1.0,\n').replace('Word { text: String::from(w)', 'Word { p: 1.0, text: String::from(w)')
    open(root + '/src/tinypar.rs', 'w', encoding='utf-8').write(s)
sub('/src/ffi.rs', '        push_fixed(o, w.end, 2);\n        o.push_str(if w.join', '        push_fixed(o, w.end, 2);\n        o.push_str(",\\"p\\":");\n        push_fixed(o, w.p, 3);\n        o.push_str(if w.join')
sub('/src/ffi.rs', 'vec![Word { text: "hi', 'vec![Word { p: 1.0, text: "hi')
sub('/src/context.rs', 'phrases.iter().take(MAX_PHRASES * 2)', 'phrases.iter().take(2000)')
# Уверенность без учёта «пока молчу»: луч может ставить слово на кадр позже, и тогда обычная вероятность обманчиво мала
sub('/src/model.rs', 'nh.toks.push(Token { id, frame: i as u32, logp: lt[k] });', 'let b0 = ids.iter().position(|&x| x == 0).map_or(-99.0, |q| lt[q]);\n                            nh.toks.push(Token { id, frame: i as u32, logp: lt[k] - (1.0 - exp(b0)).max(1e-6).ln() });')
sub('/src/model.rs', 'cand.insert(pos, (score, hi, k, v - lse));', 'let b0 = ids.iter().position(|&x| x == 0).map_or(-99.0, |q| logit[q] - lse);\n                        cand.insert(pos, (score, hi, k, v - lse - (1.0 - exp(b0)).max(1e-6).ln()));')
# Штраф за молчание: на живой речи луч слишком охотно выбирает «ничего не сказано» и теряет слова
sub('/src/model.rs', '                    if let Some(cg) = ctx {\n                        let id = ids[k];\n                        if id != 0 {', '                    if ids[k] == 0 { score -= blank_cost(); }\n                    if let Some(cg) = ctx {\n                        let id = ids[k];\n                        if id != 0 {')
sub('/src/model.rs', '                            if id != 0 { val + cg.delta(hy.ctx, id) } else { val }\n                        } else {\n                            val\n                        };', '                            if id != 0 { val + cg.delta(hy.ctx, id) } else { val - blank_cost() }\n                        } else if ids[idx] == 0 {\n                            val - blank_cost()\n                        } else {\n                            val\n                        };')
s = open(root + '/src/model.rs', encoding='utf-8').read()
if 'fn blank_cost' not in s: open(root + '/src/model.rs', 'a', encoding='utf-8').write('''
/// Söz: how much choosing "nothing said" costs in beam search
static BLANK: core::sync::atomic::AtomicU32 = core::sync::atomic::AtomicU32::new(0);
#[inline(always)]
fn blank_cost() -> f32 { f32::from_bits(BLANK.load(core::sync::atomic::Ordering::Relaxed)) }
pub fn set_blank_cost(x: f32) { BLANK.store(x.to_bits(), core::sync::atomic::Ordering::Relaxed) }
''')
F = '''
/// Söz: explicit words and phrases, one per line. NULL or empty clears.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn tinyasr_%s_set_phrases(f: *mut %s, lines: *const c_char, score: f32) {
    // SAFETY: f is null or came from tinyasr_%s_new; lines is null or NUL-terminated UTF-8.
    let Some(f) = (unsafe { f.as_mut() }) else { return; };
    let l: Vec<&str> = unsafe { text(lines) }.lines().map(str::trim).filter(|s| !s.is_empty()).collect();
    f.%s.set_context_phrases(&l, score);
}
'''
s = open(root + '/src/ffi.rs', encoding='utf-8').read()
if 'set_phrases' not in s:
    m = re.search(r'pub unsafe extern "C" fn tinyasr_session_set_context\(\s*(\w+): \*mut (\w+)', s); body = s[m.end():m.end() + 900]; fld = re.search(r'\b' + m[1] + r'\.(\w+)\.set_context\(', body)[1]
    k = s.index('#[cfg(test)]') if '#[cfg(test)]' in s else len(s)
    s = s[:k] + '\n/// Söz\n#[unsafe(no_mangle)]\npub extern "C" fn tinyasr_soz_blank(x: f32) { crate::model::set_blank_cost(x) }\n' + F % ('file', 'CFile', 'file', 'f') + F % ('session', m[2], 'session', fld) + s[k:]
    open(root + '/src/ffi.rs', 'w', encoding='utf-8').write(s)
sub('/include/tinyasr.h', 'void tinyasr_file_free(tinyasr_file *f);', 'void tinyasr_file_free(tinyasr_file *f);\n/* Söz: explicit words and phrases, one per line */\nvoid tinyasr_file_set_phrases(tinyasr_file *f, const char *lines, float score);\nvoid tinyasr_soz_blank(float cost);\nvoid tinyasr_session_set_phrases(tinyasr_session *s, const char *lines, float score);')
print('TinyASR: правка на месте')
