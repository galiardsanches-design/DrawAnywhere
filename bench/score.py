"""Ошибки по словам и по буквам. score.py ref.tsv метка=вывод.tsv ..."""
import re, sys, unicodedata, collections
def norm(s):
    s = unicodedata.normalize('NFC', s.lower()).replace('ё', 'е')
    s = re.sub(r"[’'`]", '', s) if re.search('[a-z]', s) else s
    s = re.sub(r'(?<=\d)[\s\u00a0.,](?=\d{3}\b)', '', s)
    return re.sub(r'[\W_]+', ' ', s).split()
def dist(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]
ref = dict(l.rstrip('\n').split('\t', 1) for l in open(sys.argv[1], encoding='utf-8'))
for a in sys.argv[2:]:
    lab, f = a.split('=', 1); S = collections.defaultdict(lambda: [0] * 8)
    for l in open(f, encoding='utf-8', errors='replace'):
        p = l.rstrip('\n').split('\t'); r, h = norm(ref[p[0]]), norm(p[8]); s = S[p[0].split('_')[0]]
        s[0] += dist(r, h); s[1] += len(r); s[2] += dist(''.join(r), ''.join(h)); s[3] += len(''.join(r)); s[4] += p[1] == p[2]; s[5] += 1; s[6] += float(p[6]); s[7] += float(p[4]) * 1000
    print('RES', lab.ljust(34), ' | '.join(f'{k} WER {100*s[0]/s[1]:5.2f} CER {100*s[2]/s[3]:5.2f} lid {s[4]}/{s[5]} RTF {s[6]/s[7]:.2f}' for k, s in S.items()), flush=True)
