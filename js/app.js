// Экраны: направления, темы, урок, задачи, «решаем вместе», повторение, справочник, проверка
{
  const $ = s => document.querySelector(s), app = $('#app'), H = md.inline, B = md.block, esc = md.esc;
  const APK = location.hostname === 'appassets.androidplatform.net';
  const touch = APK || matchMedia('(pointer:coarse)').matches, pl = M.plural;
  const stage = id => STAGES.find(s => s.id === id), of = id => TOPICS.filter(t => t.st === id), good = id => ['done', 'known'].includes(P.status(id));
  const go = h => { if (location.hash === '#' + h || (!h && !location.hash)) route(); else location.hash = h; };
  const MARK = { new: ['', 'не начата'], go: ['half', 'начата'], done: ['full', 'освоена'], known: ['ring', 'знаешь по проверке'] };
  const mark = id => { const m = MARK[P.status(id)]; return `<i class="mk ${m[0]}" title="${m[1]}"></i><span class="vh">${m[1]}</span>`; };
  // Следующая тема: начатая, потом первая неосвоенная после точки старта, потом оставшиеся пробелы
  const LIVE = SUBS.filter(q => TOPICS.some(t => t.sub === q.id)), subj = id => SUBS.find(q => q.id === id), inSub = id => TOPICS.filter(t => t.sub === id);
  function next(sub, after) {
    const TT = inSub(sub), from = after !== undefined ? after + 1 : 0, go1 = after === undefined && TT.filter(t => P.status(t.id) === 'go').sort((a, b) => (P.topic(b.id).ts || 0) - (P.topic(a.id).ts || 0))[0];
    const st = Math.max(from, P.start(sub));
    return go1 || TT.find(t => t.n >= st && !good(t.id)) || TT.find(t => !good(t.id));
  }

  /* ---------- Догрузка тем: файл приходит, когда тему открыли ---------- */
  const GOT = {}, inject = f => GOT[f] = GOT[f] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = f; e.async = false; e.onload = ok; e.onerror = () => { delete GOT[f]; e.remove(); no(Error(f)); }; document.head.append(e); });
  const load = ts => { const k = [...new Set(ts.filter(t => t && t.lite).map(t => t.k))]; return k.length ? Promise.all(k.flatMap(i => PACKS[i]).map(inject)) : null; };

  /* ---------- Главная: направления ---------- */
  const PIC = { // маленький рисунок на полосе направления
    f: '<ellipse cx="48" cy="40" rx="38" ry="14"/><ellipse cx="48" cy="40" rx="38" ry="14" transform="rotate(60 48 40)"/><ellipse cx="48" cy="40" rx="38" ry="14" transform="rotate(120 48 40)"/><circle cx="48" cy="40" r="6" class="d"/><circle cx="86" cy="40" r="4.5" class="r"/>',
    m: '<path d="M6 70H92M14 78V4"/><path d="M20 12C28 74 56 74 64 12" stroke-width="4"/><circle cx="42" cy="58" r="5.5" class="r"/>',
    a: '<path d="M48 14L18 44M48 14L78 44M18 44L34 70M18 44L62 70M78 44L62 70"/><circle cx="48" cy="14" r="8" class="d"/><circle cx="18" cy="44" r="7" class="d"/><circle cx="78" cy="44" r="7" class="d"/><circle cx="34" cy="70" r="6" class="d"/><circle cx="62" cy="70" r="6" class="r"/>',
    z: '<path d="M48 4L82 16V40C82 58 66 70 48 77C30 70 14 58 14 40V16Z" stroke-width="4"/><circle cx="48" cy="35" r="8" class="r"/><path d="M48 42V56" stroke-width="6"/>',
    k: '<circle cx="48" cy="42" r="21" stroke-width="4"/><path d="M29 51C14 60 6 68 10 72C16 78 48 62 68 44C86 28 92 16 86 11C82 8 74 12 64 18" stroke-width="3.4"/><circle cx="20" cy="16" r="4.5" class="r"/>',
    c: '<path d="M38 6H58M42 6V30L20 68C17 74 20 78 26 78H70C76 78 79 74 76 68L54 30V6" stroke-width="4"/><path d="M30 54H66"/><circle cx="42" cy="66" r="5" class="r"/><circle cx="57" cy="64" r="3.5" class="d"/>',
    b: '<path d="M30 4C30 26 66 30 66 42C66 56 30 58 30 80M66 4C66 26 30 30 30 42C30 56 66 58 66 80" stroke-width="4"/><path d="M34 12H62M38 21H58M38 63H58M34 72H62"/><circle cx="48" cy="42" r="5" class="r"/>',
    g: '<path d="M4 74L36 18L54 48L64 34L92 74Z" stroke-width="4"/><path d="M27 34L34 40L40 34L46 38"/><circle cx="76" cy="16" r="7" class="r"/>',
    t: '<path d="M73.3 34.8L82.6 35.8L82.6 46.2L73.3 47.2L70.2 54.5L76.2 61.8L68.8 69.2L61.5 63.2L54.2 66.3L53.2 75.6L42.8 75.6L41.8 66.3L34.5 63.2L27.2 69.2L19.8 61.8L25.8 54.5L22.7 47.2L13.4 46.2L13.4 35.8L22.7 34.8L25.8 27.5L19.8 20.2L27.2 12.8L34.5 18.8L41.8 15.7L42.8 6.4L53.2 6.4L54.2 15.7L61.5 18.8L68.8 12.8L76.2 20.2L70.2 27.5Z" stroke-width="4"/><circle cx="48" cy="41" r="10" class="r"/>',
    p: '<path d="M30 16L8 41L30 66M66 16L88 41L66 66" stroke-width="5"/><path d="M55 12L41 70" stroke-width="4"/><circle cx="48" cy="41" r="6" class="r"/>',
    n: '<path d="M34 78V64C20 58 14 48 14 36C14 18 28 5 46 5C64 5 76 17 77 34L86 48L77 52V60C77 64 74 66 70 66H62V78" stroke-width="4"/><path d="M34 34C34 24 44 20 50 25C58 22 63 31 58 37C58 45 48 47 45 41C39 43 33 40 34 34Z"/><circle cx="47" cy="33" r="4" class="r"/>',
    w: '<circle cx="40" cy="34" r="26" stroke-width="4"/><path d="M59 53L84 77" stroke-width="7"/><path d="M28 34L37 43L53 25" stroke-width="4.5"/>',
    o: '<path d="M4 42C20 18 36 12 48 12C60 12 76 18 92 42C76 66 60 72 48 72C36 72 20 66 4 42Z" stroke-width="4"/><circle cx="48" cy="42" r="16"/><circle cx="48" cy="42" r="6" class="r"/><path d="M48 2V-1M20 10L17 6M76 10L79 6"/>',
    r: '<path d="M8 8H60V38H30L18 50V38H8Z" stroke-width="4"/><path d="M68 28H90V62H80V74L66 62H40V50" stroke-width="4"/><circle cx="24" cy="23" r="3.5" class="r"/><circle cx="34" cy="23" r="3.5" class="r"/><circle cx="44" cy="23" r="3.5" class="r"/>'
  };
  const cnt = a => a.filter(t => good(t.id)).length, tm = n => pl(n, 'тема', 'темы', 'тем');
  const band = q => { const a = inSub(q.id), k = cnt(a); return `<a class="sub" data-s="${q.id}" href="#${q.h}"><span class="in"><svg viewBox="0 0 96 82" aria-hidden="true">${PIC[q.id]}</svg><span class="sx"><b>${q.t}</b><small>${q.d}</small><span class="pb"><i style="width:${(k / a.length * 100).toFixed(1)}%"></i></span><small>${k ? `${k} из ${a.length} ${pl(a.length, 'темы', 'тем', 'тем')} освоено` : `${a.length} ${tm(a.length)}`}</small></span></span></a>`; };
  // Направления: каждая тема энциклопедии и каждый прежний раздел
  const dirs = () => { const n = STAGES.reduce((k, x) => { const m = of(x.id).length; return k + (x.deep ? 0 : x.enc ? m : m ? 1 : 0); }, 0); return n + ' ' + pl(n, 'направление', 'направления', 'направлений'); };
  // Поиск по названию, цели, разделу и области; сначала совпадения в названии
  const low = s => s.toLowerCase().replace(/ё/g, 'е');
  function hits(z) {
    const w = low(z).split(/\s+/).filter(Boolean); if (!w.length || low(z).trim().length < 2) return null; const r = [];
    TOPICS.forEach(t => { const a = low(t.t), b = low(t.s + ' ' + stage(t.st).t + ' ' + t.goal + ' ' + subj(t.sub).t); let p = 0; for (const x of w) { const i = a.indexOf(x); if (i >= 0) p += i === 0 || /[^a-zа-я0-9]/.test(a[i - 1]) ? 4 : 2; else if (b.includes(x)) p += 1; else return; } r.push([p, t]); });
    return r.sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map(x => x[1]);
  }
  function home() {
    const last = P.sub && subj(P.sub) && inSub(P.sub).length ? P.sub : null, n = last && next(last), cur = P.s.cur && BY[P.s.cur.id] && P.s.cur.k === 'z' ? P.s.cur : null;
    app.innerHTML = `<header class="hero top"><div class="in"><h1>Физика-математика</h1>${n ? `<p class="nx">${esc(subj(last).t)}, ${P.status(n.id) === 'go' ? 'продолжаем' : 'дальше'}: <strong>${esc(n.t)}</strong></p><div class="row"><a class="btn inv" href="#${cur ? 'zadachi-' + cur.id : 'tema-' + n.id}">${cur ? `К задачам: ${cur.i + 1} из ${cur.q.length}` : P.status(n.id) === 'go' ? 'Продолжить урок' : 'Начать урок'}</a></div>` : '<p>Простыми словами, с примерами из жизни и разбором каждого шага. Выбери, с чего начать.</p>'}</div></header>
      <div class="in find"><label class="vh" for="all">Поиск по всему учебнику</label><input id="all" type="search" autocomplete="off" placeholder="Поиск: гамма, DDoS, память, Марс"><p class="tot">${dirs()} и ${TOPICS.length} ${pl(TOPICS.length, 'урок', 'урока', 'уроков')}</p><div id="hits"></div></div>
      <main class="subs">${GROUPS.map(([g, ids]) => { const L = LIVE.filter(q => ids.includes(q.id)); return L.length ? `<h2 class="in">${g}</h2>${L.map(band).join('')}` : ''; }).join('')}</main>
      <div class="in"><details class="set"><summary>Перенести или сбросить прогресс</summary><p>${APK ? 'Прогресс хранится на этом телефоне, внутри приложения. При обновлении он остаётся, а если удалить приложение, пропадёт.' : `Прогресс хранится в этом браузере${window.claude ? ' и в твоём личном хранилище страницы' : ''}.`} Чтобы перенести его в другое место, скопируй код и вставь там.</p>
        <div class="row"><button class="btn soft" id="exp">Скопировать код</button></div><label for="code">Код прогресса</label><textarea id="code" rows="3" spellcheck="false"></textarea><div class="row"><button class="btn soft" id="imp">Загрузить из кода</button><button class="btn soft" id="rst">Сбросить всё</button></div><p id="msg" role="status"></p></details></div>`;
    const all = $('#all'), draw = () => { const a = hits(all.value); $('#hits').innerHTML = !a ? '' : a.length ? `<ol>${a.slice(0, 30).map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span><small>${subj(t.sub).t}</small></a></li>`).join('')}</ol>${a.length > 30 ? `<p>И ещё ${a.length - 30}. Добавь слово, чтобы сузить.</p>` : ''}` : '<p>Такой темы пока нет. Попробуй другое слово.</p>'; try { history.replaceState({ z: all.value }, ''); } catch (e) { } };
    all.oninput = draw; if (history.state && history.state.z) { all.value = history.state.z; draw(); }
    const msg = $('#msg');
    $('#exp').onclick = () => { $('#code').value = P.out(); const q = navigator.clipboard && navigator.clipboard.writeText($('#code').value); (q || Promise.reject()).then(() => { msg.textContent = 'Код скопирован.'; }).catch(() => { $('#code').select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } msg.textContent = ok ? 'Код скопирован.' : 'Код в поле выше, скопируй его вручную.'; }); };
    $('#imp').onclick = () => { try { P.in($('#code').value); home(); $('.set').open = true; $('#msg').textContent = 'Прогресс загружен: ' + TOPICS.filter(t => good(t.id)).length + ' из ' + TOPICS.length + ' тем освоено.'; $('#msg').scrollIntoView({ block: 'center' }); } catch (e) { msg.textContent = 'Код не подошёл. Проверь, что он скопирован целиком.'; } };
    $('#rst').onclick = e => { if (e.target.dataset.sure) { P.reset(); home(); scrollTo(0, 0); } else { e.target.dataset.sure = 1; e.target.textContent = 'Точно сбросить?'; msg.textContent = 'Все отметки о темах пропадут. Нажми ещё раз, если уверен.'; } };
  }

  /* ---------- Страница направления: ступени и темы ---------- */
  function curve(sub) { // кривая пути: у математики рост, у физики волна
    const SG = STAGES.filter(s => (s.sub || 'm') === sub && of(s.id).length), N = SG.length, W = 360, X = i => 24 + i * 311.5 / (N - 1), Y = sub === 'f' ? i => 92 - 64 * Math.sin(i * Math.PI / 2 - .5) * (.55 + .45 * i / (N - 1)) : i => 168 - 142 * Math.pow(i / (N - 1), 1.45), done = SG.map(s => { const a = of(s.id); return cnt(a) / a.length; });
    let full = 0; while (full < N && done[full] === 1) full++; const pos = Math.min(N - 1, full + (full < N ? done[full] : 0));
    const path = (a, b) => { let d = ''; for (let k = 0; k <= 120; k++) { const i = a + (b - a) * k / 120; d += (k ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(i).toFixed(1); } return d; };
    return `<svg class="curve" viewBox="0 0 ${W} 200" role="img" aria-label="Путь по ступеням"><path d="${path(0, N - 1)}" class="way"/><path d="${path(0, Math.max(.001, pos))}" class="gone"/>${SG.map((s, i) => `<circle cx="${X(i)}" cy="${Y(i)}" r="${done[i] === 1 ? 6 : 4.5}" class="${done[i] === 1 ? 'on' : 'off'}"/><text x="${X(i)}" y="194" text-anchor="middle">${i && SG[i - 1].g === s.g && s.g === 'ВУЗ' ? '' : s.g === 'С нуля' ? '0' : s.g.replace(' класс', '')}</text>`).join('')}<circle cx="${X(pos)}" cy="${Y(pos)}" r="9" class="me"/></svg>`;
  }
  const NUMG = g => /класс|нуля|ВУЗ|ЕНТ/.test(g);
  function subject(q) {
    const TT = inSub(q.id), SG = STAGES.filter(s => (s.sub || 'm') === q.id && of(s.id).length), n = next(q.id), dn = cnt(TT), fresh = !P.tested(q.id) && !TT.some(t => P.s.t[t.id]), cur = P.s.cur, open = n ? n.st : SG[SG.length - 1].id;
    app.innerHTML = `<header class="hero"><div class="in"><p class="up"><a href="#">← Все направления</a></p><h1>${q.t2}</h1>${SG.every(s => NUMG(s.g)) ? curve(q.id) : `<svg class="pic" viewBox="0 0 96 82" aria-hidden="true">${PIC[q.id]}</svg>`}
      ${fresh ? DIAG[q.id] ? `<p>Сначала найдём, где у тебя твёрдая почва. Проверка короткая: она остановится сама, когда задачи станут незнакомыми.</p><div class="row"><a class="btn inv" href="#proverka-${q.h}">Найти, с чего начать</a><a class="btn line" href="#tema-${TT[0].id}">${q.go}</a></div>` : `<p>${q.d}</p><div class="row"><a class="btn inv" href="#tema-${TT[0].id}">${q.go}</a></div>`
        : n ? `<p class="nx">${P.status(n.id) === 'go' ? 'Продолжаем' : 'Дальше'}: <strong>${esc(n.t)}</strong><br>${H(n.goal)}</p><div class="row"><a class="btn inv" href="#tema-${n.id}">${P.status(n.id) === 'go' ? 'Продолжить урок' : 'Начать урок'}</a>${cur && BY[cur.id] && BY[cur.id].sub === q.id && cur.k === 'z' ? `<a class="btn line" href="#zadachi-${cur.id}">К задачам: ${cur.i + 1} из ${cur.q.length}</a>` : ''}</div>` : '<p>Все темы пройдены. Заходи на повторение, чтобы ничего не забылось.</p>'}
      </div></header>
      <main class="in"><p class="sum"><b>${dn}</b> из ${TT.length} ${pl(TT.length, 'темы', 'тем', 'тем')} освоено</p>
      ${SG.map(s => { const a = of(s.id), k = cnt(a); return `<details class="st" id="st-${s.id}"${s.id === open ? ' open' : ''}><summary>${NUMG(s.g) ? `<span class="sg">${s.g}</span>` : ''}<span class="sn"><b>${s.t}</b><small>${s.d}</small></span><span class="sc">${k}/${a.length}</span></summary><ol>${a.map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span><small>${q.id !== 'm' || t.s === 'Арифметика' || t.s === 'Алгебра' ? '' : t.s}</small></a></li>`).join('')}</ol></details>`; }).join('')}</main>`;
  }

  /* ---------- Урок ---------- */
  function lesson(t) {
    const calc = 'fm'.includes(t.sub), PARTS = [...(t.life ? [['life', 'В жизни']] : []), ['ex', 'Разборы'], ...(t.tog.length ? [['tog', 'Вместе']] : []), ...(t.teach ? [['teach', 'Объясни другому']] : [])];
    const need = t.need.map(id => BY[id]).filter(x => x && !good(x.id)), all = t.gen.length ? 'задачи не кончаются, числа каждый раз новые' : '';
    app.innerHTML = `<header class="bar"><div class="in"><a class="back" href="#${subj(t.sub).h}" aria-label="К списку тем">←</a><span>${NUMG(stage(t.st).g) ? stage(t.st).g : subj(t.sub).t} · ${esc(t.s)}</span></div></header>
      <main class="in read"><h1>${esc(t.t)}</h1><p class="goal">${H(t.goal)}</p>
      ${need.length ? `<p class="need">Опирается на: ${need.map(x => `<a href="#tema-${x.id}">${esc(x.t)}</a>`).join(', ')}</p>` : ''}
      ${PARTS.length > 2 ? `<div class="toc scroll" role="navigation" aria-label="Части урока">${PARTS.map(([k, x]) => `<button data-to="${k}">${x}</button>`).join('')}</div>` : ''}
      <section class="say">${B(t.say)}</section>
      ${t.cmp ? `<section class="cmp"><h2>На что это похоже</h2>${B(t.cmp)}</section>` : ''}
      <section class="rule"><h2>Коротко</h2>${B(t.rule)}</section>
      ${t.life ? `<section id="p-life"><h2>В жизни</h2><ul class="life">${t.life.map(x => `<li>${H(x)}</li>`).join('')}</ul></section>` : ''}
      <section id="p-ex"><h2>${calc ? 'Разбор по шагам' : 'Разборы'}</h2>${t.ex.map((e, i) => `<div class="ex" data-i="${i}"><div class="eq">${B(e.q)}</div>${e.d ? `<div class="dano"><b>Дано</b>${e.d.map(x => `<span>${H(x)}</span>`).join('')}</div>` : ''}<ol>${e.s.map(x => `<li hidden>${/@@/.test(x) ? B(x) : H(x)}</li>`).join('')}</ol><p class="ea" hidden>${calc ? 'Ответ' : 'Вывод'}: ${H(e.a)}</p><button class="btn soft">Показать первый шаг</button></div>`).join('')}</section>
      ${t.tog.length ? `<section id="p-tog" class="tgs"><h2>Решаем вместе</h2><p>${calc ? 'Ты делаешь шаг, я сразу проверяю. Так рука привыкает к порядку.' : 'Разбираем случай по шагам: ты решаешь, я подсказываю.'}</p><a class="btn soft" href="#vmeste-${t.id}">${t.tog.length > 1 ? `Решать вместе: ${t.tog.length} ${pl(t.tog.length, 'задача', 'задачи', 'задач')}` : 'Решать вместе'}</a></section>` : ''}
      ${t.oops && t.oops.length ? `<section class="oops"><h2>Где ошибаются</h2><ul>${t.oops.map(o => `<li>${H(o)}</li>`).join('')}</ul></section>` : ''}
      ${t.teach ? `<section id="p-teach" class="teach"><h2>Объясни другому</h2><p>Если смог объяснить, значит, понял сам.</p><h3>Ребёнку, в двух словах</h3><p>${H(t.teach.say)}</p><h3>Вопрос ученику</h3><p>${H(t.teach.ask[0])}</p><details><summary>Ответ</summary><p>${H(t.teach.ask[1])}</p></details><h3>${calc ? 'Покажи дома' : 'Попробуй на деле'}</h3><p>${H(t.teach.do)}</p></section>` : ''}
      ${t.src ? `<section class="src"><h2>Источники</h2><ul>${t.src.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul></section>` : ''}
      <section class="end"><h2>${calc ? 'Теперь сам' : 'Проверь себя'}</h2><p>${calc ? 'Десять задач, от простых к трудным.' : 'Короткие вопросы по теме, от простых к хитрым.'} ${all ? 'Можно решать сколько угодно раз: ' + all + '.' : ''}</p></section></main>
      <div class="dock"><div class="in"><button class="btn big" id="solve">${P.s.cur && P.s.cur.id === t.id && P.s.cur.k === 'z' ? `Продолжить задачи: ${P.s.cur.i + 1} из ${P.s.cur.q.length}` : calc ? 'Решать задачи' : 'Ответить на вопросы'}</button></div></div>`;
    app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => $('#p-' + b.dataset.to).scrollIntoView({ behavior: 'smooth', block: 'start' }));
    app.querySelectorAll('.ex').forEach(x => { const b = x.querySelector('button'), li = [...x.querySelectorAll('li')]; let k = 0; b.onclick = () => { if (P.status(t.id) === 'new') P.put(t.id, { st: 'go' }); if (k < li.length) li[k++].hidden = false; if (k === li.length) { x.querySelector('.ea').hidden = false; b.remove(); } else b.textContent = 'Следующий шаг'; }; });
    $('#solve').onclick = () => go('zadachi-' + t.id);
  }

  /* ---------- Одна задача: ввод, проверка, подсказка, решение ---------- */
  const HINT = { ph: 'Число или выражение: 120/60 посчитаю сам', num: 'Число или дробь: 5; −3; 3/4; 0,75; 1 2/3', set: 'Все ответы через точку с запятой. Если их нет, нажми «нет»', pair: 'Числа по порядку через точку с запятой', int: 'Промежуток: (2;5], через ∪, если кусков несколько', expr: 'Выражение, например 2x^2−3x+1' };
  function keys(p, t) {
    if (p.ph) { const w = p.q + p.s + [].concat(p.h || []).join(' '), tr = /\\(sin|cos|tg|arc)|°|угл|угол/.test(w); return [['7', '8', '9', '/', '⌫'], ['4', '5', '6', '·', '−'], ['1', '2', '3', '(', ')'], ['0', ',', M.kind(p) === 'num' ? '+' : ';', '√', '·10^'], ...(tr ? [['sin', 'cos', 'tg', 'arcsin', '^']] : [['^', 'π']])]; }
    const k = M.kind(p), st = +t.st.slice(1), ex = [];
    if (k === 'int') return [['(', '[', ']', ')', '⌫'], ['7', '8', '9', '{', '}'], ['4', '5', '6', '−', '/'], ['1', '2', '3', '∞', '√'], ['0', ',', ';', '∪', 'нет']];
    const v = k === 'expr' ? [...new Set([...M.vars(M.parse(p.a.e)), 'x'])].filter((x, i, a) => a.length === 1 || M.vars(M.parse(p.a.e)).has(x)) : [];
    const rows = [['7', '8', '9', '/', '⌫'], ['4', '5', '6', '−', '+'], ['1', '2', '3', '(', ')'], ['0', ',', k === 'set' || k === 'pair' ? ';' : '·', '√', '^']];
    if (k === 'set') ex.push('нет'); if (k === 'pair') ex.push(); v.forEach(x => ex.push(x)); if (st > 5 || /π|pi/.test(p.q)) ex.push('π'); if (st >= 8) ex.push('e', 'ln'); if (st < 8) ex.push('пробел');
    rows.push(ex.slice(0, 5)); return rows.filter(r => r.length);
  }
  // Голая формула без слов: добавляем, что с ней сделать
  const ask = p => { const k = M.kind(p), q = p.q; if (p.ph || k === 'opts' || !/^\$[^$]+\$\.?$/.test(q.trim())) return q; const f = k === 'expr' ? (p.a.f === 'prod' ? 'Разложи на множители' : p.a.f === 'sum' ? 'Раскрой скобки и приведи подобные' : 'Упрости') : k === 'num' && !/[=<>]|\\[lg]e/.test(q) ? 'Вычисли' : 'Реши'; return f + ': ' + q; };
  // opt: {once: одна попытка без подсказок (проверка), done(ok), t}
  function problem(box, p, o) {
    const k = M.kind(p), t = o.t, tries = k === 'opts' ? 1 : 2; let miss = 0, shown = 0, over = false; const hs = [].concat(p.h || []);
    const order = k === 'opts' ? M.rng(o.seed || 1).sh(p.opts.map((_, i) => i)) : [];
    box.innerHTML = `<div class="q">${B(ask(p))}</div>${p.k && p.k.length ? `<p class="ref"><b>Из справочника:</b> ${p.k.map(x => H(K[x] || x)).join('; ')}</p>` : ''}${k === 'opts' ? `<div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${H(p.opts[i])}</button>`).join('')}</div>`
      : `<form class="ans"><label class="vh" for="inp">Ответ</label><div class="fld"><input id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" ${touch ? 'inputmode="none"' : ''} placeholder="Твой ответ">${p.u ? `<span>${esc(p.u)}</span>` : ''}</div><p class="pre" id="pre">${HINT[p.ph && k === 'num' ? 'ph' : k]}</p><div class="pad" aria-label="Клавиатура">${keys(p, t).map(r => `<div>${r.map(x => `<button type="button" data-k="${x}"${x === '⌫' ? ' aria-label="Стереть"' : x.length > 3 ? ' class="wd"' : ''}>${x === '⌫' ? '<svg viewBox="0 0 24 18" width="24"><path d="M8 2h13v14H8L2 9zM11 6l6 6M17 6l-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' : /^[a-z]$/.test(x) ? `<em>${x}</em>` : x}</button>`).join('')}</div>`).join('')}</div><button class="btn big" type="submit">Проверить</button></form>`}
      <div class="fb" role="status"></div><div class="row aid">${o.once ? '<button class="btn soft" data-a="idk">Не знаю</button>' : `<button class="btn soft" data-a="hint">Подсказка</button><button class="btn soft" data-a="sol">Показать решение</button>`}</div>`;
    const fb = box.querySelector('.fb'), inp = box.querySelector('#inp'), aid = box.querySelector('.aid');
    const sol = ok => `<div class="sol"><p>Ответ: <strong>${H(M.show(p))}${p.u ? ' ' + esc(p.u) : ''}</strong></p>${B(p.s)}</div>`;
    const end = (ok, viewed) => {
      over = true; aid.remove(); const f = box.querySelector('form'); if (f) { f.querySelector('.pad').remove(); f.querySelector('[type=submit]').remove(); const pr = f.querySelector('.pre'); if (pr) pr.remove(); inp.readOnly = true; }
      box.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (b.dataset.i === '0') b.classList.add('ok'); });
      const w = o.once ? (ok ? 'Верно' : 'Не сошлось, идём дальше') : ok ? (miss ? 'Верно, со второй попытки получилось' : p.l > 2 ? 'Верно, и это была трудная' : 'Верно') : viewed ? 'Разбери решение по шагам' : 'Пока не так';
      fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<p class="w">${w}</p>${o.once ? '' : sol(ok)}<button class="btn big" id="nxt">Дальше</button>`;
      const b = $('#nxt'); b.onclick = () => o.done(ok && miss < tries, viewed); b.focus({ preventScroll: true }); if (touch) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); 
    };
    const bad = m => { miss++; if (o.once) return end(false); fb.className = 'fb no'; fb.innerHTML = `<p class="w">${m || (miss > 1 ? 'Снова не сошлось. Открой подсказку или решение, это не страшно.' : 'Пока не так. Проверь ещё раз.')}</p>`; if (touch) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (over) return; if (b.dataset.i === '0') end(true); else { b.classList.add('no'); b.disabled = true; bad(); } });
    aid.onclick = e => {
      const a = e.target.dataset.a; if (!a) return; if (a === 'idk') { miss = 9; return end(false); } if (a === 'sol') { miss = 9; return end(false, true); }
      const d = document.createElement('div'); d.className = 'hint'; d.innerHTML = `<p>${H(hs[shown++])}</p>`; fb.before(d); if (shown >= hs.length) e.target.remove();
    };
    if (!inp) return;
    const pre = box.querySelector('#pre'), look = () => { let s = inp.value.trim(), h = ''; if (p.ph) { if (!s) { pre.textContent = HINT[k === 'num' ? 'ph' : k]; return; } if (k === 'num' && /[^\d,.\-−]/.test(s)) try { const v = M.calc(s); if (Number.isFinite(v)) h = 'Считаю: ' + md.tex(M.tex(M.lexph(s)) + M.eq(v, 4)); } catch (e) { h = ''; } if (h) pre.innerHTML = h; else pre.textContent = ''; return; } if (s && k !== 'int') try { if (/[\/^√]|\d\s+\d/.test(s)) h = 'Читаю как ' + s.split(';').map(z => md.tex(M.tex(z))).join(' ; '); } catch (e) { h = ''; } if (h) pre.innerHTML = h; else pre.textContent = s ? '' : HINT[k]; };
    const put = x => { let a = inp.selectionStart, b = inp.selectionEnd; if (a === null) a = b = inp.value.length; if (x === '⌫') { if (a === b) a = Math.max(0, a - 1); x = ''; } else if (x === 'пробел') x = ' '; if (x === 'нет') { inp.value = 'нет'; a = 3; } else { if (inp.value === 'нет') { inp.value = ''; a = b = 0; } inp.value = inp.value.slice(0, a) + x + inp.value.slice(b); a += x.length; } inp.focus({ preventScroll: true }); inp.setSelectionRange(a, a); look(); };
    box.querySelector('.pad').onclick = e => { const b = e.target.closest('button'); if (b) put(b.dataset.k); };
    inp.oninput = look; if (!touch) inp.focus({ preventScroll: true });
    box.querySelector('form').onsubmit = e => {
      e.preventDefault(); if (over) return; if (!inp.value.trim()) { fb.className = 'fb'; fb.innerHTML = '<p class="w">Введи ответ или открой подсказку.</p>'; return; }
      const r = M.check(p, inp.value); if (r.ok) return end(true); if (r.soft) {  fb.className = 'fb soft'; fb.innerHTML = `<p class="w">${esc(r.soft)}</p>`; return; } bad(r.m);
    };
  }

  /* ---------- Занятие: ряд задач ---------- */
  const dots = c => `<div class="dots" aria-label="Задача ${c.i + 1} из ${c.q.length}">${c.q.map((_, j) => `<i class="${j < c.i ? (c.r[j] ? 'ok' : 'no') : j === c.i ? 'now' : ''}"></i>`).join('')}</div>`;
  const frame = (back, name, c) => `<header class="bar"><div class="in"><a class="back" href="#${back}" aria-label="Назад">←</a><span>${name}</span></div></header><main class="in work">${c ? dots(c) : ''}<div id="box"></div></main>`;
  const item = (id, ref) => ({ t: BY[id], p: M.make(BY[id], ref), seed: ref.length * 7 + (parseInt(ref.replace(/\D/g, '')) || 1) });
  function practice(t) {
    if (P.status(t.id) === 'new') P.put(t.id, { st: 'go' });
    let c = P.s.cur; if (!c || c.id !== t.id || c.k !== 'z' || c.i >= c.q.length) { c = { k: 'z', id: t.id, q: M.session(t, P.topic(t.id).seen), i: 0, r: [] }; P.cur(c); }
    const step = () => {
      if (c.i >= c.q.length) return finish(); app.innerHTML = frame('tema-' + t.id, esc(t.t), c); scrollTo(0, 0); const x = item(t.id, c.q[c.i]);
      problem($('#box'), x.p, { t, seed: x.seed, done: ok => { c.r[c.i] = ok ? 1 : 0; if (c.q[c.i][0] === 's') P.seen(t.id, c.q[c.i]); c.i++; P.cur(c); step(); } });
    };
    const finish = () => {
      const k = c.r.filter(Boolean).length, n = c.q.length, pass = P.result(t.id, k / n), nx = next(t.sub, t.n), miss = c.q.map((q, j) => c.r[j] ? null : q).filter(Boolean); P.cur(null);
      app.innerHTML = frame('tema-' + t.id, esc(t.t)); scrollTo(0, 0);
      $('#box').innerHTML = `<div class="res"><p class="big">${k} из ${n}</p><h1>${pass ? 'Тема освоена' : k / n >= .5 ? 'Почти получилось' : 'Тема пока сырая, и это нормально'}</h1><p>${pass ? 'Вернём её на повторение через несколько дней, чтобы не забылась.' : 'Для зачёта нужно 80%. ' + (t.gen.length ? 'Перечитай «Коротко» и реши ещё десять: числа будут другими.' : 'Перечитай «Коротко» и разборы, потом попробуй ещё раз.')}</p><div class="row">${pass && nx ? `<a class="btn big" href="#tema-${nx.id}">Дальше: ${esc(nx.t)}</a>` : ''}<button class="btn ${pass ? 'soft' : 'big'}" id="again">${t.gen.length ? 'Ещё десять задач' : 'Пройти ещё раз'}</button><a class="btn soft" href="#tema-${t.id}">К объяснению</a></div>${miss.length ? `<h2>Разобрать ошибки</h2>${miss.map(q => { const p = M.make(t, q); return `<details class="mis"><summary>${H(ask(p).replace(/\n*@@\d+@@\n*/g, ' '))}</summary><p>Ответ: <strong>${H(M.show(p))}${p.u ? ' ' + esc(p.u) : ''}</strong></p>${B(p.s)}</details>`; }).join('')}` : ''}</div>`;
      $('#again').onclick = () => practice(t); badge();
    };
    step();
  }

  /* ---------- Решаем вместе: задача по маленьким шагам ---------- */
  function together(t, g = 0) {
    const z = t.tog[g]; let i = 0; const log = [];
    const step = () => {
      app.innerHTML = frame('tema-' + t.id, 'Вместе: ' + esc(t.t)); scrollTo(0, 0);
      const main = $('#box').parentNode, big = document.createElement('div'); big.className = 'tz'; big.innerHTML = `<div class="q">${B(z.q)}</div>${log.length ? `<ol class="lg">${log.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${H(x.q.replace(/\n*@@\d+@@\n*/g, ' '))} <strong>${H(x.a)}</strong></li>`).join('')}</ol>` : ''}`; main.insertBefore(big, $('#box'));
      if (i >= z.st.length) {
        P.put(t.id, { tg: Math.max(P.topic(t.id).tg || 0, g + 1), st: P.topic(t.id).st || 'go' });
        $('#box').innerHTML = `<div class="res"><h1>${log.every(x => x.ok) ? 'Решено, каждый шаг твой' : 'Решено вместе'}</h1>${/@@\d+@@/.test(z.end) ? md.block(z.end) : `<p>${H(z.end)}</p>`}<div class="row">${t.tog[g + 1] ? '<button class="btn big" id="more">Следующая задача</button>' : `<a class="btn big" href="#zadachi-${t.id}">${'fm'.includes(t.sub) ? 'Теперь сам: задачи' : 'Проверить себя'}</a>`}<a class="btn soft" href="#tema-${t.id}">К объяснению</a></div></div>`; if ($('#more')) $('#more').onclick = () => together(t, g + 1); return;
      }
      const h = document.createElement('p'); h.className = 'stp'; h.textContent = `Шаг ${i + 1} из ${z.st.length}`; big.after(h); const p = z.st[i];
      problem($('#box'), p, { t, seed: i * 31 + g + 5, done: ok => { log.push({ ok, q: p.q, a: M.show(p) + (p.u && !p.opts ? ' ' + esc(p.u) : '') }); i++; step(); } });
    }; step();
  }

  /* ---------- Повторение ---------- */
  function review() {
    const due = P.due(), dn = TOPICS.filter(t => P.status(t.id) === 'done');
    if (!due.length) {
      const soon = dn.map(t => P.topic(t.id).due).filter(Boolean).sort((a, b) => a - b)[0], d = soon - P.today();
      app.innerHTML = `<main class="in"><h1>Повторение</h1><p>${dn.length ? `Сегодня повторять нечего. Ближайшая тема вернётся ${d <= 1 ? 'завтра' : `через ${d} ${pl(d, 'день', 'дня', 'дней')}`}.` : 'Здесь появятся темы, которые ты освоил: сначала через 3 дня, потом через неделю, три недели и два месяца. Так они остаются в памяти надолго.'}</p>${dn.length ? '<button class="btn big" id="mix">Всё равно размяться</button>' : `<a class="btn big" href="#">К темам</a>`}</main>`;
      if ($('#mix')) $('#mix').onclick = () => run(M.rng(Date.now()).sh(dn).slice(0, 5), false); return;
    }
    app.innerHTML = `<main class="in"><h1>Повторение</h1><p>Пора освежить: ${due.slice(0, 5).map(t => esc(t.t)).join(', ')}${due.length > 5 ? ` и ещё ${due.length - 5}` : ''}.</p><button class="btn big" id="go">Начать</button></main>`; $('#go').onclick = () => run(due.slice(0, 5), true);
  }
  function run(ts, count) {
    const r = M.rng(Date.now()), list = ts.flatMap(t => { const n = ts.length < 3 ? 3 : 2, a = r.sh([...t.gen.map((_, i) => 'g' + i + ':' + r.i(1, 1e9)), ...t.tasks.map((_, i) => 's' + i)]).slice(0, n); return a.map(q => [t.id, q]); }), c = { q: list, i: 0, r: [] };
    const step = () => {
      if (c.i >= list.length) {
        if (count) ts.forEach(t => { const a = list.map((x, j) => x[0] === t.id ? c.r[j] : null).filter(x => x !== null); P.review(t.id, a.filter(Boolean).length > a.length / 2); });
        const weak = ts.filter(t => list.some((x, j) => x[0] === t.id && !c.r[j])); app.innerHTML = frame('povtor', 'Повторение'); $('#box').innerHTML = `<div class="res"><p class="big">${c.r.filter(Boolean).length} из ${list.length}</p><h1>${weak.length ? 'Есть что подтянуть' : 'Всё помнишь'}</h1>${weak.length ? `<p>Загляни в эти темы ещё раз:</p><ul class="lst">${weak.map(t => `<li><a href="#tema-${t.id}">${esc(t.t)}</a></li>`).join('')}</ul>` : ''}<a class="btn big" href="#">К темам</a></div>`; badge(); scrollTo(0, 0); return;
      }
      const [id, q] = list[c.i], x = item(id, q); app.innerHTML = frame('povtor', esc(x.t.t), c); scrollTo(0, 0);
      problem($('#box'), x.p, { t: x.t, seed: x.seed, done: ok => { c.r[c.i++] = ok ? 1 : 0; step(); } });
    }; step();
  }

  /* ---------- Справочник ---------- */
  const tabs = (at, hs) => LIVE.length > 1 ? `<div class="tabs scroll">${LIVE.filter(q => !hs || hs[q.id]).map(q => `<a href="#${at}-${q.h}" data-s="${q.id}"${q.id === P.sub ? ' aria-current="page"' : ''}>${q.t}</a>`).join('')}</div>` : '';
  function rules(q) {
    P.sub = q.id; const TT = inSub(q.id);
    app.innerHTML = `<main class="in"><h1>Справочник</h1>${tabs('formuly')}<label class="vh" for="find">Поиск</label><input id="find" type="search" placeholder="${{ f: 'Найти: плотность, ток, линза', m: 'Найти: логарифм, модуль, площадь', a: 'Найти: MCP, агент, Python', z: 'Найти: фишинг, SQL, пароль', r: 'Найти: вопрос, пауза, подколка' }[q.id] || 'Найти слово'}">${q.id === 'f' ? `<div id="tb">${TABLES.map(x => `<details class="tbl"><summary>${x.t}</summary>${fig.draw.table({ h: x.h, r: x.r })}</details>`).join('')}</div>` : ''}<div id="fl"></div></main>`;
    const draw = () => { const z = low($('#find').value.trim()); const a = TT.filter(t => !z || low(t.t + ' ' + t.goal + ' ' + t.s + ' ' + t.rule).includes(z)); if ($('#tb')) $('#tb').hidden = !!z; $('#fl').innerHTML = a.length ? STAGES.map(s => { const b = a.filter(t => t.st === s.id); return b.length ? `<h2>${NUMG(s.g) ? s.g + ': ' : ''}${s.t}</h2>${b.map(t => `<div class="fr"><h3><a href="#tema-${t.id}">${esc(t.t)}</a></h3>${B(t.rule)}</div>`).join('')}` : ''; }).join('') : '<p>Ничего не нашлось. Попробуй одно слово.</p>'; };
    $('#find').oninput = draw; draw();
  }

  /* ---------- Стартовая проверка ---------- */
  const DIAG = { m: { e1: [['poryadok', 1], ['stolbik', 1], ['zadachi4', 2]], e2: [['drobplus', 1], ['drobmul', 1], ['desyat', 2], ['procent', 1]], e3: [['minusmul', 2], ['modul', 1], ['uravn', 1], ['proporcii', 0]], e4: [['stepen', 0], ['fsu', 0], ['mnozhiteli', 1], ['sistemy', 1], ['treug', 0]], e5: [['korni2', 2], ['kvur', 0], ['parabola', 0], ['pifagor', 1]], e6: [['intervaly', 0], ['nermodul', 0], ['arifprog', 0], ['krugtrig', 1], ['veroyat', 1]], e7: [['triguravn', 0], ['proizvprav', 0], ['issled', 0], ['stereo2', 0]], e8: [['pokaz', 0], ['logar', 0], ['integral', 0], ['piramida', 0]] },
    f: { f1: [['fvel', 1], ['fperevod', 0], ['fvyraz', 1]], f2: [['fskorost', 0], ['fplotn', 0], ['fdavl', 0], ['frab', 1]], f3: [['fteplo', 1], ['fom', 0], ['fparal', 0], ['ftokp', 1]], f4: [['fput', 0], ['fpad', 0], ['fnewt', 1], ['fimp', 0]], f5: [['fbros', 1], ['fizo', 0], ['fmend', 0], ['fterm', 0]], f6: [['fkul', 0], ['feds', 0], ['famp', 0], ['find', 1]], f7: [['fgarm', 0], ['ftrans', 0], ['femv', 0]], f8: [['ffoton', 0], ['fpolur', 0], ['fsvyaz', 0]] } };
  function test(sb) {
    const DG = DIAG[sb.id], SG = STAGES.filter(q => DG[q.id]), was = P.tested(sb.id); P.sub = sb.id;
    app.innerHTML = `<main class="in"><h1>Найти, с чего начать</h1>${tabs('proverka', DIAG)}<p>Задачи идут от простых к трудным, по несколько на каждую ступень. Как только на ступени не сойдутся две, проверка остановится. Подсказок здесь нет, а «Не знаю» это честный и полезный ответ.</p>${was ? `<p>Прошлая проверка: ${was.ok} из ${was.n}. Новая заменит её, освоенные темы останутся.</p>` : ''}<button class="btn big" id="go">Начать проверку</button></main>`;
    $('#go').onclick = () => {
      const seed = Date.now(), r = M.rng(seed); let s = 0, j = 0; const log = [];
      const step = () => {
        const sid = SG[s].id, L = DG[sid];
        if (j >= L.length) { if (log.filter(x => x.s === s && !x.ok).length >= 2 || s === SG.length - 1) return end(); s++; j = 0; return step(); }
        const [id, g] = L[j], t = BY[id]; app.innerHTML = `<header class="bar"><div class="in"><a class="back" href="#${sb.h}" aria-label="Выйти">←</a><span>Проверка: ${SG[s].g}, задача ${j + 1} из ${L.length}</span></div></header><main class="in work"><div class="dots">${L.map((_, i) => { const x = log.find(z => z.s === s && z.j === i); return `<i class="${x ? x.ok ? 'ok' : 'no' : i === j ? 'now' : ''}"></i>`; }).join('')}</div><div id="box"></div></main>`; scrollTo(0, 0);
        problem($('#box'), t.gen[g](M.rng(r.i(1, 1e9))), { t, once: true, seed: r.i(1, 1e6), done: ok => { log.push({ s, j, id, ok }); j++; step(); } });
      };
      const end = () => {
        const stop = log.filter(x => x.s === s && !x.ok).length >= 2 ? s : SG.length, gaps = log.filter(x => !x.ok && x.s < stop).map(x => x.id);
        inSub(sb.id).forEach(t => { const i = SG.findIndex(q => q.id === t.st); const hit = log.find(x => x.id === t.id); if (P.status(t.id) === 'done') return; const kn = i < stop ? !(hit && !hit.ok) : !!(hit && hit.ok); if (kn) P.put(t.id, { st: 'known' }); else if (P.status(t.id) === 'known') P.put(t.id, { st: 'new' }); });
        const first = gaps[0] ? BY[gaps[0]] : stop < SG.length ? of(SG[stop].id).find(t => !good(t.id)) : null; P.test(sb.id, { ok: log.filter(x => x.ok).length, n: log.length }, first ? first.n : 0);
        app.innerHTML = frame(sb.h, 'Проверка'); scrollTo(0, 0);
        $('#box').innerHTML = `<div class="res"><p class="big">${log.filter(x => x.ok).length} из ${log.length}</p><h1>${first ? `Начинаем с темы «${esc(first.t)}»` : 'Школьная программа у тебя в руках'}</h1><p>${stop === 0 ? 'Пойдём с самого начала, эти темы короткие.' : stop < SG.length ? `Всё до ступени «${SG[stop].t}» отмечено как знакомое${gaps.length ? ', кроме пробелов ниже' : ''}. Любую тему всё равно можно открыть и повторить.` : 'Можно выбрать любую тему и решать трудные задачи.'}</p>${gaps.length ? `<h2>Пробелы, которые закроем первыми</h2><ul class="lst">${gaps.map(id => `<li><a href="#tema-${id}">${esc(BY[id].t)}</a></li>`).join('')}</ul>` : ''}<div class="row">${first ? `<a class="btn big" href="#tema-${first.id}">Начать урок</a>` : ''}<a class="btn soft" href="#${sb.h}">Ко всем темам</a></div></div>`;
      };
      step();
    };
  }

  /* ---------- Переходы ---------- */
  const badge = () => { const n = P.due().length, b = $('#due'); b.hidden = !n; b.textContent = n; };
  let turn = 0; // если пользователь ушёл, пока тема грузилась, старый экран не рисуем
  function route() {
    const h = location.hash.slice(1), [a, id] = h.split('-'), t = BY[id], byH = x => LIVE.find(q => q.h === x), dflt = LIVE.find(q => q.id === P.sub) || LIVE[0], sb = byH(a), me = ++turn; let r = 'home', s = '', draw = home, ts = [];
    if (['tema', 'zadachi', 'vmeste'].includes(a) && t) { P.sub = s = t.sub; ts = [t]; draw = () => a === 'zadachi' ? practice(t) : a === 'vmeste' && t.tog.length ? together(t) : lesson(t); }
    else if (h === 'povtor') { r = h; ts = P.due(); if (!ts.length) ts = TOPICS.filter(x => P.status(x.id) === 'done'); draw = review; } else if (a === 'formuly') { r = a; const q = byH(id) || dflt; P.sub = s = q.id; ts = inSub(q.id); draw = () => rules(q); } else if (a === 'proverka') { r = a; const q = [byH(id), dflt, LIVE.find(q => DIAG[q.id])].find(q => q && DIAG[q.id]); P.sub = s = q.id; ts = Object.values(DIAG[q.id]).flat().map(x => BY[x[0]]); draw = () => test(q); }
    else if (sb) { P.sub = s = sb.id; draw = () => subject(sb); }
    document.body.dataset.v = a || 'home'; document.body.dataset.s = s; document.querySelectorAll('#nav a').forEach(x => { if (x.dataset.r === r) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    document.title = t ? t.t + ' · Физика-математика' : 'Физика-математика'; badge();
    const p = load(ts), show = () => { if (me === turn) { draw(); scrollTo(0, 0); } }; if (!p) return show();
    app.innerHTML = '<main class="in wait" aria-busy="true"></main>'; const slow = setTimeout(() => { const w = $('.wait'); if (w) w.innerHTML = '<p>Открываю…</p>'; }, 300);
    p.then(show, () => { if (me === turn) { app.innerHTML = '<main class="in"><h1>Не открылось</h1><p>Файл с темой не прочитался. Попробуй ещё раз.</p><button class="btn big" id="re">Открыть снова</button></main>'; $('#re').onclick = route; } }).finally(() => clearTimeout(slow));
  }
  P.read(); P.onsync = () => { badge(); if (!location.hash || location.hash === '#') home(); }; addEventListener('hashchange', route); route(); P.cloud();
}
