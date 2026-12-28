"""Речь для замеров: data.py N папка. Метка набора — начало id (fleurs/golos/far/ksc)."""
import csv, io, json, os, sys, tarfile, urllib.request, urllib.parse
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
N = int(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
L, R = [], []
def put(i, lg, raw, text):
    x, sr = sf.read(io.BytesIO(raw), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != 16000: g = np.gcd(sr, 16000); x = resample_poly(x, 16000 // g, sr // g)
    sf.write(f'{out}/{i}.wav', np.clip(x, -1, 1), 16000, subtype='PCM_16')
    L.append(f'{i}\t{lg}\t{i}.wav'); R.append(f'{i}\t' + ' '.join(text.split()))
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'python'}), timeout=300).read()
        except Exception as e: err = e
    raise err
B = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data/'
for cfg, lg in (('ru_ru', 'ru'), ('kk_kz', 'kk'), ('en_us', 'en')):
    seen, rows = set(), []
    for r in csv.reader(io.StringIO(get(B + cfg + '/test.tsv').decode()), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r[0] not in seen: seen.add(r[0]); rows.append(r)
    rows = rows[::max(1, len(rows) // N)][:N]; want = {r[1]: r for r in rows}
    with tarfile.open(fileobj=io.BytesIO(get(B + cfg + '/audio/test.tar.gz'))) as t:
        for m in t:
            b = os.path.basename(m.name)
            if m.isfile() and b in want: put(f'fleurs-{lg}_{want[b][0]}', lg, t.extractfile(m).read(), want[b][2])
    print(cfg, len(L), flush=True)
D = 'https://datasets-server.huggingface.co/'
def hub(name, lab, lg, tkey):
    try:
        q = urllib.parse.quote(name, safe='')
        sp = json.loads(get(f'{D}splits?dataset={q}'))['splits']; print(name, [(s['config'], s['split']) for s in sp])
        s = next((s for s in sp if s['split'] == 'test'), sp[-1])
        inf = json.loads(get(f"{D}size?dataset={q}&config={s['config']}")); tot = next(x['num_rows'] for x in inf['size']['splits'] if x['split'] == s['split'])
        n = 0
        for k in range(5):
            off = k * max(1, (tot - 20) // 5)
            j = json.loads(get(f"{D}rows?dataset={q}&config={s['config']}&split={s['split']}&offset={off}&length={N // 5}"))
            for r in j['rows']:
                r = r['row']; t = next((r[x] for x in tkey if r.get(x)), None); a = r.get('audio')
                if not t or not a: print('поля', list(r)); return
                a = a[0]['src'] if isinstance(a, list) else a['src']; put(f'{lab}-{lg}_{off + n}', lg, get(a), t); n += 1
        print(name, tot, n, flush=True)
    except Exception as e: print('НЕТ', name, repr(e)[:300], flush=True)
T = ['transcription', 'text', 'sentence', 'transcript', 'normalized_text', 'transcriptions']
hub('bond005/sberdevices_golos_10h_crowd', 'golos', 'ru', T)
hub('bond005/sberdevices_golos_100h_farfield', 'far', 'ru', T)
hub('Shirali/ISSAI_KSC_335RS_v_1_1', 'ksc', 'kk', T)
hub('farabi-lab/kazakh-stt', 'farabi', 'kk', T)
open(out + '/list.tsv', 'w').write('\n'.join(L) + '\n'); open(out + '/ref.tsv', 'w').write('\n'.join(R) + '\n')
