"""Склеивает живые записи на трёх языках в одну и прогоняет слой приложения: mix.py данные сколько"""
import os, sys, json, re, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, 'bench'); sys.argv, A = ['score.py', '/dev/null'], sys.argv
from score import norm, dist
D, N = A[1], int(A[2]); ref = dict(l.rstrip('\n').split('\t', 1) for l in open(D + '/ref.tsv', encoding='utf-8'))
by = {}
for l in open(D + '/list.tsv'):
    i, lg, p = l.split(); by.setdefault(i.split('_')[0], []).append((i, lg, p))
sil = np.zeros(int(16000 * .8), 'float32')
def go(order, mode, tune='', given=False):
    E = W = 0; ok = tot = 0; T = S = 0
    for k in range(N):
        us = [by[s][(k * 3 + j) % len(by[s])] for j, s in enumerate(order)]; x = []; t = 0; spans = []
        for i, lg, p in us:
            a = sf.read(f'{D}/{p}', dtype='float32')[0]; x += [a, sil]; spans.append((t, t + len(a) / 16000, lg)); t += (len(a) + len(sil)) / 16000
        sf.write('/tmp/m.wav', np.concatenate(x), 16000, subtype='PCM_16')
        o = subprocess.run(['./pipe', 'm', 'm/vad.bin', '/tmp/m.wav', mode, 'auto', '2'], capture_output=True, text=True, errors='replace', env=dict(os.environ, **({'TUNE': tune} if tune else {}))).stdout.splitlines()
        if mode == 'file':
            h = []
            for l in o[:-1]:
                m = re.match(r'\s*([\d.]+)–\s*([\d.]+) (\w\w) [\d.]+ ?(.*)', l); h.append(m[4]); c = (float(m[1]) + float(m[2])) / 2
                w = min(spans, key=lambda s: max(s[0] - c, c - s[1], 0)); d = float(m[2]) - float(m[1]); tot += d; ok += d * (w[2] == m[3])
                if w[2] != m[3] and not tune: print('   мимо', w[2], '->', m[3], l[:90])
        else: h = [json.loads(l[l.index('{'):] + ('' if l.rstrip().endswith('}') else '}'))['commit'] for l in o[:-1]]
        q = re.search(r'за ([\d.]+) c', o[-1]); T += float(q[1]); S += t
        r = norm(' '.join(ref[u[0]] for u in us)); h = norm(' '.join(h)); E += dist(r, h); W += len(r)
        
    print('RES', '+'.join(order), mode, tune, f'WER {100*E/W:.2f}', f'язык верен {100*ok/tot:.1f}% времени' if tot else '', f'RTF {T/S:.2f}', flush=True)
O = [['fleurs-ru', 'fleurs-kk', 'fleurs-ru', 'fleurs-kk'], ['fleurs-ru', 'fleurs-kk', 'fleurs-en']]
if A[3] == 'file':
    for o in O:
        for t in ('', '2.0,14,0.6,0.9,0.65,0.75,1.7', '3.5,14,0.6,0.9,0.65,0.75,1.7', '7,14,0.6,0.9,0.65,0.75,1.7', '2.5,14,0.5,0.7,0.65,0.75,1.7', '2.5,14,0.7,0.95,0.65,0.75,1.7', '1.5,14,0.5,0.8,0.65,0.75,1.7'): go(o, 'file', t)
else:
    for t in ('', '2.5,14,0.6,0.9,0.5,0.6,1.7', '2.5,14,0.6,0.9,0.65,0.75,1.2', '2.5,14,0.6,0.9,0.8,0.9,2.5'): go(O[int(A[4])], 'live', t)
