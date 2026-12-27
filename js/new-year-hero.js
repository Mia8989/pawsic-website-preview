/* New Year homepage hero: the holiday window on New Year's morning, and a 3D desk calendar on the bench that writes its own
   resolutions, then turns the page. Click or tap the calendar to turn it again. three.js r160, same pinned copy as the snow globe. */
(function () {
  function toCalendar() { if (location.hash === '#12-days') location.replace('/12-days/' + location.search); }
  toCalendar(); window.addEventListener('hashchange', toCalendar);

  var hero = document.getElementById('newYearHero');
  if (!hero) return;
  var photo = hero.querySelector('.ny-photo'), fxCanvas = photo.querySelector('canvas'), canvas = hero.querySelector('.ny-gl'), btn = hero.querySelector('.ny-turn');
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mx = 0, my = 0, cx = 0, cy = 0, time = 0, last = 0, running = false, raf = 0, seen = true, frame3d = null, odd = false;

  // ---------- photo effects, in the photo's own 1280 x 853 pixels: snow outside, candle glow, dust in the sunlight ----------
  var PW = 1280, PH = 853, K = 0.75;
  fxCanvas.width = PW * K; fxCanvas.height = PH * K;
  var fx = fxCanvas.getContext('2d'), CANDLES = [[665, 618], [693, 625], [540, 628], [559, 640], [587, 624], [637, 640], [695, 612], [830, 632], [862, 630], [928, 634], [1067, 662], [334, 624], [367, 636]];
  function dot(r, g, b) {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)'); q.addColorStop(0.4, 'rgba(' + r + ',' + g + ',' + b + ',.5)'); q.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = q; x.fillRect(0, 0, 64, 64); return c;
  }
  var white = dot(255, 255, 255), amber = dot(255, 190, 96), flakes = [], motes = [], i, sunUp = REDUCE ? 1 : 0;
  for (i = 0; i < 46; i++) motes.push({ x: 420 + Math.random() * 800, y: 80 + Math.random() * 620, r: 1.6 + Math.random() * 3.2, p: Math.random() * 6.28, s: 0.3 + Math.random() * 0.7 });
  for (i = 0; i < 150; i++) { var z = Math.random(); flakes.push({ x: 290 + Math.random() * 675, y: 45 + Math.random() * 610, z: z, r: 2 + z * z * 6, v: 14 + z * 34, p: Math.random() * 6.28 }); }
  function drawFx(dt) {
    fx.setTransform(K, 0, 0, K, 0, 0); fx.clearRect(0, 0, PW, PH);
    fx.save(); fx.beginPath(); fx.rect(288, 45, 676, 612); fx.clip();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v * dt; f.x += Math.sin(time * 0.6 + f.p) * 7 * dt; if (f.y > 660) { f.y = 38; f.x = 290 + Math.random() * 675; }
      fx.globalAlpha = 0.5 + f.z * 0.5; fx.drawImage(white, f.x - f.r - cx * f.z * 10, f.y - f.r, f.r * 2, f.r * 2);
    }
    fx.restore();
    for (i = 0; i < CANDLES.length; i++) {
      var c = CANDLES[i], k = 0.6 + 0.2 * Math.sin(time * 5.1 + i * 2.1) * Math.sin(time * 2.3 + i) + 0.1 * Math.sin(time * 11.7 + i * 4), r = 26 * (0.95 + k * 0.15);
      fx.globalAlpha = 0.62 * k; fx.drawImage(amber, c[0] - r, c[1] - r, r * 2, r * 2);
    }
    // the sun comes up: warm light grows in the window and slants into the room
    sunUp = Math.min(1, sunUp + dt / 5); var su = sunUp * sunUp * (3 - 2 * sunUp);
    fx.globalAlpha = 0.5 * su; fx.drawImage(amber, 330, -240, 760, 620);
    fx.globalCompositeOperation = 'lighter';
    for (i = 0; i < 4; i++) {
      var bx = 470 + i * 128 + Math.sin(time * 0.11 + i) * 14, bw = 58 + i * 9, g = fx.createLinearGradient(bx, 40, bx + 330, 760); g.addColorStop(0, 'rgba(255,226,170,.30)'); g.addColorStop(0.6, 'rgba(255,214,150,.13)'); g.addColorStop(1, 'rgba(255,206,140,0)');
      fx.globalAlpha = su * (0.62 + 0.2 * Math.sin(time * 0.33 + i * 1.8)); fx.fillStyle = g; fx.beginPath(); fx.moveTo(bx, 40); fx.lineTo(bx + bw, 40); fx.lineTo(bx + bw + 400, 780); fx.lineTo(bx + 270, 780); fx.closePath(); fx.fill();
    }
    for (i = 0; i < motes.length; i++) { var m = motes[i], X = m.x + Math.sin(time * 0.17 * m.s + m.p) * 42 - cx * 9, Yy = m.y + Math.cos(time * 0.13 * m.s + m.p * 2) * 30; fx.globalAlpha = su * Math.max(0, 0.25 + 0.65 * Math.sin(time * 0.8 * m.s + m.p)); fx.drawImage(amber, X - m.r * 1.3, Yy - m.r * 1.3, m.r * 2.6, m.r * 2.6); }
    fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
  }

  // ---------- one clock for everything; sleeps when off screen ----------
  function tick(now) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    cx += (mx - cx) * Math.min(1, dt * 3); cy += (my - cy) * Math.min(1, dt * 3);
    photo.style.transform = 'translate3d(' + (-cx * 7).toFixed(2) + 'px,' + (-cy * 4).toFixed(2) + 'px,0) scale(1.02)';
    odd = !odd; if (odd) drawFx(dt * 2);
    if (frame3d) frame3d(dt);
  }
  function play() { var on = seen && !REDUCE && !document.hidden; if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
  if (!REDUCE) hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[en.length - 1].isIntersecting; play(); }).observe(hero);
  document.addEventListener('visibilitychange', play);
  drawFx(0); play();

  function fail() { hero.classList.remove('is-live'); hero.classList.add('no-gl'); }
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
  s.integrity = 'sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O';
  s.crossOrigin = 'anonymous'; s.onerror = fail;
  s.onload = function () {
    var f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 100px 'Caveat NY'"), document.fonts.load("400 60px 'DM Serif Display'")]) : Promise.resolve();
    f.catch(function () {}).then(function () { try { calendar3d(window.THREE); } catch (e) { fail(); } });
  };
  document.head.appendChild(s);

  // ---------- the desk calendar ----------
  // Each page: two everyday resolutions, then the one that matters (written by the pen, two lines)
  var PAGES = [
    [['Drink more water'], ['Call Mom on Sundays'], ['Thank the nurse', 'who stayed with me']],
    [['Walk after dinner'], ['Learn to bake bread'], ['Thank the aide who', 'made Dad laugh']],
    [['Read before bed'], ['Plant tomatoes'], ['Thank the doctor', 'who listened']]
  ];
  var TW = 1200, TH = 1090, X0 = 226, Y = [390, 550, 766, 916];
  function page(n) {
    var c = document.createElement('canvas'); c.width = TW; c.height = TH; var x = c.getContext('2d'), P = PAGES[n], size = 120;
    var total = [], lines = P[2];
    function hand() { x.font = "600 " + size + "px 'Caveat NY', cursive"; x.fillStyle = '#1e3a6e'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; }
    hand(); lines.forEach(function (t) { total.push(x.measureText(t).width); });
    function box(y, gold) { x.strokeStyle = gold ? '#1e3a6e' : '#5c6f8f'; x.lineWidth = gold ? 8 : 6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(112, y - 62); x.lineTo(172, y - 65); x.lineTo(175, y - 5); x.lineTo(114, y - 3); x.closePath(); x.stroke(); }
    return {
      canvas: c, len: total[0] + total[1],
      // w: how far the pen has come, in text pixels; k: 0 to 1 for the gold tick
      draw: function (w, k) {
        x.fillStyle = '#fffdf8'; x.fillRect(0, 0, TW, TH);
        x.font = "400 84px 'DM Serif Display', Georgia, serif"; x.textAlign = 'left'; var h1 = x.measureText('My ').width, h2 = x.measureText('2027 ').width, h3 = x.measureText('resolutions').width, hx = (TW - h1 - h2 - h3) / 2;
        x.fillStyle = '#0c1f3f'; x.fillText('My ', hx, 200); x.fillText('resolutions', hx + h1 + h2, 200); x.fillStyle = '#a8852c'; x.fillText('2027', hx + h1, 200);
        x.fillStyle = '#c9a84c'; x.fillRect(TW / 2 - 60, 244, 120, 6);
        x.strokeStyle = 'rgba(43,124,202,.16)'; x.lineWidth = 3; Y.forEach(function (y) { x.beginPath(); x.moveTo(96, y + 26); x.lineTo(TW - 96, y + 26); x.stroke(); });
        hand(); x.fillStyle = '#3d4a5c'; x.fillText(P[0][0], X0, Y[0]); x.fillText(P[1][0], X0, Y[1]); box(Y[0]); box(Y[1]); box(Y[2], true);
        hand();
        for (var l = 0; l < 2; l++) { var v = Math.max(0, Math.min(total[l], w - (l ? total[0] : 0))); if (v <= 0) continue; x.save(); x.beginPath(); x.rect(X0 - 20, Y[2 + l] - 130, v + 20 + (v >= total[l] ? 30 : 0), 190); x.clip(); x.fillText(lines[l], X0, Y[2 + l]); x.restore(); }
        if (k > 0) { x.strokeStyle = '#c9a84c'; x.lineWidth = 21; x.lineCap = 'round'; x.beginPath(); var a = Math.min(1, k * 2.4), b = Math.max(0, (k - 0.42) / 0.58), yy = Y[2]; x.moveTo(122, yy - 42); x.lineTo(122 + 24 * a, yy - 42 + 28 * a); if (b > 0) x.lineTo(146 + 56 * b, yy - 14 - 84 * b); x.stroke(); }
      },
      tip: function (w) { var l = w < total[0] ? 0 : 1, v = Math.min(total[l], w - (l ? total[0] : 0)); return [X0 + v, Y[2 + l] - 24 + Math.sin(w * 0.09) * 26]; }
    };
  }

  // the old year: the sheet on top when the page opens
  function oldYear() {
    var c = document.createElement('canvas'); c.width = TW; c.height = TH; var x = c.getContext('2d'); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, TW, TH);
    x.textAlign = 'center'; x.fillStyle = '#5c6f8f'; x.font = "400 76px 'DM Serif Display', Georgia, serif"; x.fillText('December 31', TW / 2, 262);
    x.fillStyle = '#0c1f3f'; x.font = "400 480px 'DM Serif Display', Georgia, serif"; x.fillText('2026', TW / 2, 742); x.fillStyle = '#c9a84c'; x.fillRect(TW / 2 - 60, 856, 120, 6); return c;
  }

  function calendar3d(T) {
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    var scene = new T.Scene(), CAM = 22, camera = new T.PerspectiveCamera(20, 1, 0.1, 100); camera.position.z = CAM;
    (function () { // reflections: bright window behind and above, warm room in front
      var room = new T.Scene(); room.background = new T.Color(0xd9dbe0);
      function b(c, k, x, y, z, w, h) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }
      b(0xfff3dc, 4, -5, 5, -4, 7, 5); b(0xfff8ea, 3, 5, 6, 4, 4, 2); b(0x9a8c7c, 1, 0, -6, 5, 12, 5); b(0xffffff, 2.4, -6, 1, 5, 2, 5);
      var p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(room, 0.04).texture; p.dispose();
    })();
    var sun = new T.DirectionalLight(0xffefd8, 0); scene.add(new T.HemisphereLight(0xf6f6ff, 0xeee2d2, 1.85)); sun.position.set(-6, 8, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0008;
    var sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 30; 

    function std(c, r, m) { return new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0 }); }
    var navy = std(0x0c2349, 0.6), gold = std(0xd9b455, 0.22, 1), paperEdge = std(0xefe8da, 0.9); navy.envMapIntensity = 0.45;
    var W = 3, H = 2.725, TILT = 0.2, root = new T.Group(), cal = new T.Group(); scene.add(root); root.add(cal); root.add(sun); root.add(sun.target);
    // window bars you never see, only their shadow: morning sun falls across the calendar in panes and drifts as the sun climbs
    var bars = new T.Group(), ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); bars.position.copy(sun.position).multiplyScalar(0.55); bars.lookAt(sun.position); root.add(bars);
    [[-1.75, 0, 0.2, 12], [0.55, 0, 0.2, 12], [2.85, 0, 0.2, 12], [0, 1.5, 12, 0.18], [0, -1.05, 12, 0.18]].forEach(function (b) { var m = new T.Mesh(new T.BoxGeometry(b[2], b[3], 0.05), ghost); m.position.set(b[0], b[1], 0); m.castShadow = true; bars.add(m); }); bars.rotateZ(0.16);
    // cal's origin is the binding; the front board hangs from it, leaning back, and the rear leg leans the other way
    var front = new T.Group(); front.rotation.x = -TILT; cal.add(front);
    function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
    function board(w, h, d, r) { var a = w / 2, s = new T.Shape(); s.moveTo(-a + r, 0); s.lineTo(a - r, 0); s.quadraticCurveTo(a, 0, a, -r); s.lineTo(a, -h + r); s.quadraticCurveTo(a, -h, a - r, -h); s.lineTo(-a + r, -h); s.quadraticCurveTo(-a, -h, -a, -h + r); s.lineTo(-a, -r); s.quadraticCurveTo(-a, 0, -a + r, 0); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); }
    add(front, board(W + 0.24, H + 0.3, 0.06, 0.08), navy, 0, 0.08, -0.12);
    add(front, new T.BoxGeometry(W, H, 0.05), paperEdge, 0, -H / 2 - 0.04, -0.025);
    var rear = new T.Group(); rear.rotation.x = TILT + 0.14; cal.add(rear); add(rear, board(W + 0.24, H + 0.34, 0.06, 0.08), navy, 0, 0.08, -0.16);
    for (var i = 0; i < 15; i++) { var ring = add(cal, new T.TorusGeometry(0.13, 0.022, 10, 28), gold, (i - 7) * W / 15.6, 0.03, -0.02); ring.rotation.y = Math.PI / 2 + 0.12; }

    // pages: a resting sheet, and a turning sheet that really bends
    var pages = PAGES.map(function (_, n) { return page(n); }), tex = pages.map(function (p) { var t = new T.CanvasTexture(p.canvas); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; return t; });
    var gn = document.createElement('canvas'); gn.width = gn.height = 256; var gq = gn.getContext('2d'), gd = gq.createImageData(256, 256); for (i = 0; i < gd.data.length; i += 4) { gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = 200 + Math.random() * 55; gd.data[i + 3] = 255; } gq.putImageData(gd, 0, 0);
    var grain = new T.CanvasTexture(gn); grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(4, 4);
    var tex26 = new T.CanvasTexture(oldYear()); tex26.colorSpace = T.SRGBColorSpace; tex26.anisotropy = renderer.capabilities.getMaxAnisotropy();
    function sheetMat() { return new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide, envMapIntensity: 0.4, bumpMap: grain, bumpScale: 0.35 }); }
    var ROWS = 36, rest = new T.Mesh(new T.PlaneGeometry(W, H), sheetMat()), flip = new T.Mesh(new T.PlaneGeometry(W, H, 1, ROWS), sheetMat());
    rest.position.set(0, -H / 2 - 0.04, 0.004); rest.receiveShadow = true; front.add(rest); flip.position.set(0, -0.07, 0.016); flip.visible = false; front.add(flip);
    flip.material.side = T.FrontSide; flip.material.shadowSide = T.DoubleSide;
    var back = sheetMat(); back.side = T.BackSide; back.color.set(0xfffaf2); back.emissive.set(0xfff6ea); back.emissiveIntensity = 0.1; flip.add(new T.Mesh(flip.geometry, back)); // the back of a page is blank
    // the shadow a lifted page throws: darkest at the fold, fading down the sheet below
    var gc = document.createElement('canvas'); gc.width = 4; gc.height = 256; var gx = gc.getContext('2d'), gg = gx.createLinearGradient(0, 0, 0, 256); gg.addColorStop(0, 'rgba(12,31,63,.6)'); gg.addColorStop(0.45, 'rgba(12,31,63,.2)'); gg.addColorStop(1, 'rgba(12,31,63,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 4, 256);
    var gt = new T.CanvasTexture(gc); gt.colorSpace = T.SRGBColorSpace; var cast = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0, depthWrite: false })); cast.position.set(0, -H / 2 - 0.04, 0.008); front.add(cast);
    function bend(p) { // the sheet lifts from the bottom, curls over the rings and drops behind
      var pos = flip.geometry.attributes.position, y = 0, z = 0, ds = H / ROWS, lead = smooth(p / 0.56) * 5.9, root_ = smooth((p - 0.42) / 0.58) * 5.9;
      for (var r = 0; r <= ROWS; r++) { var s = r / ROWS, a = root_ + (lead - root_) * Math.pow(s, 0.8); if (r) { y -= Math.cos(a) * ds; z += Math.sin(a) * ds; } pos.setY(r * 2, y); pos.setY(r * 2 + 1, y); pos.setZ(r * 2, z); pos.setZ(r * 2 + 1, z); }
      cast.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, p / 0.8)) * (p < 0.8 ? 1 : 0);
      pos.needsUpdate = true; flip.geometry.computeVertexNormals();
    }

    // the pen
    var pen = new T.Group(), body = new T.Group(); pen.add(body);
    function cyl(a, b, h, m, y) { var c = new T.Mesh(new T.CylinderGeometry(a, b, h, 28), m); c.position.y = y; c.castShadow = true; body.add(c); }
    var lacquer = new T.MeshPhysicalMaterial({ color: 0x0a1f42, envMapIntensity: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
    cyl(0.035, 0.008, 0.16, gold, 0.08); cyl(0.072, 0.036, 0.2, gold, 0.26); cyl(0.084, 0.072, 0.9, lacquer, 0.81); cyl(0.087, 0.087, 0.05, gold, 1.28); cyl(0.07, 0.085, 0.72, lacquer, 1.66); cyl(0.05, 0.07, 0.06, gold, 2.05);
    root.add(pen);

    // soft contact shadow on the bench
    var sh = document.createElement('canvas'); sh.width = sh.height = 128; var q = sh.getContext('2d'), sg = q.createRadialGradient(64, 64, 6, 64, 64, 64); sg.addColorStop(0, 'rgba(34,24,16,.9)'); sg.addColorStop(0.55, 'rgba(34,24,16,.42)'); sg.addColorStop(1, 'rgba(34,24,16,0)'); q.fillStyle = sg; q.fillRect(0, 0, 128, 128);
    var shTex = new T.CanvasTexture(sh); shTex.colorSpace = T.SRGBColorSpace; function shade(w, h, x, y, o) { var m = new T.Sprite(new T.SpriteMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: o })); m.scale.set(w, h, 1); m.position.set(x, y, -1.5); m.renderOrder = -2; root.add(m); return m; }
    var BOT = -(H + 0.22) * Math.cos(TILT);                                    // bench level under the binding
    shade(5, 1, 0.2, BOT - 0.02, 1); shade(4.1, 0.34, 0.05, BOT - 0.1, 1); shade(3.7, 0.24, 0.05, BOT - 0.06, 1); shade(5.6, 0.7, 0.5, BOT - 0.12, 0.7); var penSh = shade(2.9, 0.24, 0.35, BOT - 0.25, 0); penSh.position.z = 0.6;

    // paper confetti for the moment 2026 turns into 2027
    var CN = innerWidth < 1100 ? 54 : 110, conf = new T.InstancedMesh(new T.PlaneGeometry(0.1, 0.065), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.3, metalness: 0.55, transparent: true }), CN), cd = [], co = new T.Object3D(), confT = -1, cc = new T.Color();
    for (i = 0; i < CN; i++) { cd.push({}); conf.setColorAt(i, cc.set([0xe3bd57, 0xe3bd57, 0xf6e3a6, 0x2b7cca, 0x0c508c][i % 5])); } conf.visible = false; conf.frustumCulled = false; root.add(conf);
    function burst() {
      confT = 0; conf.visible = true; conf.material.opacity = 1;
      cd.forEach(function (c, i) { var a = (Math.random() - 0.5) * 2.2, v = 3.2 + Math.random() * 3.6; c.x = (Math.random() - 0.5) * W * 0.9; c.y = 0.1; c.z = 0.2 + Math.random() * 0.3; c.vx = Math.sin(a) * v * 0.8; c.vy = Math.cos(a) * v; c.vz = 0.3 + Math.random() * 1.5; c.s = 0.7 + Math.random() * 0.8; c.w = 3 + Math.random() * 7; c.p = Math.random() * 6.28; c.fl = 0; c.g = BOT + 0.04 - Math.pow(Math.random(), 0.8) * 0.42; c.t = -0.5 - Math.random() * 0.7; });
    }
    function confetti(dt) {
      if (confT < 0) return; confT += dt; var drag = Math.exp(-dt * 1.9);
      cd.forEach(function (c, i) {
        if (!c.fl) { c.vx *= drag; c.vz *= drag; if (c.x < -W * 0.56 && c.vx < 0) c.vx *= 0.8; c.vy = c.vy * drag - 3.1 * dt; c.x += (c.vx + Math.sin(confT * 3 + c.p) * 0.35) * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.p += c.w * dt * 0.8; if (c.y < c.g) c.fl = 1; }
        co.position.set(c.x, c.y, c.z); co.rotation.set(c.fl ? c.t : c.p, c.fl ? 0 : c.p * 0.6, c.p * 0.4); co.scale.setScalar(c.s); co.updateMatrix(); conf.setMatrixAt(i, co.matrix);
      });
      conf.instanceMatrix.needsUpdate = true; conf.material.opacity = 1 - smooth((confT - 5.5) / 2); if (confT > 7.6) { confT = -1; conf.visible = false; }
    }

    // ---------- timeline ----------
    var first = false, cur = 0, phase = 'in', t = 0, done = false, queued = false, tip = new T.Vector3(), from = new T.Vector3(), fromQ = new T.Quaternion(), restP = new T.Vector3(-0.75, BOT - 0.15, 1.15), restQ = new T.Quaternion().setFromEuler(new T.Euler(0.1, 0.12, -Math.PI / 2 - 0.02)), writeQ = new T.Quaternion().setFromEuler(new T.Euler(0.62, 0, -0.62)), penK = 0, up = new T.Vector3();
    function show(n, w, k) { pages[n].draw(w, k); tex[n].needsUpdate = true; }
    function setRest(n) { rest.material.map = tex[n]; rest.material.needsUpdate = true; }
    function tipAt(w) { var p = pages[cur].tip(w); tip.set((p[0] / TW - 0.5) * W, -0.04 - p[1] / TH * H, 0.03); front.updateWorldMatrix(true, false); front.localToWorld(tip); root.worldToLocal(tip); return tip; }
    function smooth(a) { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); }
    function go(p) { phase = p; t = 0; from.copy(pen.position); fromQ.copy(pen.quaternion); }
    pages.forEach(function (p, n) { show(n, 0, 0); });
    pen.position.copy(restP); pen.quaternion.copy(restQ); setRest(0);
    if (!REDUCE) { rest.material.map = tex26; }
    function step(dt) {
      t += dt; var P = pages[cur], k;
      if (phase === 'in') { if (t > 1.3) { flip.material.map = tex26; flip.material.needsUpdate = true; bend(0); flip.visible = true; setRest(0); go('turn'); first = true; } }
      else if (phase === 'reach') { k = smooth(t / 0.9); pen.position.lerpVectors(from, tipAt(0), k); pen.position.z += Math.sin(k * Math.PI) * 0.7; pen.quaternion.slerpQuaternions(fromQ, writeQ, k); if (t >= 0.9) go('write'); }
      else if (phase === 'write') { var w = Math.min(P.len, t * 520); show(cur, w, 0); pen.position.copy(tipAt(w)); if (w >= P.len) go('tick'); }
      else if (phase === 'tick') { show(cur, P.len, smooth(t / 0.5)); k = smooth(t / 1.1); pen.position.lerpVectors(from, restP, k); pen.position.z += Math.sin(k * Math.PI) * 0.9; pen.quaternion.slerpQuaternions(fromQ, restQ, k); if (t >= 1.1) go('hold'); }
      else if (phase === 'hold') { if (queued || (!done && t > 3.2)) { queued = false; var nx = (cur + 1) % PAGES.length; if (nx === 0) done = true; show(nx, 0, 0); flip.material.map = tex[cur]; flip.material.needsUpdate = true; bend(0); flip.visible = true; setRest(nx); cur = nx; go('turn'); } }
      else if (phase === 'turn') { k = Math.min(1, t / 1.7); bend(k); if (first && k > 0.5) { first = false; burst(); } if (k >= 1) { flip.visible = false; go('reach'); } }
      penSh.material.opacity = Math.max(0, 1 - pen.position.distanceTo(restP) * 1.6);
    }
    btn.addEventListener('click', function () { if (REDUCE) { cur = (cur + 1) % PAGES.length; show(cur, pages[cur].len, 1); setRest(cur); render(); } else queued = true; });

    var sc3 = 1;
    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight, st = hero.querySelector('.ny-scene'), iw = photo.offsetWidth, ih = photo.offsetHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      var px = 2 * Math.tan(camera.fov * Math.PI / 360) * CAM / h;
      var big = w >= 1100, bench = st.offsetTop + photo.offsetTop + ih * (big ? 0.806 : 0.812), tall = Math.min(big ? (w < 1280 ? 412 : 470) : 9999, bench - st.offsetTop - (big ? 72 : 32), big ? 9999 : w * 0.78), X = photo.offsetLeft + iw * (big ? (w < 1280 ? 0.735 : 0.715) : 0.68) - (big ? 0 : tall * 0.03);
      sc3 = tall / (-BOT + 0.22) * px; root.scale.setScalar(sc3); root.position.set((X - w / 2) * px, (h / 2 - bench) * px - BOT * sc3, 0);
      var bw = tall * 1.14; btn.style.cssText = 'left:' + (X - bw / 2) + 'px;top:' + (bench - tall) + 'px;width:' + bw + 'px;height:' + tall + 'px';
      render();
    }
    function render() { var su = sunUp * sunUp * (3 - 2 * sunUp); sun.intensity = 0.72 * su; bars.position.x = sun.position.x * 0.55 + 1.1 - 1.5 * su + Math.sin(time * 0.08) * 0.25; cal.rotation.set(0.02 + cy * 0.03, (hero.clientWidth < 1100 ? -0.24 : -0.38) + cx * 0.09, 0); renderer.render(scene, camera); }
    if (REDUCE) show(0, pages[0].len, 1);
    layout(); new ResizeObserver(layout).observe(hero);
    frame3d = function (dt) { step(dt); confetti(dt); render(); };
    hero.classList.add('is-live');
  }
})();
