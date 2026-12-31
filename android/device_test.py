#!/usr/bin/env python3
"""Проходит по приложению на эмуляторе: python3 android/device_test.py app.apk папка_для_снимков"""
import os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

APK, OUT = sys.argv[1], sys.argv[2]
PKG = 'app.master.zapis'
os.makedirs(OUT, exist_ok=True)
n, bad = 0, []


def adb(*a, raw=False, t=60):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=t)
    return r.stdout if raw else (r.stdout + r.stderr).decode('utf-8', 'replace')


sh = lambda *a: adb('shell', *a)


def shot(name):
    global n
    n += 1
    time.sleep(.6)
    open(f'{OUT}/{n:02d}-{name}.png', 'wb').write(adb('exec-out', 'screencap', '-p', raw=True))


def nodes():
    sh('uiautomator', 'dump', '/sdcard/d.xml')
    x = adb('exec-out', 'cat', '/sdcard/d.xml', raw=True).decode('utf-8', 'replace')
    out = []
    try:
        for e in ET.fromstring(x[x.index('<?xml'):]).iter('node'):
            b = list(map(int, re.findall(r'-?\d+', e.get('bounds', '[0,0][0,0]'))))
            t = ((e.get('text') or '') + ' ' + (e.get('content-desc') or '') + ' ' + (e.get('hint') or '')).strip()
            if (t or 'EditText' in e.get('class', '')) and b[2] > b[0] and b[3] > b[1]:
                out.append((t, b, e.get('class', '')))
    except (ValueError, ET.ParseError):
        pass
    return out


def find(pat, wait=15, last=False, must=True):
    end = time.time() + wait
    while True:
        a = nodes()
        q = [z for z in a if re.search(pat, z[0])]
        if q:
            return q[-1 if last else 0]
        if time.time() > end:
            if must:
                shot('ne-nashel')
                raise RuntimeError(f'нет на экране: {pat}; видно: {[z[0] for z in a][:50]}')
            return None


