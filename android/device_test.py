#!/usr/bin/env python3
"""Проходит по приложению на эмуляторе или телефоне: python3 android/device_test.py app.apk папка_для_снимков [старая_версия.apk]"""
import base64, json, os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

APK, OUT = sys.argv[1], sys.argv[2]
OLD = sys.argv[3] if len(sys.argv) > 3 else ''
PKG = 'app.matematika'
os.makedirs(OUT, exist_ok=True)
n = 0


# сколько тем в математике (m) и физике (f): берём из каталога
CAT = [x[1] for x in map(json.loads, (l.strip().rstrip(',') for l in open(os.path.join(os.path.dirname(__file__), '../js/catalog.js'), encoding='utf-8') if l.startswith('["')))]
CNT = {'m': sum(x[0] == 'e' for x in CAT), 'f': sum(x[0] == 'f' for x in CAT)}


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


def seek(pat, k=14):
    """Листает вниз, пока надпись не появится целиком"""
    for _ in range(k):
        if [q for q in nodes() if re.search(pat, q[0]) and q[1][3] < 1980]:
            return
        adb('shell', 'input', 'swipe', '500', '1500', '500', '700', '500')
        time.sleep(.7)


def card(pat):
    """Карточка на главной: долистать, чтобы её не закрывало нижнее меню, и нажать"""
    find(pat)
    seek(pat)
    tap(pat)


def start():
    print(adb('shell', 'am', 'start', '-W', '-n', f'{PKG}/.MainActivity'))


def ok(s):
    print('ОК:', s, flush=True)


