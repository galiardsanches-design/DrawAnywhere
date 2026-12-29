#!/usr/bin/env python3
"""Сверяет размер и контрольную сумму моделей в Store.kt с тем, что лежит по их адресам. Расхождение печатает и правит."""
import re, subprocess
P = 'app/src/main/java/app/soz/Store.kt'; s = open(P, encoding='utf-8').read()
for m in re.finditer(r'"\$HF/([^"]+)", (\d+)L, "(\w+)"\)', s):
    t = subprocess.run(['curl', '-sSfL', 'https://huggingface.co/' + m[1].replace('/resolve/', '/raw/')], capture_output=True, text=True, check=True).stdout
    sha = re.search(r'sha256:(\w+)', t)[1]; size = re.search(r'^size (\d+)', t, re.M)[1]
    if (size, sha) != (m[2], m[3]):
        print(f'::warning::PIN {m[1].split("/")[-1]} {size} {sha}'); s = s.replace(m[0], m[0].replace(m[2] + 'L', size + 'L').replace(m[3], sha))
open(P, 'w', encoding='utf-8').write(s)