def tap(pat, **k):
    _, b, _ = find(pat, **k)
    sh('input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
    time.sleep(.8)


def start(*x):
    return sh('am', 'start', '-W', '-n', f'{PKG}/.MainActivity', *x)


def black():
    """Чёрная полоса над окном: окно съехало"""
    from io import BytesIO
    from PIL import Image
    im = Image.open(BytesIO(adb('exec-out', 'screencap', '-p', raw=True))).convert('RGB')
    return next(y for y in range(400) if sum(im.getpixel((30, y))) > 60)


def back():
    sh('input', 'keyevent', 'BACK')
    time.sleep(.7)


def step(name):
    def w(f):
        try:
            f()
            print('ОК:', name, flush=True)
        except Exception as e:
            bad.append(name)
            print('ПЛОХО:', name, '|', str(e)[:260], flush=True)
            shot('ploho')
            sh('am', 'force-stop', PKG)
            start()
            time.sleep(5)
        return f
    return w


adb('root')
time.sleep(3)
adb('wait-for-device')
sh('settings', 'put', 'global', 'auto_time', '0')
sh('cmd', 'alarm', 'set-timezone', 'Asia/Almaty')
sh('cmd', 'uimode', 'night', 'no')
print(sh('getprop', 'ro.build.version.release'), sh('dumpsys', 'package', 'com.android.webview').split('versionName=')[-1][:20], sh('getprop', 'persist.sys.locale'), sh('date'))
sh('date', '010810302027.00')           # пятница, 8 января 2027, 10:30
print(adb('install', '-r', APK))


@step('первый запуск и пример')
def _():
    print(start())
    find('Запись клиенток', wait=60)
    time.sleep(1)
    shot('start')
    tap('Посмотреть на примере')
    find('Сегодня')
    shot('primer')
    tap('^Клиентки')
    shot('klientki')
    tap('^Итоги')
    shot('itogi')
    tap('^Настройки')
    shot('nastroiki')
    tap('^Запись$')
    tap('Начать свою')


@step('начать свою запись')
def _():
    find('Запись клиенток')
    tap('^Начать$')
    find('Записей нет')


@step('новая клиентка с клавиатуры, разрешение на уведомления')
def _():
    tap('^Новая запись')
    time.sleep(.5)
    f = [q for q in nodes() if 'EditText' in q[2]][0][1]
    sh('input', 'tap', str((f[0] + f[2]) // 2), str((f[1] + f[3]) // 2))
    time.sleep(1)
    sh('input', 'text', 'Tamara')
    time.sleep(.5)
    shot('klaviatura')
    tap('Новая: Tamara')
    a = [q for q in nodes() if 'EditText' in q[2]]
    print('поля:', [q[0] for q in a])
    b = a[[i for i, q in enumerate(a) if 'Tamara' in q[0]][0] + 1][1]
    sh('input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
    time.sleep(1)
    sh('input', 'text', '70000000001')
    shot('nomer')
    back()
    tap('Маникюр с покрытием', last=True)
    shot('forma')
    tap('^Записать, ')
    q = find('Разреш|Allow', wait=8)
    shot('razreshenie')
    tap('(?i)^(разрешить|allow)$')
    find('Tamara')
    shot('zapis')


@step('WhatsApp получает номер и текст')
def _():
    adb('logcat', '-c')
    tap('Tamara', last=True)
    tap('Напомнить')
    time.sleep(1.5)
    l = [x for x in adb('logcat', '-d').splitlines() if 'START u0' in x and 'wa.me' in x]
    print(l[-1:] or 'нет строки о запуске')
    shot('posle-whatsapp')
    if not l:
        raise RuntimeError('намерение wa.me не отправлено')
    start()
    time.sleep(1)
    while find('Закрыть', wait=2, must=False):
        back()


@step('данные на месте после выключения приложения')
def _():
    sh('am', 'force-stop', PKG)
    start()
    find('Tamara', wait=30)


@step('контакт из телефонной книги')
def _():
    sh('content', 'insert', '--uri', 'content://com.android.contacts/raw_contacts', '--bind', 'account_type:n:', '--bind', 'account_name:n:')
    for m in ("--bind raw_contact_id:i:1 --bind mimetype:s:vnd.android.cursor.item/name --bind data1:s:Zarina", "--bind raw_contact_id:i:1 --bind mimetype:s:vnd.android.cursor.item/phone_v2 --bind data1:s:80000000002 --bind data2:i:2"):
        print(sh('content insert --uri content://com.android.contacts/data ' + m))
    # Без своих разрешений «Контакты» перезапускаются и теряют, кому отвечать
    for p in set(re.findall(r'(android\.permission\.\w+): granted=false', sh('dumpsys', 'package', 'com.android.contacts'))):
        sh('pm', 'grant', 'com.android.contacts', p)
    tap('^Новая запись')
    tap('Взять из контактов')
    time.sleep(2)
    shot('kontakty')
    print('без разрешений:', re.findall(r'(android\.permission\.\w+): granted=false', sh('dumpsys', 'package', 'com.android.contacts')))
    adb('logcat', '-c')
    tap('Zarina', wait=20)
    time.sleep(1)
    shot('kontakt-vybran')
    for x in adb('logcat', '-d', '-v', 'time').splitlines():
        if re.search(r'I/master|START u0|contacts.*(rror|xception|enied)|Permission Denial', x) and 'wa.me' not in x:
            print('   лог', x[:260])
    print('чёрная полоса сверху, точек:', black())
    tap('Маникюр без покрытия', last=True)
    tap('^Записать, ')
    find('Zarina', wait=10)


@step('перетащить запись пальцем')
def _():
    time.sleep(8)
    q = find('Tamara', last=True)
    m = re.search(r'(\d\d:\d\d)–', q[0]) or re.search(r'Tamara (\d\d:\d\d)–', ' '.join(z[0] for z in nodes()))
    b = q[1]
    shot('do')
    y = b[1] + 40
    sh('input', 'draganddrop', '600', str(y), '600', str(y + 440), '2500')
    time.sleep(1.2)
    shot('posle')
    if f'{int(m.group(1)[:2]) + 2:02d}:{m.group(1)[3:]}–' not in ' '.join(z[0] for z in nodes()):
        raise RuntimeError('запись должна уйти на два часа вперёд')
    find('перенесено|Сегодня')
    print('было', m and m.group(1), 'стало', [z[0] for z in nodes() if '–' in z[0]][:4])


@step('листать дни и вернуться')
def _():
    sh('input', 'swipe', '900', '1200', '150', '1200', '300')
    time.sleep(1)
    find('^Завтра')
    back()
    find('^Сегодня')


@step('копия сохраняется и восстанавливается')
def _():
    tap('^Настройки')
    for _ in range(12):
        if [z for z in nodes() if 'Восстановить из копии' in z[0] and z[1][3] < 2150]:
            break
        sh('input', 'swipe', '500', '1500', '500', '700', '300')
        time.sleep(.5)
    shot('kopiya')
    tap('Сохранить копию')
    time.sleep(2)
    shot('sohranit')
    tap('^(СОХРАНИТЬ|Сохранить|SAVE|Save)$', wait=20)
    time.sleep(1.5)
    find('Последняя: 8 января')
    sh('pm', 'clear', PKG)
    start()
    find('Запись клиенток', wait=30)
    tap('^Начать$')
    tap('^Настройки')
    for _ in range(12):
        if [z for z in nodes() if 'Восстановить из копии' in z[0] and z[1][3] < 2150]:
            break
        sh('input', 'swipe', '500', '1500', '500', '700', '300')
        time.sleep(.5)
    tap('Восстановить из копии')
    time.sleep(2)
    shot('vybor-kopii')
    tap(r'Мастер 2027', wait=20, last=True)
    time.sleep(1.5)
    shot('posle-vybora')
    print('чёрная полоса после файла, точек:', black())
    tap('^Запись$')
    find('Tamara')
    shot('vosstanovleno')


@step('вечернее уведомление и список напоминаний')
def _():
    sh('pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS')
    # запись на завтра, 9 января
    tap('^Новая запись')
    tap('^Завтра')
    tap('^Т Tamara|Tamara', last=True)
    tap('^Записать, ')
    find('^Завтра')
    shot('zavtra')
    sh('input', 'keyevent', 'HOME')
    print([x.strip() for x in sh('dumpsys', 'alarm').splitlines() if PKG in x][:4])
    sh('date', '010818592027.50')
    print(sh('date'))
    end = time.time() + 40
    while time.time() < end and 'Завтра 1 запись' not in sh('dumpsys', 'notification', '--noredact'):
        time.sleep(3)
    print('пришло за', round(time.time() - end + 40), 'с; на часах', sh('date'))
    sh('cmd', 'statusbar', 'expand-notifications')
    time.sleep(1.5)
    shot('uvedomlenie')
    tap('Завтра 1 запись')
    time.sleep(1)
    find('Напомнить', wait=15)
    find('Откроется переписка')
    shot('napomnit')
    back()


@step('после перезагрузки будильник заводится снова')
def _():
    sh('date', '010910002027.00')
    start()
    tap('^Новая запись')
    tap('^Пн')
    tap('Tamara', last=True)
    tap('^Записать, ')
    time.sleep(1)
    sh('am', 'force-stop', PKG)
    wait = lambda: len(re.findall(r'RTC_WAKEUP #\d+: Alarm\{[^\n]*' + re.escape(PKG), sh('dumpsys', 'alarm')))
    was = wait()
    sh('am', 'broadcast', '-a', 'android.intent.action.BOOT_COMPLETED', '-n', PKG + '/.Evening')
    time.sleep(2)
    now = wait()
    print('заведённых будильников: было', was, 'стало', now)
    if was or not now:
        raise RuntimeError('будильник не заведён')


@step('долгое нажатие на значок: новая запись')
def _():
    start('--es', 'go', 'new')
    find('Личное время', wait=20)
    back()


@step('тёмная тема и выход кнопкой «назад»')
def _():
    sh('cmd', 'uimode', 'night', 'yes')
    start()
    time.sleep(3)
    shot('temnaya')
    back(), back(), back(), back()
    top = sh('dumpsys', 'activity', 'activities')
    if re.search(r'topResumedActivity=.*' + re.escape(PKG), top):
        raise RuntimeError('приложение не свернулось')


@step('крупный шрифт телефона не ломает экран')
def _():
    sh('cmd', 'uimode', 'night', 'no')
    sh('settings', 'put', 'system', 'font_scale', '1.3')
    sh('am', 'force-stop', PKG)
    start()
    find('^Сегодня', wait=20)
    time.sleep(3)
    shot('krupno')
    sh('settings', 'put', 'system', 'font_scale', '1.0')


crash = [x for x in adb('logcat', '-d').splitlines() if ('FATAL EXCEPTION: main' in x or 'chromium' in x and 'Uncaught' in x or f'Process: {PKG}' in x)]
print('падений и ошибок страницы:', len(crash), crash[:5])
print('ИТОГ:', 'всё прошло' if not bad and not crash else 'не прошло: ' + ', '.join(bad))
sys.exit(1 if bad or crash else 0)
