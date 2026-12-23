#!/usr/bin/env python3
"""Проходит по приложению на эмуляторе или телефоне: python3 android/device_test.py app.apk папка_для_снимков"""
import base64, json, os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

APK, OUT = sys.argv[1], sys.argv[2]
PKG = 'app.matematika'
os.makedirs(OUT, exist_ok=True)
n = 0


def adb(*a, raw=False):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=120)
    return r.stdout if raw else r.stdout.decode('utf-8', 'replace') + r.stderr.decode('utf-8', 'replace')


def shot(name):
    global n
    n += 1
    open(f'{OUT}/{n:02d}-{name}.png', 'wb').write(adb('exec-out', 'screencap', '-p', raw=True))


def nodes():
    adb('shell', 'uiautomator', 'dump', '/sdcard/d.xml')
    x = adb('exec-out', 'cat', '/sdcard/d.xml', raw=True).decode('utf-8', 'replace')
    out = []
    try:
        for e in ET.fromstring(x[x.index('<?xml'):]).iter('node'):
            b = list(map(int, re.findall(r'-?\d+', e.get('bounds', '[0,0][0,0]'))))
            t = (e.get('text') or '') + (e.get('content-desc') or '')
            if t.strip() and b[2] > b[0] and b[3] > b[1]:
                out.append((t.strip(), b, e.get('class', '')))
    except (ValueError, ET.ParseError):
        pass
    return out


def find(pat, wait=25):
    end = time.time() + wait
    while True:
        a = nodes()
        for q in a:
            if re.search(pat, q[0]):
                return q
        if time.time() > end:
            shot('ne-nashel')
            sys.exit(f'НЕТ НА ЭКРАНЕ: {pat}\nвидно: {[z[0] for z in a][:60]}')
        time.sleep(1)


def tap(pat, wait=25):
    t, b, _ = find(pat, wait)
    adb('shell', 'input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
    time.sleep(1.2)


def swipe(up=True, k=1):
    for _ in range(k):
        a, b = ('1700', '600') if up else ('600', '1700')
        adb('shell', 'input', 'swipe', '500', a, '500', b, '250')
        time.sleep(.5)


def start():
    print(adb('shell', 'am', 'start', '-W', '-n', f'{PKG}/.MainActivity'))


def ok(s):
    print('ОК:', s, flush=True)


adb('shell', 'cmd', 'uimode', 'night', 'no')
r = adb('install', '-r', APK)
print(r)
assert 'Success' in r, 'не установилось'
T0 = time.strftime('%m-%d %H:%M:%S.000')
start()
find('Математика с 1 по 11 класс', 90)
time.sleep(2)
shot('glavnaya')
ok('запускается')

tap('Начать с нуля')
find('Числа и разряды|Решать задачи')
shot('urok')
tap('Решать задачи|Продолжить задачи')
time.sleep(1)
shot('zadacha')
for _ in range(10):  # до задачи с клавиатурой
    if any(re.fullmatch('Проверить', q[0]) for q in nodes()):
        break
    tap('Показать решение')
    tap('^Дальше$')
for k in '357':
    tap(f'^{k}$')
shot('vvod')
assert any(q[0].startswith('357') for q in nodes()), 'клавиатура не ввела число: ' + str(nodes())
tap('^Проверить$')
find('Пока не так|Верно')
shot('otvet')
ok('клавиатура и проверка ответа работают')
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
find('Решать задачи|Продолжить задачи')
ok('кнопка «Назад» возвращает к уроку')

adb('shell', 'am', 'force-stop', PKG)
start()
find('Продолжить урок|К задачам', 60)
shot('posle-perezapuska')
ok('прогресс сохранился после закрытия')

# перенос прогресса кодом, как со страницы
st = {'v': 1, 't': {i: {'st': 'done', 'lv': 1, 'due': 99999, 'ts': 1766000000000} for i in ('plusminus', 'umndel', 'poryadok')}, 'test': None, 'start': 0}
code = base64.b64encode(json.dumps(st, separators=(',', ':')).encode()).decode()
swipe(k=25)
tap('Перенести или сбросить')
swipe(k=4)
f = [q for q in nodes() if 'EditText' in q[2]] or [find('Код прогресса')]
b = f[0][1]
adb('shell', 'input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
time.sleep(1)
for i in range(0, len(code), 40):
    adb('shell', 'input', 'text', code[i:i + 40])
    time.sleep(1)
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
shot('kod')
tap('Загрузить из кода')
find('Прогресс загружен')
shot('kod-soobshenie')
time.sleep(8)  # запись на диск идёт с задержкой
adb('shell', 'am', 'force-stop', PKG)
start()
find('Математика с 1 по 11 класс', 60)
find('Счёт.*3/8')
shot('kod-zagruzhen')
ok('прогресс переносится кодом')

adb('shell', 'cmd', 'uimode', 'night', 'yes')
time.sleep(4)
shot('temnaya')
tap('Продолжить урок|Начать урок')
swipe(k=1)
shot('temnaya-urok')
tap('Решать задачи|Продолжить задачи')
shot('temnaya-zadacha')
adb('shell', 'cmd', 'uimode', 'night', 'no')
log = adb('logcat', '-d', '-t', T0)
bad = [x for x in log.splitlines() if ('FATAL EXCEPTION' in x or 'Uncaught' in x or 'ERR_' in x) and ('chromium' in x or PKG in x or 'AndroidRuntime' in x)]
print('\n'.join(bad[:20]))
assert not bad, 'ошибки в журнале'
ok('ошибок в журнале нет')
print(adb('shell', 'dumpsys', 'webviewupdate').splitlines()[:6])
