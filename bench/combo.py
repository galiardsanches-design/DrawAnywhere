"""Обрезанное окно turbo с проверкой по быстрому тексту: если ответы расходятся сильнее порога, берём полный проход."""
import sys, collections
sys.argv, A = ['score.py', '/dev/null'], sys.argv
from score import norm, dist
rd = lambda f: {l.split('\t')[0]: l.rstrip('\n').split('\t') for l in open(f, encoding='utf-8', errors='replace')}
ref = dict(l.rstrip('\n').split('\t', 1) for l in open('d/ref.tsv', encoding='utf-8')); T, F = rd('o-tiny.tsv'), rd('o-full.tsv')
def show(lab, pick):
    S = collections.defaultdict(lambda: [0] * 5)
    for i in F:
        h, cost, back = pick(i); s = S[i.split('_')[0]]; r = norm(ref[i]); s[0] += dist(r, norm(h)); s[1] += len(r); s[2] += cost; s[3] += float(F[i][4]) * 1000; s[4] += back
    print('RES', lab.ljust(18), ' | '.join(f'{k} WER {100*s[0]/s[1]:5.2f} RTF {s[2]/s[3]:.2f} повторов {s[4]}' for k, s in S.items()), flush=True)
show('tiny', lambda i: (T[i][8], float(T[i][6]), 0)); show('full', lambda i: (F[i][8], float(F[i][6]), 0))
for m in (128, 384):
    Cc = rd(f'o-c{m}.tsv'); show(f'c{m}', lambda i: (Cc[i][8], float(Cc[i][6]), 0))
    for thr in (.15, .25, .4, .6):
        def pick(i):
            a, b = ''.join(norm(T[i][8])), ''.join(norm(Cc[i][8])); d = dist(a, b) / max(1, len(a)); c = float(Cc[i][6])
            return (Cc[i][8], c, 0) if d <= thr else (F[i][8], c + float(F[i][6]), 1)
        show(f'c{m} порог {thr}', pick)
