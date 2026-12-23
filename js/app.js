// Экраны приложения: путь, урок, задачи, повторение, формулы, проверка
{
  const $ = s => document.querySelector(s), app = $('#app'), H = md.inline, B = md.block, esc = md.esc;
  const APK = location.hostname === 'appassets.androidplatform.net';
  const touch = APK || matchMedia('(pointer:coarse)').matches, pl = M.plural;
  const stage = id => STAGES.find(s => s.id === id), of = id => TOPICS.filter(t => t.st === id), good = id => ['done', 'known'].includes(P.status(id));
  const go = h => { if (location.hash === '#' + h || (!h && !location.hash)) route(); else location.hash = h; };
  const MARK = { new: ['', 'не начата'], go: ['half', 'начата'], done: ['full', 'освоена'], known: ['ring', 'знаешь по проверке'] };
  const mark = id => { const m = MARK[P.status(id)]; return `<i class="mk ${m[0]}" title="${m[1]}"></i><span class="vh">${m[1]}</span>`; };
  // Следующая тема: начатая, потом первая неосвоенная после точки старта, потом оставшиеся пробелы
  function next(after) {
    const from = after !== undefined ? after + 1 : 0, go1 = after === undefined && TOPICS.filter(t => P.status(t.id) === 'go').sort((a, b) => (P.topic(b.id).ts || 0) - (P.topic(a.id).ts || 0))[0];
    const st = Math.max(from, P.s.start || 0);
    return go1 || TOPICS.find(t => t.n >= st && !good(t.id)) || TOPICS.find(t => !good(t.id));
  }

  /* ---------- Учёба ---------- */
  function curve() { // кривая пути: восемь ступеней от 1 до 11 класса
    const W = 360, X = i => 24 + i * 44.5, Y = i => 168 - 142 * Math.pow(i / 7, 1.45), done = STAGES.map(s => { const a = of(s.id); return a.filter(t => good(t.id)).length / a.length; });
    let full = 0; while (full < 8 && done[full] === 1) full++; const pos = Math.min(7, full + (full < 8 ? done[full] : 0));
    const path = (a, b) => { let d = ''; for (let k = 0; k <= 60; k++) { const i = a + (b - a) * k / 60; d += (k ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(i).toFixed(1); } return d; };
    return `<svg class="curve" viewBox="0 0 ${W} 200" role="img" aria-label="Путь от 1 до 11 класса"><path d="${path(0, 7)}" class="way"/><path d="${path(0, Math.max(.001, pos))}" class="gone"/>${STAGES.map((s, i) => `<circle cx="${X(i)}" cy="${Y(i)}" r="${done[i] === 1 ? 6 : 4.5}" class="${done[i] === 1 ? 'on' : 'off'}"/><text x="${X(i)}" y="194" text-anchor="middle">${s.g.replace(' класс', '')}</text>`).join('')}<circle cx="${X(pos)}" cy="${Y(pos)}" r="9" class="me"/></svg>`;
  }
  function home() {
    const n = next(), dn = TOPICS.filter(t => good(t.id)).length, fresh = !P.s.test && !Object.keys(P.s.t).length, due = P.due().length, cur = P.s.cur;
    const open = n ? n.st : 'e8';
    app.innerHTML = `<header class="hero"><div class="in"><h1>Математика с 1 по 11 класс</h1>${curve()}
      ${fresh ? `<p>Сначала найдём, где у тебя твёрдая почва. Проверка короткая: она остановится сама, когда задачи станут незнакомыми.</p><div class="row"><a class="btn inv" href="#proverka">Найти, с чего начать</a><a class="btn line" href="#tema-${TOPICS[0].id}">Начать с нуля</a></div>`
        : n ? `<p class="nx">${P.status(n.id) === 'go' ? 'Продолжаем' : 'Дальше'}: <strong>${esc(n.t)}</strong><br>${H(n.goal)}</p><div class="row"><a class="btn inv" href="#tema-${n.id}">${P.status(n.id) === 'go' ? 'Продолжить урок' : 'Начать урок'}</a>${cur && BY[cur.id] && cur.k === 'z' ? `<a class="btn line" href="#zadachi-${cur.id}">К задачам: ${cur.i + 1} из ${cur.q.length}</a>` : due ? `<a class="btn line" href="#povtor">Повторить: ${due} ${pl(due, 'тема', 'темы', 'тем')}</a>` : ''}</div>` : '<p>Все темы пройдены. Заходи на повторение, чтобы ничего не забылось.</p>'}
      </div></header>
      <main class="in"><p class="sum"><b>${dn}</b> из ${TOPICS.length} тем освоено</p>
      ${STAGES.map(s => { const a = of(s.id), k = a.filter(t => good(t.id)).length; return `<details class="st" id="st-${s.id}"${s.id === open ? ' open' : ''}><summary><span class="sg">${s.g}</span><span class="sn"><b>${s.t}</b><small>${s.d}</small></span><span class="sc">${k}/${a.length}</span></summary><ol>${a.map(t => `<li><a href="#tema-${t.id}">${mark(t.id)}<span>${esc(t.t)}</span><small>${t.s === 'Арифметика' || t.s === 'Алгебра' ? '' : t.s}</small></a></li>`).join('')}</ol></details>`; }).join('')}
      <details class="set"><summary>Перенести или сбросить прогресс</summary><p>${APK ? 'Прогресс хранится на этом телефоне, внутри приложения. Если удалить приложение, он пропадёт.' : `Прогресс хранится в этом браузере${window.claude ? ' и в твоём личном хранилище страницы' : ''}.`} Чтобы перенести его в другое место, скопируй код и вставь там.</p>
        <div class="row"><button class="btn soft" id="exp">Скопировать код</button></div><label for="code">Код прогресса</label><textarea id="code" rows="3" spellcheck="false"></textarea><div class="row"><button class="btn soft" id="imp">Загрузить из кода</button><button class="btn soft" id="rst">Сбросить всё</button></div><p id="msg" role="status"></p></details></main>`;
    const msg = $('#msg');
    $('#exp').onclick = () => { $('#code').value = P.out(); const q = navigator.clipboard && navigator.clipboard.writeText($('#code').value); (q || Promise.reject()).then(() => { msg.textContent = 'Код скопирован.'; }).catch(() => { $('#code').select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } msg.textContent = ok ? 'Код скопирован.' : 'Код в поле выше, скопируй его вручную.'; }); };
    $('#imp').onclick = () => { try { P.in($('#code').value); home(); $('.set').open = true; $('#msg').textContent = 'Прогресс загружен: ' + TOPICS.filter(t => good(t.id)).length + ' из ' + TOPICS.length + ' тем освоено.'; $('#msg').scrollIntoView({ block: 'center' }); } catch (e) { msg.textContent = 'Код не подошёл. Проверь, что он скопирован целиком.'; } };
    $('#rst').onclick = e => { if (e.target.dataset.sure) { P.reset(); home(); scrollTo(0, 0); } else { e.target.dataset.sure = 1; e.target.textContent = 'Точно сбросить?'; msg.textContent = 'Все отметки о темах пропадут. Нажми ещё раз, если уверен.'; } };
  }

  /* ---------- Урок ---------- */
  function lesson(t) {
    const need = t.need.map(id => BY[id]).filter(x => !good(x.id)), all = t.gen.length ? 'задачи не кончаются, числа каждый раз новые' : '';
    app.innerHTML = `<header class="bar"><div class="in"><a class="back" href="#" aria-label="К списку тем">←</a><span>${stage(t.st).g} · ${esc(t.s)}</span></div></header>
      <main class="in read"><h1>${esc(t.t)}</h1><p class="goal">${H(t.goal)}</p>
      ${need.length ? `<p class="need">Опирается на: ${need.map(x => `<a href="#tema-${x.id}">${esc(x.t)}</a>`).join(', ')}</p>` : ''}
      <section class="say">${B(t.say)}</section>
      <section class="rule"><h2>Коротко</h2>${B(t.rule)}</section>
      <section><h2>Разбор по шагам</h2>${t.ex.map((e, i) => `<div class="ex" data-i="${i}"><div class="eq">${B(e.q)}</div><ol>${e.s.map(x => `<li hidden>${H(x)}</li>`).join('')}</ol><p class="ea" hidden>Ответ: ${H(e.a)}</p><button class="btn soft">Показать первый шаг</button></div>`).join('')}</section>
      ${t.oops && t.oops.length ? `<section class="oops"><h2>Где ошибаются</h2><ul>${t.oops.map(o => `<li>${H(o)}</li>`).join('')}</ul></section>` : ''}
      <section class="end"><h2>Теперь сам</h2><p>Десять задач, от простых к трудным. ${all ? 'Можно решать сколько угодно раз: ' + all + '.' : ''}</p></section></main>
      <div class="dock"><div class="in"><button class="btn big" id="solve">${P.s.cur && P.s.cur.id === t.id && P.s.cur.k === 'z' ? `Продолжить задачи: ${P.s.cur.i + 1} из ${P.s.cur.q.length}` : 'Решать задачи'}</button></div></div>`;
    app.querySelectorAll('.ex').forEach(x => { const b = x.querySelector('button'), li = [...x.querySelectorAll('li')]; let k = 0; b.onclick = () => { if (P.status(t.id) === 'new') P.put(t.id, { st: 'go' }); if (k < li.length) li[k++].hidden = false; if (k === li.length) { x.querySelector('.ea').hidden = false; b.remove(); } else b.textContent = 'Следующий шаг'; }; });
    $('#solve').onclick = () => go('zadachi-' + t.id);
  }

  /* ---------- Одна задача: ввод, проверка, подсказка, решение ---------- */
  const HINT = { num: 'Число или дробь: 5; −3; 3/4; 0,75; 1 2/3', set: 'Все ответы через точку с запятой. Если их нет, нажми «нет»', pair: 'Числа по порядку через точку с запятой', int: 'Промежуток: (2;5], через ∪, если кусков несколько', expr: 'Выражение, например 2x^2−3x+1' };
  function keys(p, t) {
    const k = M.kind(p), st = +t.st[1], ex = [];
    if (k === 'int') return [['(', '[', ']', ')', '⌫'], ['7', '8', '9', '{', '}'], ['4', '5', '6', '−', '/'], ['1', '2', '3', '∞', '√'], ['0', ',', ';', '∪', 'нет']];
    const v = k === 'expr' ? [...new Set([...M.vars(M.parse(p.a.e)), 'x'])].filter((x, i, a) => a.length === 1 || M.vars(M.parse(p.a.e)).has(x)) : [];
    const rows = [['7', '8', '9', '/', '⌫'], ['4', '5', '6', '−', '+'], ['1', '2', '3', '(', ')'], ['0', ',', k === 'set' || k === 'pair' ? ';' : '·', '√', '^']];
    if (k === 'set') ex.push('нет'); if (k === 'pair') ex.push(); v.forEach(x => ex.push(x)); if (st > 5 || /π|pi/.test(p.q)) ex.push('π'); if (st === 8) ex.push('e', 'ln'); if (st < 8) ex.push('пробел');
    rows.push(ex.slice(0, 5)); return rows.filter(r => r.length);
  }
  // Голая формула без слов: добавляем, что с ней сделать
  const ask = p => { const k = M.kind(p), q = p.q; if (k === 'opts' || !/^\$[^$]+\$\.?$/.test(q.trim())) return q; const f = k === 'expr' ? (p.a.f === 'prod' ? 'Разложи на множители' : p.a.f === 'sum' ? 'Раскрой скобки и приведи подобные' : 'Упрости') : k === 'num' && !/[=<>]|\\[lg]e/.test(q) ? 'Вычисли' : 'Реши'; return f + ': ' + q; };
  // opt: {once: одна попытка без подсказок (проверка), done(ok), t}
  function problem(box, p, o) {
    const k = M.kind(p), t = o.t, tries = k === 'opts' ? 1 : 2; let miss = 0, shown = 0, over = false; const hs = [].concat(p.h || []);
    const order = k === 'opts' ? M.rng(o.seed || 1).sh(p.opts.map((_, i) => i)) : [];
    box.innerHTML = `<div class="q">${B(ask(p))}</div>${k === 'opts' ? `<div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${H(p.opts[i])}</button>`).join('')}</div>`
      : `<form class="ans"><label class="vh" for="inp">Ответ</label><div class="fld"><input id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" ${touch ? 'inputmode="none"' : ''} placeholder="Твой ответ">${p.u ? `<span>${esc(p.u)}</span>` : ''}</div><p class="pre" id="pre">${HINT[k]}</p><div class="pad" aria-label="Клавиатура">${keys(p, t).map(r => `<div>${r.map(x => `<button type="button" data-k="${x}"${x === '⌫' ? ' aria-label="Стереть"' : ''}>${x === '⌫' ? '<svg viewBox="0 0 24 18" width="24"><path d="M8 2h13v14H8L2 9zM11 6l6 6M17 6l-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' : /^[a-z]$/.test(x) ? `<em>${x}</em>` : x}</button>`).join('')}</div>`).join('')}</div><button class="btn big" type="submit">Проверить</button></form>`}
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
    const pre = box.querySelector('#pre'), look = () => { let s = inp.value.trim(), h = ''; if (s && k !== 'int') try { if (/[\/^√]|\d\s+\d/.test(s)) h = 'Читаю как ' + s.split(';').map(z => md.tex(M.tex(z))).join(' ; '); } catch (e) { h = ''; } if (h) pre.innerHTML = h; else pre.textContent = s ? '' : HINT[k]; };
    const put = x => { let a = inp.selectionStart, b = inp.selectionEnd; if (a === null) a = b = inp.value.length; if (x === '⌫') { if (a === b) a = Math.max(0, a - 1); x = ''; } else if (x === 'пробел') x = ' '; if (x === 'нет') { inp.value = 'нет'; a = 3; } else { if (inp.value === 'нет') { inp.value = ''; a = b = 0; } inp.value = inp.value.slice(0, a) + x + inp.value.slice(b); a += x.length; } inp.focus({ preventScroll: true }); inp.setSelectionRange(a, a); look(); };
    box.querySelector('.pad').onclick = e => { const b = e.target.closest('button'); if (b) put(b.dataset.k); };
    inp.oninput = look; if (!touch) inp.focus({ preventScroll: true });
    box.querySelector('form').onsubmit = e => {
      e.preventDefault(); if (over) return; if (!inp.value.trim()) { fb.className = 'fb'; fb.innerHTML = '<p class="w">Введи ответ или открой подсказку.</p>'; return; }
      const r = M.check(p, inp.value); if (r.ok) return end(true); if (r.soft) { fb.className = 'fb soft'; fb.innerHTML = `<p class="w">${esc(r.soft)}</p>`; return; } bad();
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
      const k = c.r.filter(Boolean).length, n = c.q.length, pass = P.result(t.id, k / n), nx = next(t.n), miss = c.q.map((q, j) => c.r[j] ? null : q).filter(Boolean); P.cur(null);
      app.innerHTML = frame('tema-' + t.id, esc(t.t)); scrollTo(0, 0);
      $('#box').innerHTML = `<div class="res"><p class="big">${k} из ${n}</p><h1>${pass ? 'Тема освоена' : k / n >= .5 ? 'Почти получилось' : 'Тема пока сырая, и это нормально'}</h1><p>${pass ? 'Вернём её на повторение через несколько дней, чтобы не забылась.' : 'Для зачёта нужно 80%. Перечитай «Коротко» и реши ещё десять: числа будут другими.'}</p><div class="row">${pass && nx ? `<a class="btn big" href="#tema-${nx.id}">Дальше: ${esc(nx.t)}</a>` : ''}<button class="btn ${pass ? 'soft' : 'big'}" id="again">Ещё десять задач</button><a class="btn soft" href="#tema-${t.id}">К объяснению</a></div>${miss.length ? `<h2>Разобрать ошибки</h2>${miss.map(q => { const p = M.make(t, q); return `<details class="mis"><summary>${H(ask(p).replace(/\n*@@\d+@@\n*/g, ' '))}</summary><p>Ответ: <strong>${H(M.show(p))}${p.u ? ' ' + esc(p.u) : ''}</strong></p>${B(p.s)}</details>`; }).join('')}` : ''}</div>`;
      $('#again').onclick = () => practice(t); badge();
    };
    step();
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

  /* ---------- Формулы ---------- */
  function rules() {
    app.innerHTML = `<main class="in"><h1>Формулы</h1><label class="vh" for="find">Поиск</label><input id="find" type="search" placeholder="Найти тему: логарифм, модуль, площадь"><div id="fl"></div></main>`;
    const low = s => s.toLowerCase().replace(/ё/g, 'е'), draw = () => { const q = low($('#find').value.trim()); const a = TOPICS.filter(t => !q || low(t.t + ' ' + t.goal + ' ' + t.s + ' ' + t.rule).includes(q)); $('#fl').innerHTML = a.length ? STAGES.map(s => { const b = a.filter(t => t.st === s.id); return b.length ? `<h2>${s.g}: ${s.t}</h2>${b.map(t => `<div class="fr"><h3><a href="#tema-${t.id}">${esc(t.t)}</a></h3>${B(t.rule)}</div>`).join('')}` : ''; }).join('') : '<p>Ничего не нашлось. Попробуй одно слово.</p>'; };
    $('#find').oninput = draw; draw();
  }

  /* ---------- Стартовая проверка ---------- */
  const DIAG = { e1: [['poryadok', 1], ['stolbik', 1], ['zadachi4', 2]], e2: [['drobplus', 1], ['drobmul', 1], ['desyat', 2], ['procent', 1]], e3: [['minusmul', 2], ['modul', 1], ['uravn', 1], ['proporcii', 0]], e4: [['stepen', 0], ['fsu', 0], ['mnozhiteli', 1], ['sistemy', 1], ['treug', 0]], e5: [['korni2', 2], ['kvur', 0], ['parabola', 0], ['pifagor', 1]], e6: [['intervaly', 0], ['nermodul', 0], ['arifprog', 0], ['krugtrig', 1], ['veroyat', 1]], e7: [['triguravn', 0], ['proizvprav', 0], ['issled', 0], ['stereo2', 0]], e8: [['pokaz', 0], ['logar', 0], ['integral', 0], ['piramida', 0]] };
  function test() {
    const was = P.s.test;
    app.innerHTML = `<main class="in"><h1>Найти, с чего начать</h1><p>Задачи идут от простых к трудным, по несколько на каждый класс. Как только в классе не сойдутся две, проверка остановится. Подсказок здесь нет, а «Не знаю» это честный и полезный ответ.</p>${was ? `<p>Прошлая проверка: ${was.ok} из ${was.n}. Новая заменит её, освоенные темы останутся.</p>` : ''}<button class="btn big" id="go">Начать проверку</button></main>`;
    $('#go').onclick = () => {
      const seed = Date.now(), r = M.rng(seed); let s = 0, j = 0; const log = [];
      const step = () => {
        const sid = STAGES[s].id, L = DIAG[sid];
        if (j >= L.length) { if (log.filter(x => x.s === s && !x.ok).length >= 2 || s === 7) return end(); s++; j = 0; return step(); }
        const [id, g] = L[j], t = BY[id]; app.innerHTML = `<header class="bar"><div class="in"><a class="back" href="#" aria-label="Выйти">←</a><span>Проверка: ${STAGES[s].g}, задача ${j + 1} из ${L.length}</span></div></header><main class="in work"><div class="dots">${L.map((_, i) => { const x = log.find(z => z.s === s && z.j === i); return `<i class="${x ? x.ok ? 'ok' : 'no' : i === j ? 'now' : ''}"></i>`; }).join('')}</div><div id="box"></div></main>`; scrollTo(0, 0);
        problem($('#box'), t.gen[g](M.rng(r.i(1, 1e9))), { t, once: true, seed: r.i(1, 1e6), done: ok => { log.push({ s, j, id, ok }); j++; step(); } });
      };
      const end = () => {
        const stop = log.filter(x => x.s === s && !x.ok).length >= 2 ? s : 8, gaps = log.filter(x => !x.ok && x.s < stop).map(x => x.id);
        TOPICS.forEach(t => { const i = STAGES.findIndex(q => q.id === t.st); const hit = log.find(x => x.id === t.id); if (P.status(t.id) === 'done') return; const kn = i < stop ? !(hit && !hit.ok) : !!(hit && hit.ok); if (kn) P.put(t.id, { st: 'known' }); else if (P.status(t.id) === 'known') P.put(t.id, { st: 'new' }); });
        const first = gaps[0] ? BY[gaps[0]] : stop < 8 ? of(STAGES[stop].id).find(t => !good(t.id)) : null; P.test({ ok: log.filter(x => x.ok).length, n: log.length }, first ? first.n : 0);
        app.innerHTML = frame('', 'Проверка'); scrollTo(0, 0);
        $('#box').innerHTML = `<div class="res"><p class="big">${log.filter(x => x.ok).length} из ${log.length}</p><h1>${first ? `Начинаем с темы «${esc(first.t)}»` : 'Школьная программа у тебя в руках'}</h1><p>${stop === 0 ? 'Пойдём с самого начала, эти темы короткие.' : stop < 8 ? `Всё до уровня «${STAGES[stop].g}» отмечено как знакомое${gaps.length ? ', кроме пробелов ниже' : ''}. Любую тему всё равно можно открыть и повторить.` : 'Можно выбрать любую тему и решать трудные задачи.'}</p>${gaps.length ? `<h2>Пробелы, которые закроем первыми</h2><ul class="lst">${gaps.map(id => `<li><a href="#tema-${id}">${esc(BY[id].t)}</a></li>`).join('')}</ul>` : ''}<div class="row">${first ? `<a class="btn big" href="#tema-${first.id}">Начать урок</a>` : ''}<a class="btn soft" href="#">Ко всем темам</a></div></div>`;
      };
      step();
    };
  }

  /* ---------- Переходы ---------- */
  const badge = () => { const n = P.due().length, b = $('#due'); b.hidden = !n; b.textContent = n; };
  function route() {
    const h = location.hash.slice(1), [a, id] = h.split('-'), t = BY[id]; let r = 'home';
    if (a === 'tema' && t) lesson(t); else if (a === 'zadachi' && t) practice(t); else if (h === 'povtor') { r = h; review(); } else if (h === 'formuly') { r = h; rules(); } else if (h === 'proverka') { r = h; test(); } else home();
    document.body.dataset.v = a || 'home'; document.querySelectorAll('#nav a').forEach(x => { if (x.dataset.r === r) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    document.title = t ? t.t + ' · Математика 1–11' : 'Математика 1–11'; badge(); scrollTo(0, 0);
  }
  P.read(); P.onsync = () => { badge(); if (!location.hash || location.hash === '#') home(); }; addEventListener('hashchange', route); route(); P.cloud();
}
