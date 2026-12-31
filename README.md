# Мастер
Запись клиенток по дням для мастера маникюра. Веб-страница внутри Android-оболочки, без интернета и чужих библиотек.

- `js/core.js` расчёты (свободные окна, итоги, тексты), проверка: `node tests/core.test.js`
- `js/ui.js`, `css/app.css` экраны; `js/demo.js` пример с выдуманными клиентками
- `android/` оболочка: файл с данными (Store), вечернее уведомление (Evening), сборка `build.sh`, подпись `sign.py`
- `tests/flow.mjs` сценарии в браузере (нужны playwright-core и @sparticuz/chromium), `android/device_test.py` на эмуляторе
- В браузере: открыть index.html через любой локальный сервер, данные лягут в localStorage

Шрифт Montserrat, лицензия SIL OFL (fonts/OFL.txt).
