/* ============================================================
   JCRGM UPDATE CHECKER — add to every HTML page:
   <script src="./update-check.js" defer></script>
   ------------------------------------------------------------
   - Registers the service worker with updateViaCache: 'none'
   - Polls ./version.json (no-store); when a new build is deployed
     it shows a small "Update ready — Refresh" banner
   - Reloads once when the new service worker takes control
   - Old-Safari friendly (no optional chaining / modern syntax)
   ============================================================ */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;

  var VERSION_URL = './version.json';
  var SW_URL = './service-worker.js';
  var SEEN_KEY = 'jcrgm_seen_build';
  var CLAIM_KEY = 'jcrgm_sw_first_claim';
  var checking = false;
  var bannerShown = false;
  var reloading = false;

  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function reloadFresh() {
    if (reloading) return;
    reloading = true;
    var q = '?jcrgm_refresh=' + Date.now();
    location.replace(location.pathname + q + (location.hash || ''));
  }

  function showBanner(build) {
    if (bannerShown) return;
    bannerShown = true;
    var el = document.createElement('div');
    el.id = 'jcrgm-update-banner';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);' +
      'z-index:2147483647;display:flex;align-items:center;gap:12px;max-width:92vw;' +
      'padding:12px 16px;border-radius:12px;background:#102a58;color:#fff;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.28);font:14px/1.4 system-ui,sans-serif';
    var span = document.createElement('span');
    span.textContent = 'JCRGM update ready (' + build + ').';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Refresh now';
    btn.style.cssText = 'border:0;border-radius:8px;padding:8px 12px;background:#e6c15a;' +
      'color:#102a58;font-weight:700;cursor:pointer;white-space:nowrap';
    btn.onclick = function () {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        else if (reg && reg.active) reg.active.postMessage({ type: 'CHECK_VERSION' });
        setTimeout(reloadFresh, 450);
      }).catch(reloadFresh);
    };
    el.appendChild(span);
    el.appendChild(btn);
    (document.body || document.documentElement).appendChild(el);
  }

  function checkVersion() {
    if (checking) return Promise.resolve();
    checking = true;
    return fetch(VERSION_URL + '?ts=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        checking = false;
        var v = d && d.version ? String(d.version) : '';
        if (!v) return;
        var seen = ssGet(SEEN_KEY);
        if (!seen) { ssSet(SEEN_KEY, v); return; }
        if (v !== seen) {
          ssSet(SEEN_KEY, v);
          showBanner(v);
          navigator.serviceWorker.getRegistration().then(function (reg) {
            if (reg) reg.update().catch(function () {});
          }).catch(function () {});
        }
      }).catch(function () { checking = false; });
  }

  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'NEW_BUILD') {
      showBanner(e.data.version || 'new');
      checkVersion();
    }
  });

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    /* First claim on an already-open page: don't bounce the user. */
    if (!ssGet(CLAIM_KEY)) { ssSet(CLAIM_KEY, '1'); return; }
    reloadFresh();
  });

  navigator.serviceWorker.register(SW_URL, { scope: './', updateViaCache: 'none' })
    .then(function (reg) {
      setInterval(function () { reg.update().catch(function () {}); }, 60000);
      checkVersion();
    }).catch(function () { checkVersion(); });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) checkVersion();
  });
  window.addEventListener('focus', checkVersion);
  setInterval(checkVersion, 60000);
}());
