(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var yen = function (n) { return n.toLocaleString("ja-JP"); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* =========================================================
   * Seats
   * ======================================================= */
  var SEATS = (window.BIWAKO_SEATS || []).map(function (s, i) { s._i = i; return s; });
  var state = { who: "all", budget: "all", min: 0, perks: false, sort: "rec" };

  function card(s) {
    var off = s.status === "off";
    var dticket = s.seller === "dチケット";
    var tags = (s.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var notes = (s.notes || []).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    var more = s.more
      ? '<a class="ticket__morelink" href="' + esc(s.more.url) + '"' + (s.more.url.charAt(0) === "#" ? "" : ' target="_blank" rel="noopener"') + ">" + esc(s.more.label) + (s.more.url.charAt(0) === "#" ? " ↓" : " ↗") + "</a>"
      : "";
    var detail = (notes || more)
      ? '<details class="ticket__more"><summary>詳細・注意事項</summary>' + (notes ? "<ul>" + notes + "</ul>" : "") + more + "</details>"
      : "";

    var badge = "";
    if (s.status === "few") badge = '<span class="badge badge--few">' + esc(s.statusText || "残りわずか") + "</span>";
    else if (off) badge = '<span class="badge badge--off">' + esc(s.statusText || "受付終了") + "</span>";
    else if (s.badge) badge = '<span class="badge">' + esc(s.badge) + "</span>";

    var buy = off
      ? '<span class="ticket__buy is-disabled" aria-disabled="true">受付終了</span>'
      : '<a class="ticket__buy" href="' + esc(s.url) + '" target="_blank" rel="noopener" data-seat="' + esc(s.name) + '">' +
          "<span>" + (s.status === "few" ? "急いで購入" : "購入する") + "</span><i aria-hidden=\"true\">↗</i></a>";

    return (
      '<article class="ticket' + (off ? " is-off" : "") + (s.status === "few" ? " is-few" : "") + '">' +
        '<div class="ticket__main">' +
          '<p class="ticket__area">' + esc(s.area || "有料観覧席") + (s.isNew ? '<em class="new">NEW</em>' : "") + "</p>" +
          '<h4 class="ticket__name">' + esc(s.name) + "</h4>" +
          badge +
          '<p class="ticket__lead">' + esc(s.lead || "") + "</p>" +
          (tags ? '<ul class="ticket__tags">' + tags + "</ul>" : "") +
          detail +
        "</div>" +
        '<div class="ticket__stub">' +
          '<span class="ticket__unit">' + esc(s.unit) + "</span>" +
          '<p class="ticket__price"><b>' + yen(s.price) + '</b><span>円<small>(税込)</small></span></p>' +
          buy +
          '<small class="ticket__via">' + esc(s.seller) + (dticket ? "・要dアカウント" : "・外部サイトへ遷移") + "</small>" +
        "</div>" +
      "</article>"
    );
  }

  function match(s) {
    if (state.who !== "all" && (s.who || []).indexOf(state.who) < 0) return false;
    if (state.budget !== "all" && (s.price > +state.budget || s.price < state.min)) return false;
    if (state.perks && !s.perks) return false;
    return true;
  }

  function render() {
    var grid = $("#seatGrid"), sold = $("#soldGrid");
    if (!grid) return;
    var live = SEATS.filter(function (s) { return s.status !== "off"; });
    var off = SEATS.filter(function (s) { return s.status === "off"; });
    var list = live.filter(match);
    if (state.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    else list.sort(function (a, b) { return (a.status === "few" ? -1 : 0) - (b.status === "few" ? -1 : 0) || a._i - b._i; });

    grid.innerHTML = list.map(card).join("");
    sold.innerHTML = off.map(card).join("");
    $("#seatCount").textContent = list.length;
    $("#soldCount").textContent = off.length;
    $("#seatEmpty").hidden = list.length > 0;
    // stagger-in
    $$(".ticket", grid).forEach(function (el, i) {
      el.style.animationDelay = Math.min(i, 10) * 40 + "ms";
    });
  }

  function chipGroup(id, key, extra) {
    var wrap = $(id);
    if (!wrap) return;
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      $$(".chip", wrap).forEach(function (c) { c.classList.remove("is-on"); c.setAttribute("aria-pressed", "false"); });
      b.classList.add("is-on"); b.setAttribute("aria-pressed", "true");
      state[key] = b.dataset[key];
      if (extra) extra(b);
      render();
    });
  }
  chipGroup("#chipWho", "who");
  chipGroup("#chipBudget", "budget", function (b) { state.min = +(b.dataset.min || 0); });
  var perks = $("#onlyPerks");
  if (perks) perks.addEventListener("change", function () { state.perks = perks.checked; render(); });
  var sortSel = $("#sortSel");
  if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
  var reset = $("#resetFilter");
  if (reset) reset.addEventListener("click", function () {
    state = { who: "all", budget: "all", min: 0, perks: false, sort: state.sort };
    $$(".chip").forEach(function (c) {
      var on = c.dataset.who === "all" || c.dataset.budget === "all";
      c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (perks) perks.checked = false;
    render();
  });
  render();

  // offline: warn before leaving to purchase sites
  document.addEventListener("click", function (e) {
    var a = e.target.closest(".ticket__buy[href]");
    if (a && !navigator.onLine) {
      e.preventDefault();
      toast("オフラインのため購入サイトを開けません。電波の良い場所でお試しください。");
    }
  });

  /* =========================================================
   * Header / drawer / sticky buy bar
   * ======================================================= */
  var hdr = $("#hdr"), menuBtn = $("#menuBtn"), drawer = $("#drawer");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
    if (open) { drawer.hidden = false; requestAnimationFrame(function () { drawer.classList.add("is-open"); }); }
    else { drawer.classList.remove("is-open"); setTimeout(function () { if (!drawer.classList.contains("is-open")) drawer.hidden = true; }, 300); }
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  function solid() { if (hdr && $(".hero")) hdr.classList.toggle("is-solid", window.scrollY > 40); }
  window.addEventListener("scroll", solid, { passive: true }); solid();

  var hero = $(".hero"), seats = $("#seats"), buybar = $("#buybar");
  var heroOut = false, seatsIn = false, footIn = false;
  function syncBar() {
    if (!buybar) return;
    var show = heroOut && !seatsIn && !footIn;
    document.body.classList.toggle("show-buy", show);
    buybar.setAttribute("aria-hidden", show ? "false" : "true");
    var a = $("a", buybar); if (a) a.tabIndex = show ? 0 : -1;
  }
  if (!hero) {
    // sub page
  } else if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      heroOut = !en[0].isIntersecting; syncBar();
    }, { rootMargin: "-80px 0px 0px 0px" }).observe(hero);
    new IntersectionObserver(function (en) { seatsIn = en[0].isIntersecting; syncBar(); }, { rootMargin: "-30% 0px -30% 0px" }).observe($("#seatGrid"));
    new IntersectionObserver(function (en) { footIn = en[0].isIntersecting; syncBar(); }).observe($(".ftr"));

    // reveal on scroll
    var rv = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); rv.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $$(".sec-head, .quick__steps li, .flow__list li, .sale-card, .acc__item, .notes__key > div, .contact__card, .map__body, .offline__wrap > *").forEach(function (el) {
      el.classList.add("rv"); rv.observe(el);
    });

    // active nav
    var links = $$(".hdr__nav a");
    var secs = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
    var navIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-cur", a.getAttribute("href") === "#" + x.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { navIO.observe(s); });
  } else {
    heroOut = true; syncBar();
  }

  // links that open a specific accordion
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-open]");
    if (!a) return;
    var target = $$("#sales .acc__item").filter(function (d) { return d.textContent.indexOf("各種手数料") > -1; })[0];
    if (target) target.open = true;
  });
  // open #purin accordion when linked
  function openHash() {
    var t = location.hash && $(location.hash);
    if (t && t.tagName === "DETAILS") t.open = true;
  }
  window.addEventListener("hashchange", openHash); openHash();

  /* =========================================================
   * Toast / network status
   * ======================================================= */
  var toastEl = $("#toast"), tt;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3800);
  }
  var badge = $("#netbadge");
  function net() { if (badge) badge.hidden = navigator.onLine; document.body.classList.toggle("is-offline", !navigator.onLine); }
  window.addEventListener("online", function () { net(); toast("オンラインに戻りました"); });
  window.addEventListener("offline", net);
  net();

  /* =========================================================
   * PWA: service worker + install
   * ======================================================= */
  var offStatus = $("#offStatus"), offText = $("#offStatusText");
  function setOff(stateName, msg) {
    if (!offStatus) return;
    offStatus.dataset.state = stateName; offText.textContent = msg;
  }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadController = !!navigator.serviceWorker.controller;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg);
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          setOff("busy", "オフライン用に保存しています…");
          nw && nw.addEventListener("statechange", function () {
            if (nw.state === "installed") {
              if (navigator.serviceWorker.controller) promptUpdate(reg);
              else { setOff("ok", "保存が完了しました。オフラインでも表示できます。"); }
            }
          });
        });
        return navigator.serviceWorker.ready;
      }).then(function (reg) {
        // fonts loaded before the SW took over → hand them over for offline use
        var urls = performance.getEntriesByType("resource").map(function (r) { return r.name; })
          .filter(function (u) { return /fonts\.(googleapis|gstatic)\.com/.test(u); });
        if (reg.active && urls.length) reg.active.postMessage({ type: "cacheUrls", urls: urls });
        if (offStatus && offStatus.dataset.state !== "ok") setOff("ok", "保存済み — オフラインでも表示できます。");
      }).catch(function () {
        setOff("err", "保存に失敗しました。通信環境の良い場所で再読み込みしてください。");
      });
    });
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloading || !hadController) return; reloading = true; location.reload();
    });
  } else {
    setOff("err", "このブラウザではオフライン保存に対応していません。");
  }

  function promptUpdate(reg) {
    if (!toastEl) return;
    toastEl.innerHTML = 'サイトが新しくなりました <button type="button">更新</button>';
    toastEl.classList.add("is-on", "is-sticky");
    $("button", toastEl).addEventListener("click", function () {
      reg.waiting && reg.waiting.postMessage("skipWaiting");
    });
  }

  var deferred, installBtn = $("#installBtn");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) installBtn.addEventListener("click", function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; installBtn.hidden = true; });
  });
  window.addEventListener("appinstalled", function () { toast("ホーム画面に追加しました"); });
})();
