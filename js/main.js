(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var br = function (s) { return esc(s).replace(/\n/g, "<br>"); };
  var yen = function (n) { return n.toLocaleString("ja-JP"); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* =========================================================
     HERO MIRROR — the sky (photo + title) reflected on the lake
     ========================================================= */
  (function mirror() {
    var cv = $("#mirror"), img = $("#heroImg"), ttl = $("#heroTtl"), hero = $("#hero");
    if (!cv || !img || !cv.getContext) return;
    var sky = img.closest(".hero__sky");
    var ctx = cv.getContext("2d");
    var off = document.createElement("canvas"), octx = off.getContext("2d");
    var R = 0.5, W = 0, H = 0, SW = 0, SH = 0, ready = false, running = false, visible = true, last = 0;

    function objPos() {
      var p = getComputedStyle(img).objectPosition.split(" ");
      return [parseFloat(p[0]) / 100 || 0.5, parseFloat(p[1]) / 100 || 0.5];
    }

    function paintSky() {
      if (!img.complete || !img.naturalWidth) return;
      var sr = sky.getBoundingClientRect();
      SW = Math.max(1, Math.round(sr.width * R)); SH = Math.max(1, Math.round(sr.height * R));
      off.width = SW; off.height = SH;
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var s = (getComputedStyle(img).objectFit === "contain" ? Math.min : Math.max)(SW / iw, SH / ih), dw = iw * s, dh = ih * s, p = objPos();
      octx.drawImage(img, (SW - dw) * p[0], (SH - dh) * p[1], dw, dh);
      // title glyphs, so the type is mirrored too
      if (ttl) {
        var fs = parseFloat(getComputedStyle(ttl).fontSize) * R;
        octx.font = "700 " + fs + 'px "Zen Kaku Gothic New", sans-serif';
        octx.textBaseline = "ideographic";
        octx.fillStyle = "rgba(246,241,232,.62)";
        if ("filter" in octx) octx.filter = "blur(" + (fs * 0.012).toFixed(2) + "px)";
        $$("span", ttl).forEach(function (sp) {
          var r = sp.getBoundingClientRect();
          octx.fillText(sp.textContent, (r.left - sr.left) * R, (r.bottom - sr.top) * R);
        });
      }
      if ("filter" in octx) octx.filter = "none";
      ready = true;
    }

    function size() {
      var r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * R)); H = Math.max(1, Math.round(r.height * R));
      cv.width = W; cv.height = H;
      paintSky();
      draw(performance.now());
    }

    function draw(now) {
      if (!ready) return;
      var t = now / 1000;
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.82;
      var k = 1.4; // reflect a little more of the sky than the water is tall
      for (var y = 0; y < H; y++) {
        var d = y / H;                                     // 0 at horizon → 1 nearest the viewer
        var amp = (0.6 + d * d * 9) * R * 2;
        var dx = Math.sin(t * 1.3 + y * (0.9 - d * 0.6)) * amp + Math.sin(t * 0.6 + y * 0.17) * amp * 0.7;
        var sy = SH - 1 - y * k + Math.sin(t * 1.7 + y * 0.45) * (0.4 + d * 2.2);
        if (sy < 0) break;
        ctx.drawImage(off, 0, sy, SW, 1, dx, y, W, 1);
      }
      ctx.globalAlpha = 1;
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(0,0,0,.05)");
      g.addColorStop(0.55, "rgba(0,0,0,.45)");
      g.addColorStop(1, "rgba(0,0,0,.8)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    function loop(now) {
      if (!running) return;
      requestAnimationFrame(loop);
      if (now - last < 33) return;   // ~30fps is plenty for water
      last = now; draw(now);
    }
    function start() { if (reduce || running || !visible || document.hidden) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }

    function init() { size(); start(); }
    if (img.complete && img.naturalWidth) init(); else img.addEventListener("load", init);
    img.addEventListener("load", function () { paintSky(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(paintSky, 50); });
    setTimeout(paintSky, 1900); // after the title's rise-in animation
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 120); });
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    if (hasIO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
  })();

  /* =========================================================
     SEATS — typographic index
     ========================================================= */
  var SEATS = window.BIWAKO_SEATS || [];
  var filter = "all";

  function buyHTML(s) {
    var label = "ご購入はこちら" + (s.external ? "<small>(外部サイトへ遷移)</small>" : "");
    return '<a class="buy" href="' + esc(s.url) + '" target="_blank" rel="noopener"><span>' + label + '</span><i class="ar"></i></a>';
  }

  function row(s) {
    var off = s.status === "off";
    var notes = (s.notes || []).map(br).join("<br>");
    var more = s.more
      ? '<p><a href="' + esc(s.more.url) + '"' + (s.more.url.charAt(0) === "#" ? "" : ' target="_blank" rel="noopener"') + ">" + esc(s.more.label) + "</a></p>"
      : "";
    var detail = (notes || more) ? '<details class="row__more"><summary>詳細</summary><div>' + notes + (notes && more ? "<br>" : "") + more + "</div></details>" : "";
    var buy = off
      ? '<p class="row__off">' + esc(s.statusText || "受付終了") + "</p>"
      : (s.status === "few" ? '<p class="row__few">' + esc(s.statusText || "残りわずか") + "</p>" : "") + buyHTML(s) + '<p class="row__seller">' + esc(s.seller) + "</p>";
    return '<article class="row' + (s.status === "few" ? " is-few" : "") + '">' +
      '<div class="row__main">' +
        (s.area || s.isNew ? '<p class="row__area">' + esc(s.area || "") + (s.isNew ? "<em>NEW</em>" : "") + "</p>" : "") +
        '<h3 class="row__name">' + esc(s.name) + "</h3>" +
        (s.lead ? '<p class="row__lead">' + br(s.lead) + "</p>" : "") +
      "</div>" +
      '<p class="row__unit">' + esc(s.unit) + "</p>" +
      '<p class="row__price"><b>' + yen(s.price) + "</b><span>円(税込)</span></p>" +
      '<div class="row__buy">' + buy + "</div>" +
      detail +
      "</article>";
  }

  function match(s, f) {
    f = f || filter;
    if (f === "all") return true;
    if (f === "u10000") return s.price <= 10000;
    return (s.who || []).indexOf(f) > -1;
  }

  var tabs = $("#tabs");
  function render() {
    var list = $("#seatList");
    if (!list) return;
    var live = SEATS.filter(function (s) { return s.status !== "off"; });
    var sold = SEATS.filter(function (s) { return s.status === "off"; });
    var shown = live.filter(function (s) { return match(s); });
    list.innerHTML = shown.length ? shown.map(row).join("") : '<p class="ix__empty">該当する席種がありません</p>';
    $$(".row", list).forEach(function (el, i) { el.style.animationDelay = Math.min(i, 10) * 40 + "ms"; });
    $("#soldList").innerHTML = sold.map(row).join("");
    $("#soldCount").textContent = sold.length;
    if (tabs) $$("button", tabs).forEach(function (b) {
      $("sup", b).textContent = live.filter(function (s) { return match(s, b.dataset.f); }).length;
    });
  }
  if (tabs) tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    $$("button", tabs).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    filter = b.dataset.f; render();
    var top = $("#seatList").getBoundingClientRect().top;
    if (top < 0) $("#seats .seats__main").scrollIntoView({ block: "start" });
  });
  render();

  document.addEventListener("click", function (e) {
    var a = e.target.closest(".buy");
    if (a && !navigator.onLine) { e.preventDefault(); toast("オフラインのため購入サイトを開けません"); }
  });

  /* =========================================================
     HEADER / MENU / BAR
     ========================================================= */
  var hd = $("#hd"), bar = $("#bar"), menu = $("#menu"), menuBtn = $("#menuBtn");
  function onScroll() { if (hd) hd.classList.toggle("is-solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
  if (menu) menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 1180) setMenu(false); });

  if (hasIO && bar) {
    var state = { hero: true, list: false, fin: false };
    var upd = function () { bar.classList.toggle("is-on", !state.hero && !state.list && !state.fin); };
    var watch = function (el, key, opt) {
      if (!el) return;
      new IntersectionObserver(function (en) { state[key] = en[0].isIntersecting; upd(); }, opt).observe(el);
    };
    watch($("#hero"), "hero", { rootMargin: "0px 0px -30% 0px" });
    watch($("#seatList"), "list", { rootMargin: "-25% 0px -25% 0px" });
    watch($(".fin"), "fin", { rootMargin: "-20% 0px -20% 0px" });
  } else if (bar) bar.classList.add("is-on");

  /* current section in header nav */
  if (hasIO) {
    var links = $$(".hd__nav a");
    var navIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-cur", a.getAttribute("href") === "#" + x.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) navIO.observe(t); });
  }

  /* =========================================================
     FLOW track buttons
     ========================================================= */
  var track = $("#track");
  if (track) {
    var btns = $$(".flow__btn");
    var step = function () { var li = $("li", track); return li ? li.getBoundingClientRect().width : 300; };
    var sync = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      btns.forEach(function (b) { b.disabled = b.dataset.d < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max; });
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { track.scrollBy({ left: step() * b.dataset.d, behavior: "smooth" }); }); });
    track.addEventListener("scroll", sync, { passive: true }); window.addEventListener("resize", sync); sync();
  }

  /* =========================================================
     parallax (interlude) + reveal
     ========================================================= */
  var ludeImg = $(".lude__bg img"), lude = $(".lude");
  if (ludeImg && !reduce) {
    var ticking = false;
    var px = function () {
      ticking = false;
      var r = lude.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
      ludeImg.style.transform = "translate3d(0," + (p * -14).toFixed(2) + "%,0)";
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(px); } }, { passive: true });
    px();
  }

  if (hasIO && !reduce) {
    var rv = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); rv.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".sh, .ov__big, .ov__dow, .ov__dl, .ov__to, .seats__lead, .filter, .lude__big, .lude__small, .ippan, .sales__lead, .acc, .flow__lead, .track li, .map__txt, .notes__list li, .faq__list, .contact__a, .contact__b, .fin__in, .gd__lead, .gd__os")
      .forEach(function (el) { el.classList.add("rv"); rv.observe(el); });
    $$(".ov__fig, .seats__fig, .map__a, .map__b").forEach(function (el) { el.classList.add("rv-img"); rv.observe(el); });
  }

  function openHash() { var t = location.hash && $(location.hash); if (t && t.tagName === "DETAILS") t.open = true; }
  window.addEventListener("hashchange", openHash); openHash();

  /* =========================================================
     toast / network
     ========================================================= */
  var toastEl = $("#toast"), tt;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3600);
  }
  var badge = $("#netbadge");
  function net() { if (badge) badge.hidden = navigator.onLine; document.body.classList.toggle("is-offline", !navigator.onLine); }
  window.addEventListener("online", net); window.addEventListener("offline", net); net();

  /* =========================================================
     PWA
     ========================================================= */
  var offStatus = $("#offStatus"), offText = $("#offStatusText");
  function setOff(st, msg) { if (offStatus) { offStatus.dataset.state = st; offText.textContent = msg; } }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadController = !!navigator.serviceWorker.controller;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg);
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          setOff("busy", "オフライン用に保存しています");
          nw && nw.addEventListener("statechange", function () {
            if (nw.state === "installed") {
              if (navigator.serviceWorker.controller) promptUpdate(reg);
              else setOff("ok", "保存が完了しました（オフラインでも表示できます）");
            }
          });
        });
        return navigator.serviceWorker.ready;
      }).then(function (reg) {
        var urls = performance.getEntriesByType("resource").map(function (r) { return r.name; })
          .filter(function (u) { return /fonts\.(googleapis|gstatic)\.com/.test(u); });
        if (reg.active && urls.length) reg.active.postMessage({ type: "cacheUrls", urls: urls });
        if (offStatus && offStatus.dataset.state !== "ok") setOff("ok", "保存済み（オフラインでも表示できます）");
      }).catch(function () { setOff("err", "オフライン保存に失敗しました"); });
    });
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloading || !hadController) return; reloading = true; location.reload();
    });
  } else {
    setOff("err", "このブラウザはオフライン保存に対応していません");
  }

  function promptUpdate(reg) {
    if (!toastEl) return;
    toastEl.innerHTML = 'サイトが新しくなりました <button type="button">更新</button>';
    toastEl.classList.add("is-on");
    $("button", toastEl).addEventListener("click", function () { reg.waiting && reg.waiting.postMessage("skipWaiting"); });
  }

  var deferred, installBtn = $("#installBtn");
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; if (installBtn) installBtn.hidden = false; });
  if (installBtn) installBtn.addEventListener("click", function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; installBtn.hidden = true; });
  });
})();
