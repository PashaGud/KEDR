/* KEDR — чат с лесником (этап 3, 22.12.2026). Только IB, только на главной.
   По ту сторону живой человек (Павел): он отвечает в admin.html. Все случаи — КНОПКИ.md, правила базы — firebase/firestore.rules.
   Firestore: chats/{uid} — сводка разговора, chats/{uid}/messages/{id} — сообщения. Текст выводится только через textContent.
   Класс html.kedr-letter — «пришёл ответ»: лесник машет письмом, на «My cedar» точка. */
(function () {
  // Google-форма для писем Павлу: строку выдаёт setup() из firebase/уведомления.gs. Пусто — письма не шлём, чат работает. Почту сюда не писать!
  const MAIL = { form: '1FAIpQLScF0tgyqOVHVDSi6GYsoXZqxbfTe1AVDGOsHZ1H0hSVlN4gPw', q: 'entry.169439513', name: 'entry.831777629', task: 'entry.1390465553', uid: 'entry.52686387' };
  const MAX = 1500, GAP = 6000;                       // в правилах базы: 1500 знаков и не чаще раза в 5 секунд
  const DRAFT = 'kedr-chat-draft', REOPEN = 'kedr-chat-open';   // sessionStorage: черновик переживает вход и перезагрузку
  if (document.documentElement.classList.contains('ege')) return;

  const ss = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) {} } };
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const ms = t => t && t.toMillis ? t.toMillis() : 0;
  const A = () => window.KedrAuth, state = () => A() ? A().state() : 'off';   // off | guest | wait | in
  let ctx = { label: () => '', story: null }, box = null, meta = null, me = null, offMeta = null, offMsgs = null, lastSent = 0;

  const css = mk('style'); css.textContent = `
  .kedr-chat{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(40,32,20,.45);font:16px/1.45 'Bricolage Grotesque',system-ui,sans-serif;color:#33291f}
  .kedr-chat .win{display:flex;flex-direction:column;width:min(480px,100%);height:min(680px,100%);box-sizing:border-box;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px #0004}
  .kedr-chat header{display:flex;align-items:center;gap:8px;padding:10px 8px 10px 18px;border-bottom:1px solid #e2e2de}
  .kedr-chat h2{margin:0 auto 0 0;font-size:19px;outline:none}
  .kedr-chat button{all:unset;box-sizing:border-box;cursor:pointer}.kedr-chat button:focus-visible,.kedr-chat a:focus-visible{outline:2px solid #1f6f4a;outline-offset:2px}
  .kedr-chat .story{font-size:14px;color:#1f6f4a;font-weight:600;padding:10px 6px}.kedr-chat .x{width:44px;height:44px;text-align:center;font-size:26px;line-height:44px;color:#666}
  .kedr-chat .list{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 18px;display:flex;flex-direction:column;gap:10px}
  .kedr-chat .m{max-width:84%;padding:10px 14px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}
  .kedr-chat .m.f{align-self:flex-start;background:#eef3ec;border-bottom-left-radius:4px}.kedr-chat .m.s{align-self:flex-end;background:#33291f;color:#fff;border-bottom-right-radius:4px}
  .kedr-chat .m a{display:block;font-size:13px;font-weight:600;color:inherit;margin-bottom:4px}.kedr-chat .m small{display:block;font-size:12px;opacity:.75;margin-top:4px}
  .kedr-chat form{border-top:1px solid #e2e2de;padding:12px 18px 14px;margin:0}
  .kedr-chat .task{display:inline-flex;align-items:center;max-width:100%;box-sizing:border-box;background:#f4f4f2;border:1px solid #d6d6d0;border-radius:999px;padding-left:12px;font-size:14px;margin-bottom:8px}.kedr-chat .task[hidden]{display:none}
  .kedr-chat .task button{width:36px;height:32px;text-align:center;font-size:18px;color:#666}
  .kedr-chat textarea{display:block;width:100%;box-sizing:border-box;height:78px;resize:none;border:1px solid #bbb;border-radius:10px;padding:10px 12px;font:inherit;color:inherit;background:#fff}
  .kedr-chat .row{display:flex;align-items:center;gap:12px;margin-top:10px}.kedr-chat .note{flex:1;min-width:0;font-size:13.5px;line-height:1.35;color:#555}.kedr-chat .note.bad{color:#b00}
  .kedr-chat .send{background:#1f6f4a;color:#fff;font-weight:600;border-radius:999px;padding:11px 22px;flex:none}.kedr-chat .send[disabled]{opacity:.5;cursor:default}
  @media (max-width:760px){.kedr-chat{padding:0;height:100dvh;bottom:auto}.kedr-chat .win{width:100%;height:100%;border-radius:0}}
  #homeBtn{position:relative}html.kedr-letter #homeBtn::after{content:"";position:absolute;right:-3px;top:-3px;width:11px;height:11px;border-radius:50%;background:#c8452f;border:2px solid #fff}
  .f-letter{display:none}html.kedr-letter .f-letter{display:block}html.kedr-letter .f-calm{display:none}
  .f-env{transform-box:fill-box;transform-origin:20% 100%;animation:fEnv 1.1s ease-in-out infinite alternate}@keyframes fEnv{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
  @media (prefers-reduced-motion:reduce){.f-env{animation:none}}`;
  document.head.appendChild(css);

  const HELLO = "Stuck, or just curious? Ask me anything. I'm a real person, not a robot, so give me a little time: I'll answer soon, right here. And with any question, come back here, to me.";
  const when = t => { const d = new Date(t), n = new Date(); return d.toLocaleString('en-GB', d.toDateString() === n.toDateString() ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  const unread = () => !!meta && ms(meta.lastForesterAt) > ms(meta.studentReadAt);

  // ---------- сводка разговора: есть ли непрочитанный ответ ----------
  function watch() {
    const u = state() === 'in' ? A().user().uid : null; if (u === me) return;
    if (offMeta) offMeta(); if (offMsgs) offMsgs(); offMeta = offMsgs = null; me = u; meta = null; letter();
    if (!u) return;
    offMeta = A().db.doc('chats/' + u).onSnapshot(s => { meta = s.exists ? s.data({ serverTimestamps: 'estimate' }) : null; letter(); readIt(); if (box) box.pickTask(); }, e => { console.warn('Kedr chat', e.code); });
  }
  const letter = () => document.documentElement.classList.toggle('kedr-letter', unread());
  let marking = false;
  function readIt() {   // прочитано — только когда чат открыт, сообщения показаны и вкладка на виду
    if (!box || !box.loaded || document.hidden || marking || !me || !unread()) return;
    marking = true; A().db.doc('chats/' + me).update({ studentReadAt: A().FV.serverTimestamp() }).catch(() => {}).then(() => { marking = false; });
  }
  document.addEventListener('visibilitychange', readIt);

  // ---------- окно ----------
  function open() {
    if (box) return;
    const back = document.activeElement, d = mk('div', 'kedr-chat'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Chat with the forester');
    d.innerHTML = `<div class="win"><header><h2 tabindex="-1">The forester</h2><button class="story" type="button">Hear my story again</button><button class="x" type="button" aria-label="Close">×</button></header>
      <div class="list" aria-live="polite"></div>
      <form><div class="task" hidden><span></span><button type="button" aria-label="Do not attach this">×</button></div>
      <textarea maxlength="${MAX}" aria-label="Your question" placeholder="Write your question…"></textarea>
      <div class="row"><div class="note" role="status"></div><button class="send" type="submit">Send</button></div></form></div>`;
    const $ = s => d.querySelector(s), list = $('.list'), ta = $('textarea'), send = $('.send'), chip = $('.task');
    let task = '', dropped = false, busy = false;
    const note = (t, bad) => { $('.note').textContent = t || ''; $('.note').classList.toggle('bad', !!bad); };
    const last = () => { try { return JSON.parse(localStorage.getItem('kedr-last')) || ''; } catch (e) { return ''; } };
    const pickTask = () => {   // последняя открытая задача; если о ней уже шла речь — второй раз не прикладываем
      const id = last(), t = !dropped && id && ctx.label(id) && !(meta && meta.task === id) ? id : '';
      task = t; chip.hidden = !t; chip.firstChild.textContent = t ? 'About: ' + ctx.label(t) : '';
    };
    const hello = () => { list.textContent = ''; list.appendChild(mk('div', 'm f', HELLO)); };
    const close = () => { if (offMsgs) offMsgs(); offMsgs = null; box = null; ss.set(REOPEN, ''); document.removeEventListener('keydown', key); d.remove(); if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); };
    const key = e => {
      if (document.querySelector('.kedr-dlg, .kedr-lvlask')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...d.querySelectorAll('button:not([disabled]),textarea,a')].filter(x => x.offsetParent), a = f[0], z = f[f.length - 1], on = document.activeElement;
        if (e.shiftKey ? on === a || !d.contains(on) : on === z || !d.contains(on)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } }
    };
    document.addEventListener('keydown', key);

    function load() {   // вызывается при открытии и когда ученик вошёл
      if (!box) return; const st = state();
      send.disabled = busy || st === 'off' || st === 'wait'; send.textContent = 'Send';
      note(st === 'off' ? 'The chat works only on the online site.' : st === 'wait' ? 'Connecting…' : st === 'guest' ? 'You will need an account, so that my answer can find you.' : '');
      pickTask(); if (st !== 'in' || offMsgs) return;
      offMsgs = A().db.collection('chats/' + me + '/messages').orderBy('t').limitToLast(100).onSnapshot(q => {
        hello();
        q.docs.forEach(x => { const m = x.data({ serverTimestamps: 'estimate' }), b = mk('div', 'm ' + (m.from === 'forester' ? 'f' : 's'));
          if (m.task && ctx.label(m.task)) { const a = mk('a', '', ctx.label(m.task)); a.href = '#' + encodeURIComponent(m.task); a.onclick = close; b.appendChild(a); }
          b.appendChild(document.createTextNode(String(m.text || ''))); b.appendChild(mk('small', '', x.metadata.hasPendingWrites ? 'sending…' : when(ms(m.t)))); list.appendChild(b); });
        list.scrollTop = list.scrollHeight; box.loaded = true; readIt();
      }, () => { offMsgs = null; note('I cannot open our letters right now. Please try again later.', true); });
    }

    async function submit(e) {
      e.preventDefault(); const text = ta.value.trim(); if (!text || busy) { ta.focus(); return; }
      if (state() === 'guest') { ss.set(DRAFT, ta.value); ss.set(REOPEN, '1'); A().signIn(true); return; }
      if (state() !== 'in') return;
      const u = A().user(), db = A().db, now = A().FV.serverTimestamp(), ref = db.doc('chats/' + u.uid), msg = ref.collection('messages').doc(), b = db.batch(), about = task;
      b.set(msg, Object.assign({ from: 'student', text, t: now }, about ? { task: about } : {}));
      b.set(ref, Object.assign({ lastAt: now, lastStudentAt: now, lastFrom: 'student', lastText: text.slice(0, 140), lastMsg: msg.id, done: false }, about ? { task: about } : {}), { merge: true });
      busy = true; send.disabled = true; note('Sending…');
      const slow = setTimeout(() => note('No connection yet. Keep this page open and I will get it.', true), 8000);
      try {
        await new Promise(r => setTimeout(r, Math.max(0, lastSent + GAP - Date.now())));   // быстрый второй вопрос просто подождёт пару секунд
        await b.commit(); lastSent = Date.now();
        mail({ q: text, name: u.name, task: about ? ctx.label(about) : '', uid: u.uid });
        if (ta.value.trim() === text) { ta.value = ''; ss.set(DRAFT, ''); }
        note('Got it. I will answer soon, right here.');
      } catch (err) { console.warn('Kedr chat', err); note('That did not go through. Your text is still here, please try again.', true); }
      clearTimeout(slow); busy = false; send.disabled = false;
    }

    $('.x').onclick = close; d.onpointerdown = e => { if (e.target === d) close(); };
    $('.story').onclick = () => { close(); if (ctx.story) ctx.story(); };
    chip.lastChild.onclick = () => { dropped = true; pickTask(); ta.focus(); };
    ta.oninput = () => ss.set(DRAFT, ta.value);
    ta.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e); };
    $('form').onsubmit = submit;
    ta.value = ss.get(DRAFT); hello(); document.body.appendChild(d);
    box = { load, close, pickTask, loaded: false }; load();
    if (matchMedia('(hover:hover)').matches) ta.focus(); else $('h2').focus();
  }

  // ---------- копия вопроса в Google-форму → письмо Павлу; ученику о сбое не говорим: вопрос уже в базе ----------
  function mail(v) {
    if (!MAIL) return;
    const go = () => { const b = new URLSearchParams(); ['q', 'name', 'task', 'uid'].forEach(k => b.append(MAIL[k], v[k] || '—')); return fetch('https://docs.google.com/forms/d/e/' + MAIL.form + '/formResponse', { method: 'POST', mode: 'no-cors', keepalive: true, body: b }); };
    go().catch(() => setTimeout(() => go().catch(() => {}), 5000));
  }

  addEventListener('kedr-user', () => {
    watch(); if (box) box.load();
    else if (state() === 'in' && ss.get(REOPEN) && /^#?\/?(home)?$/i.test(location.hash)) { ss.set(REOPEN, ''); open(); }
  });
  addEventListener('hashchange', () => { if (box) box.close(); });
  window.KedrChat = { open, init(c) { ctx = c; } };
})();
