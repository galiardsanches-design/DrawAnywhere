// Экраны: направления, темы, урок, задачи, «решаем вместе», повторение, справочник, проверка
{
  const $ = s => document.querySelector(s), app = $('#app'), H = md.inline, B = md.block, esc = md.esc;
  const APK = location.hostname === 'appassets.androidplatform.net', AND = window.Android || null;
  const touch = APK || matchMedia('(pointer:coarse)').matches, pl = L.pl;
  const stage = id => STAGES.find(s => s.id === id), of = id => TOPICS.filter(t => t.st === id), good = id => ['done', 'known'].includes(P.status(id));
  const go = h => { if (location.hash === '#' + h || (!h && !location.hash)) route(); else location.hash = h; };
  STAGES.forEach(s => { if (s.num === undefined) s.num = /класс|нуля|ВУЗ|ЕНТ/.test(s.g); });
  // Иконки одной толщины, рисованы для этого приложения
  const ICO = {
    home: '<path d="M12 6.6C10 5 7 4.4 3.5 4.6V18.4C7 18.2 10 18.8 12 20.4M12 6.6C14 5 17 4.4 20.5 4.6V18.4C17 18.2 14 18.8 12 20.4M12 6.6V20.4"/>',
    povtor: '<path d="M20 11.5A8 8 0 1 0 18.2 17M20 5.5V11.5H14"/>',
    formuly: '<path d="M17.5 7V4.5H6L12.5 12L6 19.5H17.5V17"/>',
    proverka: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.6"/><path d="M12 1.8V5M12 19V22.2M1.8 12H5M19 12H22.2"/>',
    back: '<path d="M14.5 5.5L8 12L14.5 18.5"/>', close: '<path d="M6 6L18 18M18 6L6 18"/>', next: '<path d="M9.5 5.5L16 12L9.5 18.5"/>', down: '<path d="M5.5 9.5L12 16L18.5 9.5"/>',
    find: '<circle cx="10.8" cy="10.8" r="6.6"/><path d="M15.8 15.8L20.5 20.5"/>', cfg: '<path d="M4 7.5H13M18.5 7.5H20M4 16.5H5.5M11 16.5H20"/><circle cx="15.7" cy="7.5" r="2.6"/><circle cx="8.3" cy="16.5" r="2.6"/>',
    play: '<path d="M8 5.5L18.5 12L8 18.5Z" fill="currentColor"/>', ok: '<path d="M5.5 12.5L10 17L18.5 7.5"/>', no: '<path d="M7 7L17 17M17 7L7 17"/>', warn: '<path d="M12 4L21 19.5H3Z"/><path d="M12 10V14M12 16.8V16.9"/>',
    bulb: '<path d="M9 17.5C9 15 6.2 13.6 6.2 9.8A5.8 5.8 0 0 1 17.8 9.8C17.8 13.6 15 15 15 17.5Z"/><path d="M9.8 20.8H14.2"/>', same: '<path d="M4 10C7 6.5 9.5 8 12 9.5C14.5 11 17 12.500 20 9M4 16C7 12.500 9.500 14 12 15.500C14.500 17 17 18.500 20 15"/>', life: '<path d="M4 11L12 4.500L20 11V19.500H14.500V14.500H9.500V19.500H4Z"/>', list: '<path d="M9 6.500H20M9 12H20M9 17.500H20M4.500 6.500V6.600M4.500 12V12.100M4.500 17.500V17.600"/>', talk: '<path d="M4 5.500H20V16H12L7.500 20V16H4Z"/>', link: '<path d="M10 14L14 10M8.500 11L6 13.500A3.200 3.200 0 0 0 10.500 18L13 15.500M15.500 13L18 10.500A3.200 3.200 0 0 0 13.500 6L11 8.500"/>', hand: '<path d="M4.500 19.500L5.500 15.500L15.500 5.500L18.500 8.500L8.500 18.500Z"/>'
  };
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
  // Кольцо прогресса: доля от 0 до 1
  const ring = (k, inner = '', c = '') => `<span class="rg ${c}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" class="f${k ? '' : ' z'}" pathLength="100" stroke-dasharray="${(k * 100).toFixed(1)} 100"/></svg><i>${inner}</i></span>`;
  const tick = k => { if (AND && LOOK.haptic) try { AND.haptic(k); } catch (e) { } }; // 0 касание, 1 верно, 2 ошибка
  let tapped = null; // карточка, по которой нажали: из неё вырастает следующий экран
  document.addEventListener('click', e => { tapped = e.target.closest('.card,.now') || tapped; if (e.target.closest('#nav a,.btn,.card,.ib,.opt,.sw,.seg button')) tick(0); }, true);
  const MARK = { new: ['', L('не начата')], go: ['half', L('начата')], done: ['full', L('освоена')], known: ['ring', L('знаешь по проверке')] };
  const mark = id => { const m = MARK[P.status(id)]; return `<i class="mk ${m[0]}" title="${m[1]}">${m[0] === 'full' || m[0] === 'ring' ? ic('ok') : ''}</i><span class="vh">${m[1]}</span>`; };
  // Следующая тема: начатая, потом первая неосвоенная после точки старта, потом оставшиеся пробелы
  const LIVE = SUBS.filter(q => TOPICS.some(t => t.sub === q.id)), subj = id => SUBS.find(q => q.id === id), inSub = id => TOPICS.filter(t => t.sub === id);
  function next(sub, after) {
    const TT = inSub(sub), from = after !== undefined ? after + 1 : 0, go1 = after === undefined && TT.filter(t => P.status(t.id) === 'go').sort((a, b) => (P.topic(b.id).ts || 0) - (P.topic(a.id).ts || 0))[0];
    const st = Math.max(from, P.start(sub));
    return go1 || TT.find(t => t.n >= st && !good(t.id)) || TT.find(t => !good(t.id));
  }

  /* ---------- Догрузка тем: файл приходит, когда тему открыли ---------- */
  const GOT = {}, inject = f => GOT[f] = GOT[f] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = f; e.async = false; e.onload = ok; e.onerror = () => { delete GOT[f]; e.remove(); no(Error(f)); }; document.head.append(e); });
  // Английский файл берём, когда переведена вся группа; остальное честно открывается на русском
  const EN = LANG === 'en' && window.EN_PACKS ? new Set(EN_PACKS) : new Set(), isEn = t => EN.has(t.k), sepOf = t => M.sep(isEn(t) ? '.' : ',');
  const load = ts => {
    const k = [...new Set(ts.filter(t => t && t.lite).map(t => t.k))]; if (!k.length) return null; const ru = k.filter(i => !EN.has(i)), en = k.filter(i => EN.has(i));
    const run = (a, dir, sep) => a.length ? (M.sep(sep), Promise.all(a.flatMap(i => PACKS[i]).map(f => inject(f.replace('content/', dir))))) : null;
    return Promise.resolve(run(ru, 'content/', ',')).then(() => run(en, 'content/en/', '.'));
  };

  /* ---------- Главная: направления ---------- */
  const cnt = a => a.filter(t => good(t.id)).length, tm = n => pl(n, 'тема', 'темы', 'тем');
  const doneOf = (k, n) => L('{0} из {1} {2} освоено', k, n, pl(n, 'темы', 'тем', 'тем'));
  const card = q => { const a = inSub(q.id), k = cnt(a), s = k ? L('{0} из {1}', k, a.length) + ' ' + pl(a.length, 'темы', 'тем', 'тем') : `${a.length} ${tm(a.length)}`; return `<a class="card${q.t.length > 12 && !/ /.test(q.t) ? ' long' : ''}" data-s="${q.id}" href="#${q.h}" aria-label="${esc(`${q.t}. ${q.d} ${s}`)}">${art(q.id)}<span class="ct"><b>${q.t}</b><small>${s}</small>${k ? `<span class="pb"><i style="width:${(k / a.length * 100).toFixed(1)}%"></i></span>` : ''}</span></a>`; };
  // Направления: каждая тема энциклопедии и каждый прежний раздел
  const dirs = () => { const n = STAGES.reduce((k, x) => { const m = of(x.id).length; return k + (x.deep ? 0 : x.enc ? m : m ? 1 : 0); }, 0); return n + ' ' + pl(n, 'направление', 'направления', 'направлений'); };
  // Поиск по названию, цели, разделу и области; сначала совпадения в названии
  const low = s => s.toLowerCase().replace(/ё/g, 'е');
  function hits(z) {
    const w = low(z).split(/\s+/).filter(Boolean); if (!w.length || low(z).trim().length < 2) return null; const r = [];
    TOPICS.forEach(t => { const a = low(t.t), b = low(t.s + ' ' + stage(t.st).t + ' ' + t.goal + ' ' + subj(t.sub).t); let p = 0; for (const x of w) { const i = a.indexOf(x); if (i >= 0) p += i === 0 || /[^a-zа-я0-9]/.test(a[i - 1]) ? 4 : 2; else if (b.includes(x)) p += 1; else return; } r.push([p, t]); });
    return r.sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map(x => x[1]);
  }
  const search = (id, name, hint) => `<div class="sb">${ic('find')}<label class="vh" for="${id}">${name}</label><input id="${id}" type="search" autocomplete="off" placeholder="${hint}"></div>`;
  function home() {
    const last = P.sub && subj(P.sub) && inSub(P.sub).length ? P.sub : null, n = last && next(last), cur = P.s.cur && BY[P.s.cur.id] && P.s.cur.k === 'z' ? P.s.cur : null, on = n && P.status(n.id) === 'go';
    const now = n ? `<a class="now" data-s="${last}" href="#${cur ? 'zadachi-' + cur.id : 'tema-' + n.id}">${art(last)}<span class="ct"><small>${subj(last).t} · ${on ? L('Продолжаем') : L('Дальше по плану')}</small><b>${esc(cur ? BY[cur.id].t : n.t)}</b><span class="btn inv">${ic('play')}${cur ? L('К задачам: {0} из {1}', cur.i + 1, cur.q.length) : on ? L('Продолжить урок') : L('Начать урок')}</span></span></a>`
      : `<a class="now" data-s="all" href="#fizika">${art('all')}<span class="ct"><small>${L('Простыми словами')}</small><b>${L('С чего начнём?')}</b><span class="nt">${L('Примеры из жизни, рисунки и разбор каждого шага. Начни с физики или выбери своё ниже.')}</span><span class="btn inv">${ic('play')}${L('Начать с физики')}</span></span></a>`;
    app.innerHTML = `<header class="top in"><div><h1>${L('Физика-математика')}</h1><p class="tot">${L('{0} и {1}', dirs(), `${TOPICS.length} ${pl(TOPICS.length, 'урок', 'урока', 'уроков')}`)}</p></div><a class="ib" href="#nastroyki" aria-label="${L('Настройки')}">${ic('cfg')}</a></header>
      <div class="in find">${search('all', L('Поиск по всему учебнику'), L('Поиск: гамма, DDoS, Марс'))}<div id="hits"></div></div>
      <main class="subs in">${now}${GROUPS.map(([g, ids]) => { const a = LIVE.filter(q => ids.includes(q.id)); return a.length ? `<h2>${L(g)}</h2><div class="grid g${a.length}">${a.map(card).join('')}</div>` : ''; }).join('')}</main>`;
    const all = $('#all'), draw = () => { const a = hits(all.value); document.body.classList.toggle('finding', !!a); $('#hits').innerHTML = !a ? '' : a.length ? `<ol class="rows">${a.slice(0, 30).map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span><small>${subj(t.sub).t}</small></a></li>`).join('')}</ol>${a.length > 30 ? `<p>${L('И ещё {0}. Добавь слово, чтобы сузить.', a.length - 30)}</p>` : ''}` : `<p>${L('Такой темы пока нет. Попробуй другое слово.')}</p>`; try { history.replaceState({ z: all.value }, ''); } catch (e) { } };
    document.body.classList.remove('finding'); all.oninput = draw; if (history.state && history.state.z) { all.value = history.state.z; draw(); }
  }

  /* ---------- Настройки: язык, тема, отклик, перенос прогресса ---------- */
  function settings() {
    const seg = (id, at, a) => `<div class="seg" id="${id}">${a.map(([v, t]) => `<button data-v="${v}"${v === at ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${t}</button>`).join('')}</div>`, enN = TOPICS.filter(isEn).length;
    app.innerHTML = `${head('', L('Настройки'))}<main class="in sets"><h1>${L('Настройки')}</h1>
      <section class="box"><h2>${L('Язык')}</h2>${seg('lang', LANG, [['ru', 'Русский'], ['en', 'English']])}<p class="nb">${LANG === 'en' && enN < TOPICS.length ? L('Уроков на английском: {0} из {1}. Остальные откроются на русском, перевод идёт.', enN, TOPICS.length) : L('Работает без интернета. Прогресс общий для обоих языков.')}</p></section>
      <section class="box"><h2>${L('Тема оформления')}</h2>${seg('look', LOOK.mode, [['auto', L('Как в телефоне')], ['light', L('Светлая')], ['dark', L('Тёмная')]])}</section>
      ${AND ? `<section class="box"><button class="sw" id="hap" role="switch" aria-checked="${LOOK.haptic}"><span><b>${L('Отклик при нажатии')}</b><small>${L('Лёгкая вибрация на кнопках и ответах')}</small></span><i></i></button></section>` : ''}
      <details class="box set"><summary><b>${L('Перенести или сбросить прогресс')}</b>${ic('down')}</summary><p>${L(APK ? 'Прогресс хранится на этом телефоне, внутри приложения. При обновлении он остаётся, а если удалить приложение, пропадёт.' : 'Прогресс хранится в этом браузере.')} ${L('Чтобы перенести его в другое место, скопируй код и вставь там.')}</p>
        <button class="btn soft" id="exp">${L('Скопировать код')}</button><label for="code">${L('Код прогресса')}</label><textarea id="code" rows="3" spellcheck="false"></textarea><div class="row"><button class="btn soft" id="imp">${L('Загрузить из кода')}</button><button class="btn soft bad" id="rst">${L('Сбросить всё')}</button></div><p id="msg" role="status"></p></details></main>`;
    $('#lang').onclick = e => { const v = e.target.dataset.v; if (v && v !== LANG) { L.set(v); location.reload(); } };
    $('#look').onclick = e => { const v = e.target.dataset.v; if (!v) return; LOOK.mode = v; app.querySelectorAll('#look button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
    if ($('#hap')) $('#hap').onclick = e => { LOOK.haptic = !LOOK.haptic; e.currentTarget.setAttribute('aria-checked', LOOK.haptic); tick(0); };
    const msg = $('#msg'), all = TOPICS.length;
    $('#exp').onclick = () => { $('#code').value = P.out(); const q = navigator.clipboard && navigator.clipboard.writeText($('#code').value); (q || Promise.reject()).then(() => { msg.textContent = L('Код скопирован.'); }).catch(() => { $('#code').select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } msg.textContent = ok ? L('Код скопирован.') : L('Код в поле выше, скопируй его вручную.'); }); };
    $('#imp').onclick = () => { try { P.in($('#code').value); badge(); msg.textContent = L('Прогресс загружен: {0} из {1} {2} освоено.', cnt(TOPICS), all, pl(all, 'темы', 'тем', 'тем')); msg.scrollIntoView({ block: 'center' }); } catch (e) { msg.textContent = L('Код не подошёл. Проверь, что он скопирован целиком.'); } };
    $('#rst').onclick = e => { if (e.target.dataset.sure) { P.reset(); badge(); settings(); } else { e.target.dataset.sure = 1; e.target.textContent = L('Точно сбросить?'); msg.textContent = L('Все отметки о темах пропадут. Нажми ещё раз, если уверен.'); } };
  }

  /* ---------- Страница направления: ступени и темы ---------- */
  // Верхняя полоса. Над обложкой прозрачная, при прокрутке получает фон и название
  const head = (back, name, x = {}) => `<header class="bar${x.over ? ' over' : ''}"><div class="in"><a class="back" href="#${back}" aria-label="${x.label || L('Назад')}">${ic(x.close ? 'close' : 'back')}</a><span>${name}</span></div>${x.read ? '<i class="rd"></i>' : ''}</header>`;
  function subject(q) {
    const TT = inSub(q.id), SG = STAGES.filter(s => (s.sub || 'm') === q.id && of(s.id).length), n = next(q.id), dn = cnt(TT), fresh = !P.tested(q.id) && !TT.some(t => P.s.t[t.id]), cur = P.s.cur, open = n ? n.st : SG[SG.length - 1].id, on = n && P.status(n.id) === 'go';
    app.innerHTML = `${head('', q.t, { over: 1, label: L('Все направления') })}<header class="hero${fresh && DIAG[q.id] ? ' tall' : ''}">${art(q.id)}<div class="in"><h1>${q.t2}</h1>
      ${fresh ? DIAG[q.id] ? `<p>${L('Сначала найдём, где у тебя твёрдая почва. Проверка короткая: она остановится сама, когда задачи станут незнакомыми.')}</p><div class="row"><a class="btn inv" href="#proverka-${q.h}">${L('Найти, с чего начать')}</a><a class="btn line" href="#tema-${TT[0].id}">${q.go}</a></div>` : `<p>${q.d}</p><div class="row"><a class="btn inv" href="#tema-${TT[0].id}">${ic('play')}${q.go}</a></div>`
        : n ? `<p class="nx">${on ? L('Продолжаем') : L('Дальше')}: <strong>${esc(n.t)}</strong></p><div class="row"><a class="btn inv" href="#tema-${n.id}">${ic('play')}${on ? L('Продолжить урок') : L('Начать урок')}</a>${cur && BY[cur.id] && BY[cur.id].sub === q.id && cur.k === 'z' ? `<a class="btn line" href="#zadachi-${cur.id}">${L('К задачам: {0} из {1}', cur.i + 1, cur.q.length)}</a>` : ''}</div>` : `<p>${L('Все темы пройдены. Заходи на повторение, чтобы ничего не забылось.')}</p>`}
      </div></header>
      <main class="in sheet"><p class="sum">${ring(dn / TT.length, Math.round(dn / TT.length * 100) + '%')}<span>${doneOf(`<b>${dn}</b>`, TT.length)}</span></p>
      ${SG.map(s => { const a = of(s.id), k = cnt(a); return `<details class="st" id="st-${s.id}"${s.id === open ? ' open' : ''}><summary>${ring(k / a.length, k === a.length ? ic('ok') : `${k}/${a.length}`, k === a.length ? 'full' : '')}<span class="sn">${s.num ? `<small class="sg">${s.g}</small>` : ''}<b>${s.t}</b><small>${s.d}</small></span>${ic('down')}</summary><ol class="rows">${a.map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span></a></li>`).join('')}</ol></details>`; }).join('')}</main>`;
  }

  /* ---------- Урок ---------- */
  function lesson(t) {
    const calc = 'fm'.includes(t.sub), g = stage(t.st), PARTS = [...(t.life ? [['life', L('В жизни'), 'life']] : []), ['ex', L('Разборы'), 'list'], ...(t.tog.length ? [['tog', L('Вместе'), 'hand']] : []), ...(t.teach ? [['teach', L('Объясни другому'), 'talk']] : [])];
    const need = t.need.map(id => BY[id]).filter(x => x && !good(x.id)), cur = P.s.cur, h2 = (i, x) => `<h2>${ic(i, 'hi')}${x}</h2>`;
    app.innerHTML = `${head(subj(t.sub).h, esc(t.t), { over: 1, read: 1, label: L('К списку тем') })}<header class="cover">${art(t.sub)}</header>
      <main class="in read sheet"><p class="where">${g.num ? g.g : subj(t.sub).t} · ${esc(t.s)}</p><h1>${esc(t.t)}</h1><p class="goal">${H(t.goal)}</p>
      ${LANG === 'en' && !isEn(t) ? `<p class="ru">${L('Этот урок пока на русском. Перевод уже в работе.')}</p>` : ''}
      ${need.length ? `<p class="need">${L('Опирается на: ')}${need.map(x => `<a href="#tema-${x.id}">${esc(x.t)}</a>`).join(', ')}</p>` : ''}
      ${PARTS.length > 2 ? `<div class="toc scroll" role="navigation" aria-label="${L('Части урока')}">${PARTS.map(([k, x, i]) => `<button data-to="${k}">${ic(i)}${x}</button>`).join('')}</div>` : ''}
      <section class="say">${B(t.say)}</section>
      ${t.cmp ? `<section class="cmp">${h2('same', L('На что это похоже'))}${B(t.cmp)}</section>` : ''}
      <section class="rule">${h2('bulb', L('Коротко'))}${B(t.rule)}</section>
      ${t.life ? `<section id="p-life">${h2('life', L('В жизни'))}<ul class="life">${t.life.map(x => `<li>${H(x)}</li>`).join('')}</ul></section>` : ''}
      <section id="p-ex">${h2('list', calc ? L('Разбор по шагам') : L('Разборы'))}${t.ex.map((e, i) => `<div class="ex" data-i="${i}"><p class="en">${L(calc ? 'Пример {0}' : 'Случай {0}', i + 1)}</p><div class="eq">${B(e.q)}</div>${e.d ? `<div class="dano"><b>${L('Дано')}</b>${e.d.map(x => `<span>${H(x)}</span>`).join('')}</div>` : ''}<ol>${e.s.map(x => `<li hidden>${/@@/.test(x) ? B(x) : H(x)}</li>`).join('')}</ol><p class="ea" hidden>${calc ? L('Ответ') : L('Вывод')}: ${H(e.a)}</p><button class="btn soft">${L('Показать первый шаг')}</button></div>`).join('')}</section>
      ${t.tog.length ? `<section id="p-tog" class="tgs">${h2('hand', L('Решаем вместе'))}<p>${calc ? L('Ты делаешь шаг, я сразу проверяю. Так рука привыкает к порядку.') : L('Разбираем случай по шагам: ты решаешь, я подсказываю.')}</p><a class="btn inv" href="#vmeste-${t.id}">${t.tog.length > 1 ? L('Решать вместе: {0} {1}', t.tog.length, pl(t.tog.length, 'задача', 'задачи', 'задач')) : L('Решать вместе')}</a></section>` : ''}
      ${t.oops && t.oops.length ? `<section class="oops">${h2('warn', L('Где ошибаются'))}<ul>${t.oops.map(o => `<li>${H(o)}</li>`).join('')}</ul></section>` : ''}
      ${t.teach ? `<section id="p-teach" class="teach">${h2('talk', L('Объясни другому'))}<p>${L('Если смог объяснить, значит, понял сам.')}</p><h3>${L('Ребёнку, в двух словах')}</h3><p>${H(t.teach.say)}</p><h3>${L('Вопрос ученику')}</h3><p>${H(t.teach.ask[0])}</p><details><summary>${L('Ответ')}</summary><p>${H(t.teach.ask[1])}</p></details><h3>${calc ? L('Покажи дома') : L('Попробуй на деле')}</h3><p>${H(t.teach.do)}</p></section>` : ''}
      ${t.src ? `<section class="src">${h2('link', L('Источники'))}<ul>${t.src.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul></section>` : ''}
      <section class="end"><h2>${calc ? L('Теперь сам') : L('Проверь себя')}</h2><p>${calc ? L('Десять задач, от простых к трудным.') : L('Короткие вопросы по теме, от простых к хитрым.')} ${t.gen.length ? L('Можно решать сколько угодно раз: задачи не кончаются, числа каждый раз новые.') : ''}</p></section></main>
      <div class="dock"><div class="in"><button class="btn big" id="solve">${cur && cur.id === t.id && cur.k === 'z' ? L('Продолжить задачи: {0} из {1}', cur.i + 1, cur.q.length) : calc ? L('Решать задачи') : L('Ответить на вопросы')}</button></div></div>`;
    app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => $('#p-' + b.dataset.to).scrollIntoView({ behavior: 'smooth', block: 'start' }));
    app.querySelectorAll('.ex').forEach(x => { const b = x.querySelector('button'), li = [...x.querySelectorAll('li')]; let k = 0; b.onclick = () => { if (P.status(t.id) === 'new') P.put(t.id, { st: 'go' }); if (k < li.length) li[k++].hidden = false; if (k === li.length) { x.querySelector('.ea').hidden = false; b.remove(); } else b.textContent = L('Следующий шаг'); tick(0); }; });
    $('#solve').onclick = () => go('zadachi-' + t.id);
  }

  /* ---------- Одна задача: ввод, проверка, подсказка, решение ---------- */
  const HINT = { ph: L('Число или выражение: 120/60 посчитаю сам'), num: L('Число или дробь: 5; −3; 3/4; 0,75; 1 2/3'), set: L('Все ответы через точку с запятой. Если их нет, нажми «нет»'), pair: L('Числа по порядку через точку с запятой'), int: L('Промежуток: (2;5], через ∪, если кусков несколько'), expr: L('Выражение, например 2x^2−3x+1') };
  const NO = L('нет'), SP = L('пробел'), TG = L('tg');
  function keys(p, t) {
    const c = M.sep();
    if (p.ph) { const w = p.q + p.s + [].concat(p.h || []).join(' '), tr = /\\(sin|cos|tg|tan|arc)|°|угл|угол|angle/.test(w); return [['7', '8', '9', '/', '⌫'], ['4', '5', '6', '·', '−'], ['1', '2', '3', '(', ')'], ['0', c, M.kind(p) === 'num' ? '+' : ';', '√', '·10^'], ...(tr ? [['sin', 'cos', TG, 'arcsin', '^']] : [['^', 'π']])]; }
    const k = M.kind(p), st = +t.st.slice(1), ex = [];
    if (k === 'int') return [['(', '[', ']', ')', '⌫'], ['7', '8', '9', '{', '}'], ['4', '5', '6', '−', '/'], ['1', '2', '3', '∞', '√'], ['0', c, ';', '∪', NO]];
    const v = k === 'expr' ? [...new Set([...M.vars(M.parse(p.a.e)), 'x'])].filter((x, i, a) => a.length === 1 || M.vars(M.parse(p.a.e)).has(x)) : [];
    const rows = [['7', '8', '9', '/', '⌫'], ['4', '5', '6', '−', '+'], ['1', '2', '3', '(', ')'], ['0', c, k === 'set' || k === 'pair' ? ';' : '·', '√', '^']];
    if (k === 'set') ex.push(NO); v.forEach(x => ex.push(x)); if (st > 5 || /π|pi/.test(p.q)) ex.push('π'); if (st >= 8) ex.push('e', 'ln'); if (st < 8) ex.push(SP);
    rows.push(ex.slice(0, 5)); return rows.filter(r => r.length);
  }
  // Голая формула без слов: добавляем, что с ней сделать
  const ask = p => { const k = M.kind(p), q = p.q; if (p.ph || k === 'opts' || !/^\$[^$]+\$\.?$/.test(q.trim())) return q; const f = k === 'expr' ? (p.a.f === 'prod' ? 'Разложи на множители' : p.a.f === 'sum' ? 'Раскрой скобки и приведи подобные' : 'Упрости') : k === 'num' && !/[=<>]|\\[lg]e/.test(q) ? 'Вычисли' : 'Реши'; return L(f) + ': ' + q; };
  // opt: {once: одна попытка без подсказок (проверка), done(ok), t}
  function problem(box, p, o) {
    const k = M.kind(p), t = o.t, tries = k === 'opts' ? 1 : 2, KK = isEn(t) ? window.K_EN : K; let miss = 0, shown = 0, over = false; const hs = [].concat(p.h || []);
    const order = k === 'opts' ? M.rng(o.seed || 1).sh(p.opts.map((_, i) => i)) : [];
    box.innerHTML = `<div class="q">${B(ask(p))}</div>${p.k && p.k.length ? `<p class="ref"><b>${L('Из справочника:')}</b> ${p.k.map(x => H(KK[x] || x)).join('; ')}</p>` : ''}${k === 'opts' ? `<div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${H(p.opts[i])}</button>`).join('')}</div>`
      : `<form class="ans"><label class="vh" for="inp">${L('Ответ')}</label><div class="fld"><input id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" ${touch ? 'inputmode="none"' : ''} placeholder="${L('Твой ответ')}">${p.u ? `<span>${esc(p.u)}</span>` : ''}</div><p class="pre" id="pre">${HINT[p.ph && k === 'num' ? 'ph' : k]}</p><div class="pad" aria-label="${L('Клавиатура')}">${keys(p, t).map(r => `<div>${r.map(x => `<button type="button" data-k="${x}"${x === '⌫' ? ` class="op" aria-label="${L('Стереть')}"` : ` class="${x.length > 3 ? 'wd' : ''}${/^[\d.,]$/.test(x) ? '' : ' op'}"`}>${x === '⌫' ? '<svg viewBox="0 0 24 18" width="24"><path d="M8 2h13v14H8L2 9zM11 6l6 6M17 6l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>' : /^[a-z]$/.test(x) ? `<em>${x}</em>` : x}</button>`).join('')}</div>`).join('')}</div><button class="btn big" type="submit">${L('Проверить')}</button></form>`}
      <div class="fb" role="status"></div><div class="row aid">${o.once ? `<button class="btn soft" data-a="idk">${L('Не знаю')}</button>` : `<button class="btn soft" data-a="hint">${ic('bulb')}${L('Подсказка')}</button><button class="btn soft" data-a="sol">${L('Показать решение')}</button>`}</div>`;
    const fb = box.querySelector('.fb'), inp = box.querySelector('#inp'), aid = box.querySelector('.aid');
    const sol = () => `<div class="sol"><p>${L('Ответ')}: <strong>${H(M.show(p))}${p.u ? ' ' + esc(p.u) : ''}</strong></p>${B(p.s)}</div>`, word = (i, x) => `<p class="w">${i ? `<i class="wi">${ic(i)}</i>` : ''}${x}</p>`;
    const end = (ok, viewed) => {
      over = true; tick(ok ? 1 : viewed ? 0 : 2); aid.remove(); const f = box.querySelector('form'); if (f) { f.querySelector('.pad').remove(); f.querySelector('[type=submit]').remove(); const pr = f.querySelector('.pre'); if (pr) pr.remove(); inp.readOnly = true; f.classList.add(ok ? 'ok' : 'no'); }
      box.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (b.dataset.i === '0') b.classList.add('ok'); });
      const w = L(o.once ? (ok ? 'Верно' : 'Не сошлось, идём дальше') : ok ? (miss ? 'Верно, со второй попытки получилось' : p.l > 2 ? 'Верно, и это была трудная' : 'Верно') : viewed ? 'Разбери решение по шагам' : 'Пока не так');
      fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `${word(ok ? 'ok' : viewed ? 'bulb' : 'no', w)}${o.once ? '' : sol()}<button class="btn big" id="nxt">${L('Дальше')}</button>`;
      const b = $('#nxt'); b.onclick = () => o.done(ok && miss < tries, viewed); b.focus({ preventScroll: true }); if (touch) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const bad = m => { miss++; if (o.once) return end(false); tick(2); fb.className = 'fb no'; fb.innerHTML = word('no', m || L(miss > 1 ? 'Снова не сошлось. Открой подсказку или решение, это не страшно.' : 'Пока не так. Проверь ещё раз.')); if (touch) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (over) return; if (b.dataset.i === '0') end(true); else { b.classList.add('no'); b.disabled = true; bad(); } });
    aid.onclick = e => {
      const q = e.target.closest('[data-a]'), a = q && q.dataset.a; if (!a) return; if (a === 'idk') { miss = 9; return end(false); } if (a === 'sol') { miss = 9; return end(false, true); }
      const d = document.createElement('div'); d.className = 'hint'; d.innerHTML = `${ic('bulb')}<p>${H(hs[shown++])}</p>`; fb.before(d); if (shown >= hs.length) q.remove();
    };
    if (!inp) return;
    const pre = box.querySelector('#pre'), look = () => { let s = inp.value.trim(), h = ''; if (p.ph) { if (!s) { pre.textContent = HINT[k === 'num' ? 'ph' : k]; return; } if (k === 'num' && /[^\d,.\-−]/.test(s)) try { const v = M.calc(s); if (Number.isFinite(v)) h = L('Считаю: ') + md.tex(M.tex(M.lexph(s)) + M.eq(v, 4)); } catch (e) { h = ''; } if (h) pre.innerHTML = h; else pre.textContent = ''; return; } if (s && k !== 'int') try { if (/[\/^√]|\d\s+\d/.test(s)) h = L('Читаю как ') + s.split(';').map(z => md.tex(M.tex(z))).join(' ; '); } catch (e) { h = ''; } if (h) pre.innerHTML = h; else pre.textContent = s ? '' : HINT[k]; };
    const put = x => { let a = inp.selectionStart, b = inp.selectionEnd; if (a === null) a = b = inp.value.length; if (x === '⌫') { if (a === b) a = Math.max(0, a - 1); x = ''; } else if (x === SP) x = ' '; if (x === NO) { inp.value = NO; a = NO.length; } else { if (inp.value === NO) { inp.value = ''; a = b = 0; } inp.value = inp.value.slice(0, a) + x + inp.value.slice(b); a += x.length; } inp.focus({ preventScroll: true }); inp.setSelectionRange(a, a); look(); };
    box.querySelector('.pad').onclick = e => { const b = e.target.closest('button'); if (b) { tick(0); put(b.dataset.k); } };
    inp.oninput = look; if (!touch) inp.focus({ preventScroll: true });
    box.querySelector('form').onsubmit = e => {
      e.preventDefault(); if (over) return; if (!inp.value.trim()) { fb.className = 'fb'; fb.innerHTML = word('', L('Введи ответ или открой подсказку.')); return; }
      const r = M.check(p, inp.value); if (r.ok) return end(true); if (r.soft) { fb.className = 'fb soft'; fb.innerHTML = word('', esc(r.soft)); return; } bad(r.m);
    };
  }

  /* ---------- Занятие: ряд задач ---------- */
  const dots = c => `<div class="dots" aria-label="${L('Задача {0} из {1}', c.i + 1, c.q.length)}">${c.q.map((_, j) => `<i class="${j < c.i ? (c.r[j] ? 'ok' : 'no') : j === c.i ? 'at' : ''}"></i>`).join('')}</div>`;
  const frame = (back, name, c) => `${head(back, name, { close: 1 })}<main class="in work">${c ? dots(c) : ''}<div id="box"></div></main>`;
  // Итог: кольцо, заголовок и, если всё хорошо, конфетти
  const score = (k, n, win) => `<div class="big">${ring(k / n, L('{0} из {1}', `<b>${k}</b>`, n))}${win ? `<span class="cf" aria-hidden="true">${[...Array(26)].map((_, i) => `<i style="--a:${i * 137 % 360}deg;--r:${90 + i * 53 % 90}px;--t:${i % 5 * 40}ms"></i>`).join('')}</span>` : ''}</div>`;
  const item = (id, ref) => { sepOf(BY[id]); return { t: BY[id], p: M.make(BY[id], ref), seed: ref.length * 7 + (parseInt(ref.replace(/\D/g, '')) || 1) }; };
  function practice(t) {
    if (P.status(t.id) === 'new') P.put(t.id, { st: 'go' });
    let c = P.s.cur; if (!c || c.id !== t.id || c.k !== 'z' || c.i >= c.q.length) { c = { k: 'z', id: t.id, q: M.session(t, P.topic(t.id).seen), i: 0, r: [] }; P.cur(c); }
    const step = () => {
      if (c.i >= c.q.length) return finish(); app.innerHTML = frame('tema-' + t.id, esc(t.t), c); scrollTo(0, 0); const x = item(t.id, c.q[c.i]);
      problem($('#box'), x.p, { t, seed: x.seed, done: ok => { c.r[c.i] = ok ? 1 : 0; if (c.q[c.i][0] === 's') P.seen(t.id, c.q[c.i]); c.i++; P.cur(c); step(); } });
    };
    const finish = () => {
      const k = c.r.filter(Boolean).length, n = c.q.length, pass = P.result(t.id, k / n), nx = next(t.sub, t.n), miss = c.q.map((q, j) => c.r[j] ? null : q).filter(Boolean); P.cur(null); tick(pass ? 1 : 0);
      app.innerHTML = frame('tema-' + t.id, esc(t.t)); scrollTo(0, 0);
      $('#box').innerHTML = `<div class="res">${score(k, n, pass)}<h1>${L(pass ? 'Тема освоена' : k / n >= .5 ? 'Почти получилось' : 'Тема пока сырая, и это нормально')}</h1><p>${pass ? L('Вернём её на повторение через несколько дней, чтобы не забылась.') : L('Для зачёта нужно 80%. ') + L(t.gen.length ? 'Перечитай «Коротко» и реши ещё десять: числа будут другими.' : 'Перечитай «Коротко» и разборы, потом попробуй ещё раз.')}</p><div class="row">${pass && nx ? `<a class="btn big" href="#tema-${nx.id}">${L('Дальше: {0}', esc(nx.t))}</a>` : ''}<button class="btn ${pass ? 'soft' : 'big'}" id="again">${L(t.gen.length ? 'Ещё десять задач' : 'Пройти ещё раз')}</button><a class="btn soft" href="#tema-${t.id}">${L('К объяснению')}</a></div>${miss.length ? `<h2>${L('Разобрать ошибки')}</h2>${miss.map(q => { const p = M.make(t, q); return `<details class="mis"><summary><span>${H(ask(p).replace(/\n*@@\d+@@\n*/g, ' '))}</span>${ic('down')}</summary><p>${L('Ответ')}: <strong>${H(M.show(p))}${p.u ? ' ' + esc(p.u) : ''}</strong></p>${B(p.s)}</details>`; }).join('')}` : ''}</div>`;
      $('#again').onclick = () => practice(t); badge();
    };
    step();
  }

  /* ---------- Решаем вместе: задача по маленьким шагам ---------- */
  function together(t, g = 0) {
    const z = t.tog[g]; let i = 0; const log = [];
    const step = () => {
      app.innerHTML = frame('tema-' + t.id, L('Вместе: {0}', esc(t.t)), { i, q: z.st, r: log.map(x => x.ok) }); scrollTo(0, 0);
      const main = $('#box').parentNode, big = document.createElement('div'); big.className = 'tz'; big.innerHTML = `<div class="q">${B(z.q)}</div>${log.length ? `<ol class="lg">${log.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${ic(x.ok ? 'ok' : 'no')}${H(x.q.replace(/\n*@@\d+@@\n*/g, ' '))} <strong>${H(x.a)}</strong></li>`).join('')}</ol>` : ''}`; main.insertBefore(big, $('#box'));
      if (i >= z.st.length) {
        P.put(t.id, { tg: Math.max(P.topic(t.id).tg || 0, g + 1), st: P.topic(t.id).st || 'go' }); tick(1);
        $('#box').innerHTML = `<div class="res"><h1>${L(log.every(x => x.ok) ? 'Решено, каждый шаг твой' : 'Решено вместе')}</h1>${/@@\d+@@/.test(z.end) ? md.block(z.end) : `<p>${H(z.end)}</p>`}<div class="row">${t.tog[g + 1] ? `<button class="btn big" id="more">${L('Следующая задача')}</button>` : `<a class="btn big" href="#zadachi-${t.id}">${L('fm'.includes(t.sub) ? 'Теперь сам: задачи' : 'Проверить себя')}</a>`}<a class="btn soft" href="#tema-${t.id}">${L('К объяснению')}</a></div></div>`; if ($('#more')) $('#more').onclick = () => together(t, g + 1); return;
      }
      const h = document.createElement('p'); h.className = 'stp'; h.textContent = L('Шаг {0} из {1}', i + 1, z.st.length); big.after(h); const p = z.st[i];
      problem($('#box'), p, { t, seed: i * 31 + g + 5, done: ok => { log.push({ ok, q: p.q, a: M.show(p) + (p.u && !p.opts ? ' ' + esc(p.u) : '') }); i++; step(); } });
    }; step();
  }

  /* ---------- Повторение ---------- */
  const rows = a => `<ol class="rows">${a.map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span><small>${subj(t.sub).t}</small></a></li>`).join('')}</ol>`;
  const page = (s, name, body) => `<main class="in pg"><div class="now flat" data-s="${s}">${art(s)}<div class="ct"><h1>${name.replace(/ (с|в|к|на|to|a) /g, ' $1\u00a0')}</h1></div></div>${body}</main>`;
  function review() {
    const due = P.due(), dn = TOPICS.filter(t => P.status(t.id) === 'done'), name = L('Повторение');
    if (!due.length) {
      const soon = dn.map(t => P.topic(t.id).due).filter(Boolean).sort((a, b) => a - b)[0], d = soon - P.today();
      app.innerHTML = page('n', name, `<p class="lead">${dn.length ? d <= 1 ? L('Сегодня повторять нечего. Ближайшая тема вернётся завтра.') : L('Сегодня повторять нечего. Ближайшая тема вернётся через {0} {1}.', d, pl(d, 'день', 'дня', 'дней')) : L('Здесь появятся темы, которые ты освоил: сначала через 3 дня, потом через неделю, три недели и два месяца. Так они остаются в памяти надолго.')}</p>${dn.length ? `<button class="btn big" id="mix">${L('Всё равно размяться')}</button>` : `<a class="btn big" href="#">${L('К темам')}</a>`}`);
      if ($('#mix')) $('#mix').onclick = () => run(M.rng(Date.now()).sh(dn).slice(0, 5), false); return;
    }
    app.innerHTML = page('n', name, `<p class="lead">${L('Пора освежить: {0} {1}', due.length, pl(due.length, 'тема', 'темы', 'тем'))}</p>${rows(due.slice(0, 12))}<button class="btn big" id="go">${L('Начать')}</button>`); $('#go').onclick = () => run(due.slice(0, 5), true);
  }
  function run(ts, count) {
    const r = M.rng(Date.now()), list = ts.flatMap(t => { const n = ts.length < 3 ? 3 : 2, a = r.sh([...t.gen.map((_, i) => 'g' + i + ':' + r.i(1, 1e9)), ...t.tasks.map((_, i) => 's' + i)]).slice(0, n); return a.map(q => [t.id, q]); }), c = { q: list, i: 0, r: [] };
    const step = () => {
      if (c.i >= list.length) {
        if (count) ts.forEach(t => { const a = list.map((x, j) => x[0] === t.id ? c.r[j] : null).filter(x => x !== null); P.review(t.id, a.filter(Boolean).length > a.length / 2); });
        const weak = ts.filter(t => list.some((x, j) => x[0] === t.id && !c.r[j])), k = c.r.filter(Boolean).length; app.innerHTML = frame('povtor', L('Повторение')); $('#box').innerHTML = `<div class="res">${score(k, list.length, !weak.length)}<h1>${L(weak.length ? 'Есть что подтянуть' : 'Всё помнишь')}</h1>${weak.length ? `<p>${L('Загляни в эти темы ещё раз:')}</p>${rows(weak)}` : ''}<a class="btn big" href="#">${L('К темам')}</a></div>`; badge(); scrollTo(0, 0); return;
      }
      const [id, q] = list[c.i], x = item(id, q); app.innerHTML = frame('povtor', esc(x.t.t), c); scrollTo(0, 0);
      problem($('#box'), x.p, { t: x.t, seed: x.seed, done: ok => { c.r[c.i++] = ok ? 1 : 0; step(); } });
    }; step();
  }

  /* ---------- Справочник ---------- */
  const tabs = (at, hs) => LIVE.length > 1 ? `<div class="tabs scroll">${LIVE.filter(q => !hs || hs[q.id]).map(q => `<a href="#${at}-${q.h}" data-s="${q.id}"${q.id === P.sub ? ' aria-current="page"' : ''}>${q.t}</a>`).join('')}</div>` : '';
  function rules(q) {
    P.sub = q.id; const TT = inSub(q.id);
    app.innerHTML = page(q.id, L('Справочник'), `${tabs('formuly')}${search('find', L('Поиск'), L('Найти слово'))}${q.id === 'f' ? `<div id="tb"><h2>${L('Таблицы')}</h2><div class="box">${TABLES.map(x => `<details class="tbl"><summary>${x.t}${ic('down')}</summary>${fig.draw.table({ h: x.h, r: x.r })}</details>`).join('')}</div></div>` : ''}<div id="fl"></div>`);
    const draw = () => { const z = low($('#find').value.trim()); const a = TT.filter(t => !z || low(t.t + ' ' + t.goal + ' ' + t.s + ' ' + t.rule).includes(z)); if ($('#tb')) $('#tb').hidden = !!z; $('#fl').innerHTML = a.length ? STAGES.map(s => { const b = a.filter(t => t.st === s.id); return b.length ? `<h2>${s.num ? s.g + ': ' : ''}${s.t}</h2>${b.map(t => `<div class="fr"><h3><a href="#tema-${t.id}">${esc(t.t)}${ic('next')}</a></h3>${B(t.rule)}</div>`).join('')}` : ''; }).join('') : `<p>${L('Ничего не нашлось. Попробуй одно слово.')}</p>`; };
    $('#find').oninput = draw; draw(); const at = $('.tabs [aria-current]'); if (at) at.parentNode.scrollLeft = at.offsetLeft - 20;
  }

  /* ---------- Стартовая проверка ---------- */
  const DIAG = { m: { e1: [['poryadok', 1], ['stolbik', 1], ['zadachi4', 2]], e2: [['drobplus', 1], ['drobmul', 1], ['desyat', 2], ['procent', 1]], e3: [['minusmul', 2], ['modul', 1], ['uravn', 1], ['proporcii', 0]], e4: [['stepen', 0], ['fsu', 0], ['mnozhiteli', 1], ['sistemy', 1], ['treug', 0]], e5: [['korni2', 2], ['kvur', 0], ['parabola', 0], ['pifagor', 1]], e6: [['intervaly', 0], ['nermodul', 0], ['arifprog', 0], ['krugtrig', 1], ['veroyat', 1]], e7: [['triguravn', 0], ['proizvprav', 0], ['issled', 0], ['stereo2', 0]], e8: [['pokaz', 0], ['logar', 0], ['integral', 0], ['piramida', 0]] },
    f: { f1: [['fvel', 1], ['fperevod', 0], ['fvyraz', 1]], f2: [['fskorost', 0], ['fplotn', 0], ['fdavl', 0], ['frab', 1]], f3: [['fteplo', 1], ['fom', 0], ['fparal', 0], ['ftokp', 1]], f4: [['fput', 0], ['fpad', 0], ['fnewt', 1], ['fimp', 0]], f5: [['fbros', 1], ['fizo', 0], ['fmend', 0], ['fterm', 0]], f6: [['fkul', 0], ['feds', 0], ['famp', 0], ['find', 1]], f7: [['fgarm', 0], ['ftrans', 0], ['femv', 0]], f8: [['ffoton', 0], ['fpolur', 0], ['fsvyaz', 0]] } };
  function test(sb) {
    const DG = DIAG[sb.id], SG = STAGES.filter(q => DG[q.id]), was = P.tested(sb.id); P.sub = sb.id;
    app.innerHTML = page(sb.id, L('Найти, с чего начать'), `${tabs('proverka', DIAG)}<p class="lead">${L('Задачи идут от простых к трудным, по несколько на каждую ступень. Как только на ступени не сойдутся две, проверка остановится. Подсказок здесь нет, а «Не знаю» это честный и полезный ответ.')}</p>${was ? `<p class="nb">${L('Прошлая проверка: {0} из {1}. Новая заменит её, освоенные темы останутся.', was.ok, was.n)}</p>` : ''}<button class="btn big" id="go">${L('Начать проверку')}</button>`);
    $('#go').onclick = () => {
      const seed = Date.now(), r = M.rng(seed); let s = 0, j = 0; const log = [];
      const step = () => {
        const sid = SG[s].id, Q = DG[sid];
        if (j >= Q.length) { if (log.filter(x => x.s === s && !x.ok).length >= 2 || s === SG.length - 1) return end(); s++; j = 0; return step(); }
        const [id, g] = Q[j], t = BY[id]; sepOf(t); app.innerHTML = `${head(sb.h, L('Проверка: {0}, задача {1} из {2}', SG[s].g, j + 1, Q.length), { close: 1, label: L('Выйти') })}<main class="in work"><div class="dots">${Q.map((_, i) => { const x = log.find(z => z.s === s && z.j === i); return `<i class="${x ? x.ok ? 'ok' : 'no' : i === j ? 'at' : ''}"></i>`; }).join('')}</div><div id="box"></div></main>`; scrollTo(0, 0);
        problem($('#box'), t.gen[g](M.rng(r.i(1, 1e9))), { t, once: true, seed: r.i(1, 1e6), done: ok => { log.push({ s, j, id, ok }); j++; step(); } });
      };
      const end = () => {
        const stop = log.filter(x => x.s === s && !x.ok).length >= 2 ? s : SG.length, gaps = log.filter(x => !x.ok && x.s < stop).map(x => x.id), k = log.filter(x => x.ok).length;
        inSub(sb.id).forEach(t => { const i = SG.findIndex(q => q.id === t.st); const hit = log.find(x => x.id === t.id); if (P.status(t.id) === 'done') return; const kn = i >= 0 && i < stop ? !(hit && !hit.ok) : !!(hit && hit.ok); if (kn) P.put(t.id, { st: 'known' }); else if (P.status(t.id) === 'known') P.put(t.id, { st: 'new' }); });
        const first = gaps[0] ? BY[gaps[0]] : stop < SG.length ? of(SG[stop].id).find(t => !good(t.id)) : null; P.test(sb.id, { ok: k, n: log.length }, first ? first.n : 0);
        app.innerHTML = frame(sb.h, L('Проверка')); scrollTo(0, 0);
        $('#box').innerHTML = `<div class="res">${score(k, log.length, !first)}<h1>${first ? L('Начинаем с темы «{0}»', esc(first.t)) : L('Школьная программа у тебя в руках')}</h1><p>${stop === 0 ? L('Пойдём с самого начала, эти темы короткие.') : stop < SG.length ? L('Всё до ступени «{0}» отмечено как знакомое{1}. Любую тему всё равно можно открыть и повторить.', SG[stop].t, gaps.length ? L(', кроме пробелов ниже') : '') : L('Можно выбрать любую тему и решать трудные задачи.')}</p>${gaps.length ? `<h2>${L('Пробелы, которые закроем первыми')}</h2>${rows(gaps.map(id => BY[id]))}` : ''}<div class="row">${first ? `<a class="btn big" href="#tema-${first.id}">${L('Начать урок')}</a>` : ''}<a class="btn soft" href="#${sb.h}">${L('Ко всем темам')}</a></div></div>`;
      };
      step();
    };
  }

  /* ---------- Переходы ---------- */
  const badge = () => { const n = P.due().length, b = $('#due'); b.hidden = !n; b.textContent = n; };
  // Полоса сверху: прозрачная над обложкой, с фоном после прокрутки. Там же полоска прочитанного
  let was = '';
  const bars = () => { // светлые или тёмные значки в строке состояния телефона
    const b = $('.bar'), over = b && b.classList.contains('over') && !b.classList.contains('on'), x = (over || LOOK.dark ? 'l' : 'd') + (LOOK.dark ? 'd' : 'l'); if (x !== was && AND) try { AND.bars(x[0] === 'l', LOOK.dark); was = x; } catch (e) { }
  };
  let wait = 0; const onscroll = () => { if (wait) return; wait = requestAnimationFrame(() => { wait = 0; const b = $('.bar'); if (b) { const y = scrollY, c = $('.cover,.hero'), lim = c && b.classList.contains('over') ? c.offsetHeight - 90 : 4; if (b.classList.contains('on') !== y > lim) { b.classList.toggle('on', y > lim); bars(); } const r = b.querySelector('.rd'); if (r) r.style.transform = `scaleX(${Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(3)})`; } }); };
  addEventListener('scroll', onscroll, { passive: true }); LOOK.on = () => { was = ''; bars(); };
  // «Назад» возвращает на то же место списка: помним прокрутку и открытые разделы каждого экрана в пути
  const way = []; let turn = 0; // turn: если пользователь ушёл, пока тема грузилась, старый экран не рисуем
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function route() {
    const h = location.hash.slice(1), [a, id] = h.split('-'), t = BY[id], byH = x => LIVE.find(q => q.h === x), dflt = LIVE.find(q => q.id === P.sub) || LIVE[0], sb = byH(a), me = ++turn; let r = 'home', s = '', draw = home, ts = [];
    if (['tema', 'zadachi', 'vmeste'].includes(a) && t) { P.sub = s = t.sub; ts = [t]; draw = () => { sepOf(t); a === 'zadachi' ? practice(t) : a === 'vmeste' && t.tog.length ? together(t) : lesson(t); }; }
    else if (h === 'nastroyki') draw = settings;
    else if (h === 'povtor') { r = h; ts = P.due(); if (!ts.length) ts = TOPICS.filter(x => P.status(x.id) === 'done'); draw = review; } else if (a === 'formuly') { r = a; const q = byH(id) || dflt; P.sub = s = q.id; ts = inSub(q.id); draw = () => rules(q); } else if (a === 'proverka') { r = a; const q = [byH(id), dflt, LIVE.find(q => DIAG[q.id])].find(q => q && DIAG[q.id]); P.sub = s = q.id; ts = Object.values(DIAG[q.id]).flat().map(x => BY[x[0]]); draw = () => test(q); }
    else if (sb) { P.sub = s = sb.id; draw = () => subject(sb); }
    const back = way.length > 1 && way[way.length - 2].h === h, from = way[way.length - 1], first = !from;
    if (from) { from.y = from.y2 === undefined ? scrollY : from.y2; from.o = [...document.querySelectorAll('details.st[open]')].map(x => x.id); } let keep = null; if (back) { way.pop(); keep = way[way.length - 1]; } else if (!from || from.h !== h) way.push({ h });
    const paint = () => {
      document.body.dataset.v = a || 'home'; document.body.dataset.s = s; document.querySelectorAll('#nav a').forEach(x => { if (x.dataset.r === r) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
      document.title = (t ? t.t + ' · ' : '') + L('Физика-математика'); badge(); document.body.classList.remove('finding');
    };
    const show = () => {
      if (me !== turn) return; const put = () => { paint(); draw(); if (keep && keep.o && keep.o.length) document.querySelectorAll('details.st').forEach(x => { x.open = keep.o.includes(x.id); }); scrollTo(0, keep ? keep.y || 0 : 0); was = ''; bars(); onscroll(); };
      if (first || still || !document.startViewTransition) return put();
      const R = document.documentElement, tab = ['home', 'povtor', 'formuly', 'proverka'], flat = tab.includes(a || 'home') && tab.includes(from.h.split('-')[0] || 'home'); R.dataset.go = flat ? 'tab' : back ? 'back' : 'in';
      // обложка карточки перетекает в обложку экрана и обратно
      const seen = tapped && tapped.isConnected && tapped.dataset.s === s ? tapped : null, pic = s && !flat ? seen || app.querySelector(`.card[data-s=${s}],.now[data-s=${s}],.hero,.cover`) : null, was0 = from.s; if (pic) pic.style.viewTransitionName = 'pic';
      const vt = document.startViewTransition(() => { put(); const z = pic || (!flat && was0) ? app.querySelector(`.hero,.cover${was0 ? `,.card[data-s=${was0}]` : ''}`) : null; if (z) z.style.viewTransitionName = 'pic'; }); vt.finished.finally(() => { delete R.dataset.go; app.querySelectorAll('.hero,.cover,.card,.now').forEach(x => { x.style.viewTransitionName = ''; }); }); tapped = null;
    };
    const top = way[way.length - 1]; top.s = s; const p = load(ts); if (!p) return show();
    if (from) from.y2 = scrollY; const slow = setTimeout(() => { if (me === turn) { paint(); app.innerHTML = `<main class="in wait" aria-busy="true" aria-label="${L('Открываю…')}"><i></i><i></i><i></i><i></i></main>`; scrollTo(0, 0); } }, first ? 0 : 160); if (first) { paint(); app.innerHTML = '<main class="in wait" aria-busy="true"></main>'; }
    p.then(() => { clearTimeout(slow); show(); }, () => { clearTimeout(slow); if (me === turn) { paint(); app.innerHTML = `<main class="in pg"><h1>${L('Не открылось')}</h1><p>${L('Файл с темой не прочитался. Попробуй ещё раз.')}</p><button class="btn big" id="re">${L('Открыть снова')}</button></main>`; $('#re').onclick = route; } }).finally(() => { if (from) delete from.y2; });
  }
  document.querySelectorAll('#nav a').forEach(x => { x.innerHTML = `<span>${ic(x.dataset.r)}${x.dataset.r === 'povtor' ? '<b id="due" hidden></b>' : ''}</span><em>${L(x.dataset.t)}</em>`; }); $('#nav').setAttribute('aria-label', L('Разделы'));
  P.read(); P.onsync = () => { badge(); if (!location.hash || location.hash === '#') home(); }; addEventListener('hashchange', route); route(); P.cloud(); if (AND) try { AND.ready(); } catch (e) { }
}
