/* Holiday homepage hero: a real window-nook photo with live snow outside the glass and flickering candles,
   and a 3D snow globe (the lit PAWSIC house from the 12 Days calendar) standing on the window bench.
   three.js r160 is loaded below, same pinned copy as /12-days/. Without WebGL the photo stands on its own. */
(function () {
  // The 12 Days calendar used to sit on the homepage at #12-days; posts, emails and the member menu still link there.
  function toCalendar() { if (location.hash === '#12-days') location.replace('/12-days/' + location.search); }
  toCalendar(); window.addEventListener('hashchange', toCalendar);

  var hero = document.getElementById('holidayHero');
  if (!hero) return;
  var photo = hero.querySelector('.hh-photo'), fxCanvas = photo.querySelector('canvas'), canvas = hero.querySelector('.hh-globe'), btn = hero.querySelector('.hh-shake');
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mx = 0, my = 0, cx = 0, cy = 0, time = 0, last = 0, running = false, raf = 0, seen = true, globeFrame = null, odd = false;

  // ---------- photo effects, in the photo's own 1280 x 853 pixels ----------
  var PW = 1280, PH = 853, K = 0.75;
  fxCanvas.width = PW * K; fxCanvas.height = PH * K;
  var fx = fxCanvas.getContext('2d');
  // window panes [x, y, w, h]: snow only falls outside the glass, behind the frames
  var PANES = [[447, 0, 188, 102], [664, 0, 194, 102], [882, 0, 218, 102], [192, 124, 228, 216], [447, 124, 188, 216], [664, 124, 194, 216], [882, 124, 218, 216], [192, 364, 228, 100], [447, 364, 188, 100], [664, 364, 194, 106], [882, 364, 218, 98]];
  var CANDLES = [[1075, 570, 120], [980, 628, 190], [1000, 668, 110], [1042, 742, 120], [1185, 746, 110]];
  var FAIRY = [[94, 292], [1186, 198], [106, 242], [98, 318], [1190, 226], [1240, 192], [1202, 68], [1260, 450], [102, 106], [1236, 340], [118, 204], [1160, 232], [50, 164], [1250, 490], [22, 366], [1152, 536], [1174, 270], [1218, 510], [1192, 544]];
  var panes = new Path2D(); PANES.forEach(function (p) { panes.rect(p[0], p[1], p[2], p[3]); });
  function dot(r, g, b) {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)'); q.addColorStop(0.35, 'rgba(' + r + ',' + g + ',' + b + ',.45)'); q.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = q; x.fillRect(0, 0, 64, 64); return c;
  }
  var white = dot(235, 244, 255), amber = dot(255, 176, 84), flakes = [];
  for (var i = 0; i < 170; i++) { var z = Math.random(); flakes.push({ x: 190 + Math.random() * 915, y: Math.random() * 480, z: z, r: 2.2 + z * z * 7, v: 16 + z * 40, p: Math.random() * 6.28 }); }
  function drawFx(dt) {
    fx.setTransform(K, 0, 0, K, 0, 0); fx.clearRect(0, 0, PW, PH);
    fx.save(); fx.clip(panes);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v * dt; f.x += Math.sin(time * 0.7 + f.p) * 7 * dt; if (f.y > 480) { f.y = -8; f.x = 190 + Math.random() * 915; }
      fx.globalAlpha = 0.45 + f.z * 0.5; fx.drawImage(white, f.x - f.r - cx * f.z * 10, f.y - f.r, f.r * 2, f.r * 2);
    }
    fx.restore();
    for (i = 0; i < CANDLES.length; i++) {
      var c = CANDLES[i], k = 0.62 + 0.2 * Math.sin(time * 5.1 + i * 2.1) * Math.sin(time * 2.3 + i) + 0.1 * Math.sin(time * 11.7 + i * 4), r = c[2] * (0.95 + k * 0.12);
      fx.globalAlpha = 0.6 * k; fx.drawImage(amber, c[0] - r, c[1] - r, r * 2, r * 2);
    }
    for (i = 0; i < FAIRY.length; i++) { fx.globalAlpha = 0.28 + 0.34 * Math.sin(time * 1.5 + i * 1.7); if (fx.globalAlpha > 0.02) fx.drawImage(amber, FAIRY[i][0] - 26, FAIRY[i][1] - 26, 52, 52); }
    fx.globalAlpha = 1;
  }

  // ---------- one clock for everything; sleeps when off screen ----------
  function tick(now) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    cx += (mx - cx) * Math.min(1, dt * 3); cy += (my - cy) * Math.min(1, dt * 3);
    photo.style.transform = 'translate3d(' + (-cx * 7).toFixed(2) + 'px,' + (-cy * 4).toFixed(2) + 'px,0) scale(1.02)';
    odd = !odd; if (odd) drawFx(dt * 2);
    if (globeFrame) globeFrame(dt);
  }
  function play() { var on = seen && !REDUCE && !document.hidden; if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
  if (!REDUCE) hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[en.length - 1].isIntersecting; play(); }).observe(hero);
  document.addEventListener('visibilitychange', play);
  drawFx(0); play();

  // ---------- the snow globe ----------
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
  s.integrity = 'sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O';
  s.crossOrigin = 'anonymous';
  s.onload = function () {
    var font = document.fonts && document.fonts.load ? document.fonts.load("italic 400 80px 'DM Serif Display'") : Promise.resolve();
    font.catch(function () {}).then(function () { try { globe3d(window.THREE); } catch (e) { hero.classList.remove('is-live'); } });
  };
  document.head.appendChild(s);

  function globe3d(T) {
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    var scene = new T.Scene(), CAM = 20, camera = new T.PerspectiveCamera(18, 1, 0.1, 100); camera.position.z = CAM;

    // Reflections that match the photo: cold window behind and left, candle glow from the right
    (function () {
      var room = new T.Scene(); room.background = new T.Color(0x1e1a18);
      function box(c, k, x, y, z, w, h) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }
      box(0xe8f1ff, 4, -6, 4, 4, 1.6, 3.4); box(0xe8f1ff, 4, -4.4, 4.2, 5.6, 1.4, 3.4); box(0xffb45e, 9, 7, -1, 3, 2.4, 4); box(0xffcf8a, 5, 5, -2, 6, 1, 2.4);
      box(0x7da3d8, 1, 0, 4, -8, 10, 6); box(0xffe2b0, 3.4, 1, 6, 6, 7, 2.4); box(0x8a5a2c, 1.6, 0, -7, 5, 12, 6);
      var p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(room, 0.03).texture; p.dispose();
    })();
    var moon = new T.DirectionalLight(0xcfe3ff, 1.5); moon.position.set(-5, 6, 6); scene.add(moon);
    var fire = new T.DirectionalLight(0xffb066, 1.7); fire.position.set(7, -0.5, 4); scene.add(fire);

    function std(c, r, m, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m || 0 }, o || {})); }
    var gold = std(0xd9b455, 0.24, 1), snow = std(0xf6faff, 0.95, 0, { envMapIntensity: 0.8 }), navyWall = std(0x24508f, 0.6), trim = std(0xf7fafc, 0.5), glowTex = new T.CanvasTexture(dot(255, 255, 255));
    function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function glow(g, c, size, op, x, y, z) { var m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: op })); m.scale.set(size, size, 1); m.position.set(x, y, z); g.add(m); return m; }

    var R = 1.5, FLOOR = -0.74, globe = new T.Group(), inside = new T.Group(); globe.add(inside); scene.add(globe);
    var twinkles = [], windows = [];

    // snowy ground
    (function () { var p = []; for (var a = 0; a <= 24; a++) { var t = a / 24; p.push(new T.Vector2(t * 1.25, FLOOR - 0.13 * t * t + 0.02 * Math.sin(t * 9))); } snow.side = T.DoubleSide; inside.add(new T.Mesh(new T.LatheGeometry(p, 64), snow)); })();

    // the PAWSIC house
    var house = new T.Group(); house.position.set(0.04, FLOOR - 0.02, -0.12); house.rotation.y = -0.2; inside.add(house);
    var HW = 1.16, HH = 0.74, HD = 0.8, RH = 0.62, RW = HW + 0.26, zf = HD / 2;
    add(house, new T.BoxGeometry(HW, HH, HD), navyWall, 0, HH / 2, 0);
    [-1, 1].forEach(function (sx) { add(house, new T.BoxGeometry(0.06, HH, 0.06), trim, sx * HW / 2, HH / 2, zf); });
    add(house, new T.BoxGeometry(HW + 0.12, 0.06, 0.1), trim, 0, HH, zf);
    (function () {
      var g = new T.Shape(); g.moveTo(-HW / 2, 0); g.lineTo(HW / 2, 0); g.lineTo(0, RH * HW / RW); g.closePath();
      var m = add(house, new T.ExtrudeGeometry(g, { depth: HD, bevelEnabled: false }), navyWall, 0, HH, -HD / 2);
      var len = Math.hypot(RH, RW / 2), ang = Math.atan2(RH, RW / 2);
      [-1, 1].forEach(function (sx) {
        var r = add(house, new T.BoxGeometry(len + 0.04, 0.035, HD + 0.2), std(0x132a50, 0.8), sx * RW / 4, HH + RH / 2, 0); r.rotation.z = -sx * ang;
        var sn = add(house, new T.CapsuleGeometry(0.052, len - 0.02, 6, 14), snow, sx * RW / 4, HH + RH / 2 + 0.05, 0); sn.rotation.z = sx * (Math.PI / 2 - ang); sn.scale.set(1, 1, (HD + 0.24) / 0.104);
        for (var k = 0; k < 7; k++) {                                              // string lights along the eaves
          var b = (k + 0.5) / 7, x = sx * (RW / 2) * (1 - b), y = HH + RH * b - 0.055, c = [0xffd27a, 0xffffff, 0x7cc8ff][k % 3];
          add(house, new T.SphereGeometry(0.017, 10, 8), new T.MeshBasicMaterial({ color: c }), x, y, zf + 0.12); twinkles.push(glow(house, c, 0.17, 0.9, x, y, zf + 0.13));
        }
      });
    })();
    function win(x, y, w, h) {
      add(house, new T.BoxGeometry(w + 0.05, h + 0.05, 0.03), trim, x, y, zf + 0.005);
      windows.push(add(house, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ toneMapped: false }), x, y, zf + 0.022));
      add(house, new T.BoxGeometry(0.014, h, 0.012), trim, x, y, zf + 0.026); add(house, new T.BoxGeometry(w, 0.014, 0.012), trim, x, y, zf + 0.026);
      var sill = add(house, new T.CapsuleGeometry(0.018, w + 0.03, 4, 8), snow, x, y - h / 2 - 0.02, zf + 0.04); sill.rotation.z = Math.PI / 2;
      twinkles.push(glow(house, 0xffb45a, w * 2.5, 0.5, x, y, zf + 0.06));
    }
    win(-0.37, 0.4, 0.22, 0.3); win(0.37, 0.4, 0.22, 0.3);
    add(house, new T.BoxGeometry(0.27, 0.48, 0.03), trim, 0, 0.24, zf + 0.005); add(house, new T.BoxGeometry(0.21, 0.44, 0.03), std(0xc9a84c, 0.45, 0.3), 0, 0.22, zf + 0.014);
    var wreath = add(house, new T.TorusGeometry(0.055, 0.018, 8, 24), snow, 0, 0.31, zf + 0.045); add(house, new T.SphereGeometry(0.014, 8, 8), std(0x0c508c, 0.4), 0.05, 0.1 + 0.1, zf + 0.04);
    add(house, new T.BoxGeometry(0.34, 0.03, 0.14), snow, 0, 0.012, zf + 0.08);
    add(house, new T.BoxGeometry(0.15, 0.42, 0.15), navyWall, 0.36, HH + 0.46, -0.16);
    var cap = add(house, new T.CapsuleGeometry(0.06, 0.08, 6, 12), snow, 0.36, HH + 0.68, -0.16); cap.rotation.z = Math.PI / 2; cap.scale.set(0.7, 1, 1.4);

    // PAWSIC emblem on the gable: white rim, blue plate, 8 x 8 raised diamonds shrinking downward
    (function () {
      var em = new T.Group();
      function plate(half, d, mat) { var sh = new T.Shape(); sh.moveTo(0, half); sh.lineTo(half, 0); sh.lineTo(0, -half); sh.lineTo(-half, 0); sh.closePath(); var g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); em.add(new T.Mesh(g, mat)); }
      var w = std(0xffffff, 0.4, 0, { emissive: 0xffffff, emissiveIntensity: 0.35 });
      plate(0.882, 0.1, w); plate(0.835, 0.13, std(0x0c508c, 0.35, 0, { emissive: 0x0c508c, emissiveIntensity: 0.5 }));
      var im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), w, 64), o = new T.Object3D(), n = 0;
      for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { var row = i + j, side = (39 - row * 1.64) / 500 * Math.SQRT2; o.position.set((i - j) * 48.7 / 500, (343 - row * 47.9) / 500, 0.11); o.rotation.z = Math.PI / 4; o.scale.set(side, side, 0.08); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
      em.add(im); em.scale.setScalar(0.2); em.position.set(0, HH + 0.215, zf + 0.01); house.add(em);
    })();

    // frosted pines
    var pine = std(0x2a5f9e, 0.75), star = std(0xe8c565, 0.4, 0.2, { emissive: 0xc9a84c, emissiveIntensity: 0.7 });
    function tree(x, z, h) {
      var g = new T.Group(); g.position.set(x, FLOOR - 0.07, z); inside.add(g);
      for (var k = 0; k < 4; k++) {
        var w = h * (0.33 - k * 0.068), ch = h * 0.36, y = h * (0.18 + k * 0.2);
        add(g, new T.ConeGeometry(w, ch, 20), pine, 0, y, 0); add(g, new T.ConeGeometry(w * 0.74, ch * 0.66, 20), snow, 0, y + ch * 0.2, 0);
        for (var q = 0; q < 4 - k; q++) { var a = q / (4 - k) * 6.283 + k + 0.6; twinkles.push(glow(g, 0xffd27a, h * 0.16, 0.9, Math.cos(a) * w, y - ch * 0.42, Math.sin(a) * w)); }
      }
      add(g, new T.OctahedronGeometry(h * 0.055), star, 0, h * 1.01, 0).scale.y = 1.5; twinkles.push(glow(g, 0xffd27a, h * 0.36, 0.5, 0, h * 1.01, 0));
    }
    tree(-0.92, 0.1, 0.86); tree(0.95, 0.02, 0.7); tree(-0.72, -0.62, 1.15); tree(0.78, -0.62, 1.0); tree(0.72, 0.58, 0.4);

    var hearth = new T.PointLight(0xffb45a, 3.2, 3, 1.8); hearth.position.set(0.02, -0.42, 0.72); inside.add(hearth);
    var smoke = []; for (i = 0; i < 6; i++) { var p = glow(house, 0x9fb6d6, 0.1, 0, 0.36, HH + 0.7, -0.16); p.userData.o = i / 6; smoke.push(p); }

    // glass: a faint reflective shell and a fresnel rim, far cheaper than real refraction
    var shell = new T.Mesh(new T.SphereGeometry(R, 64, 48), new T.MeshPhysicalMaterial({ color: 0x16325e, roughness: 0.03, transparent: true, opacity: 0.16, envMapIntensity: 2.6, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false })); shell.renderOrder = 5; globe.add(shell);
    var fres = new T.Mesh(new T.SphereGeometry(R * 1.004, 64, 48), new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying vec3 n;varying vec3 v;void main(){vec3 N=normalize(n);float f=pow(1.-max(dot(N,normalize(v)),0.),2.8);vec3 c=mix(vec3(.34,.62,1.),vec3(1.,.66,.32),smoothstep(-.2,.9,N.x));gl_FragColor=vec4(c,f*.85);}'
    })); fres.renderOrder = 6; globe.add(fres);

    // base
    function lathe(p, mat) { var m = new T.Mesh(new T.LatheGeometry(p.slice().reverse().map(function (q) { return new T.Vector2(q[0], q[1]); }), 96), mat); globe.add(m); }
    gold.side = T.DoubleSide;
    lathe([[1.0, -0.86], [1.24, -0.88], [1.3, -0.94], [1.3, -1.0], [1.24, -1.06], [1.18, -1.06]], gold);
    lathe([[1.2, -1.04], [1.22, -1.1], [1.32, -1.52], [1.36, -1.58]], new T.MeshPhysicalMaterial({ color: 0x143263, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.18 }));
    lathe([[1.3, -1.55], [1.44, -1.57], [1.5, -1.63], [1.5, -1.71], [1.44, -1.77], [0, -1.77]], gold);
    (function () {
      var c = document.createElement('canvas'); c.width = 2048; c.height = 320; var x = c.getContext('2d');
      x.font = "italic 400 230px 'DM Serif Display', Georgia, serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('Happy Holidays', 1024, 150);
      var tex = new T.CanvasTexture(c); tex.anisotropy = 8; var arc = 2.1;
      var m = new T.Mesh(new T.CylinderGeometry(1.236, 1.318, 0.42, 64, 1, true, -arc / 2, arc), std(0xf3d98c, 0.3, 0.6, { emissive: 0xc9a84c, emissiveIntensity: 0.5, alphaMap: tex, transparent: true, depthWrite: false })); m.position.y = -1.305; globe.add(m);
    })();
    // contact shadow and the warm pool of light the globe throws on the bench
    var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d'), sg = sx.createRadialGradient(64, 64, 10, 64, 64, 64); sg.addColorStop(0, 'rgba(3,8,18,.95)'); sg.addColorStop(0.6, 'rgba(3,8,18,.6)'); sg.addColorStop(1, 'rgba(3,8,18,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
    var shadow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false })); shadow.renderOrder = -2; scene.add(shadow);

    // snow in the globe
    var N = 240, ip = new Float32Array(N * 3), iv = new Float32Array(N * 3);
    for (var k = 0; k < N; k++) do { ip[k * 3] = Math.random() * 2.8 - 1.4; ip[k * 3 + 1] = FLOOR + Math.random() * 2.1; ip[k * 3 + 2] = Math.random() * 2.8 - 1.4; } while (Math.hypot(ip[k * 3], ip[k * 3 + 1], ip[k * 3 + 2]) > 1.38);
    var ig = new T.BufferGeometry(); ig.setAttribute('position', new T.BufferAttribute(ip, 3));
    var pm = new T.PointsMaterial({ map: glowTex, transparent: true, depthWrite: false }), pts = new T.Points(ig, pm); pts.renderOrder = 4; globe.add(pts);

    // stand the globe on the bench: photo point (62%, 71.3%), a little further right on small laptops
    var bx = 0, by = 0, sc3 = 1, px = 1, shake = 0, spin = 0, turned = 0, t0 = 0;
    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight, st = hero.querySelector('.hh-scene'), iw = photo.offsetWidth, ih = photo.offsetHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      px = 2 * Math.tan(camera.fov * Math.PI / 360) * CAM / h;
      var d = Math.min(iw * 0.272, 440, (st.offsetHeight - 80) * 0.87), X = photo.offsetLeft + iw * (w >= 1100 && w < 1280 ? 0.648 : 0.62), Y = st.offsetTop + photo.offsetTop + ih * 0.713;
      sc3 = d / (2 * R) * px; bx = (X - w / 2) * px; by = (h / 2 - Y) * px + 1.77 * sc3; pm.size = 0.06 * sc3;
      btn.style.cssText = 'left:' + (X - d / 2) + 'px;top:' + (Y - d * 1.09) + 'px;width:' + d + 'px;height:' + d * 1.09 + 'px';
      shadow.scale.set(4.3 * sc3, 0.66 * sc3, 1); shadow.position.set(bx + 0.05 * sc3, by - 1.9 * sc3, -1);
      if (!running) draw(0);
    }
    if (!REDUCE) btn.addEventListener('click', function () { shake = 1; spin += Math.PI * 2; for (var i = 0; i < N; i++) { iv[i * 3] = (Math.random() - 0.5) * 4; iv[i * 3 + 1] = 1 + Math.random() * 3; iv[i * 3 + 2] = (Math.random() - 0.5) * 4; } });

    function draw(dt) {
      t0 += dt; var e = REDUCE ? 1 : 1 - Math.pow(1 - Math.min(1, t0 / 1.5), 3); shake = Math.max(0, shake - dt * 1.1); var j = shake * shake;
      globe.scale.setScalar(sc3);
      globe.position.set(bx - cx * 11 * px + Math.sin(time * 34) * 0.04 * j * sc3, by + cy * 5 * px + Math.abs(Math.sin(time * 17)) * 0.07 * j * sc3, 0);
      globe.rotation.set(0.1 + cy * 0.06, cx * 0.16 - (1 - e) * 1.4, Math.sin(time * 27) * 0.06 * j);
      var d = spin * Math.min(1, dt * 2); spin -= d; turned += d;
      inside.rotation.y = Math.sin(time * 0.35) * 0.3 + cx * 0.25 + turned;
      for (var i = 0; i < twinkles.length; i++) { var m = twinkles[i].material; m.userData.b = m.userData.b || m.opacity; m.opacity = m.userData.b * (0.72 + 0.28 * Math.sin(time * 2 + i * 1.9)); }
      var fl = 0.92 + 0.08 * Math.sin(time * 6.1) * Math.sin(time * 2.7); hearth.intensity = 3.2 * fl * Math.pow(sc3 / 1.15, 1.8); hearth.distance = 2.6 * sc3;   // light falls off in world units, so it must follow the globe's size
      windows[0].material.color.setRGB(fl, 0.5 * fl, 0.12 * fl); windows[1].material.color.setRGB(1, 0.52, 0.13);
      for (i = 0; i < smoke.length; i++) { var q = (time * 0.13 + smoke[i].userData.o) % 1; smoke[i].position.set(0.36 + q * q * 0.2 + Math.sin(time + i) * 0.01, HH + 0.72 + q * 0.42, -0.16); smoke[i].scale.setScalar(0.07 + q * 0.2); smoke[i].material.opacity = 0.42 * Math.sin(q * Math.PI); }
      for (i = 0; i < N; i++) {
        var a = i * 3, x = ip[a], y = ip[a + 1], z = ip[a + 2], g = Math.exp(-dt * 1.4); iv[a] *= g; iv[a + 1] *= g; iv[a + 2] *= g;
        x += (iv[a] + Math.sin(time * 0.8 + i) * 0.06 - z * 0.12) * dt; z += (iv[a + 2] + Math.cos(time * 0.7 + i) * 0.06 + x * 0.12) * dt; y += (iv[a + 1] - 0.13 - (i % 7) * 0.016) * dt;
        var len = Math.hypot(x, y, z); if (len > 1.4) { var r = 1.4 / len; x *= r; y *= r; z *= r; }
        if (y < FLOOR && iv[a + 1] < 0.3) { var rr = Math.sqrt(Math.random()) * 0.95, th = Math.random() * 6.283; x = Math.cos(th) * rr; z = Math.sin(th) * rr; y = 0.98; }
        ip[a] = x; ip[a + 1] = y; ip[a + 2] = z;
      }
      ig.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }
    layout(); if ('ResizeObserver' in window) new ResizeObserver(layout).observe(hero); else window.addEventListener('resize', layout);
    canvas.addEventListener('webglcontextlost', function () { globeFrame = null; hero.classList.remove('is-live'); });
    draw(0); globeFrame = draw; hero.classList.add('is-live');
  }
})();
