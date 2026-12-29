"""Речь для второго круга замеров. data2.py папка"""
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
B = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data/'; bab = []
for cfg, lg, N in (('ru_ru', 'ru', 100), ('kk_kz', 'kk', 100), ('en_us', 'en', 60), ('es_419', 'es', 12)):
    seen, rows = set(), []
    for r in csv.reader(io.StringIO(get(B + cfg + '/test.tsv').decode()), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r[0] not in seen: seen.add(r[0]); rows.append(r)
    rows = rows[::max(1, len(rows) // N)][:N]; want = {r[1]: r for r in rows}
    with tarfile.open(fileobj=io.BytesIO(get(B + cfg + '/audio/test.tar.gz'))) as t:
        for m in t:
            b = os.path.basename(m.name)
            if m.isfile() and b in want:
                x = rd(t.extractfile(m).read())
                if lg == 'es': bab.append(x); continue
                put(f'fleurs-{lg}_{want[b][0]}', lg, x, want[b][2])
                w = want[b][2].split()
                for q, v in zip(w, w[1:]):
                    v = v.strip('.,!?:;«»"()“”'); 
                    if len(v) > 3 and v[0].isupper() and v[1:].islower() and q[-1] not in '.!?:': DICT[lg].add(v)
    print(cfg, len(L), flush=True)
D = 'https://datasets-server.huggingface.co/'
def hub(name, lab, lg, N, tkey=('transcription', 'text', 'sentence', 'transcript', 'normalized_text', 'transcriptions', 'reference', 'verbatim', 'transcript_verbatim', 'ref'), split='test', raw=False):
    try:
        q = urllib.parse.quote(name, safe=''); sp = json.loads(get(f'{D}splits?dataset={q}'))['splits']; print(name, [(s['config'], s['split']) for s in sp][:12])
        s = next((s for s in sp if s['split'] == split), sp[-1]); inf = json.loads(get(f"{D}size?dataset={q}&config={urllib.parse.quote(s['config'])}")); tot = next(x['num_rows'] for x in inf['size']['splits'] if x['split'] == s['split'])
        n = 0; res = []; k = 0; step = min(10, N)
        for off in [int(i * max(0, tot - step) / max(1, N // step - 1)) for i in range(max(1, N // step))]:
            j = json.loads(get(f"{D}rows?dataset={q}&config={urllib.parse.quote(s['config'])}&split={s['split']}&offset={off}&length={step}"))
            for r in j['rows']:
                r = r['row']; t = next((r[x] for x in tkey if r.get(x)), None); a = next((r[x] for x in ('audio', 'file', 'wav', 'speech') if r.get(x)), None)
                if k == 0: print('  поля', {x: str(v)[:60] for x, v in r.items()}); k = 1
                if not a or (not t and not raw): return res
                a = a[0]['src'] if isinstance(a, list) else a['src']; x = rd(get(a))
                if raw: res.append((r, x)); continue
                if 1 < len(x) / 16000 < 60: put(f'{lab}-{lg}_{off + n}', lg, x, t); n += 1
        print(name, tot, n, flush=True); return res
    except Exception as e: print('НЕТ', name, repr(e)[:300], flush=True); return []
hub('bond005/sberdevices_golos_10h_crowd', 'golos', 'ru', 50); hub('bond005/sberdevices_golos_100h_farfield', 'far', 'ru', 60)
hub('bond005/podlodka_speech', 'podlodka', 'ru', 40); hub('bond005/sova_rudevices', 'sova', 'ru', 60)
hub('Shirali/ISSAI_KSC_335RS_v_1_1', 'ksc', 'kk', 80); hub('InflexionLab/Aralas', 'aralas', 'kk', 80); hub('Tim2190/kazakh-codeswitch-asr', 'csw', 'kk', 40); hub('NU-UWaterloo-MedAI/KazMedSpeech', 'med', 'kk', 40)
import subprocess
subprocess.run('git clone -q --depth 1 https://github.com/karolpiczak/ESC-50 esc', shell=True, check=True); kind = {}
for r in csv.DictReader(open('esc/meta/esc50.csv')): 
    if r['category'] in ('rain', 'wind', 'car_horn', 'siren', 'vacuum_cleaner', 'washing_machine', 'helicopter', 'airplane', 'engine', 'train', 'clapping', 'footsteps', 'door_wood_knock', 'laughing', 'keyboard_typing') and len(kind.setdefault(r['category'], [])) < 12: kind[r['category']].append(rd(open('esc/audio/' + r['filename'], 'rb').read()))
print('шумы', {k: len(v) for k, v in kind.items()})
def loop(x, n): x = x[:max(1, len(np.trim_zeros(x)))]; x = np.tile(x, n // len(x) + 1)[:n]; return x
brown = lambda n: sosfilt(butter(2, [25, 250], 'bandpass', fs=16000, output='sos'), rng.standard_normal(n)).astype('float32')
nr = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9)
def noise(k, n):
    c = k % 3
    if c == 0: e = kind.get('engine') or kind.get('train') or [brown(80000)]; return nr(nr(brown(n)) + .5 * nr(loop(e[k % len(e)], n)))          # салон машины
    if c == 1: return nr(sum(nr(np.roll(loop(b, n), 7919 * j)) for j, b in enumerate(random.sample(bab, 5))))                                    # голоса вокруг
    p = [k2 for k2 in ('rain', 'wind', 'car_horn', 'siren', 'vacuum_cleaner', 'washing_machine', 'helicopter', 'airplane') if k2 in kind] or list(kind); q = kind[p[k % len(p)]]; return nr(nr(loop(q[k % len(q)], n)) + .4 * nr(brown(n)))   # улица
base = [i for i in A if i.startswith(('fleurs-ru', 'fleurs-kk', 'ksc'))]; pick = [i for s in ('fleurs-ru', 'fleurs-kk', 'ksc') for i in [j for j in base if j.startswith(s)][:36]]
for snr in (10, 0):
    for k, i in enumerate(pick):
        x, lg, t = A[i]; z = noise(k, len(x)); g = np.sqrt((x ** 2).mean()) / 10 ** (snr / 20); y = x + g * z; y = y / max(1, np.abs(y).max() * 1.05); put(f'snr{snr}{lg}_{["car", "talk", "street"][k % 3]}_{i}', lg, y.astype('float32'), t)
for k, i in enumerate(pick[::2]): x, lg, t = A[i]; put(f'quiet{lg}_{i}', lg, (x / (np.abs(x).max() + 1e-9) * .008).astype('float32'), t)
for k in range(24): put(f'none_{k}', 'ru', (.05 * noise(k, 16000 * 15)).astype('float32') if k % 4 else (.0005 * rng.standard_normal(16000 * 15)).astype('float32'), '')
open(out + '/list.tsv', 'w').write('\n'.join(L) + '\n'); open(out + '/ref.tsv', 'w').write('\n'.join(R) + '\n')
for lg, s in DICT.items(): open(f'{out}/dict-{lg}.txt', 'w').write('\n'.join(sorted(s))); print('словарь', lg, len(s), sorted(s)[:30])
import collections; print(collections.Counter(l.split('_')[0] for l in L))
