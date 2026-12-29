"""Другие фразы FLEURS, не из data2: проверка настроек на незнакомом. data3.py папка"""
import csv, io, json, os, re, sys, tarfile, urllib.request, urllib.parse, random
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
out = sys.argv[1]; os.makedirs(out, exist_ok=True); L, R, DICT = [], [], {'ru': set(), 'kk': set(), 'en': set()}; A = {}
random.seed(1); rng = np.random.default_rng(1)
def rd(raw):
    x, sr = sf.read(io.BytesIO(raw), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != 16000: g = np.gcd(sr, 16000); x = resample_poly(x, 16000 // g, sr // g).astype('float32')
    return x
def put(i, lg, x, text):
    A[i] = (x, lg, text); sf.write(f'{out}/{i}.wav', np.clip(x, -1, 1), 16000, subtype='PCM_16'); L.append(f'{i}\t{lg}\t{i}.wav'); R.append(f'{i}\t' + ' '.join(text.split()))
def get(u):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'python', **({'Authorization': 'Bearer ' + os.environ['HF_TOKEN']} if os.environ.get('HF_TOKEN') else {})}), timeout=300).read()
        except Exception as e:
            err = e; import time; time.sleep(8 * (k + 1) if '429' in str(e) else 2 * k)
            if '422' in str(e): print('   422', e.read()[:200], u[:200]); break
    raise err
B = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data/'
for cfg, lg, N, M in (('ru_ru', 'ru', 100, 240), ('en_us', 'en', 60, 240), ('kk_kz', 'kk', 100, 160)):
    seen, rows = set(), []
    for r in csv.reader(io.StringIO(get(B + cfg + '/test.tsv').decode()), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r[0] not in seen: seen.add(r[0]); rows.append(r)
    old = {r[1] for r in rows[::max(1, len(rows) // N)][:N]}; rows = [r for r in rows if r[1] not in old][:M]; want = {r[1]: r for r in rows}
    with tarfile.open(fileobj=io.BytesIO(get(B + cfg + '/audio/test.tar.gz'))) as t:
        for m in t:
            b = os.path.basename(m.name)
            if m.isfile() and b in want:
                x = rd(t.extractfile(m).read()); put(f'new-{lg}_{want[b][0]}', lg, x, want[b][2])
                z = sosfilt(butter(1, [60, 2500], 'bandpass', fs=16000, output='sos'), rng.standard_normal(len(x))); z = z / np.sqrt((z ** 2).mean()); y = x + z * np.sqrt((x ** 2).mean()) / 10 ** (5 / 20)
                put(f'newsnr5-{lg}_{want[b][0]}', lg, (y / max(1, np.abs(y).max() * 1.05)).astype('float32'), want[b][2])
    print(cfg, len(L), flush=True)
open(out + '/list.tsv', 'w').write('\n'.join(L) + '\n'); open(out + '/ref.tsv', 'w').write('\n'.join(R) + '\n')
