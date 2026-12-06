/* sync view: keeps the page in step with the server after a dropped connection.
   The browser talks to the app over one live connection, which a tunnel, a proxy, a sleeping laptop or a background
   tab can cut. Streamlit reconnects on its own but does not redraw what it missed, so the page could sit on the old
   turn, or go blank, while the server had already moved on; only a browser refresh brought it back.

   Two layers:
   1. In this (invisible) frame: once the connection is back, ask for one fresh run, so a page that is stale but
      still drawn catches up. Same when the tab returns from the background after a while.
   2. In the host page itself (installed once, so it survives this frame being wiped with the rest of the page):
      if the page is still blank a few seconds after the connection came back, or has sat blank and idle for a
      long while, reload it once. The game is resumed from the address bar (?s=) and the sign-in cookie, so this is
      exactly the refresh a player would otherwise have to do by hand. At most one reload every 30 s.
   No network requests of its own: it only posts a component value or reloads the same address. */
(function () {
  var CA = window.CA = window.CA || {}; CA.views = CA.views || {};
  var S = { rev: null, api: null, started: false, wasDown: false, upSince: 0, hiddenAt: 0, last: 0, resyncs: [] };

  function parentDoc() { try { return window.parent.document; } catch (e) { return null; } }
  function connectionDown(d) {
    if (!d) return false;
    var w = d.querySelector('[data-testid="stStatusWidget"]');
    if (w && /connect/i.test(w.textContent || '')) return true;   // "Connecting", "Connection error", "Reconnecting"
    var dlg = d.querySelector('[role="dialog"]');
    return !!(dlg && /connection/i.test(dlg.textContent || ''));
  }
  function resync(why) {
    var now = Date.now();
    if (!S.api || now - S.last < 3000) return;                 // at most one fresh run every 3 s
    S.last = now; S.resyncs.push([why, Math.round(performance.now())]);
    S.api.setValue({ type: 'resync', why: why, nonce: now });
  }
  function tick() {
    var down = connectionDown(parentDoc()), now = Date.now();
    if (down) { S.wasDown = true; S.upSince = 0; }
    else if (S.wasDown) {
      if (!S.upSince) S.upSince = now;
      else if (now - S.upSince > 1200) { S.wasDown = false; S.upSince = 0; resync('reconnected'); }
    }
  }
  function onVis() {
    var d = parentDoc() || document;
    if (d.hidden) { S.hiddenAt = Date.now(); return; }
    if (S.hiddenAt && Date.now() - S.hiddenAt > 15000) resync('tab visible again');
    S.hiddenAt = 0;
  }

  // ---- layer 2: a watchdog in the host page (its own realm, so it outlives this frame)
  var WATCH = "(" + function () {
    if (window.__caWatch) return; window.__caWatch = { downAt: 0, upAt: 0, blankSince: 0, reloads: 0 };
    var W = window.__caWatch, d = document;
    function down() {
      var w = d.querySelector('[data-testid="stStatusWidget"]');
      if (w && /connect/i.test(w.textContent || '')) return true;
      var g = d.querySelector('[role="dialog"]'); return !!(g && /connection/i.test(g.textContent || ''));
    }
    function running() { var w = d.querySelector('[data-testid="stStatusWidget"]'); return !!(w && /running|stop/i.test(w.textContent || '')); }
    function blank() {                       // nothing but the classification banner: no game, no landing, no gate
      var m = d.querySelector('[data-testid="stMain"]'); if (!m) return false;
      if (d.querySelector('input[type="password"]')) return false;
      var big = [].some.call(d.querySelectorAll('iframe'), function (f) { return f.getBoundingClientRect().height > 50; });
      return !big && (m.innerText || '').trim().length < 120;
    }
    function reload(why) {
      var k = 'caReloadAt', last = +(sessionStorage.getItem(k) || 0);
      if (Date.now() - last < 30000) return;                     // never loop
      sessionStorage.setItem(k, String(Date.now())); W.reloads++; W.why = why;
      window.location.reload();
    }
    setInterval(function () {
      var now = Date.now();
      if (down()) { W.downAt = now; W.upAt = 0; W.blankSince = 0; return; }
      if (W.downAt && !W.upAt) W.upAt = now;
      var b = blank() && !running();
      W.blankSince = b ? (W.blankSince || now) : 0;
      if (b && W.upAt && now - W.upAt > 5000 && now - W.blankSince > 4000) reload('blank after reconnect');
      else if (b && now - W.blankSince > 20000) reload('blank and idle');
    }, 500);
  } + ")();";
  function installWatch() {
    var d = parentDoc(); if (!d || !d.head) return;
    try {
      if (d.defaultView && d.defaultView.__caWatch) return;
      var s = d.createElement('script'); s.textContent = WATCH; d.head.appendChild(s);
    } catch (e) { /* host not reachable: layer 1 still works */ }
  }

  function start() {
    if (S.started) return; S.started = true;
    installWatch();
    setInterval(tick, 400);
    document.addEventListener('visibilitychange', onVis);
    try { window.parent.document.addEventListener('visibilitychange', onVis); } catch (e) { /* cross-origin host */ }
  }

  CA.views.sync = {
    render: function (root, p, api) {
      S.rev = p.rev; S.api = api;
      api.setHeight(0);
      start();
    }
  };
  CA.test = CA.test || {};
  CA.test.sync = {
    state: function () { return { active: S.started, rev: S.rev, wasDown: S.wasDown, resyncs: S.resyncs.slice() }; },
    simulate: function (why) { S.last = 0; resync(why || 'test'); }
  };
})();
