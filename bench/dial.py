"""Разговоры из живых фраз: одна фраза режется пополам по паузе или посередине, половины чередуются. dial.py make папка | score папка вывод"""
import csv, io, os, sys, tarfile, random, itertools, urllib.request
import numpy as np
if sys.argv[1] == 'make':
    import soundfile as sf; from scipy.signal import sosfilt, butter
    d = sys.argv[2]; os.makedirs(d, exist_ok=True); random.seed(3); rng = np.random.default_rng(3); B = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data/'; P = {}
    for cfg, lg in (('ru_ru', 'ru'), ('kk_kz', 'kk'), ('en_us', 'en')):
        g = {r[1]: r[-1] for r in csv.reader(io.StringIO(urllib.request.urlopen(B + cfg + '/test.tsv').read().decode()), delimiter='\t', quoting=csv.QUOTE_NONE)}
        with tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(B + cfg + '/audio/test.tar.gz').read())) as t:
            for m in t:
                if m.isfile() and m.name.endswith('.wav') and len(P.get(lg, [])) < 160:
                    x, sr = sf.read(io.BytesIO(t.extractfile(m).read()), dtype='float32'); P.setdefault(lg, []).append((x / (np.abs(x).max() + 1e-6) * .5, g.get(os.path.basename(m.name), '?')))
    def trim(x): e = np.convolve(x ** 2, np.ones(1600) / 1600, 'same'); k = np.where(e > e.max() * .003)[0]; return x[k[0]:k[-1]]
    n = 0; L = []
    for lg in ('ru', 'kk', 'ru', 'en', 'kk', 'ru'):
        for S in (1, 2, 2, 2, 3, 3):
            us = random.sample([p for p in P[lg] if len(p[0]) > 16000 * 8], S); parts = []
            for x, _ in us: x = trim(x); q = 3 if S < 3 else 2; parts.append([x[len(x) * i // q:len(x) * (i + 1) // q] for i in range(q)])
            out = []; ref = []; t = 0
            for r in range(len(parts[0])):
                for s in range(S): z = np.zeros(int(16000 * random.uniform(.05, .7)), 'float32'); out += [z]; t += len(z); x = parts[s][r]; ref.append((t / 16, (t + len(x)) / 16, s + 1)); out.append(x); t += len(x)
            y = np.concatenate(out + [np.zeros(8000, 'float32')]); 
            if n % 3 == 2: b = sosfilt(butter(2, [25, 400], 'bandpass', fs=16000, output='sos'), rng.standard_normal(len(y))); y = y + b / np.sqrt((b ** 2).mean()) * np.sqrt((y ** 2).mean()) / 10 ** .5
            i = f'{lg}{n}_{S}{"n" if n % 3 == 2 else ""}_{"".join(u[1][0] for u in us)}'; n += 1; sf.write(f'{d}/{i}.wav', np.clip(y, -1, 1), 16000, subtype='PCM_16'); L.append(i); open(f'{d}/{i}.ref', 'w').write('\n'.join('%d %d %d' % r for r in ref))
    open(d + '/list', 'w').write('\n'.join(L) + '\n')
else:
    E = T = 0; ok = 0; N = 0; ms = au = 0
    for l in open(sys.argv[3]):
        k = l.rstrip('\n').split('\t'); 
        if len(k) < 4: continue
        ref = [tuple(map(int, r.split())) for r in open(f'{sys.argv[2]}/{k[0]}.ref')]; hyp = [tuple(map(int, s.split(','))) for s in k[3].split()] if k[3] and not k[3].startswith('ERR') else []
        n = int(float(k[2]) * 100); R = np.zeros(n, int); H = np.zeros(n, int)
        for a, b, s in ref: R[a // 10:b // 10] = s
        for a, b, s in hyp: H[a // 10:b // 10] = s
        hs = sorted(set(H) - {0}); best = 0
        for p in itertools.permutations(range(1, 9), min(len(hs), 4)): best = max(best, sum(int(((R == q) & (H == h)).sum()) for h, q in zip(hs, p)))
        sp = int((R > 0).sum()); err = 1 - best / sp; real = [h for h in hs if (H == h).sum() > 50]; E += sp - best; T += sp; ok += len(real) == len(set(R) - {0}); N += 1; ms += float(k[1]); au += float(k[2]); print(k[0], 'людей', len(set(R) - {0}), 'нашёл', len(real), 'ошибка %.1f%%' % (100 * err))
    print('RES не тому человеку или мимо %.1f%% времени речи, число людей верно в %d из %d, %.3f с на секунду' % (100 * E / T, ok, N, ms / 1000 / au))
