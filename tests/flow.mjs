import {start} from './run.mjs';import assert from 'assert';
const {p,shot,a,end,swipe}=await start({w:360,h:740});let n=0;
const ok=(c,m)=>{if(!c){console.log('ПЛОХО:',m);process.exitCode=1}else n++};
const db=()=>p.evaluate(()=>JSON.parse(JSON.stringify(T.db))),toast=()=>p.locator('#toast.on p').innerText().catch(()=>''),back=async()=>{const r=await p.evaluate(()=>BACK());await p.waitForTimeout(350);return r};
const top='.layer:not(.out):last-child ';
const vis='.days .pane:nth-child(2) .vis',gap='.days .pane:nth-child(2) .gap';
try{
await p.evaluate(()=>{window.OPENED=[];window.open=u=>{OPENED.push(u)};navigator.share=x=>{OPENED.push('share:'+x.text);return Promise.resolve()}});
// первый запуск
await p.locator('[data-p="0"]').fill('9000');await a('sday:6');await a('spre:4');await a('begin');
let d=await db();ok(d.services.length===4&&d.services[0].price===9000&&!d.set.days[6]&&d.set.days[1][0]===600,'первый запуск');
await shot('f0');
// запись через окно: новая клиентка
await p.locator(gap).first().tap({position:{x:60,y:170}});await p.waitForTimeout(450);
await p.locator('#fq').fill('айгуль');await p.waitForTimeout(100);await a('fnew');await p.locator('#fphone').fill('8 000 000 00 01');await a('fs:s0');await shot('f1');await a('fsave');await p.waitForTimeout(500);
d=await db();ok(d.clients[0].name==='Айгуль'&&d.visits[0].t===810&&d.visits[0].len===120&&d.visits[0].price===9000,'новая клиентка в окне 13:30 '+JSON.stringify(d.visits[0]));ok(/Айгуль записана: сегодня в 13:30/.test(await toast()),'строка '+await toast());await shot('f2');
await p.locator('#toast button').nth(1).tap();await p.waitForTimeout(100);let o=await p.evaluate(()=>OPENED);ok(o[0]==='https://wa.me/70000000001?text='+encodeURIComponent('Здравствуйте, Айгуль! Вы записаны на сегодня, 13:30: маникюр с покрытием.'),'WhatsApp '+o[0]);
// постоянная клиентка: три касания от окна до записи
await p.locator(gap).last().tap({position:{x:60,y:20}});await p.waitForTimeout(450);await p.locator('#flist .li').first().tap();await p.waitForTimeout(200);
ok(await p.locator('.chip.svc.on').count()===1,'последняя услуга подставилась');await a('fsave');await p.waitForTimeout(400);d=await db();ok(d.visits.length===2&&d.visits[1].t===930,'вторая запись '+JSON.stringify(d.visits[1]));
await p.locator('#toast button').first().tap();await p.waitForTimeout(300);ok((await db()).visits.length===1,'вернуть');
// перетаскивание по времени
await p.locator(vis).first().scrollIntoViewIfNeeded();let b=await p.locator(vis).first().boundingBox();
await swipe(200,b.y+30,200,b.y+30+80,480,10);await p.waitForTimeout(300);d=await db();ok(d.visits[0].t===870,'перетащили на час: '+d.visits[0].t);ok(await p.locator('.layer').count()===0,'после перетаскивания лист не открылся');await shot('f3');
// смахивание дня
await swipe(320,400,60,400);ok(/Завтра/.test(await p.locator('h1').innerText()),'листание вперёд');ok(/Выходной/.test(await p.locator('.days .pane:nth-child(2)').innerText()),'суббота выходная');await shot('f4');
await p.locator('.days .pane:nth-child(2) [data-a^=dayon]').tap();await p.waitForTimeout(300);ok(await p.locator(gap).count()===1,'сделали рабочим');
await swipe(60,400,320,400);await swipe(60,400,320,400);ok(/Вчера/.test(await p.locator('h1').innerText()),'листание назад');ok(await p.locator(gap).count()===0,'в прошлом нет окон');
ok(await back()===true&&/Сегодня/.test(await p.locator('h1').innerText()),'назад ведёт на сегодня');
// вертикальная прокрутка не листает
await swipe(200,600,210,350);ok(/Сегодня/.test(await p.locator('h1').innerText()),'вертикальный жест');
// перенос на другой день
await p.locator(vis).first().tap();await p.waitForTimeout(400);await shot('f5');await p.locator('[data-a^="move:"]').tap();await p.waitForTimeout(400);await p.locator('[data-a*=":2027-01-11:660"]').tap();await p.waitForTimeout(600);
d=await db();ok(d.visits[0].d==='2027-01-11'&&d.visits[0].t===660,'перенос');ok(/Понедельник/.test(await p.locator('h1').innerText()),'показан новый день');await shot('f6');
// наложение: предупреждает, но не мешает
await a('new');await p.locator('#flist .li').first().tap();await p.waitForTimeout(150);
for(let i=0;i<4;i++)await a('fshift:15');ok(/уже записана Айгуль/.test(await p.locator('#ffoot').innerText()),'предупреждение '+await p.locator('#ffoot').innerText());await shot('f7');await a('fsave');await p.waitForTimeout(400);ok(await p.locator(vis).count()===2,'две рядом');await shot('f8');
let w=await p.locator(vis).nth(0).boundingBox(),w2=await p.locator(vis).nth(1).boundingBox();ok(w.x+w.width<=w2.x+1||w2.x+w2.width<=w.x+1,'рядом, а не друг на друге');
// отмена, не пришла, правка
await p.locator(vis).nth(1).tap();await p.waitForTimeout(400);await p.locator('[data-a^="cancel:"]').tap();await p.waitForTimeout(500);ok(await p.locator(vis).count()===1,'отмена');ok((await db()).visits.filter(v=>v.st==='x').length===1,'отмена в истории');
await p.locator(vis).first().tap();await p.waitForTimeout(400);await p.locator('[data-a^="edit:"]').tap();await p.waitForTimeout(400);await p.locator('#fprice').fill('12500');await p.locator('#fnote').fill('френч');await a('flen:15');await shot('f9');await a('fsave');await p.waitForTimeout(500);
d=await db();let v=d.visits.find(x=>!x.st);ok(v.price===12500&&v.note==='френч'&&v.len===135,'правка '+JSON.stringify(v));ok(await p.locator('.layer').count()===0,'листы закрыты');
// личное время
await a('new');await a('fkind:b');await p.locator('#ftitle').fill('Обед');await a('fsave');await p.waitForTimeout(400);ok((await db()).visits.some(v=>v.kind==='b'&&v.title==='Обед'),'личное время');
// записать снова
await p.locator(vis+':not(.b)').first().tap();await p.waitForTimeout(400);await p.locator('[data-a^="again:"]').nth(1).tap();await p.waitForTimeout(500);ok(await p.evaluate(()=>T.f.d)==='2027-02-01','через 3 недели '+await p.evaluate(()=>T.f.d));await a('fsave');await p.waitForTimeout(400);
// клиентка и поиск
await a('tab:ppl');await p.locator('#q').fill('айг');await p.waitForTimeout(100);await p.locator('#plist .li').first().tap();await p.waitForTimeout(400);await shot('f10');ok(/Визиты/.test(await p.locator('.sheet').innerText()),'карточка');await p.locator('[data-a^="cedit:"]').tap();await p.waitForTimeout(400);await p.locator('[data-ce=note]').fill('Миндаль');await a('csave');await p.waitForTimeout(400);ok(/Миндаль/.test(await p.locator('.sheet').first().innerText()),'заметка видна сразу');
let bk=0;while(await back())bk++;ok(bk===3&&/Сегодня/.test(await p.locator('h1').innerText()),'назад по шагам, потом выход '+bk);
// настройки
await a('tab:set');await a('svc:s0');await p.locator('[data-se=price]').fill('11 000');await a('slen:15');await a('ssave');d=await db();ok(d.services[0].price===11000&&d.services[0].min===135,'услуга');await shot('f11');await a('theme:dark');await shot('f12');ok(await p.evaluate(()=>document.documentElement.dataset.theme)==='dark','тёмная');await a('theme:auto');
await p.locator('[data-h="1:0"]').evaluate(e=>{e.value='09:00';e.dispatchEvent(new Event('change',{bubbles:true}))});ok((await db()).set.days[1][0]===540,'часы');
await a('tpl');await shot('f13');await back();
// копия и восстановление
const [dl]=await Promise.all([p.waitForEvent('download'),a('export')]);const fs=await import('fs');const t=fs.readFileSync(await dl.path(),'utf8');ok(JSON.parse(t).clients.length===1,'копия');
await p.evaluate(()=>{const x=T.db;x.clients=[];x.visits=[];T.set(x)});const [fc]=await Promise.all([p.waitForEvent('filechooser'),a('import')]);await fc.setFiles({name:'k.json',mimeType:'application/json',buffer:Buffer.from(t)});await p.waitForTimeout(500);ok((await db()).clients.length===1&&(await db()).visits.length>2,'восстановление');
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),a('import')]);await fc2.setFiles({name:'k.json',mimeType:'application/json',buffer:Buffer.from('{"v":1}')});await p.waitForTimeout(400);ok(/Это не копия/.test(await toast())&&(await db()).clients.length===1,'чужой файл не принят');
// случайно закрытая запись
await a('tab:day');await a('new');await p.locator('#flist .li').first().tap();await p.waitForTimeout(150);await back();ok(/не сохранена/.test(await toast()),'предупредили о брошенной записи');await p.locator('#toast button').tap();await p.waitForTimeout(400);ok(/Айгуль/.test(await p.locator('.sheet').innerText()),'продолжили с того же места');await p.evaluate(()=>{T.f.saved=true});await back();
// лист закрывается вниз
await a('tab:day');await a('new');b=await p.locator('.sheet').first().boundingBox();await swipe(180,b.y+12,180,b.y+260);await p.waitForTimeout(300);ok(await p.locator('.layer').count()===0,'лист смахнули');
// данные пережили перезагрузку
await p.reload();await p.waitForTimeout(700);ok((await db()).clients.length===1&&/Сегодня/.test(await p.locator('h1').innerText()),'перезагрузка');
// ничего не вылезает за экран
for(const t of ['day','ppl','sum','set']){await a('tab:'+t).catch(()=>{});const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=0,'ширина '+t+' '+o)}
}catch(e){console.log('СБОЙ',e.message.split('\n').slice(0,4).join(' | '));await shot('sboy');process.exitCode=1}
console.log('сценарии: '+n+' проверок прошли');await end();
