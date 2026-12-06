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

  /* ---------------- seats ---------------- */
  var SEATS = window.BIWAKO_SEATS || [];
  var filter = "all";

  function buyLabel(s) {
    if (s.status === "few") return (s.statusText || "残り1席！") + "ご購入はこちら";
    return s.external ? "ご購入はこちら(外部サイトへ遷移)" : "ご購入はこちら";
  }

  function card(s) {
    var off = s.status === "off";
    var notes = (s.notes || []).map(br).join("<br>");
    var more = s.more
      ? '<p><a href="' + esc(s.more.url) + '"' + (s.more.url.charAt(0) === "#" ? "" : ' target="_blank" rel="noopener"') + ">" + esc(s.more.label) + "</a></p>"
      : "";
    var detail = (notes || more) ? '<details class="seat__more"><summary>詳細</summary><div>' + notes + more + "</div></details>" : "";
    var buy = off
      ? '<span class="is-off">' + esc(s.statusText || "受付終了") + "</span>"
      : '<a class="ulink" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(buyLabel(s)) + '<i class="arw"></i></a>';
    return '<article class="seat' + (s.status === "few" ? " is-few" : "") + '">' +
      (s.area || s.isNew ? '<p class="seat__area">' + esc(s.area || "") + (s.isNew ? "<em>NEW</em>" : "") + "</p>" : "") +
      '<h4 class="seat__name">' + esc(s.name) + "</h4>" +
      (s.badge && !off ? '<span class="seat__badge">' + esc(s.badge) + "</span>" : "") +
      (s.status === "few" ? '<span class="seat__badge">' + esc(s.statusText || "残りわずか") + "</span>" : "") +
      '<p class="seat__price"><b>' + yen(s.price) + "</b><span>円(税込)</span><em>" + esc(s.unit) + "</em></p>" +
      (s.lead ? '<p class="seat__lead">' + br(s.lead) + "</p>" : "") +
      detail +
      '<div class="seat__buy">' + buy + (off ? "" : "<small>" + esc(s.seller) + "</small>") + "</div>" +
      "</article>";
  }

  function match(s) {
    if (filter === "all") return true;
    if (filter === "u10000") return s.price <= 10000;
    return (s.who || []).indexOf(filter) > -1;
  }

  function render() {
    var list = $("#seatList");
    if (!list) return;
    var live = SEATS.filter(function (s) { return s.status !== "off"; }).filter(match);
    var sold = SEATS.filter(function (s) { return s.status === "off"; });
    list.innerHTML = live.length ? live.map(card).join("") : '<p class="seats__empty">該当する席種がありません</p>';
    $("#soldList").innerHTML = sold.map(card).join("");
    $("#soldCount").textContent = sold.length;
    $$(".seat", list).forEach(function (el, i) { el.style.animationDelay = Math.min(i, 8) * 50 + "ms"; });
  }

  var tabs = $("#tabs");
  if (tabs) tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    $$("button", tabs).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    filter = b.dataset.f; render();
  });
  render();

  document.addEventListener("click", function (e) {
    var a = e.target.closest(".seat__buy a");
    if (a && !navigator.onLine) { e.preventDefault(); toast("オフラインのため購入サイトを開けません"); }
  });

  /* ---------------- menu (mobile drawer) ---------------- */
  var menuBtn = $("#menuBtn");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  var pane = $("#menu");
  if (pane) pane.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------------- gold circle: hide while seat list is on screen ---------------- */
  var gold = $("#gold"), seatList = $("#seatList");
  if ("IntersectionObserver" in window) {
    if (gold && seatList) {
      new IntersectionObserver(function (en) { gold.classList.toggle("is-hide", en[0].isIntersecting); },
        { rootMargin: "-20% 0px -20% 0px" }).observe(seatList);
    }
    // current section in menu
    var links = $$(".pane-r .gnav a");
    var navIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-cur", a.getAttribute("href") === "#" + x.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) navIO.observe(t); });
    // reveal
    var rv = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); rv.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".ttl, .arch, .ov, .tate, .frame, .steps li, .notes, .dome, .lead").forEach(function (el) { el.classList.add("rv"); rv.observe(el); });
  }

  function openHash() { var t = location.hash && $(location.hash); if (t && t.tagName === "DETAILS") t.open = true; }
  window.addEventListener("hashchange", openHash); openHash();

  /* ---------------- toast / network ---------------- */
  var toastEl = $("#toast"), tt;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3600);
  }
  var badge = $("#netbadge");
  function net() { if (badge) badge.hidden = navigator.onLine; document.body.classList.toggle("is-offline", !navigator.onLine); }
  window.addEventListener("online", net); window.addEventListener("offline", net); net();

  /* ---------------- PWA ---------------- */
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
