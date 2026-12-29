"""mkjobs.py ref.tsv выход.tsv meta.json замеры.jsonl… — сомнительные слова точного движка и другие его прочтения того же места"""
import json, re, sys, unicodedata
def norm(s): s = unicodedata.normalize('NFC', s.lower()).replace('ё', 'е'); s = re.sub(r"[’'`]", '', s) if re.search('[a-z]', s) else s; s = re.sub(r'(?<=\d)[\s\u00a0.,](?=\d{3}\b)', '', s); return re.sub(r'[\W_]+', ' ', s).split()
nn = lambda s: ''.join(norm(s))
def ops(a, b):
    n, m = len(a), len(b); d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): d[i][0] = i
    for j in range(m + 1): d[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1): d[i][j] = min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] != b[j-1]))
    o = []; i, j = n, m
    while i or j:
        if i and j and d[i][j] == d[i-1][j-1] + (a[i-1] != b[j-1]): i -= 1; j -= 1; o.append((i, j))
        elif i and d[i][j] == d[i-1][j] + 1: i -= 1; o.append((i, -1))
        else: j -= 1; o.append((-1, j))
    return o[::-1]
ref = dict((l.rstrip('\n') + '\t').split('\t')[:2] for l in open(sys.argv[1], encoding='utf-8')); J, M, tot, err = [], [], 0, 0
cl = lambda s: re.sub(r'[\t|\n]', ' ', s); strip = lambda z: re.sub(r'^\W+|\W+$', '', z)
for f in sys.argv[4:]:
    for l in open(f, encoding='utf-8', errors='replace'):
        j = json.loads(l); i = j['id']
        if j['dur'] > 24 or 'b4' not in j: continue
        q = j['b4']['r']; w = [x for x in q['words'] if norm(x['t'])]; a = [nn(x['t']) for x in w]; r = norm(ref[i]); g = {x: y for x, y in ops(a, r) if x >= 0}; e = sum(x < 0 or y < 0 or a[x] != r[y] for x, y in ops(a, r)); err += e; tot += len(r)
        alts = []
        for z in q.get('alts', []): t = [x['t'] for x in z['words'] if norm(x['t'])]; alts.append((z['d'], t, {x: y for x, y in ops(a, [nn(x) for x in t]) if x >= 0}))
        for x, v in enumerate(w):
            c = {}
            for d, t, m in alts:
                y = m.get(x, -1)
                if y >= 0 and nn(t[y]) != a[x]: k = nn(t[y]); c[k] = max(c.get(k, (-99, ''))[0], d), t[y]
            if not c: continue
            s = v['t']; pre = re.match(r'^\W*', s)[0]; post = re.search(r'\W*$', s)[0]; C = [s] + [pre + strip(t) + post for _, t in c.values()]; sp = ' ' if x else ''
            y = g[x]; k = f'{i}:{x}'; M.append(dict(id=k, cur=a[x], ref=r[y] if y >= 0 else '', cands=C, d=[0] + [d for d, _ in c.values()], p=v['p']))
            rt = ' '.join(z['t'] for z in w[x+1:]); J.append('score\t' + k + '\t' + cl(' '.join(z['t'] for z in w[:x])) + '\t' + '|'.join(sp + cl(z) for z in C) + '\t' + (' ' + cl(rt) if rt else ''))
open(sys.argv[2], 'w').write('\n'.join(J) + '\n'); json.dump(M, open(sys.argv[3], 'w'), ensure_ascii=False); print('RES заданий', len(J), 'слов', tot, 'ошибок', err)
