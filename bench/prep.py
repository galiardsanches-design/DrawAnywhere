"""Готовит модель ggml f16. prep.py <описание> <выход.bin>
ggml:имя | hf:репозиторий | mix:A:B:доля_B"""
import sys, os, json, subprocess, urllib.request, shutil
spec, out = sys.argv[1:3]; k = spec.split(':')
if k[0] == 'ggml':
    urllib.request.urlretrieve(f'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-{k[1]}.bin', out); sys.exit()
import torch
from transformers import WhisperForConditionalGeneration as W
from huggingface_hub import hf_hub_download
base = k[1]; m = W.from_pretrained(base, dtype=torch.float32)
if k[0] == 'mix':
    b = W.from_pretrained(k[2], dtype=torch.float32).state_dict(); a = m.state_dict(); w = float(k[3])
    m.load_state_dict({n: (a[n] * (1 - w) + b[n] * w) if a[n].is_floating_point() else a[n] for n in a})
d = '/tmp/hf'; shutil.rmtree(d, ignore_errors=True); m.save_pretrained(d)
large = m.config.num_mel_bins == 128
tok = {'whisper-large-v3-turbo': 'openai/whisper-large-v3-turbo'}.get('whisper-large-v3-turbo') if large else 'openai/whisper-small'
for f in ('vocab.json', 'added_tokens.json'): shutil.copy(hf_hub_download(tok, f), d + '/' + f)
subprocess.run([sys.executable, 'w/models/convert-h5-to-ggml.py', d, 'openai-whisper', '/tmp'], check=True, stdout=subprocess.DEVNULL)
shutil.move('/tmp/ggml-model.bin', out)
