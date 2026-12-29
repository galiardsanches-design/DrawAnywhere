#!/usr/bin/env python3
"""noise.py <данные> <выход> — те же записи с шумом, издалека и тихие, но сначала почищенные разными способами."""
import os, sys, urllib.request, numpy as np, soundfile as sf, scipy.signal as ss
import sherpa_onnx as so
src, out = sys.argv[1:]; os.makedirs(out, exist_ok=True)
den = {}
for n in ("gtcrn_simple", "dpdfnet2"):
    f = n + ".onnx"
    try:
        if not os.path.exists(f): urllib.request.urlretrieve("https://github.com/k2-fsa/sherpa-onnx/releases/download/speech-enhancement-models/" + f, f)
        m = so.OfflineSpeechDenoiserModelConfig(num_threads=2)
        if n.startswith("gtcrn"): m.gtcrn.model = f
        else: m.dpdfnet.model = f
        c = so.OfflineSpeechDenoiserConfig(model=m); assert c.validate(); den[n.split("_")[0]] = so.OfflineSpeechDenoiser(c)
    except Exception as e: print("RES нет", n, repr(e)[:300])
hp = ss.butter(2, 90, "highpass", fs=16000, output="sos")
def level(x, t=.07): r = np.sqrt(np.mean(x ** 2) + 1e-12); act = np.abs(x); p = np.percentile(act, 99.5) + 1e-6; return np.clip(x * min(t / r, .9 / p, 40), -1, 1)
L = open(out + "/list.tsv", "w"); n = 0
for l in open(src + "/list.tsv"):
    i, lang, p = l.rstrip("\n").split("\t")[:3]
    if not any(k in i for k in ("snr", "far", "quiet", "none")) and not (i.startswith("fleurs") and int(i.split("_")[-1]) % 4 == 0): continue
    x, sr = sf.read(src + "/" + p, dtype="float32"); v = {"raw": x, "level": level(x), "hp": level(ss.sosfilt(hp, x).astype("float32"))}
    for k, d in den.items():
        y = d.run(x, sr); y = np.array(y.samples, dtype="float32"); y = y[:len(x)]; y = np.pad(y, (0, len(x) - len(y))); v[k] = y; v[k + "-half"] = .5 * y + .5 * x
        a = level(x); y = np.array(d.run(a, sr).samples, dtype="float32")[:len(x)]; y = np.pad(y, (0, len(x) - len(y))); v[k + "-level"] = .7 * y + .3 * a
    for k, y in v.items(): q = i + "@" + k; sf.write(f"{out}/{q}.wav", np.clip(y, -1, 1), 16000, subtype="PCM_16"); L.write(f"{q}\t{lang}\t{q}.wav\n"); n += 1
print("RES записей", n, list(v))
