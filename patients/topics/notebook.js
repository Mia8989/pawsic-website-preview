/* Patients page hero: a real photo of a kitchen table. A patient writes a question on the page; someone who loves them writes back.
   Without JavaScript the photo still shows (and a label on the photo gives the words to screen readers). */
(function () {
  var hero = document.getElementById('pfHero'); if (!hero) return;
  var c = hero.querySelector('.pf-ink'), pen = hero.querySelector('.pf-pen'), x = c.getContext('2d');
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, FREEZE = (/[?&]pft=([\d.]+)/.exec(location.search) || [])[1];
  // canvas units = pixels of the original 1280x854 photo; the canvas covers the notebook page only
  var OX = 1078, OY = 100, CW = 520, CH = 720, Q = 2.4; c.width = CW * Q; c.height = CH * Q;
  var ME = ["'Patrick Hand'", '', '#14234a', 62], YOU = ['Caveat', '700 ', '#0f5fae', 72];
  var L = [[ME, 'Is my wound', 66, 149], [ME, 'getting better?', 64, 203], [YOU, 'What can I do', 98, 282], [YOU, 'to help?', 96, 337], [YOU, 'I’ll come with you', 56, 420, 1]];
  var len = 0, w = 0, t = 0, phase = 'wait', px = 1700, py = 900, last = 0, raf = 0, on = false, seen = true, beat = 0;
  function font(h) { return h[1] + h[3] + 'px ' + h[0] + ', cursive'; }
  function measure() { len = 0; L.forEach(function (o) { x.setTransform(1, 0, 0, 1, 0, 0); x.font = font(o[0]); o.w = Math.min(x.measureText(o[1]).width, 436 - o[2] - (o[4] ? 46 : 0)); o.at = len; len += o.w; }); }
  function paint() {
    x.setTransform(Q, 0, 0, Q, 0, 0); x.clearRect(0, 0, CW, CH);
    L.forEach(function (o) {
      var v = Math.max(0, Math.min(o.w, w - o.at)); if (v > 0) { x.save(); x.beginPath(); x.rect(o[2] - 12, o[3] - 70, v + 12 + (v >= o.w ? 20 : 0), 104); x.clip(); x.font = font(o[0]); x.fillStyle = o[0][2]; x.globalAlpha = 0.93; x.translate(o[2], o[3]); x.rotate(-0.006); x.fillText(o[1], 0, 0, o.w); x.restore(); }
      if (o[4] && beat > 0) { x.save(); x.translate(o[2] + o.w + 30, o[3] - 18); x.rotate(0.14); var z = 0.46 * beat * (1 + 0.3 * Math.sin(Math.min(1, beat) * Math.PI)); x.scale(z, z); x.fillStyle = '#c4362e'; x.globalAlpha = 0.93; x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-62, -8, -34, -48, 0, -18); x.bezierCurveTo(34, -48, 62, -8, 0, 34); x.fill(); x.restore(); }
    });
  }
  function at(v) { for (var i = 0; i < L.length; i++) if (v < L[i].at + L[i].w || i === L.length - 1) return L[i]; }
  function step(dt) {
    t += dt; var o = at(w + 0.01), tx, ty, lift = 1, k = 7;
    if (phase === 'wait') { tx = 1720; ty = 700; if (t > 0.6) { phase = 'reach'; t = 0; } }
    if (phase === 'reach') { tx = OX + o[2]; ty = OY + o[3] - 14; k = 8; if (t > (w ? 0.42 : 0.7)) { phase = 'write'; t = 0; } }
    if (phase === 'write') { w = Math.min(len, w + dt * 250); if (w >= o.at + o.w) { w = o.at + o.w; phase = w >= len - 0.01 ? 'heart' : 'reach'; t = 0; } var v = Math.min(w, o.at + o.w) - o.at; tx = OX + o[2] + v; ty = OY + o[3] - 14 + Math.sin(w * 0.21) * 13; k = 40; lift = 0; paint(); }
    if (phase === 'heart') { beat = Math.min(1, t / 0.5); paint(); tx = 1452; ty = 800; k = 3; if (t > 2.5) { phase = 'done'; } }
    if (phase === 'done') return false;
    k = 1 - Math.exp(-dt * k); px += (tx - px) * k; py += (ty - py) * k; put(lift); return true;
  }
  function put(lift) { pen.style.left = px / 21.8 + '%'; pen.style.top = py / 8.54 + '%'; pen.style.setProperty('--l', lift); }
  function tick(n) { if (!on) return; var dt = Math.min(0.05, (n - last) / 1000); last = n; if (step(dt)) raf = requestAnimationFrame(tick); else on = false; }
  function play() { var go = seen && !document.hidden && phase !== 'done'; if (go === on) return; on = go; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
  function end() { w = len; beat = 1; phase = 'done'; px = 1452; py = 800; paint(); put(1); }
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Patrick+Hand&display=block';
  var started = false; function start() {
    if (started) return; started = true; measure(); hero.classList.add('is-live');
    if (REDUCE) return end();
    if (FREEZE) { for (var i = 0; i < FREEZE * 60; i++) step(1 / 60); paint(); return; }
    play(); document.addEventListener('visibilitychange', play);
    setTimeout(function () { if (phase !== 'done' && w < len) { on = false; cancelAnimationFrame(raf); end(); } }, 18000); // never leave the page blank
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; hero.classList.toggle('is-off', !seen); play(); }).observe(hero);
  }
  l.onload = function () { Promise.all([document.fonts.load("62px 'Patrick Hand'"), document.fonts.load('700 72px Caveat')]).then(start, start); }; l.onerror = start; setTimeout(start, 3500); document.head.appendChild(l);
})();
