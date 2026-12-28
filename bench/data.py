"""Выборка FLEURS (test): по N разных фраз на язык, wav 16 кГц, список list.tsv и ответы ref.tsv"""
import csv, os, subprocess, sys, tarfile, urllib.request
N = int(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
B = 'https://huggingface.co/datasets/google/fleurs/resolve/main/data/'
L = open(out + '/list.tsv', 'w'); R = open(out + '/ref.tsv', 'w')
for cfg, lg in (('ru_ru', 'ru'), ('kk_kz', 'kk'), ('en_us', 'en')):
    urllib.request.urlretrieve(B + cfg + '/test.tsv', out + '/t.tsv')
    seen, rows = set(), []
    for r in csv.reader(open(out + '/t.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r[0] not in seen: seen.add(r[0]); rows.append(r)
    step = max(1, len(rows) // N); rows = rows[::step][:N]
    want = {r[1]: r for r in rows}
    urllib.request.urlretrieve(B + cfg + '/audio/test.tar.gz', out + '/a.tgz')
    with tarfile.open(out + '/a.tgz') as t:
        for m in t:
            b = os.path.basename(m.name)
            if b in want and m.isfile():
                src = f'{out}/s_{lg}_{want[b][0]}.wav'; dst = f'{out}/{lg}_{want[b][0]}.wav'
                open(src, 'wb').write(t.extractfile(m).read())
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', dst], check=True); os.remove(src)
    for r in rows:
        print(f'{lg}_{r[0]}\t{lg}\t{out}/{lg}_{r[0]}.wav', file=L); print(f'{lg}_{r[0]}\t{r[2]}', file=R)
    print(lg, len(rows))
os.remove(out + '/a.tgz')
