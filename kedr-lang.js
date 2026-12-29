/* KEDR — режим IB / ЕГЭ (24.11.2026).
   ЕГЭ = тот же сайт, интерфейс по-русски. Переводит тексты интерфейса на лету
   (MutationObserver). Содержимое задач и теории пока на английском — переводится отдельно.
   Новая строка интерфейса → добавить в RU ниже. Режим хранится в localStorage 'kedr-mode'. */
(function(){
const MODE = (()=>{ try { return localStorage.getItem('kedr-mode') || 'ib'; } catch(e){ return 'ib'; } })();
window.KEDR_MODE = MODE;
const RU = {
 'Kinematics':'Кинематика','Forces & momentum':'Силы и импульс','Energy':'Энергия','Thermal energy':'Тепловая энергия','Thermodynamics':'Термодинамика',
 'Current & circuits':'Ток и цепи','Waves':'Волны','Fields':'Поля','Quantum & nuclear':'Квантовая и ядерная',
 'Physics Course':'Курс физики','Kedr Physics':'Кедр · физика','Kedr':'Кедр',
 'Your cedar':'Твой кедр','My cedar':'Мой кедр','Map':'Карта','The map':'Карта','← Prev':'← Назад','Next →':'Дальше →','next →':'дальше →','← previous':'← назад',
 'your cedar grows — have trust':'твой кедр растёт — верь в себя','every physicist starts with a seedling':'каждый физик начинает с саженца',
 'your cedar':'твой кедр','a spot for your cedar':'место для твоего кедра','need a hint? ask the forester':'нужна подсказка? спроси лесника',
 'All solved — open the map':'Всё решено — открыть карту','Got it':'Понятно',
 'Just planted':'Только посажен','a tiny sprout in fresh soil':'крошечный росток в свежей земле','Seedling':'Саженец',
 'your first problem solved — it has started':'первая задача решена — началось','Sapling':'Деревце','first real branches':'первые настоящие ветки',
 'Young cedar':'Молодой кедр','taller than Archik now':'уже выше Арчика','Tall cedar':'Высокий кедр','the first cones are coming':'скоро первые шишки',
 'Kinematics cedar':'Кедр кинематики','every kinematics problem solved — full grown':'все задачи по кинематике решены — вырос',
 'Answer':'Ответ','Final answer':'Итоговый ответ','Builds on':'Опирается на','Leads to':'Ведёт к','builds on':'опирается на','leads to':'ведёт к',
 'HL only':'только HL','Highlight what matters':'Выдели главное','How I would sketch it':'Как бы я это нарисовал','Show my sketch':'Показать мой рисунок',
 'Maths card':'Карточка по математике','Maths help':'Помощь по математике','Meaning of the answer':'Смысл ответа','Next theory':'Следующая теория',
 'No problems linked yet — they are on the way.':'Задач пока нет — они в пути.','Practise this card':'Потренируйся по карточке',
 'Show answer':'Показать ответ','Show solution':'Показать решение','Solution':'Решение','Solved it — and you understand why?':'Решил — и понимаешь почему?',
 'Solved ✓':'Решено ✓','Theory card':'Карточка теории','Theory cards':'Карточки теории','Theory you need':'Нужная теория',
 'Think first — then show':'Сначала подумай — потом открой','Think further':'Подумай дальше','What if…?':'А что если…?','Whole-card challenges':'Задачи на всю карточку',
 'YOUR TURN':'ТВОЯ ОЧЕРЕДЬ','back to your cedar':'назад к твоему кедру','give it a try before you look':'попробуй сам, прежде чем смотреть',
 'maths toolkit — use it with any card':'математический набор — к любой карточке','no problems yet':'задач пока нет','opened, not solved yet':'открыта, пока не решена',
 'problem card':'карточка задачи','problem, text only (draft)':'задача, только текст (черновик)','problems coming soon':'задачи скоро будут',
 'school booklet':'школьный буклет','similar problem ↻':'похожая задача ↻','solved':'решено','undo':'отменить','✓ I solved it':'✓ Я решил',
 'tick it: your cedar grows only from solved problems':'отметь: кедр растёт только от решённых задач','— your cedar grew a little.':'— твой кедр немного подрос.',
 '• • dots = difficulty':'• • точки = сложность','Draft · text only — card not styled yet':'Черновик · только текст — карточка ещё не свёрстана',
 'start on the left — every card leads somewhere ·':'начни слева — каждая карточка куда-то ведёт ·','✓ opened':'✓ открыта','stuck on the maths? start here':'застрял на математике? начни здесь',
 'Hover a problem to see what it builds on and where it leads. Click anything to open it.':'Наведи на задачу — увидишь, на что она опирается и куда ведёт. Нажми, чтобы открыть.',
 'Physics Course · Kinematics':'Курс физики · Кинематика','Physics Course · Электростатика':'Курс физики · Электростатика','HL':'HL',
 'Spotted a mistake? Drag me onto it':'Нашёл ошибку? Перетащи меня на неё','Spotted a mistake? Drag me onto it, or click to write':'Нашёл ошибку? Перетащи меня на неё или нажми, чтобы написать',
 'Cancel':'Отмена','Send':'Отправить','Thank you! Pavel will see it and fix it.':'Спасибо! Павел увидит и исправит.','What is wrong here?':'Что здесь не так?',
 'A mistake, something unclear, a typo… Write it in any language.':'Ошибка, непонятное место, опечатка… Пиши на любом языке.','Your name (optional)':'Твоё имя (необязательно)','Sending…':'Отправляю…','Place: ':'Место: ',
 'Hide':'Скрыть',
 'Skip':'Пропустить','Back':'Назад','Next':'Дальше','Plant it':'Посадить','Back to my cedar':'К моему кедру',
 'so-so':'так себе','Hide answer':'Скрыть ответ','Hide solution':'Скрыть решение','Hide highlights':'Убрать выделение','Hide my sketch':'Скрыть мой рисунок',
 'How well did you understand it?':'Насколько хорошо ты понял?','not at all':'совсем не понял','poorly':'плохо','well':'хорошо','perfectly':'отлично',
 'Compare it with yours: is the start and the end there? what is given, what is asked? and what did you draw that isn’t needed?':'Сравни со своим: есть ли начало и конец? что дано, что нужно найти? и что ты нарисовал лишнего?',


 "Hello, my dear friend. You came here for the loveliest reason: curiosity about how this world works. (Or maybe a physics exam is stepping on your toes. That's fine too.)":"Привет, дружище! Ты пришёл сюда по самой лучшей причине — тебе интересно, как устроен мир. (Ну, или на пятки наступает экзамен по физике. Это тоже нормально.)",
 "Don't take me for a teacher or a tutor. I'm not one. Think of me as a friendly neighbour, or an older brother who can give you some advice.":"Только не принимай меня за учителя или репетитора — я не из них. Считай меня соседом или старшим братом, который может что-то подсказать.",
 "I know a bit of physics and maths, and a few tips on how to start and what to watch out for. I live up in the Russian mountains, with my lovely dog, Archik.":"Я немного разбираюсь в физике и математике и знаю, с чего начать и где обычно спотыкаются. Живу в горах, на Алтае, с моим псом Арчиком.",
 "Do you trust me, kid? I've walked this road myself. The hardest part is that you don't see progress quickly. It comes after months, sometimes years.":"Веришь мне? Я сам прошёл эту дорогу. Самое трудное в ней — результат виден не сразу. Он приходит через месяцы, а иногда и через годы.",
 "But when it comes, it puts a smile on your face. It means you were patient enough to see it. Oh, so many got scared and left before that moment. So patience is our key.":"Зато когда приходит — ты улыбаешься. Значит, тебе хватило терпения. А сколько людей испугались и сошли с дороги раньше… Так что терпение — наш главный ключ.",
 "Whenever you feel your patience getting weak, or even lost, come to me and we'll find it again. Keys are my thing. And with any question, come back here, to me.":"Если почувствуешь, что терпение кончается или совсем пропало, — приходи. Найдём. Ключи — это по моей части.",
 "In Russia we say: chase two rabbits, and you'll catch neither. Meaning: focus on one thing.":"У нас говорят: за двумя зайцами погонишься — ни одного не поймаешь. То есть занимайся чем-то одним.",
 "We'll do the opposite. Alongside your learning, I'll ask you to do one more thing.":"А мы сделаем наоборот. Кроме учёбы, я попрошу тебя ещё об одном деле.",
 "Here's a seedling of the most majestic tree there is, if you ask me: a cedar. You, me and Archik will plant it together, and you'll look after it.":"Вот саженец самого красивого дерева на свете — по-моему, конечно. Это кедр. Мы с тобой и Арчиком посадим его вместе, а ухаживать за ним будешь ты.",
 "Here's how we look after it. Read a theory card, solve a problem, tick it. Every problem you truly solve helps your cedar grow.":"Ухаживать за ним просто: прочитай карточку теории, реши задачу и отметь её. Каждая задача, которую ты решил по-настоящему, помогает кедру расти."
};
const UNIT = '(Kinematics|Forces & momentum|Energy|Thermal energy|Thermodynamics|Current & circuits|Waves|Fields|Quantum & nuclear)';
const u = x => RU[x] || x;
const RULES = [
 [/^(\d+) of (\d+) problems solved$/, (m,a,b)=>`решено ${a} из ${b} задач`],
 [/^(\d+) problems?( · .*)?$/, (m,a,r)=>`задач: ${a}` + (r? r.replace(' · after ',' · после ').replace(' · start here',' · начни здесь'):'')],
 [new RegExp('^Map: '+UNIT+'$'), (m,a)=>'Карта: '+u(a)],
 [new RegExp('^Start → '+UNIT+'$'), (m,a)=>'Начать → '+u(a)],
 [new RegExp('^Next unit → '+UNIT+'$'), (m,a)=>'Следующий раздел → '+u(a)],
 [/^Problem (.+)$/, (m,a)=>'Задача '+a],
 [/^Back to (.+)$/, (m,a)=>'Вернуться к '+a.replace(/^theory /,'теории ')],
 [/^Next → (.+)$/, (m,a)=>'Дальше → '+a.replace(/^theory /,'теория ')],
 [new RegExp('^'+UNIT+' · soon$'), (m,a)=>u(a)+' · скоро'],
 [/^Your cedar grew! Now: $/, ()=>'Твой кедр подрос! Теперь: '],
 [/^each ring — one unit: (.+) inside → (.+) outside$/, (m,a,b)=>`каждое кольцо — один раздел: ${u(a)} внутри → ${u(b)} снаружи`],
];
function tr(s){
  const t = s.trim(); if (!t) return null;
  let r = RU[t]; if (r == null) for (const [re,f] of RULES){ const m = t.match(re); if (m){ r = f(...m); break; } }
  return r == null ? null : s.replace(t, r);
}
const SKIP = new Set(['SCRIPT','STYLE','TEXTAREA','INPUT']);
function walk(n){
  if (n.nodeType === 3){ const r = tr(n.nodeValue); if (r != null && r !== n.nodeValue) n.nodeValue = r; return; }
  if (n.nodeType !== 1 || SKIP.has(n.nodeName) || (n.closest && n.closest('.kedr-mode'))) return;
  for (const a of ['title','aria-label','placeholder']) if (n.hasAttribute && n.hasAttribute(a)){ const r = tr(n.getAttribute(a)); if (r != null) n.setAttribute(a, r); }
  for (const c of n.childNodes) walk(c);
}
function toggle(){
  if (document.querySelector('.kedr-mode')) return;
  const bar = document.querySelector('header.bar'); if (!bar) return;
  const css = document.createElement('style'); css.textContent = `.kedr-mode{display:inline-flex;align-items:center;gap:6px;margin-right:12px;font:600 13px 'Bricolage Grotesque',system-ui,sans-serif;flex:none;color:#33291f}
.kedr-mode button{all:unset;box-sizing:border-box;cursor:pointer;padding:4px 12px;border-radius:999px;color:#6d5f4a;text-align:center}.kedr-mode button:hover{color:#33291f}.kedr-mode button:focus-visible{outline:2px solid #1f6f4a;outline-offset:1px}
.kedr-mode button.on{background:#33291f;color:#f4ecdc}
.kedr-ib{display:inline-flex;align-items:center}.kedr-ib.has [data-m=ib]{font-size:16px;font-weight:700;width:42px;height:42px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.kedr-fork{width:18px;height:42px;flex:none;display:block}.kedr-fork path{fill:none;stroke:#b9a98a;stroke-width:1.6;stroke-linecap:round}.kedr-fork path.on{stroke:#33291f;stroke-width:2.2}
.kedr-lv{display:flex;flex-direction:column;height:44px}.kedr-mode .lv{height:22px;padding:0 9px;display:flex;align-items:center;font-size:12.5px;line-height:1}.kedr-mode .lv.on{background:#f3d9a0;color:#33291f}
@media(max-width:760px){.kedr-mode{margin-right:0;gap:2px;font-size:12.5px}.kedr-mode>button,.kedr-ib:not(.has) button{padding:8px 9px}.kedr-ib.has [data-m=ib]{width:38px;height:38px;font-size:15px}.kedr-fork{width:14px}header.bar #kedr-chip{display:none}}
.kedr-more{all:unset;display:flex;cursor:pointer;flex:none;box-sizing:border-box;width:36px;height:34px;align-items:center;justify-content:center;font-size:20px;color:#33291f;-webkit-tap-highlight-color:transparent}.kedr-more:focus-visible{outline:2px solid #1f6f4a;border-radius:8px}
.kedr-menu{position:absolute;right:10px;top:calc(100% + 4px);min-width:210px;background:#fff;border:1px solid #d6d6d0;border-radius:14px;box-shadow:0 8px 30px #0003;padding:6px;font:600 15px 'Bricolage Grotesque',system-ui,sans-serif;color:#33291f}.kedr-menu[hidden]{display:none}
.kedr-menu a{display:block;padding:12px 14px;border-radius:9px;color:inherit;text-decoration:none}.kedr-menu a:hover,.kedr-menu a:active{background:#eef5f0}.kedr-menu #kedr-chip{display:flex!important;justify-content:space-between;padding:8px 14px;border-top:1px solid #ecece8;margin-top:4px;font-size:15px}`;
  document.head.appendChild(css);
  /* 26.12.2026 (Павел): слева только IB и ЕГЭ; SL/HL — внутри IB; КОШ и Талдура — в меню ☰ на всех экранах */
  const ib = MODE !== 'ege', d = document.createElement('div'); d.className = 'kedr-mode'; d.title = ib ? 'IB in English · ЕГЭ in Russian' : 'IB — English · ЕГЭ — по-русски';
  d.innerHTML = `<span class="kedr-ib${ib ? ' has' : ''}"><button data-m="ib" class="${ib ? 'on' : ''}">IB</button>${ib ? '<svg class="kedr-fork" viewBox="0 0 18 42" preserveAspectRatio="none" aria-hidden="true"><path data-f="SL" d="M1 21 C9 21 7 10.5 17 10.5"/><path data-f="HL" d="M1 21 C9 21 7 31.5 17 31.5"/></svg><span class="kedr-lv"><button class="lv" data-l="SL" title="Standard Level">SL</button><button class="lv" data-l="HL" title="Higher Level">HL</button></span>' : ''}</span><button data-m="ege" class="${ib ? '' : 'on'}">ЕГЭ</button>`;
  d.onclick = e => { const m = e.target.dataset && e.target.dataset.m; if (!m || m === MODE) return; try { localStorage.setItem('kedr-mode', m); } catch(_){} location.reload(); };
  bar.insertBefore(d, bar.firstChild);
  /* меню ☰: КОШ и Талдура; на телефоне сюда же уходит вход в аккаунт */
  const more = document.createElement('button'), menu = document.createElement('div');
  more.className = 'kedr-more'; more.textContent = '☰'; more.setAttribute('aria-label', MODE === 'ege' ? 'Меню' : 'Menu'); more.setAttribute('aria-expanded', 'false');
  menu.className = 'kedr-menu'; menu.hidden = true; menu.innerHTML = '<a href="kosh/index.html">КОШ</a><a href="taldura/index.html">Талдура</a>';
  const open = v => { const c = document.getElementById('kedr-chip'), sp = bar.querySelector('.spacer');
    if (c && v && matchMedia('(max-width:760px)').matches) menu.appendChild(c); else if (c && sp && menu.contains(c)) sp.after(c);
    menu.hidden = !v; more.setAttribute('aria-expanded', String(v)); };
  more.onclick = e => { e.stopPropagation(); open(menu.hidden); };
  menu.addEventListener('click', () => setTimeout(() => open(false), 0));
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) open(false); });
  addEventListener('hashchange', () => open(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); more.focus(); } });
  bar.append(more, menu);
}
/* ---------- SL / HL ----------
   26.12.2026 (Павел): две кнопки внутри IB, выбор одним нажатием, без окна. Пока не выбран — ни одна не горит, прогресс считается как для HL.
   Ключ kedr-level: "SL" | "HL" | "?" (старое «не знаю»); вошедшему ученику сохраняется в аккаунт. */
function levels(){
  let mem = null; const bs = [...document.querySelectorAll('.kedr-mode .lv')];
  const cur = () => { try { return JSON.parse(localStorage.getItem('kedr-level')) || mem; } catch(e){ return mem; } };
  const paint = () => bs.forEach(b => { const on = b.dataset.l === cur(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); const f = document.querySelector(`.kedr-fork [data-f=${b.dataset.l}]`); if (f) f.classList.toggle('on', on); });
  bs.forEach(b => b.onclick = () => { if (b.dataset.l === cur()) return; mem = b.dataset.l; try { localStorage.setItem('kedr-level', JSON.stringify(mem)); } catch(e){} paint(); dispatchEvent(new Event('kedr-level-set')); });
  paint(); addEventListener('kedr-level', () => { mem = null; paint(); });
}
function start(){
  toggle();
  if (MODE !== 'ege') { levels(); return; }
  document.documentElement.lang = 'ru';
  walk(document.body);
  new MutationObserver(ms => { for (const m of ms){ if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
