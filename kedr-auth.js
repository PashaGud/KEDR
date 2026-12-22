/* Kedr — вход и облачный прогресс (Firebase). 22.11.2026
   22.12.2026 (этап 2): сайт открыт без входа, вход нужен только для сохранения прогресса.
   Чей прогресс лежит в браузере, говорит ключ kedr-owner: нет ключа — это гость, есть — ученик с этим uid.
   Все случаи расписаны в КНОПКИ.md. */
(function () {
  const FIREBASE_CONFIG = {
    apiKey:"AIzaSyDGqiZJC3tl0zFpvGCL7XfQMd_3btpPZZE",
    authDomain: "cedar-phy.firebaseapp.com",
    projectId:"cedar-phy",
    appId:"1:554571166525:web:d902825ed39c5b2a344b54"
  };
  const SYNC_KEYS = ['kedr-seen','kedr-solved','kedr-rating','kedr-planted','kedr-welcomed','kedr-last-stage','kedr-heard','kedr-unit','kedr-last','kedr-welcomed-ege','kedr-level','kedr-learn'];
  const LOCAL_KEYS = ['kedr-owner','kedr-ask','kedr-reset','kedr-reset-pending'];   // служебные, в аккаунт не уходят
  const LOG_KEYS = { 'kedr-seen': 'open', 'kedr-solved': 'solved', 'kedr-rating': 'rating' };
  const ASK_AFTER = 3, ASK_AGAIN = 10;     // гостю: предложить аккаунт после 3 решённых; после отказа — ещё через 10

  if (location.protocol === 'file:') return;   // открыт с Мака двойным щелчком — без входа, прогресс только в браузере
  if (!window.firebase || !FIREBASE_CONFIG.apiKey) return;
  firebase.initializeApp(FIREBASE_CONFIG);
  const auth = firebase.auth(), db = firebase.firestore();
  const FV = firebase.firestore.FieldValue;
  const rawSet = Storage.prototype.setItem, rawGet = Storage.prototype.getItem, rawRemove = Storage.prototype.removeItem;
  const get = k => rawGet.call(localStorage, k), set = (k, v) => rawSet.call(localStorage, k, v), del = k => rawRemove.call(localStorage, k);
  const J = s => { try { return JSON.parse(s); } catch (e) { return s; } };
  const count = s => Object.keys(J(s || '{}') || {}).length;
  const RU = get('kedr-mode') === 'ege';
  let uid = null, myName = '', hadUser = false, pushTimer = null, pendingName = '';
  const tell = () => dispatchEvent(new Event('kedr-user'));   // чат лесника: вошёл / вышел / жду связи

  // ---------- тексты: IB — английский, ЕГЭ — русский ----------
  const TX = RU ? {
    signin: 'Войти', signout: 'выйти', acc: 'Твой аккаунт', saveName: 'Сохранить имя', title: 'Сохрани свой кедр', lead: 'С аккаунтом прогресс сохраняется на любом устройстве. Без него сайт тоже работает.',
    google: 'Войти через Google', or: 'или по почте', name: 'Имя и фамилия', mail: 'Почта', pass: 'Пароль (от 6 символов)', go: 'Войти', reg: 'Зарегистрироваться',
    toReg: 'Нет аккаунта? Зарегистрироваться', toIn: 'Уже есть аккаунт? Войти', close: 'Закрыть', needName: 'Напиши имя', needMail: 'Напиши почту и пароль', wait: 'Подожди…', forgot: 'Забыли пароль?', forgotMail: 'Напиши почту, и мы пришлём ссылку', sent: 'Если для этой почты есть аккаунт, ссылка отправлена. Проверь и папку «Спам».',
    nudge: n => `Решено задач: ${n}. Сохрани кедр в аккаунте, чтобы он не потерялся.`, save: 'Сохранить прогресс', later: 'Не сейчас',
    mixT: 'Добавить решённое здесь?', mixP: n => `На этом компьютере без входа решено задач: ${n}. Это решал ты?`, mixYes: 'Да, добавить в мой аккаунт', mixNo: 'Нет, это не я',
    unsaved: 'Последние шаги ещё не сохранились: нет связи. Всё равно выйти?',
    err: { cred: 'Неверная почта или пароль', used: 'Эта почта уже зарегистрирована — войди', weak: 'Пароль короче 6 символов', mail: 'Неверная почта', many: 'Слишком много попыток. Подожди немного', net: 'Нет связи с сервером. Проверь интернет', other: 'Не получилось. Попробуй ещё раз' }
  } : {
    signin: 'Sign in', signout: 'sign out', acc: 'Your account', saveName: 'Save name', title: 'Keep your cedar', lead: 'An account saves your progress on every device. The site works without one too.',
    google: 'Continue with Google', or: 'or by email', name: 'First and last name', mail: 'Email', pass: 'Password (6 characters or more)', go: 'Sign in', reg: 'Create account',
    toReg: 'No account yet? Create one', toIn: 'Already have an account? Sign in', close: 'Close', needName: 'Please write your name', needMail: 'Please fill in your email and password', wait: 'One moment…', forgot: 'Forgot password?', forgotMail: 'Fill in your email and we will send you a link', sent: 'If this email has an account, a link is on its way. Check your spam folder too.',
    nudge: n => `You have solved ${n} problems. Save your cedar to an account so it does not get lost.`, save: 'Save my progress', later: 'Not now',
    mixT: 'Add the work done here?', mixP: n => `${n} problem${n === 1 ? ' was' : 's were'} solved on this computer without an account. Was that you?`, mixYes: 'Yes, add to my account', mixNo: 'No, that was not me',
    unsaved: 'Your last steps are not saved yet: there is no connection. Sign out anyway?',
    err: { cred: 'Wrong email or password', used: 'This email already has an account. Please sign in', weak: 'The password is shorter than 6 characters', mail: 'This email address does not look right', many: 'Too many tries. Please wait a little', net: 'No connection to the server. Check your internet', other: 'That did not work. Please try again' }
  };
  const CODE = { 'invalid-credential': 'cred', 'wrong-password': 'cred', 'user-not-found': 'cred', 'invalid-login-credentials': 'cred', 'email-already-in-use': 'used', 'weak-password': 'weak', 'invalid-email': 'mail', 'too-many-requests': 'many', 'network-request-failed': 'net' };
  const errText = e => { const c = String(e && e.code || '').replace('auth/', ''); return /popup-closed|cancelled-popup/.test(c) ? '' : TX.err[CODE[c] || 'other']; };

  const css = document.createElement('style');
  css.textContent = `
  html.kedr-locked body > *{visibility:hidden}
  .kedr-dlg{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(40,32,20,.45);font-family:'Bricolage Grotesque',system-ui,sans-serif;padding:12px;box-sizing:border-box}
  .kedr-dlg .box{position:relative;width:min(360px,100%);max-height:100%;overflow:auto;box-sizing:border-box;background:#fff;color:#33291f;border-radius:14px;padding:28px;box-shadow:0 6px 30px #0003}
  .kedr-dlg h2{margin:0 24px 6px 0;font-size:22px} .kedr-dlg p{margin:0 0 16px;color:#555;font-size:14px;line-height:1.45}
  .kedr-dlg input{width:100%;box-sizing:border-box;padding:10px;margin:0 0 8px;border:1px solid #ccc;border-radius:8px;font-size:16px}
  .kedr-dlg button{width:100%;padding:11px;border:0;border-radius:8px;font:inherit;font-size:15px;cursor:pointer;margin-top:4px;color:inherit}
  .kedr-dlg .g{background:#1f6f4a;color:#fff} .kedr-dlg .e{background:#e8e4d8}
  .kedr-dlg .sw{background:none;color:#1f6f4a;font-size:13px} .kedr-dlg .err{color:#b00;font-size:13px;min-height:16px}
  .kedr-dlg .x{position:absolute;top:10px;right:10px;width:40px;height:40px;margin:0;padding:0;background:none;font-size:24px;line-height:1;color:#777}
  .kedr-dlg .or{text-align:center;color:#777;font-size:12px;margin:12px 0}
  #kedr-chip{white-space:nowrap;font:13px 'Bricolage Grotesque',system-ui,sans-serif;color:#666;display:inline-flex;gap:8px;align-items:center;min-width:0}
  #kedr-chip .n{overflow:hidden;text-overflow:ellipsis;max-width:150px} #kedr-chip a{color:#1f6f4a;cursor:pointer;font-weight:600;padding:5px 0}
  #kedr-nudge{position:fixed;left:16px;bottom:16px;z-index:9998;width:min(340px,calc(100vw - 104px));box-sizing:border-box;background:#fff;color:#33291f;border:1px solid #e2e2de;border-radius:14px;padding:16px;box-shadow:0 6px 30px #0003;font:15px/1.4 'Bricolage Grotesque',system-ui,sans-serif}
  #kedr-nudge div{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px} #kedr-nudge button{border:0;border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;cursor:pointer;background:#eee9dc;color:#33291f} #kedr-nudge .g{background:#1f6f4a;color:#fff}`;
  document.head.appendChild(css);
  const ready = f => document.body ? f() : document.addEventListener('DOMContentLoaded', f);
  const lock = on => document.documentElement.classList.toggle('kedr-locked', on);
  // ученик уже входил здесь: на секунду прячем страницу, пока подтягивается его прогресс; нет связи — открываем через 6 с
  if (get('kedr-owner')) { lock(true); setTimeout(() => lock(false), 6000); }

  function dialog(html, onClose) {
    const d = document.createElement('div'); d.className = 'kedr-dlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = `<div class="box">${html}</div>`;
    const close = () => { d.remove(); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape' && onClose) { close(); onClose(); } };
    document.addEventListener('keydown', esc);
    ready(() => { document.body.appendChild(d); const f = d.querySelector('button.g'); if (f) f.focus(); });
    return { d, close };
  }

  // ---------- окно входа ----------
  let win = null;
  function showLogin(register) {
    if (win) return;
    const nd = document.getElementById('kedr-nudge'); if (nd) nd.remove();
    const shut = () => { win = null; };
    win = dialog(`<button class="x" aria-label="${TX.close}">×</button><h2>${TX.title}</h2><p>${TX.lead}</p>
      <button class="g" id="kl-g">${TX.google}</button><div class="or">${TX.or}</div>
      <form><input id="kl-name" autocomplete="name" placeholder="${TX.name}" aria-label="${TX.name}">
      <input id="kl-mail" type="email" autocomplete="email" placeholder="${TX.mail}" aria-label="${TX.mail}">
      <input id="kl-pass" type="password" placeholder="${TX.pass}" aria-label="${TX.pass}">
      <div class="err" id="kl-err" role="alert"></div><button class="e" id="kl-go"></button></form>
      <button class="sw" id="kl-fp">${TX.forgot}</button><button class="sw" id="kl-sw"></button>`, shut);
    const { d, close } = win, $ = id => d.querySelector('#' + id), err = (s, good) => { $('kl-err').textContent = s; $('kl-err').style.color = good ? '#1f6f4a' : ''; };
    let reg = !!register;
    const paint = () => { $('kl-name').style.display = reg ? '' : 'none'; $('kl-fp').style.display = reg ? 'none' : ''; $('kl-pass').autocomplete = reg ? 'new-password' : 'current-password'; $('kl-go').textContent = reg ? TX.reg : TX.go; $('kl-sw').textContent = reg ? TX.toIn : TX.toReg; err(''); };
    paint();
    d.querySelector('.x').onclick = () => { close(); shut(); };
    $('kl-sw').onclick = () => { reg = !reg; paint(); };
    // ссылка для нового пароля: приходит на почту от Firebase; есть ли такой аккаунт, не говорим
    $('kl-fp').onclick = async () => {
      const m = $('kl-mail').value.trim(); if (!m) { err(TX.forgotMail); $('kl-mail').focus(); return; }
      $('kl-fp').disabled = true; err(TX.wait, true);
      try { auth.languageCode = RU ? 'ru' : 'en'; await auth.sendPasswordResetEmail(m); err(TX.sent, true); }
      catch (e) { /user-not-found/.test(e.code) ? err(TX.sent, true) : err(errText(e)); }
      $('kl-fp').disabled = false;
    };
    $('kl-g').onclick = () => { const g = new firebase.auth.GoogleAuthProvider(); err(''); auth.signInWithPopup(g).catch(e => (/popup-blocked|operation-not-supported/.test(e.code) ? auth.signInWithRedirect(g) : err(errText(e)))); };
    d.querySelector('form').onsubmit = async ev => {
      ev.preventDefault();
      const m = $('kl-mail').value.trim(), p = $('kl-pass').value, n = $('kl-name').value.trim();
      if (reg && !n) return err(TX.needName);
      if (!m || !p) return err(TX.needMail);
      $('kl-go').disabled = true; err(TX.wait);
      try {
        if (reg) { pendingName = n; const c = await auth.createUserWithEmailAndPassword(m, p); await c.user.updateProfile({ displayName: n }); }
        else await auth.signInWithEmailAndPassword(m, p);
      } catch (e) { pendingName = ''; err(errText(e)); }
      $('kl-go').disabled = false;
    };
  }
  const closeLogin = () => { if (win) { win.close(); win = null; } };

  // ---------- шапка: «Sign in» или имя и «sign out» ----------
  function chip(name) {
    ready(() => {
      let c = document.getElementById('kedr-chip'); if (!c) { c = document.createElement('div'); c.id = 'kedr-chip'; const at = document.querySelector('header.bar .spacer'); at ? at.after(c) : document.body.appendChild(c); }
      c.innerHTML = '';
      if (name != null) { const s = document.createElement('span'); s.className = 'n'; s.textContent = s.title = name; s.setAttribute('role', 'button'); s.tabIndex = 0; s.style.cursor = 'pointer'; s.onclick = account; s.onkeydown = e => { if (e.key === 'Enter') account(); }; c.appendChild(s); }
      const a = document.createElement('a'); a.setAttribute('role', 'button'); a.tabIndex = 0; a.textContent = name != null ? TX.signout : TX.signin;
      a.onclick = name != null ? signOut : () => showLogin(false); a.onkeydown = e => { if (e.key === 'Enter') a.onclick(); };
      c.appendChild(a);
    });
  }

  // ---------- нажали на имя: какая это почта и как меня подписывать ----------
  function account() {
    const u = auth.currentUser; if (!uid || !u) return;
    const w = dialog(`<button class="x" aria-label="${TX.close}">×</button><h2>${TX.acc}</h2><p id="ka-mail"></p><form><input id="ka-name" maxlength="60" autocomplete="name" placeholder="${TX.name}" aria-label="${TX.name}"><div class="err" role="alert"></div><button class="g">${TX.saveName}</button></form>`, () => {});
    const $ = s => w.d.querySelector(s); $('#ka-mail').textContent = u.email || ''; $('#ka-name').value = myName; $('.x').onclick = w.close;
    $('form').onsubmit = async e => { e.preventDefault(); const n = $('#ka-name').value.trim(); if (!n) { $('.err').textContent = TX.needName; return; }
      try { await db.doc('users/' + uid).set({ name: n }, { merge: true }); myName = n; chip(n); w.close(); } catch (x) { $('.err').textContent = TX.err.net; } };
  }

  // ---------- гость: предложить аккаунт ----------
  let nudgeTimer = null;
  function maybeNudge() {
    if (uid || hadUser) return;
    const n = count(get('kedr-solved')), from = +(get('kedr-ask') || ASK_AFTER);
    if (n < from) return;
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => {
      if (uid || hadUser || win || document.getElementById('kedr-nudge') || document.querySelector('.comic, .kedr-dlg, .kedr-chat')) return;
      const d = document.createElement('div'); d.id = 'kedr-nudge'; d.setAttribute('role', 'status');
      d.innerHTML = `${TX.nudge(n)}<div><button class="g">${TX.save}</button><button class="no">${TX.later}</button></div>`;
      d.querySelector('.g').onclick = () => { d.remove(); showLogin(true); };
      d.querySelector('.no').onclick = () => { set('kedr-ask', String(count(get('kedr-solved')) + ASK_AGAIN)); d.remove(); };
      document.body.appendChild(d);
    }, 900);
  }

  // ---------- синхронизация ----------
  const wipe = () => { SYNC_KEYS.concat(LOCAL_KEYS).forEach(del); ['kedr-synced', 'kedr-visit'].forEach(k => sessionStorage.removeItem(k)); };
  function localProgress() { const o = {}; SYNC_KEYS.forEach(k => { const v = get(k); if (v != null) o[k] = v; }); return o; }
  function merge(k, a, b) { // a — облако, b — устройство (строки)
    if (a == null) return b; if (b == null) return a;
    const A = J(a), B = J(b);
    if (A && B && typeof A === 'object' && typeof B === 'object' && !Array.isArray(A)) {
      const r = Object.assign({}, A, B);
      if (k === 'kedr-rating') Object.keys(A).forEach(i => { if ((A[i] || 0) > (B[i] || 0)) r[i] = A[i]; });
      if (k === 'kedr-learn') Object.keys(A).forEach(i => { if (((A[i] || {}).at || 0) > ((B[i] || {}).at || 0)) r[i] = A[i]; });   // новее то, что трогали позже
      return JSON.stringify(r);
    }
    return b;
  }
  const summary = p => ({ nSolved: count(p['kedr-solved']), nSeen: count(p['kedr-seen']), level: J(p['kedr-level'] || '""') || '', lastActive: FV.serverTimestamp() });
  /* 22.12.2026: телефон и компьютер открыты одновременно. base — что эта страница и аккаунт знали вместе в прошлый раз.
     В аккаунт уходит только то, что изменилось здесь; чужие изменения не затираются. */
  let base = {}, syncing = false;
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  function merge3(cloud, local, was) {   // строки одного ключа
    if (local === was) return cloud;
    if (local == null) return cloud === was ? undefined : cloud;
    const C = J(cloud || '{}'), L = J(local), W = J(was || '{}');
    if (!isObj(C) || !isObj(L) || !isObj(W)) return local;
    const r = Object.assign({}, C);
    Object.keys(L).forEach(i => { if (JSON.stringify(L[i]) !== JSON.stringify(W[i])) r[i] = L[i]; });
    Object.keys(W).forEach(i => { if (!(i in L)) delete r[i]; });
    return JSON.stringify(r);
  }
  async function save() {
    clearTimeout(pushTimer); pushTimer = null;
    const p = localProgress(), was = base, ref = db.doc('users/' + uid);
    const all = await db.runTransaction(async t => {
      const s = await t.get(ref), cloud = (s.exists && s.data().progress) || {}, out = {};
      SYNC_KEYS.forEach(k => { const v = merge3(cloud[k], p[k], was[k]); if (v != null) out[k] = v; });
      t.set(ref, Object.assign({ progress: out }, summary(out)), { merge: true });
      return out;
    });
    base = p; return all;
  }
  // Вернулись на вкладку: забрать то, что сделано на другом устройстве, и показать
  let pulling = false, hiddenAt = 0;
  async function pull() {
    if (!uid || pulling || syncing) return; pulling = true;
    try {
      const all = await save(), now = localProgress();
      if (SYNC_KEYS.every(k => now[k] === base[k])) {   // пока ждали, здесь ничего не нажали
        let shown = false;
        SYNC_KEYS.forEach(k => { if (all[k] === now[k]) return; if (all[k] == null) del(k); else set(k, all[k]); if (LOG_KEYS[k] || k === 'kedr-learn' || k === 'kedr-level') shown = true; });
        base = localProgress();
        if (shown) { location.reload(); return; }
      }
    } catch (e) { console.warn('Kedr pull', e); }
    pulling = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); if (uid && pushTimer) save().catch(() => {}); } else if (Date.now() - hiddenAt > 3000) pull(); });
  addEventListener('pageshow', e => { if (e.persisted) pull(); });
  function push() { if (!uid) return; clearTimeout(pushTimer); pushTimer = setTimeout(() => save().catch(() => {}), 1500); }

  Storage.prototype.setItem = function (k, v) {
    if (this === localStorage && uid && LOG_KEYS[k]) {
      const was = J(rawGet.call(this, k) || '{}') || {}, now = J(v) || {};
      Object.keys(now).forEach(id => { if (was[id] !== now[id])
        db.collection('users/' + uid + '/events').add({ t: FV.serverTimestamp(), type: LOG_KEYS[k], id, v: now[id], page: location.hash }).catch(() => {}); });
    }
    rawSet.call(this, k, v);
    if (this === localStorage && SYNC_KEYS.includes(k)) push();
    if (this === localStorage && k === 'kedr-solved') maybeNudge();
  };
  Storage.prototype.removeItem = function (k) { rawRemove.call(this, k); if (this === localStorage && SYNC_KEYS.includes(k)) push(); };

  // Выход: сначала дописать последнее в аккаунт, потом стереть прогресс с компьютера — следующему он не достанется
  async function signOut() {
    if (uid) {
      const ok = await Promise.race([save().then(() => true, () => false), new Promise(r => setTimeout(() => r(false), 5000))]);
      if (!ok && !confirm(TX.unsaved)) return;
    }
    auth.signOut();
  }

  // Сброс (#reset): в аккаунте тоже. Время сброса хранится в аккаунте, чтобы другое устройство не вернуло старый прогресс
  async function applyReset(ref) {
    const at = +get('kedr-reset-pending'); if (!at) return false;
    await ref.set({ resetAt: at }, { merge: true });
    await ref.update({ progress: {}, nSolved: 0, nSeen: 0, level: '' });
    set('kedr-reset', String(at)); del('kedr-reset-pending'); return true;
  }
  window.KedrAuth = { db, FV, user: () => uid ? { uid, name: myName } : null, state: () => uid ? 'in' : hadUser || get('kedr-owner') ? 'wait' : 'guest',
    signIn: showLogin, reset() { if (!get('kedr-owner')) return; set('kedr-reset-pending', String(Date.now())); if (uid) applyReset(db.doc('users/' + uid)).catch(() => {}); } };

  function askMix(n) {
    return new Promise(res => { const w = dialog(`<h2>${TX.mixT}</h2><p>${TX.mixP(n)}</p><button class="g">${TX.mixYes}</button><button class="e">${TX.mixNo}</button>`);
      w.d.querySelector('.g').onclick = () => { w.close(); res(true); }; w.d.querySelector('.e').onclick = () => { w.close(); res(false); }; });
  }

  async function sync(user) {
    if (syncing) return; syncing = true;
    const ref = db.doc('users/' + user.uid);
    try {
      const snap = await ref.get(), data = snap.exists ? snap.data() : {};
      let cloud = data.progress || {}, changed = false;
      const owner = get('kedr-owner');
      if (owner && owner !== user.uid) { wipe(); changed = true; }                         // здесь занимался другой ученик
      else if (owner && get('kedr-reset-pending')) { await applyReset(ref); cloud = {}; }
      else if (owner && (data.resetAt || 0) > +(get('kedr-reset') || 0)) { SYNC_KEYS.forEach(del); changed = true; }   // сбросил на другом устройстве
      else if (!owner) {                                                                   // гость входит в аккаунт, где уже есть прогресс
        const mine = J(cloud['kedr-solved'] || '{}') || {}, here = Object.keys(J(get('kedr-solved') || '{}') || {}).filter(i => !mine[i]);
        if (here.length && Object.keys(mine).length) { lock(false); closeLogin(); if (!await askMix(here.length)) { wipe(); changed = true; } }
      }
      if (data.resetAt && !(+get('kedr-reset') >= data.resetAt)) set('kedr-reset', String(data.resetAt));
      set('kedr-owner', user.uid); del('kedr-ask');
      const local = localProgress();
      SYNC_KEYS.forEach(k => { const m = merge(k, cloud[k], local[k]); if (m != null && m !== local[k]) { set(k, m); changed = true; } });
      let mode = get('kedr-mode'); if (!mode && data.exam) { mode = data.exam; set('kedr-mode', mode); changed = changed || mode !== 'ib'; }
      const first = !sessionStorage.getItem('kedr-visit');
      const name = data.name || pendingName || user.displayName || '';
      await ref.set({ name, email: user.email || '', exam: mode || 'ib', createdAt: data.createdAt || FV.serverTimestamp(), lastSeen: FV.serverTimestamp(),
        visits: FV.increment(first ? 1 : 0), device: navigator.userAgent.slice(0, 120) }, { merge: true });
      sessionStorage.setItem('kedr-visit', '1');
      base = cloud; uid = user.uid; hadUser = true; await Promise.race([save().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
      closeLogin(); const nd = document.getElementById('kedr-nudge'); if (nd) nd.remove();
      if (changed) { location.reload(); return; }                                          // страница нарисована по старым данным
      myName = name; chip(name || user.email || ''); tell();
    } catch (e) {                                                                          // нет связи: в аккаунт ничего не пишем, повторим
      console.warn('Kedr sync', e); chip(user.displayName || user.email || ''); tell(); setTimeout(() => { if (auth.currentUser) sync(auth.currentUser); }, 15000);
    }
    syncing = false; lock(false);
  }

  auth.onAuthStateChanged(user => {
    if (user) { hadUser = true; sync(user); return; }
    const was = hadUser || get('kedr-owner'); uid = null;
    if (was) { ['kedr-chat-draft', 'kedr-chat-open'].forEach(k => sessionStorage.removeItem(k)); if (get('kedr-owner')) wipe(); location.reload(); return; }
    lock(false); chip(null); tell(); maybeNudge();
  });
})();