def paste(st):
    """Вставляет код прогресса на главной"""
    code = base64.b64encode(json.dumps(st).encode()).decode()
    new = [q for q in nodes() if re.fullmatch('Настройки', q[0])]   # с версии 8.0 перенос прогресса живёт в настройках
    if new:
        tap('^Настройки$')
        find('Тема оформления')
    for _ in range(0 if new else 3):                                    # под нагрузкой быстрый жест иногда считается нажатием и открывает направление
        swipe(k=25)
        if [q for q in nodes() if 'Перенести или сбросить' in q[0]]:
            break
        print('повтор: главная не долистана')
        adb('shell', 'am', 'force-stop', PKG)
        start()
        find('От единиц измерения', 60)
    tap('Перенести или сбросить')
    swipe(k=4)
    f = [q for q in nodes() if 'EditText' in q[2]] or [find('Код прогресса')]
    b = f[0][1]
    adb('shell', 'input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
    time.sleep(1)
    adb('shell', 'input', 'text', code)
    time.sleep(1)
    adb('shell', 'input', 'keyevent', 'BACK')
    time.sleep(1)
    tap('Загрузить из кода')
    time.sleep(1)


adb('shell', 'cmd', 'uimode', 'night', 'no')
T0 = time.strftime('%m-%d %H:%M:%S.000')

# 1. Обновление поверх «Математики 1–11»: прогресс должен остаться
UP = False
if OLD:
    print(adb('install', '-r', OLD))
    start()
    find('Математика с 1 по 11 класс', 90)
    paste({'v': 1, 't': {i: {'st': 'done', 'lv': 1, 'due': 99999, 'ts': 1766000000000} for i in ('plusminus', 'umndel', 'poryadok')}, 'test': None, 'start': 0})
    adb('shell', 'am', 'force-stop', PKG)
    r = adb('install', '-r', APK)
    print(r)
    UP = 'Success' in r
    if not UP:  # пробная сборка подписана одноразовым ключом, поверх не встанет
        print('ПРОПУСК: обновление поверх проверяется только с настоящей подписью')
        adb('uninstall', PKG)
if not UP:
    r = adb('install', '-r', APK)
    print(r)
    assert 'Success' in r, 'не установилось'

adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity')
for _ in range(3):
    shot('zastavka')
find('От единиц измерения', 90)
time.sleep(2)
shot('glavnaya')
ok('запускается')
if UP:
    t = ' '.join(q[0] for q in nodes())
    assert re.search(rf'3\s*из {CNT["m"]}', t), 'прогресс из старой версии пропал: ' + t[:500]
    ok('обновление поверх старой версии, прогресс на месте')

# 2. Физика: урок, «решаем вместе», задача с клавиатурой
card('От единиц измерения')
find('Найти, с чего начать')
shot('fizika')
tap('Начать с нуля')
find('Физическая величина')
shot('urok')
for i in range(5):
    swipe(k=2)
    shot('urok-dalshe')
tap('Решать задачи|Продолжить задачи')
time.sleep(1)
shot('zadacha')
for _ in range(10):  # до задачи с клавиатурой
    if any(re.fullmatch('Проверить', q[0]) for q in nodes()):
        break
    tap('Показать решение')
    tap('^Дальше$')
for k in '35':
    tap(f'^{k}$')
tap('^·$')
tap('^7$')
time.sleep(1)
shot('vvod')
assert any(q[0].startswith('35·7') for q in nodes()), 'клавиатура не ввела выражение: ' + str(nodes())
assert re.search('Считаю|245', ' '.join(q[0] for q in nodes())), 'выражение не посчиталось'
tap('^Проверить$')
find('Пока не так|Верно|Цифры|Похоже|ровно в два|знак')
shot('otvet')
ok('клавиатура, счёт выражения и проверка ответа работают')
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
find('Решать задачи|Продолжить задачи')
ok('кнопка «Назад» возвращает к уроку')

adb('shell', 'am', 'force-stop', PKG)
start()
find('Продолжить урок|К задачам', 60)
shot('posle-perezapuska')
ok('прогресс сохранился после закрытия')

# 3. Перенос прогресса кодом: математика и физика вместе
paste({'v': 1, 't': {i: {'st': 'done', 'lv': 1, 'due': 99999, 'ts': 1866000000000} for i in ('drobi', 'delimost', 'fpristav', 'fperevod')}, 'test': None, 'start': 0})
shot('kod')
find('Прогресс загружен')
adb('shell', 'am', 'force-stop', PKG)
start()
find('От единиц измерения', 60)
time.sleep(2)
t = ' '.join(q[0] for q in nodes())
assert re.search(rf'2\s*из {CNT["f"]}', t) and re.search((r'5' if UP else r'2') + rf'\s*из {CNT["m"]}', t), 'код прогресса не загрузился: ' + t[:500]
shot('kod-zagruzhen')
ok('прогресс переносится кодом')

# 4. Язык: английский и обратно, прогресс тот же
tap('^Настройки$')
shot('nastroyki')
tap('^English$')
find('^Settings$', 60)
shot('settings')
adb('shell', 'input', 'keyevent', 'BACK')
find('Physics & Math', 60)
time.sleep(1)
shot('home-en')
t = ' '.join(q[0] for q in nodes())
assert re.search(rf'2 of {CNT["f"]}', t), 'при смене языка пропал прогресс: ' + t[:500]
ok('английский язык включается, прогресс тот же')
tap('^Settings$')
tap('^Русский$')
find('^Настройки$', 60)
tap('^Тёмная$')
shot('nastroyki-temnye')
tap('^Как в телефоне$')
adb('shell', 'am', 'force-stop', PKG)

# Ярлыки по долгому нажатию на иконку: открывают нужный экран, чужое значение не проходит
adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity', '--es', 'go', 'formuly')
find('Постоянные', 60)
adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity', '--es', 'go', 'proverka')
find('Начать проверку', 30)
adb('shell', 'am', 'force-stop', PKG)
adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity', '--es', 'go', "x';alert(1)//")
find('От единиц измерения', 60)
ok('ярлыки открывают свои экраны')

# 5. Другие экраны и тёмная тема
tap('^Справочник$')
find('Постоянные')
shot('spravochnik')
tap('Плотность')
shot('tablica')
tap('^Учёба$')
card('От счёта до высшей математики')
find(f'из {CNT["m"]}')
shot('matematika')
adb('shell', 'cmd', 'uimode', 'night', 'yes')
time.sleep(4)
shot('temnaya')
tap('Продолжить урок|Начать урок')
swipe(k=1)
shot('temnaya-urok')
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
card('От единиц измерения')
time.sleep(1)
shot('temnaya-fizika')
tap('Продолжить урок|Начать урок')
swipe(k=2)
shot('temnaya-urok-fizika')
adb('shell', 'cmd', 'uimode', 'night', 'no')

# 6. Направления с текстами: по теме из каждого, с рисунками



for name, stage, topic, n in [('Планеты, звёзды', 'Вселенная и мультивселенная', 'Мультивселенная: какие бывают', 6), ('От единиц измерения', 'Практикум ЕНТ', 'Кванты и ядро', 4), ('Двигатель, тормоза', 'Электроника и связь', 'Процессор', 4), ('Громкие взломы', 'Защити свой проект', 'Учебная тревога', 4),
                              ('От единиц измерения', 'Излучения', 'Гамма-излучение', 4)]:
    adb('shell', 'am', 'force-stop', PKG)
    start()
    find('От единиц измерения', 60)
    seek(name)
    tap(name)
    time.sleep(1)
    shot('napravlenie')
    seek(stage)
    tap(stage)
    time.sleep(1)
    exact = f'^{topic}( ?\\(.*\\))?$'
    for k in range(24):                                   # короткими шагами вниз, потом вверх: длинный жест иногда проскакивает тему
        if [q for q in nodes() if re.search(exact, q[0]) and 200 < q[1][1] and q[1][3] < 1980]:
            break
        a, b = ('1300', '800') if k < 12 else ('800', '1300')
        adb('shell', 'input', 'swipe', '500', a, '500', b, '500')
        time.sleep(.7)
    tap(exact)
    find('К списку тем')
    time.sleep(1)
    for i in range(n):
        shot('tema')
        swipe(k=1)
    ok('открывается тема: ' + topic)
log = adb('logcat', '-d', '-t', T0)
bad = [x for x in log.splitlines() if (f'Process: {PKG}' in x or ('Uncaught' in x or 'ERR_' in x) and 'chromium' in x)]
print('\n'.join(bad[:20]))
assert not bad, 'ошибки в журнале'
ok('ошибок в журнале нет')
print(adb('shell', 'dumpsys', 'webviewupdate').splitlines()[:6])
