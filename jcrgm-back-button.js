/* ============================================================
   JCRGM — "← Back to Main Screen" button for portal tab pages
   ------------------------------------------------------------
   WHY:  The church main screen (index.html) opens many portal
         "tabs" (Membership, Prayer, Training, Library, ...).
         Some of those pages had no way back to the main screen.

   HOW TO USE (one line per tab page):
         Keep this file in the SAME folder as index.html, then
         add this single line just before the closing </body>
         tag of each portal page:

         <script src="jcrgm-back-button.js"></script>

   WHAT IT DOES:
         Adds a floating gold "← Back to Main Screen" pill at
         the top-left of the page (always visible, hidden in
         print). Tapping it returns to the main screen — using
         the browser Back button when the page was opened from
         index.html (so the main screen is restored exactly as
         it was), otherwise it opens index.html directly.
         Safe to include more than once: it only adds one button.
   ============================================================ */
(function () {
  var BTN_ID = 'jcrgmBackBtn';

  function goBackToMain() {
    var fromMain = false;
    try { fromMain = sessionStorage.getItem('jcrgm-from-index') === '1'; } catch (e) {}
    var ref = document.referrer || '';
    var refIsIndex = /(^|\/)index\.html?(\?|#|$)/.test(ref);
    if ((fromMain || refIsIndex) && window.history && window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'index.html';
    }
  }

  function addStyle() {
    if (document.getElementById('jcrgmBackStyle')) return;
    var style = document.createElement('style');
    style.id = 'jcrgmBackStyle';
    style.textContent =
      '.jcrgm-back-float{position:fixed;top:14px;left:14px;z-index:2147483647;' +
      'display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,#ffd700,#c9960a);' +
      'color:#241a02;font-weight:800;font-size:14px;text-decoration:none;border-radius:999px;' +
      'padding:10px 16px;box-shadow:0 10px 24px rgba(0,0,0,.45);' +
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.jcrgm-back-float:hover{filter:brightness(1.07)}' +
      '@media print{.jcrgm-back-float{display:none !important}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function addButton() {
    if (document.getElementById(BTN_ID)) return; /* already added — do not duplicate */
    addStyle();
    var btn = document.createElement('a');
    btn.id = BTN_ID;
    btn.className = 'jcrgm-back-float';
    btn.href = 'index.html';
    btn.setAttribute('aria-label', 'Back to main screen');
    btn.textContent = '← Back to Main Screen';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      goBackToMain();
    });
    (document.body || document.documentElement).appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addButton);
  } else {
    addButton();
  }
})();
