/*
 * Lake Biwa fireworks — canvas renderer
 * 空（花火）をオフスクリーンに描き、湖面には波でゆらした反射を合成する。
 */
(function () {
  "use strict";

  var canvas = document.getElementById("sky");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var sky = document.createElement("canvas"); // fireworks layer (transparent, with trails)
  var sctx = sky.getContext("2d");
  var bg = document.createElement("canvas");  // static: gradient, stars, far shore
  var bctx = bg.getContext("2d");
  var glow = document.createElement("canvas");  // low-res copy → cheap bloom
  var gctx = glow.getContext("2d");

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
  var DPR = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75);
  var MAX_P = isSmall ? 1400 : 2600;

  var W = 0, H = 0, HZ = 0; // css px; HZ = horizon y
  var particles = [];
  var rockets = [];
  var flashes = [];
  var running = false, visible = true, inView = true;
  var last = 0, t = 0, nextAuto = 0, showQueue = [];

  // traditional hanabi palette
  var COLORS = {
    gold:   [255, 205, 120],
    amber:  [255, 150, 60],
    ember:  [255, 95, 55],
    red:    [255, 60, 80],
    white:  [255, 246, 228],
    cyan:   [120, 228, 235],
    green:  [150, 255, 140],
    violet: [190, 140, 255],
    pink:   [255, 140, 200],
    blue:   [110, 150, 255]
  };
  var BRIGHT = ["red", "cyan", "green", "violet", "pink", "white", "blue", "ember"];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  /* ---------- sizing & static background ---------- */
  function resize() {
    var r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    HZ = Math.round(H * (W < 720 ? 0.58 : 0.66));
    [canvas, sky, bg].forEach(function (c) {
      c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
    });
    [ctx, sctx, bctx].forEach(function (c) { c.setTransform(DPR, 0, 0, DPR, 0, 0); });
    glow.width = Math.max(1, Math.round(W / 6)); glow.height = Math.max(1, Math.round(HZ / 6));
    paintBackground();
  }

  function paintBackground() {
    var g = bctx.createLinearGradient(0, 0, 0, HZ);
    g.addColorStop(0, "#03050d");
    g.addColorStop(0.55, "#080c22");
    g.addColorStop(0.9, "#141838");
    g.addColorStop(1, "#2a2140");
    bctx.fillStyle = g;
    bctx.fillRect(0, 0, W, HZ + 1);

    // city haze on the far shore
    var haze = bctx.createRadialGradient(W * 0.5, HZ, 0, W * 0.5, HZ, W * 0.7);
    haze.addColorStop(0, "rgba(255,120,70,0.16)");
    haze.addColorStop(1, "rgba(255,120,70,0)");
    bctx.fillStyle = haze;
    bctx.fillRect(0, 0, W, HZ);

    // stars (deterministic)
    var seed = 7;
    function sr() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < (W * HZ) / 2600; i++) {
      var sx = sr() * W, sy = sr() * HZ * 0.8, a = sr() * 0.55 + 0.1;
      bctx.fillStyle = "rgba(230,235,255," + (a * (1 - sy / HZ)) + ")";
      bctx.fillRect(sx, sy, sr() > 0.93 ? 1.6 : 0.9, sr() > 0.93 ? 1.6 : 0.9);
    }

    // far shore mountains (比叡山の稜線をイメージ)
    seed = 21;
    bctx.beginPath();
    bctx.moveTo(0, HZ);
    var peak = W * 0.22;
    for (var x = 0; x <= W; x += 4) {
      var d = (x - peak) / (W * 0.32);
      var hill = Math.exp(-d * d) * H * 0.085;
      var range = (Math.sin(x * 0.006) * 0.5 + 0.5) * H * 0.022 + (Math.sin(x * 0.021 + 1.3) * 0.5 + 0.5) * H * 0.008;
      bctx.lineTo(x, HZ - hill - range - sr() * 1.2);
    }
    bctx.lineTo(W, HZ); bctx.closePath();
    bctx.fillStyle = "#0b0e22";
    bctx.fill();

    // shore lights
    seed = 99;
    for (var j = 0; j < W / 9; j++) {
      var lx = sr() * W, ly = HZ - sr() * 3 - 1;
      var warm = sr() > 0.3;
      bctx.fillStyle = warm ? "rgba(255,190,120," + (0.35 + sr() * 0.5) + ")" : "rgba(190,220,255," + (0.3 + sr() * 0.4) + ")";
      bctx.fillRect(lx, ly, sr() > 0.85 ? 2 : 1.2, 1.2);
    }

    // lake
    var lg = bctx.createLinearGradient(0, HZ, 0, H);
    lg.addColorStop(0, "#0d1130");
    lg.addColorStop(0.4, "#080b1f");
    lg.addColorStop(1, "#05070f");
    bctx.fillStyle = lg;
    bctx.fillRect(0, HZ, W, H - HZ);

    // faint horizontal water lines
    for (var k = 0; k < 90; k++) {
      var wy = HZ + Math.pow(sr(), 1.6) * (H - HZ);
      var wl = rnd(20, 140) * (1 + (wy - HZ) / (H - HZ));
      bctx.fillStyle = "rgba(160,180,255," + (0.025 + sr() * 0.04) + ")";
      bctx.fillRect(sr() * W, wy, wl, 1);
    }
  }

  /* ---------- particles ---------- */
  function P(x, y, vx, vy, col, o) {
    o = o || {};
    if (particles.length >= MAX_P) return;
    particles.push({
      x: x, y: y, px: x, py: y, vx: vx, vy: vy, c: col,
      life: o.life || rnd(55, 85), age: 0,
      drag: o.drag || 0.975, g: o.g == null ? 0.045 : o.g,
      w: o.w || 1.6, flick: o.flick || 0, glit: o.glit || 0,
      fadeTo: o.fadeTo || null, strobe: o.strobe || 0
    });
  }

  function sphere(x, y, n, spd, col, o) {
    for (var i = 0; i < n; i++) {
      var th = Math.random() * Math.PI * 2;
      var z = Math.random() * 2 - 1;
      var r = Math.sqrt(1 - z * z);
      var s = spd * rnd(0.94, 1.04);
      P(x, y, Math.cos(th) * r * s, Math.sin(th) * r * s, col, o);
    }
  }

  var SHELLS = {
    peony: function (x, y, s) {
      var c = COLORS[pick(BRIGHT)];
      sphere(x, y, 110 * s, 3.6 * s, c, { life: rnd(60, 80), fadeTo: COLORS.amber });
    },
    double: function (x, y, s) {
      var a = COLORS[pick(BRIGHT)], b = COLORS[pick(BRIGHT)];
      sphere(x, y, 100 * s, 3.9 * s, a, { life: rnd(65, 85) });
      sphere(x, y, 50 * s, 1.9 * s, b, { life: rnd(55, 70), w: 1.3 });
    },
    chrysanthemum: function (x, y, s) {
      var c = pick([COLORS.gold, COLORS.white, COLORS.ember]);
      sphere(x, y, 130 * s, 3.8 * s, c, { life: rnd(80, 100), glit: 0.12, w: 1.4 });
    },
    willow: function (x, y, s) { // 冠菊
      sphere(x, y, 120 * s, 2.9 * s, COLORS.gold, {
        life: rnd(130, 170), drag: 0.962, g: 0.032, w: 1.2, glit: 0.22, fadeTo: COLORS.amber
      });
    },
    ring: function (x, y, s) {
      var c = COLORS[pick(BRIGHT)], n = 70 * s, tilt = rnd(0.25, 0.9), rot = rnd(0, Math.PI);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2, vx = Math.cos(a) * 3.4 * s, vy = Math.sin(a) * 3.4 * s * tilt;
        P(x, y, vx * Math.cos(rot) - vy * Math.sin(rot), vx * Math.sin(rot) + vy * Math.cos(rot), c, { life: rnd(60, 75) });
      }
      sphere(x, y, 26 * s, 1.1 * s, COLORS.white, { life: 50, w: 1.2 });
    },
    strobe: function (x, y, s) { // 点滅（錦冠・ストロボ）
      sphere(x, y, 90 * s, 3.3 * s, COLORS.white, { life: rnd(80, 110), strobe: 1, w: 1.8 });
    },
    crackle: function (x, y, s) {
      var c = COLORS[pick(["cyan", "green", "violet", "pink"])];
      sphere(x, y, 95 * s, 3.5 * s, c, { life: rnd(55, 70), glit: 0.3, w: 1.5 });
    }
  };
  var SHELL_KEYS = ["peony", "double", "chrysanthemum", "willow", "ring", "strobe", "crackle", "peony", "willow", "double"];

  /* ---------- rockets ---------- */
  function launch(tx, ty, type, scale) {
    var x0 = tx + rnd(-30, 30);
    var dy = ty - HZ;
    var vy = -Math.sqrt(2 * 0.06 * -dy) ; // reach apex at ty with g=0.06
    rockets.push({
      x: x0, y: HZ - 2, vx: (tx - x0) / (-vy / 0.06), vy: vy,
      type: type || pick(SHELL_KEYS), s: scale || rnd(0.85, 1.2)
    });
  }

  // 水中花火（湖面の半円）
  function waterBurst(x) {
    var c = pick([COLORS.gold, COLORS.amber, COLORS.white]);
    for (var i = 0; i < 70; i++) {
      var a = Math.PI + Math.random() * Math.PI;
      var s = rnd(1.8, 4.2);
      P(x, HZ - 1, Math.cos(a) * s, Math.sin(a) * s * 1.1, c, { life: rnd(45, 70), g: 0.07, drag: 0.97, w: 1.4, glit: 0.08 });
    }
    flashes.push({ x: x, y: HZ, r: 260, a: 0.35, c: c });
  }

  function explode(r) {
    var s = Math.min(1.25, (W / 1200 + 0.6)) * r.s;
    SHELLS[r.type](r.x, r.y, s);
    flashes.push({ x: r.x, y: r.y, r: 380 * s, a: 0.28, c: COLORS.amber });
  }

  function autoShow(now) {
    if (now < nextAuto) return;
    var roll = Math.random();
    if (roll < 0.12) {
      // スターマイン: rapid sequence
      var n = 6 + ((Math.random() * 6) | 0);
      for (var i = 0; i < n; i++) {
        showQueue.push({ at: now + i * rnd(90, 160), fn: function () {
          launch(rnd(W * 0.15, W * 0.85), rnd(HZ * 0.25, HZ * 0.55), pick(["peony", "crackle", "double"]), rnd(0.55, 0.8));
        } });
      }
      nextAuto = now + n * 140 + rnd(1400, 2200);
    } else if (roll < 0.22) {
      var wx = rnd(W * 0.2, W * 0.8);
      waterBurst(wx);
      showQueue.push({ at: now + 260, fn: function () { waterBurst(wx + rnd(-120, 120)); } });
      nextAuto = now + rnd(900, 1500);
    } else {
      launch(rnd(W * 0.12, W * 0.88), rnd(HZ * 0.12, HZ * 0.42));
      nextAuto = now + rnd(650, 1500);
    }
  }

  /* ---------- simulation ---------- */
  function step(k) {
    var i, p, r;
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.x += r.vx * k; r.y += r.vy * k; r.vy += 0.06 * k;
      if (Math.random() < 0.8) P(r.x, r.y, rnd(-0.3, 0.3), rnd(0.2, 0.8), COLORS.amber, { life: rnd(10, 20), g: 0.02, w: 1.1 });
      if (r.vy >= -0.4) { explode(r); rockets.splice(i, 1); }
    }
    for (i = particles.length - 1; i >= 0; i--) {
      p = particles[i];
      p.px = p.x; p.py = p.y;
      p.vx *= Math.pow(p.drag, k); p.vy *= Math.pow(p.drag, k);
      p.vy += p.g * k;
      p.x += p.vx * k; p.y += p.vy * k;
      p.age += k;
      if (p.glit && Math.random() < p.glit * k * 0.5 && particles.length < MAX_P) {
        particles.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: rnd(-0.2, 0.2), vy: rnd(0, 0.4), c: COLORS.white,
          life: rnd(12, 24), age: 0, drag: 0.94, g: 0.03, w: 0.9, flick: 1, glit: 0, fadeTo: null, strobe: 0 });
      }
      if (p.age >= p.life || p.y > HZ + 4) particles.splice(i, 1);
    }
    for (i = flashes.length - 1; i >= 0; i--) {
      flashes[i].a *= Math.pow(0.88, k);
      if (flashes[i].a < 0.01) flashes.splice(i, 1);
    }
  }

  function drawSky() {
    // fade previous frame → trails
    sctx.globalCompositeOperation = "destination-out";
    sctx.fillStyle = "rgba(0,0,0,0.2)";
    sctx.fillRect(0, 0, W, HZ + 6);
    sctx.globalCompositeOperation = "lighter";
    sctx.lineCap = "round";

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i], lr = p.age / p.life;
      var a = lr < 0.7 ? 1 : 1 - (lr - 0.7) / 0.3;
      if (p.flick && Math.random() < 0.45) continue;
      if (p.strobe && lr > 0.45 && ((p.age * 0.5 + i) | 0) % 3 !== 0) continue;
      var c = p.c;
      if (p.fadeTo && lr > 0.5) {
        var m = (lr - 0.5) / 0.5, f = p.fadeTo;
        c = [(c[0] + (f[0] - c[0]) * m) | 0, (c[1] + (f[1] - c[1]) * m) | 0, (c[2] + (f[2] - c[2]) * m) | 0];
      }
      // hot white core when young
      if (lr < 0.12) c = [255, 248, 235];
      sctx.strokeStyle = rgba(c, (a * 0.95).toFixed(3));
      sctx.lineWidth = p.w * 1.25 * (1 - lr * 0.45);
      sctx.beginPath();
      sctx.moveTo(p.px, p.py);
      sctx.lineTo(p.x + 0.01, p.y);
      sctx.stroke();
    }
    for (var j = 0; j < rockets.length; j++) {
      sctx.fillStyle = "rgba(255,230,190,0.9)";
      sctx.fillRect(rockets[j].x - 1, rockets[j].y - 1, 2, 2.4);
    }
  }

  function compose() {
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(bg, 0, 0, W, H);

    // flashes light up the sky and water
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < flashes.length; i++) {
      var f = flashes[i];
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, rgba(f.c, (f.a * 0.5).toFixed(3)));
      g.addColorStop(1, rgba(f.c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    // fireworks + bloom
    ctx.drawImage(sky, 0, 0, sky.width, Math.round(HZ * DPR), 0, 0, W, HZ);
    gctx.clearRect(0, 0, glow.width, glow.height);
    gctx.drawImage(sky, 0, 0, sky.width, Math.round(HZ * DPR), 0, 0, glow.width, glow.height);
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(glow, 0, 0, W, HZ);
    ctx.globalAlpha = 1;

    // reflection: strips, compressed & rippled
    var lakeH = H - HZ;
    var strip = 2;
    ctx.globalAlpha = 1;
    for (var y = 0; y < lakeH; y += strip) {
      var depth = y / lakeH;
      var srcY = HZ - y * 1.25;
      if (srcY < 0) break;
      var amp = 1.5 + depth * 14;
      var off = Math.sin(y * 0.11 + t * 0.0021) * amp + Math.sin(y * 0.037 - t * 0.0013) * amp * 0.6;
      ctx.globalAlpha = 0.5 * (1 - depth) * (0.75 + 0.25 * Math.sin(y * 0.6 + t * 0.004));
      ctx.drawImage(sky, 0, Math.round(srcY * DPR), sky.width, Math.max(1, Math.round(strip * DPR)), off, HZ + y, W, strip);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- loop ---------- */
  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(48, now - last); last = now; t = now;
    var k = dt / 16.67;

    autoShow(now);
    for (var i = showQueue.length - 1; i >= 0; i--) {
      if (now >= showQueue[i].at) { showQueue[i].fn(); showQueue.splice(i, 1); }
    }
    step(k);
    drawSky();
    compose();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce) return;
    running = true; last = 0;
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }
  function wide() { return window.innerWidth >= 1200; }
  function update() { (visible && (inView || wide())) ? start() : stop(); }

  // still frame for reduced motion
  function still() {
    var pts = [[0.3, 0.3, "chrysanthemum"], [0.62, 0.22, "double"], [0.8, 0.38, "willow"], [0.45, 0.45, "peony"]];
    pts.forEach(function (q) { explode({ x: W * q[0], y: HZ * q[1], s: 1, type: q[2] }); });
    for (var i = 0; i < 26; i++) { step(1); drawSky(); }
    t = 0; compose();
  }

  /* ---------- events ---------- */
  var hero = document.querySelector("[data-fw-tap]") || canvas.parentElement;
  var auto = canvas.getAttribute("data-auto") !== "off";
  window.BiwakoFW = {
    burst: function (xr, yr, type, s) { explode({ x: W * xr, y: HZ * yr, s: s || 1, type: type || "peony" }); },
    water: function (xr) { waterBurst(W * xr); },
    frame: function (n) { for (var i = 0; i < (n || 1); i++) { step(1); drawSky(); } compose(); }
  };
  hero.addEventListener("pointerdown", function (e) {
    if (e.target.closest("a,button,input,select,label,summary")) return;
    var r = canvas.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (reduce) return;
    if (y > HZ) { waterBurst(x); return; }
    launch(x, Math.max(40, y), null, rnd(0.9, 1.2));
  });

  document.addEventListener("visibilitychange", function () { visible = !document.hidden; update(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }, { threshold: 0.02 }).observe(hero);
  }
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      var oldW = W; resize();
      if (reduce) still();
      else if (Math.abs(oldW - W) > 4) { particles.length = 0; rockets.length = 0; }
    }, 150);
  });

  resize();
  if (!auto) { reduce = true; }
  else if (reduce) { still(); }
  else {
    // opening: a few shells right away
    setTimeout(function () { launch(W * 0.32, HZ * 0.3, "chrysanthemum", 1.1); }, 250);
    setTimeout(function () { launch(W * 0.68, HZ * 0.22, "double", 1.1); }, 700);
    setTimeout(function () { waterBurst(W * 0.5); }, 1200);
    nextAuto = performance.now() + 1700;
    start();
  }
})();
