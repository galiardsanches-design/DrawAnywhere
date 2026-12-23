#!/usr/bin/env python3
"""Подписывает APK (схема v2): python3 android/sign.py ключ.pem unsigned.apk готовый.apk
Ключ хранится не в репозитории: с другим ключом обновление поверх старой версии не встанет.
Новый ключ создаётся так: python3 android/sign.py --new ключ.pem"""
import datetime, hashlib, os, struct, sys
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import padding, rsa

u32, u64 = lambda n: struct.pack('<I', n), lambda n: struct.pack('<Q', n)
lp = lambda b: u32(len(b)) + b


def new(path):
    assert not os.path.exists(path), 'такой ключ уже есть'
    k = rsa.generate_private_key(65537, 3072)
    name = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, 'matematika')])
    t = datetime.datetime(2026, 1, 1)
    c = x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(k.public_key()).serial_number(x509.random_serial_number()) \
        .not_valid_before(t).not_valid_after(t + datetime.timedelta(days=365 * 40)).sign(k, hashes.SHA256())
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT, 0o600), 'wb') as f:
        f.write(k.private_bytes(ser.Encoding.PEM, ser.PrivateFormat.PKCS8, ser.NoEncryption()) + c.public_bytes(ser.Encoding.PEM))


def sign(key, src, dst):
    pem = open(key, 'rb').read()
    k, c = ser.load_pem_private_key(pem, None), x509.load_pem_x509_certificate(pem)
    z = open(src, 'rb').read()
    e = z.rindex(b'PK\x05\x06')
    assert e + 22 == len(z), 'у архива есть комментарий'
    cd = struct.unpack('<I', z[e + 16:e + 20])[0]
    assert z[cd - 16:cd] != b'APK Sig Block 42', 'уже подписан'
    dig = [hashlib.sha256(b'\xa5' + u32(len(p)) + p).digest() for s in (z[:cd], z[cd:e], z[e:]) for i in range(0, len(s), 1 << 20) for p in [s[i:i + (1 << 20)]]]
    top = hashlib.sha256(b'\x5a' + u32(len(dig)) + b''.join(dig)).digest()
    alg = 0x0103  # RSA PKCS#1 v1.5, SHA-256
    data = lp(lp(u32(alg) + lp(top))) + lp(lp(c.public_bytes(ser.Encoding.DER))) + lp(b'')
    sig = k.sign(data, padding.PKCS1v15(), hashes.SHA256())
    pub = k.public_key().public_bytes(ser.Encoding.DER, ser.PublicFormat.SubjectPublicKeyInfo)
    v2 = lp(lp(lp(data) + lp(lp(u32(alg) + lp(sig))) + lp(pub)))
    pair = lambda i, v: u64(len(v) + 4) + u32(i) + v
    body = pair(0x7109871a, v2)
    pad = -(8 + len(body) + 12 + 24) % 4096
    body += pair(0x42726577, b'\0' * pad)
    block = u64(len(body) + 24) + body + u64(len(body) + 24) + b'APK Sig Block 42'
    open(dst, 'wb').write(z[:cd] + block + z[cd:e] + z[e:e + 16] + u32(cd + len(block)) + z[e + 20:])


if sys.argv[1] == '--new':
    new(sys.argv[2])
else:
    sign(*sys.argv[1:4])
