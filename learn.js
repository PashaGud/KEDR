/* Kedr — новое обучение (этап 4, прототип, 22.12.2026). Пока только задача 3.36 (P62), только IB.
   Четыре шага: предскажи → подвигай → объясни → реши с проверкой ответа. Случаи — КНОПКИ.md, раздел «Новое обучение».
   Данные ученика — ключ kedr-learn: { P62: { at, step, pred, tried, why, ans, ok, helped, r, back, due } }
     r: 'self' — решил сам, 'helped' — после подсказки или решения; back — какая задача вернётся; due — когда. */
(function () {
  const KEY = 'kedr-learn', DAYS = 3, DAY = 864e5;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  const EGE = document.documentElement.classList.contains('ege');

  // ---------- содержание ----------
  const D = {
    P62: {
      twin: 'P63',
      car: { tr: 1, a: 5, min: 5, max: 40, start: 15, need: [10, 20] },   // другая машина, чтобы ползунок не выдал ответы задачи
      parts: {
        a: { sym: 'S_r', v: 24, hint: 'He has not touched the brake yet, so the speed does not change during these 0.80 s. Which formula gives the distance at constant speed?',
          traps: [
            [37.5, 'You divided the speed by the time. How far does a car go in 1 s at 30 m/s? And in 0.80 s: more or less than that?'],
            [22.08, 'You have included the braking. During the 0.80 s his foot is not on the brake yet, so what is the acceleration?'],
            [75, 'This is not the reaction stage. In (a) only the first 0.80 s count.'],
            [99, 'This is the whole way to the stop. In (a) only the first 0.80 s count.']] },
        b: { sym: 'S_b', v: 75, hint: 'List what you know about the braking: u = 30 m/s, v = 0, |a| = 6.0 m/s². No time is given. Which of the three displacement formulas has no t in it?',
          traps: [
            [150, 'This is how far the car would go at a steady 30 m/s for the whole braking time. But the speed is falling. If you used v² = u² − 2|a|·S_b, check the 2.'],
            [2.5, 'A car at 30 m/s cannot stop within 2.5 m. Look at the formula again: is u squared?'],
            [5, 'u/|a| = 30/6.0 is a time: how long the braking takes, in seconds. You need the distance covered in that time.'],
            [225, 'The sign of the acceleration got lost. The car slows down, so a points against the motion.'],
            [99, 'This is the whole way to the stop. In (b) only the braking counts.'],
            [24, 'This is the reaction stage. In (b) the brakes are already on.']] },
        c: { sym: 'S', v: 99, sum: ['a', 'b'], hint: 'The car moves in both stages: while he reacts and while he brakes. What do you do with the two distances?',
          traps: [
            [75, 'This is the braking only. The car was also moving while the driver was reacting.'],
            [24, 'This is the reaction only. The car still has to brake.'],
            [51, 'You subtracted. The two stages follow one another along the same road.'],
            [87, 'You used one average speed, 15 m/s, for the whole way. It is true only for the braking. While he reacts, the speed is 30 m/s.']] }
      },
      halves: {
        r: { label: 'reaction distance', ok: '1/2', miss: 'Look at S_r = u·Δt_r. The reaction time is the same. What happens to the product if only u is halved?' },
        b: { label: 'braking distance', ok: '1/4', miss: 'Go back to step 2 and move the speed from 20 to 10 m/s. What happens to the braking distance?' }
      }
    }
  };
  const has = id => !EGE && !!D[id];

  // ---------- кедр: сколько дала задача и что пора повторить ----------
  const FORCE_DUE = new URLSearchParams(location.search).get('due') === '1';   // просмотр: index.html?due=1 — будто прошло три дня
  const paid = (id, r, solved) => r.r !== 'helped' || (r.back !== id && !!solved[r.back]);
  const weight = (id, solved) => { const r = load()[id]; return !r || paid(id, r, solved) ? 1 : .5; };
  const isDue = r => FORCE_DUE || Date.now() >= (r.due || 0);
  const due = solved => { const o = load(); const id = Object.keys(o).find(k => has(k) && solved[k] && !paid(k, o[k], solved) && isDue(o[k])); return id ? { from: id, id: o[id].back } : null; };
  // похожая задача ждёт своего дня: главная кнопка её пока не предлагает
  const waiting = (id, solved) => { const o = load(); return Object.keys(o).some(k => has(k) && k !== id && o[k].back === id && solved[k] && !paid(k, o[k], solved) && !isDue(o[k])); };
  // на странице похожей задачи: зачем она вернулась
  function banner(id, solved, lbl) {
    const o = load(), from = Object.keys(o).find(k => has(k) && k !== id && o[k].back === id && o[k].r === 'helped' && solved[k] && !solved[id]);
    return from && !EGE ? `<div class="kl-back">This one is like ${lbl(from)}, where you used some help. Solve it on your own and your cedar catches up.</div>` : '';
  }

  // ---------- проверка ответа ----------
  const LEN = { m: 1, metre: 1, metres: 1, meter: 1, meters: 1, 'м': 1, km: 1000, 'км': 1000, cm: .01, 'см': .01 };
  const OTHER = [[/^(s|sec|secs|second|seconds|с)$/, 'time'], [/^(m\/s|ms-1|ms\^-1|km\/h|kmh|kph|м\/с)$/, 'speed'], [/^(m\/s2|m\/s\^2|ms-2|ms\^-2|м\/с2)$/, 'acceleration']];
  function parse(s) {
    const m = String(s).trim().replace(/[−–]/g, '-').match(/^(?:[A-Za-z][A-Za-z_]*\s*=\s*)?([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*(.*)$/);
    if (!m) return null;
    const u = m[2].toLowerCase().replace(/²/g, '2').replace(/⁻/g, '-').replace(/¹/g, '1').replace(/[\s·*]/g, '').replace(/\.$/, '');
    return { n: parseFloat(m[1].replace(',', '.')), u };
  }
  const near = (x, v, tol) => Math.abs(x - v) <= Math.abs(v) * tol;
  // → { ok } | { msg }. Сообщения об ошибке рост кедра не уменьшают (Павел, 22.12): помощь — только кнопка Hint и открытое решение
  function check(P, k, text, ans) {
    const q = P.parts[k], a = parse(text);
    if (!a) return { msg: 'Write a number and its unit, for example 12 m.' };
    const kind = (OTHER.find(o => o[0].test(a.u)) || [])[1];
    if (a.u && !(a.u in LEN) && !kind) return { msg: 'I do not know this unit. A distance is measured in m or km.' };
    if (a.n < 0) return { msg: 'A distance cannot be negative. The minus belongs to the acceleration.' };
    const trap = x => (q.traps.find(t => near(x, t[0], .01)) || [])[1];
    if (near(a.n, q.v, .01)) {
      if (!a.u) return { msg: 'The number is right. Now add the unit.' };
      if (kind) return { msg: `The number is right, but this is a unit of ${kind}. You are looking for a distance.` };
      if (LEN[a.u] !== 1) return { msg: 'The number is right, but not in this unit. Check it against the speed in m/s.' };
      return { ok: true };
    }
    const x = a.n * (LEN[a.u] || 1);
    if (near(x, q.v, .01)) return { ok: true };
    if (near(x, q.v, .06)) return { msg: 'Very close. It looks like rounding: do not round until the end, and keep two significant figures.' };
    const t = trap(x); if (t) return { msg: t };
    if (q.sum) { const p = q.sum.map(i => parse(ans[i] || '')); if (p.every(Boolean) && near(x, p.reduce((s, y) => s + y.n * (LEN[y.u] || 1), 0), .01)) return { msg: 'You put the two stages together correctly, but one of them is wrong. Check (a) and (b) first.' }; }
    if (kind) return { msg: `This is a unit of ${kind}. You are looking for a distance.` };
    return { msg: 'Not yet. Check what you put in and try again, or ask for a hint.' };
  }

  // ---------- страница ----------
  const STEPS = ['Predict', 'Explore', 'Explain', 'Solve'];
  const TIMES = [['1', 'the same'], ['2', 'twice as much'], ['4', 'four times as much']];
  function page(p, pv, nx, A) {
    return `<div class="pp kl" id="kl"><div class="pp-top"><span><b class="pp-num">${A.lbl(p.id)}</b><a href="#${A.card}">${A.esc(A.cardTitle)}</a></span><span id="klDone"></span></div>${A.route ? `<div class="rt-tag">${A.route}</div>` : ''}
      <nav class="kl-steps" aria-label="Steps">${STEPS.map((s, i) => `<button data-s="${i}"><i>${i + 1}</i>${s}</button>`).join('')}</nav>
      <div id="klBody"></div>
      <a class="pp-forester" href="#home">Stuck? The forester is waiting by your cedar</a>
      <div class="pp-nav"><a href="${pv ? '#' + pv : '#map'}">← previous</a><a href="${A.nextRoute ? '#' + A.nextRoute : nx ? '#' + nx : '#map'}">${A.nextRoute ? 'next on the route' : 'next'} →</a></div></div>`;
  }

  function bind(p, A) {
    const P = D[p.id], C = P.car, root = document.getElementById('kl'), body = document.getElementById('klBody');
    const all = load(), S = all[p.id] = Object.assign({ step: 0, tried: [], why: {}, ans: {}, ok: {} }, all[p.id]);
    const put = () => { S.at = Date.now(); const o = load(); o[p.id] = S; save(o); };
    const $ = s => body.querySelector(s), f = t => A.subs(A.esc(t));
    const say = (el, t, good) => { el.className = 'kl-fb' + (t ? (good ? ' ok' : ' no') : ''); el.innerHTML = t ? f(t) : ''; };
    const go = n => { S.step = n; put(); draw(); const y = root.getBoundingClientRect().top; if (y < 0) scrollBy(0, y - 80); };
    const sb = u => u * u / (2 * C.a), sr = u => u * C.tr;

    function draw() {
      root.querySelectorAll('.kl-steps button').forEach((b, i) => { b.className = (i === S.step ? 'on' : '') + ([S.pred, S.tried.length > 1, S.whyOk, S.r][i] ? ' did' : ''); b.toggleAttribute('aria-current', i === S.step); b.onclick = () => go(i); });
      document.getElementById('klDone').innerHTML = A.solved() ? '<span class="status s">✓ Solved</span>' : '';
      [predict, explore, explain, solve][S.step]();
    }

    // 1. предскажи
    function predict() {
      body.innerHTML = `<div class="pp-st"><p>A driver presses the brake and the car stops. The <b>braking distance</b> is how far it goes from the moment the brakes are on.</p>
        <p>The next day the same car on the same road is going <b>twice as fast</b>. What happens to its braking distance?</p></div>
        <div class="kl-opts">${TIMES.map(([v, t]) => `<button data-v="${v}" class="${S.pred === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <p class="kl-note">Just a guess. Nobody marks it, and you will check it yourself in a minute.</p>
        <div class="pp-btns"><button class="pp-btn" id="kN" ${S.pred ? '' : 'disabled'}>Check it on the road</button><button class="pp-btn g" id="kJ">Go straight to the problem</button></div>`;
      body.querySelectorAll('.kl-opts button').forEach(b => b.onclick = () => { S.pred = b.dataset.v; put(); predict(); });
      $('#kN').onclick = () => go(1); $('#kJ').onclick = () => go(3);
    }

    // 2. подвигай
    let u = S.tried.length > 1 ? 20 : C.start;
    function explore() {
      const [lo, hi] = C.need;
      body.innerHTML = `<div class="pp-st"><p>In this car the driver reacts in 1.0 s and brakes at 5.0 m/s². Set the speed to <b>${lo} m/s</b>, then to <b>${hi} m/s</b>, and compare the braking distances.</p></div>
        <div id="kRoad"></div><div id="kGraph"></div>
        <label class="kl-slide"><span>speed <i>u</i> = <b id="kU"></b></span><input type="range" id="kR" min="${C.min}" max="${C.max}" step="1" value="${u}"></label>
        <div class="kl-read"><span>reaction <b id="kSr"></b></span><span>braking <b id="kSb"></b></span></div>
        <div class="kl-tab" id="kT"></div><div id="kV"></div>
        <div class="pp-btns"><button class="pp-btn" id="kN">Why does it happen?</button></div>`;
      const r = $('#kR'); r.oninput = () => { u = +r.value; paint(); }; r.onchange = () => note();
      $('#kN').onclick = () => go(2); paint(); note();
    }
    function note() {   // засчитываем скорость, когда ползунок отпустили
      if (C.need.includes(u) && !S.tried.includes(u)) { S.tried.push(u); put(); paint(); }
      const [lo, hi] = C.need, both = C.need.every(x => S.tried.includes(x));
      $('#kT').innerHTML = C.need.map(x => `<span class="${S.tried.includes(x) ? 'did' : ''}">${x} m/s → ${S.tried.includes(x) ? sb(x) + ' m' : '?'}</span>`).join('');
      $('#kN').disabled = !both;
      $('#kV').innerHTML = both ? `<div class="kl-fb ok">Twice the speed: ${sb(lo)} m became ${sb(hi)} m, <b>four times</b> as much.${S.pred ? (S.pred === '4' ? ' You predicted it.' : ` You predicted “${TIMES.find(t => t[0] === S.pred)[1]}”. Now it is worth finding out why.`) : ''}</div>` : '';
    }
    function paint() {
      if (!$('#kR')) return;
      $('#kU').textContent = u + ' m/s'; $('#kSr').textContent = sr(u) + ' m'; $('#kSb').textContent = +sb(u).toFixed(1) + ' m';
      $('#kR').setAttribute('aria-valuetext', `${u} metres per second, braking distance ${+sb(u).toFixed(1)} metres`);
      const W = Math.max(260, Math.min(640, $('#kGraph').clientWidth)), T = 10, x0 = 34, y0 = 214, X = t => x0 + t * (W - x0 - 22) / T, Y = v => y0 - v * 184 / C.max;
      const tb = u / C.a, t1 = C.tr, g = C.need[0], pt = (t, v) => X(t).toFixed(1) + ' ' + Y(v).toFixed(1);
      const tx = (x, y, s, c, at) => `<text x="${x}" y="${y}" fill="${c || '#6b5d43'}" ${at || ''}>${s}</text>`;
      const ghost = S.tried.includes(g) && u !== g ? `<path d="M${pt(t1, 0)} L${pt(t1, g)} L${pt(t1 + g / C.a, 0)} Z" fill="none" stroke="#3d6bb3" stroke-width="1.4" stroke-dasharray="4 3"/>` : '';
      $('#kGraph').innerHTML = `<svg width="${W}" height="250" viewBox="0 0 ${W} 250" font-size="13" font-family="Bricolage Grotesque,system-ui,sans-serif" role="img" aria-label="Graph of speed against time: constant while reacting, then falling to zero">
        <path d="M${pt(0, 0)} L${pt(0, u)} L${pt(t1, u)} L${pt(t1, 0)} Z" fill="#eef3fa"/><path d="M${pt(t1, 0)} L${pt(t1, u)} L${pt(t1 + tb, 0)} Z" fill="#c9daf0"/>
        <path d="M${x0} 18 V${y0} H${W - 12}" fill="none" stroke="#9a8c70"/><path d="M${x0 - 4} 24 L${x0} 16 L${x0 + 4} 24 M${W - 18} ${y0 - 4} L${W - 10} ${y0} L${W - 18} ${y0 + 4}" fill="none" stroke="#9a8c70"/>
        ${[10, 20, 30, 40].map(v => `<path d="M${x0 - 4} ${Y(v)} H${x0}" stroke="#9a8c70"/>` + tx(x0 - 7, Y(v) + 4, v, '', 'text-anchor="end"')).join('')}
        ${[2, 4, 6, 8].map(t => `<path d="M${X(t)} ${y0} V${y0 + 4}" stroke="#9a8c70"/>` + tx(X(t), y0 + 18, t, '', 'text-anchor="middle"')).join('')}
        ${ghost}<path d="M${pt(0, u)} L${pt(t1, u)} L${pt(t1 + tb, 0)}" fill="none" stroke="#c15b38" stroke-width="2.4" stroke-linejoin="round"/>
        ${tx(x0 + 8, 14, '<tspan font-style="italic">v</tspan>, m/s')}${tx(W - 12, y0 + 34, '<tspan font-style="italic">t</tspan>, s', '', 'text-anchor="end"')}
        ${tx(W - 14, 34, 'shaded area = distance', '#3d6bb3', 'text-anchor="end"')}${ghost ? tx(W - 14, 52, `dashed: braking from ${g} m/s`, '#3d6bb3', 'text-anchor="end"') : ''}</svg>`;
      const M = (W - 50) / 200, a = 42, b = a + sr(u) * M, c = b + sb(u) * M;
      $('#kRoad').innerHTML = `<svg width="${W}" height="66" viewBox="0 0 ${W} 66" font-size="13" font-family="Bricolage Grotesque,system-ui,sans-serif" role="img" aria-label="The road: reaction distance, then braking distance">
        <path d="M0 40 H${W}" stroke="#d6d6d0" stroke-width="10"/><path d="M${a} 40 H${b}" stroke="#b9cbe4" stroke-width="10"/><path d="M${b} 40 H${c}" stroke="#3d6bb3" stroke-width="10"/>
        <g transform="translate(${a - 38} 16)"><path d="M2 18 V11 Q2 9 5 9 L10 9 L14 2 H25 L30 9 L35 10 Q37 11 37 14 V18 Z" fill="#c8553d"/><path d="M13 9 L16 4 H19 V9 Z M21 9 V4 H24 L27 9 Z" fill="#f3f7fa"/><circle cx="10" cy="19" r="4" fill="#33291f"/><circle cx="29" cy="19" r="4" fill="#33291f"/></g>
        ${tx(a, 62, 'sees danger')}${b - a > 78 ? tx(b, 62, 'brakes on') : ''}<path d="M${c} 28 V52" stroke="#33291f" stroke-width="2"/>${tx(Math.min(c + 6, W - 34), 26, 'stops', '#33291f')}</svg>`;
    }

    // 3. объясни
    const WHY = [
      ['t', '4', '2', 'The brakes take away 5.0 m/s every second. From 10 m/s that takes 2 s. And from 20 m/s?'],
      ['v', '4', '2', 'From 10 m/s down to 0 the average is 5 m/s. And from 20 m/s down to 0?'],
      ['s', '2', '4', 'Distance = average speed × time. Both of them have changed.']];
    function explain() {
      const sel = k => `<select data-k="${k}" aria-label="choose"><option value="">choose…</option>${TIMES.map(([v, t]) => `<option value="${v}" ${S.why[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
      body.innerHTML = `<div class="pp-st"><p>Why four times and not twice? Finish the explanation. The speed is doubled, the brakes are the same.</p>
        <ol class="kl-why"><li>The brakes take away the same speed every second. So the <b>braking time</b> is ${sel('t')}</li><li>The speed falls steadily to zero. So the <b>average speed</b> while braking is ${sel('v')}</li><li>Distance is average speed times time. So the <b>braking distance</b> is ${sel('s')}</li></ol></div>
        <div id="kF" class="kl-fb" role="status"></div>
        <div id="kP"></div><div class="pp-btns"><button class="pp-btn" id="kC">Check my explanation</button><button class="pp-btn g" id="kB">Back to the road</button></div>`;
      body.querySelectorAll('select').forEach(s => s.onchange = () => { S.why[s.dataset.k] = s.value; S.whyOk = false; put(); say($('#kF'), ''); if ($('#kP').innerHTML) explain(); });
      $('#kB').onclick = () => go(1);
      const good = () => {
        $('#kP').innerHTML = `<div class="kl-fb ok">Yes. Twice the time at twice the average speed: 2 × 2 = 4.</div>${FOUR}
          <p class="kl-note">The area under the graph is the distance. The big triangle is twice as tall and twice as wide, so four small ones fit inside it.</p>`;
        $('#kC').textContent = 'Now solve the problem'; $('#kC').onclick = () => go(3);
      };
      if (S.whyOk) return good();
      $('#kC').onclick = () => {
        const miss = WHY.find(w => !S.why[w[0]]); if (miss) return say($('#kF'), 'Finish all three lines first.');
        const bad = WHY.find(w => S.why[w[0]] !== w[2]); if (bad) return say($('#kF'), `Line ${WHY.indexOf(bad) + 1}. ` + bad[3]);
        S.whyOk = true; put(); say($('#kF'), ''); draw();
      };
    }
    const FOUR = `<svg class="kl-four" viewBox="0 0 320 178" font-size="13" font-family="Bricolage Grotesque,system-ui,sans-serif" role="img" aria-label="A large triangle made of four equal small triangles">
      <path d="M50 20 L50 80 L160 80 Z M50 80 L50 140 L160 140 Z M160 80 L160 140 L270 140 Z" fill="#c9daf0"/><path d="M50 80 L160 80 L160 140 Z" fill="#e3ecf7"/>
      <path d="M50 80 H160 V140 M50 80 L160 140" fill="none" stroke="#3d6bb3" stroke-width="1.2" stroke-dasharray="4 3"/><path d="M50 10 V140 H296" fill="none" stroke="#9a8c70"/><path d="M50 20 L270 140" stroke="#c15b38" stroke-width="2.4"/>
      <g fill="#6b5d43"><text x="42" y="25" text-anchor="end">20</text><text x="42" y="85" text-anchor="end">10</text><text x="160" y="158" text-anchor="middle">2</text><text x="270" y="158" text-anchor="middle">4</text><text x="58" y="13"><tspan font-style="italic">v</tspan>, m/s</text><text x="296" y="174" text-anchor="end"><tspan font-style="italic">t</tspan>, s</text></g></svg>`;

    // 4. реши
    function solve() {
      const st = A.splitParts(p.statement), txt = {}; st.parts.forEach(x => { txt[x[1]] = x.slice(3).trim(); });
      const row = (k, q) => `<li><b>(${k})</b><div class="kl-q" data-hl>${A.md(txt[k]).replace(/<\/?p[^>]*>/g, '')}</div>
        <form class="kl-in" data-k="${k}"><label>${f(q.sym)} = <input inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. 12 m" aria-label="Answer to part ${k}, with unit" value="${A.esc(S.ans[k] || '')}"></label><button class="pp-btn g">Check</button><button type="button" class="kl-hint">Hint</button></form><div class="kl-fb" role="status"></div></li>`;
      const H = P.halves, opt = [['1', 'no change'], ['1/2', '½ of it'], ['1/4', '¼ of it'], ['1/8', '⅛ of it']];
      body.innerHTML = `<div class="pp-st kl-st"><div data-hl>${A.md(st.lead)}</div><ol class="kl-parts">${Object.keys(P.parts).map(k => row(k, P.parts[k])).join('')}
        <li><b>(d)</b><div class="kl-q" data-hl>${A.md(txt.d).replace(/<\/?p[^>]*>/g, '')}</div><form class="kl-in" data-k="d">${Object.keys(H).map(h => `<label>${H[h].label} <select data-h="${h}"><option value="">choose…</option>${opt.map(([v, t]) => `<option value="${v}" ${(S.ans.d || {})[h] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}<button class="pp-btn g">Check</button></form><div class="kl-fb" role="status"></div></li></ol></div>
        <div id="kEnd"></div>
        <div class="pp-btns"><button class="pp-btn g" id="kHl">Highlight what matters</button><button class="pp-btn g" id="kSk">Show my sketch</button><button class="pp-btn g" id="kSo">Show solution</button></div><div id="kAsk"></div>
        <div class="pp-block pp-sketch" id="xSk" hidden><div class="pp-h">How I would sketch it</div><img src="${A.esc(p.sketch)}" alt="sketch"></div>
        <div class="pp-block" id="xSo" hidden><div class="pp-h">Solution</div><figure class="pp-fig"><img src="${A.esc(p.solutionFig)}" alt="speed against time for this problem"></figure><div class="pp-sol">${A.partsHtml(p.solution, null, true)}</div><details><summary>Think further</summary><div class="pp-sol">${A.solBody(p.meaning)}</div></details>${A.whatIfHtml(p.whatIf, p.whatFig)}</div>`;
      const lock = k => { const F = body.querySelector(`form[data-k="${k}"]`); F.querySelectorAll('input,select,button').forEach(e => e.disabled = true); F.classList.add('ok'); say(F.nextElementSibling, 'Correct.', true); };
      const help = () => { if (!S.r) { S.helped = true; put(); } };
      const pass = k => { S.ok[k] = 1; put(); lock(k); finish(true); };
      body.querySelectorAll('form').forEach(F => {
        const k = F.dataset.k, fb = F.nextElementSibling;
        if (S.ok[k]) return lock(k);
        F.onsubmit = e => {
          e.preventDefault();
          if (k === 'd') {
            const v = {}; F.querySelectorAll('select').forEach(s => { v[s.dataset.h] = s.value; }); S.ans.d = v; put();
            if (Object.values(v).some(x => !x)) return say(fb, 'Choose both.');
            const bad = Object.keys(H).filter(h => v[h] !== H[h].ok); if (!bad.length) return pass(k);
            return say(fb, bad.map(h => H[h].miss).join(' '));
          }
          const val = F.querySelector('input').value; S.ans[k] = val; put();
          const c = check(P, k, val, S.ans); if (c.ok) return pass(k);
          say(fb, c.msg);
        };
        const h = F.querySelector('.kl-hint'); if (h) h.onclick = () => { help(); say(fb, P.parts[k].hint); };
      });
      const hl = [...body.querySelectorAll('[data-hl]')], plain = hl.map(e => e.innerHTML); let on = false;
      $('#kHl').onclick = () => { on = !on; hl.forEach((e, i) => { e.innerHTML = on ? A.markKeys(plain[i], p.keyInfo) : plain[i]; }); $('#kHl').classList.toggle('on', on); $('#kHl').textContent = on ? 'Hide highlights' : 'Highlight what matters'; };
      const flip = (b, x, n) => { const X = $(x); X.hidden = !X.hidden; $(b).classList.toggle('on', !X.hidden); $(b).textContent = (X.hidden ? 'Show ' : 'Hide ') + n; };
      $('#kSk').onclick = () => flip('#kSk', '#xSk', 'my sketch');
      const sol = () => { $('#kAsk').innerHTML = ''; flip('#kSo', '#xSo', 'solution'); };
      $('#kSo').onclick = () => {
        if (S.r || S.helped || (A.solved() && !S.again)) { help(); return sol(); }
        $('#kAsk').innerHTML = `<div class="kl-ask">If you look now, your cedar will grow half as much from this problem, and a similar one will come back in ${DAYS} days.<div class="pp-btns"><button class="pp-btn" id="kNo">I will try first</button><button class="pp-btn g" id="kYes">Show the solution</button></div></div>`;
        $('#kNo').onclick = () => { $('#kAsk').innerHTML = ''; }; $('#kYes').onclick = () => { help(); sol(); };
      };
      const bW = $('#bWhat'), xW = $('#xWhat'); if (bW) bW.onclick = () => { xW.hidden = !xW.hidden; bW.textContent = xW.hidden ? 'Think first — then show' : 'Hide'; };
      finish(false);
    }

    // все пункты верны
    function finish(fresh) {
      if (!['a', 'b', 'c', 'd'].every(k => S.ok[k])) return;
      if (fresh) {
        const was = A.solved();
        if (!S.r) {
          if ((was && !S.again) || !S.helped) S.r = 'self';          // решённое раньше не уменьшаем
          else { S.r = 'helped'; S.back = A.solvedId(P.twin) ? p.id : P.twin; S.due = Date.now() + DAYS * DAY; }
        }
        put(); A.setSolved();
        document.getElementById('klDone').innerHTML = '<span class="status s">✓ Solved</span>';
        root.querySelectorAll('.kl-steps button')[3].classList.add('did');
      }
      const owe = S.r === 'helped' && !paid(p.id, S, { [S.back]: A.solvedId(S.back) }), ready = owe && isDue(S);
      const day = owe && new Date(S.due).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      const what = S.back === p.id ? 'this problem' : 'a similar problem, ' + A.lbl(S.back) + ',';
      $('#kEnd').innerHTML = `<div class="kl-end"><b>${owe ? 'Solved, with some help' : 'Solved'}</b><p>${!owe ? 'Your cedar grew by a full step.' : ready ? `It is time to try ${what} on your own. Then your cedar gets the other half.` : `Your cedar grew by half a step. On ${day} ${what} will come back. Solve it on your own and the cedar gets the other half.`}</p>
        <div class="pp-btns">${ready && S.back !== p.id ? `<a class="pp-btn" href="#${S.back}">Open ${A.lbl(S.back)}</a>` : '<a class="pp-btn" href="#home">See my cedar</a>'}<button class="pp-btn g" id="kAgain">Solve it again from scratch</button></div></div>`;
      $('#kAgain').onclick = () => {   // пройденное не теряется; долг снимает только самостоятельное решение после срока
        if (S.r === 'helped' && S.back === p.id && isDue(S)) { delete S.r; delete S.due; delete S.back; S.again = 1; }
        S.ans = {}; S.ok = {}; S.helped = false; put(); solve();
      };
    }
    let rs = 0; const onR = () => { if (!document.body.contains(root)) return removeEventListener('resize', onR); clearTimeout(rs); rs = setTimeout(paint, 100); };
    addEventListener('resize', onR);
    draw();
  }

  const css = document.createElement('style');
  css.textContent = `
  .kl-steps{display:flex;gap:6px;margin:-6px 0 24px}
  .kl-steps button{flex:1;min-width:0;border:0;border-top:3px solid var(--border);background:none;padding:9px 2px;text-align:left;font-family:var(--f-struct);font-size:14px;color:var(--ink-muted)}
  .kl-steps i{font-style:normal;margin-right:6px} .kl-steps .did{border-top-color:var(--qty-time)} .kl-steps .on{border-top-color:var(--ink);color:var(--ink);font-weight:600}
  .kl button:focus-visible,.kl input:focus-visible,.kl select:focus-visible,.kl a:focus-visible{outline:3px solid rgba(217,160,50,.6);outline-offset:2px}
  .kl .pp-btn{text-decoration:none} #klDone{white-space:nowrap;margin-left:10px} #klDone .status{margin:0} .kl .pp-btn[disabled]{opacity:.35;cursor:default}
  .kl-opts{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0} .kl-opts button{border:1px solid #cfc4aa;border-radius:12px;background:none;padding:12px 18px;font-family:var(--f-struct);font-size:15.5px} .kl-opts .on{background:var(--ink);border-color:var(--ink);color:#fff}
  .kl-note{font-family:var(--f-struct);font-size:14px;line-height:1.5;color:var(--ink-muted);margin:14px 0 0}
  #kRoad svg,#kGraph svg{display:block} #kRoad{margin:14px 0 10px}
  .kl-slide{display:block;font-family:var(--f-struct);font-size:16px;margin-top:8px} .kl-slide b{color:var(--qty-velocity)} .kl-slide input{display:block;width:100%;height:36px;margin:2px 0 0;accent-color:var(--qty-velocity);touch-action:pan-y}
  .kl-read,.kl-tab{display:flex;flex-wrap:wrap;gap:6px 26px;font-family:var(--f-struct);font-size:16px;margin-top:6px} .kl-read b{color:var(--qty-position)}
  .kl-tab{gap:8px;margin-top:16px} .kl-tab span{border:1px dashed var(--ink-faint);border-radius:8px;padding:6px 12px;color:var(--ink-muted)} .kl-tab .did{border-style:solid;color:var(--ink)}
  .kl-fb{font-family:var(--f-struct);font-size:15px;line-height:1.5} .kl-fb.no,.kl-fb.ok{margin:10px 0 4px;padding:10px 14px;border-radius:10px;background:#fbf3e2} .kl-fb.ok{background:#eaf2ea}
  .kl-why{padding-left:22px;margin:14px 0} .kl-why li{margin:12px 0}
  .kl select,.kl-in input{font-family:var(--f-struct);font-size:16px;padding:8px 10px;border:1px solid #b9ab8c;border-radius:8px;background:#fff;color:var(--ink);max-width:100%}
  .kl-four{display:block;width:100%;max-width:380px;margin:12px 0 0}
  .kl-parts{list-style:none;margin:16px 0 0;padding:0} .kl-parts>li{position:relative;padding:14px 0 14px 34px;border-top:1px solid var(--border)} .kl-parts>li>b:first-child{position:absolute;left:0;font-family:var(--f-struct);font-weight:600;color:var(--ink-faint)}
  .kl-in{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px;font-size:17px} .kl-in input{width:168px} .kl-in.ok input,.kl-in.ok select{background:#eaf2ea;border-color:#9dbba4;opacity:1;color:var(--ink)} .kl-in.ok button{display:none}
  .kl-parts .kl-fb.ok{background:none;padding:0;color:#2f6a44}
  .kl-hint{border:0;background:none;color:var(--teacher);font-family:var(--f-struct);font-size:14px;text-decoration:underline;padding:9px 6px}
  .kl-ask,.kl-end{margin-top:18px;border-radius:12px;padding:16px 18px;font-family:var(--f-struct);font-size:15px;line-height:1.5;background:#fbf3e2} .kl-end{background:#eaf2ea} .kl-end>b{font-size:19px} .kl-end p{margin:6px 0 0} .kl-ask .pp-btns,.kl-end .pp-btns{margin-top:14px}
  .kl-back{margin:0 0 16px;border-radius:12px;padding:12px 16px;background:#eaf2ea;font-family:var(--f-struct);font-size:14.5px;line-height:1.5}
  @media (max-width:480px){.kl-steps i{display:none} .kl-steps button{font-size:13.5px} .kl-parts>li{padding-left:0} .kl-parts>li>b:first-child{position:static} .kl-in{gap:8px} .kl-in input{width:136px} .kl-in .pp-btn{padding:9px 14px} .kl-hint{padding:9px 2px}}`;
  document.head.appendChild(css);

  window.KedrLearn = { has, page, bind, banner, weight, due, waiting, _check: (id, k, t, ans) => check(D[id], k, t, ans || {}) };
})();
