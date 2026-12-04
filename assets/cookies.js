// Cookie notice. The site sets no tracking cookies; this records the visitor's
// choice in the browser and sends an anonymous accepted/declined count.
(function () {
  var KEY = 'cookieChoice';
  try { if (localStorage.getItem(KEY)) return; } catch (e) { /* storage blocked: show the banner */ }

  var css = document.createElement('style');
  css.textContent =
    '.cookie-bar{position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:720px;margin:0 auto;' +
    'background:#14161f;color:#f5efe3;border:1px solid #262838;border-radius:14px;padding:16px;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:14px;align-items:center;flex-wrap:wrap;' +
    'font:14px/1.5 Inter,system-ui,sans-serif;animation:cookieUp .4s ease both}' +
    '.cookie-bar p{margin:0;flex:1 1 280px}.cookie-bar a{color:#e0bb5e}' +
    '.cookie-bar .cb{display:flex;gap:8px}.cookie-bar button{font:600 14px Inter,system-ui,sans-serif;border-radius:10px;' +
    'padding:9px 16px;cursor:pointer;border:1px solid #d4a537}' +
    '.cookie-bar .acc{background:#d4a537;color:#14161f}.cookie-bar .dec{background:transparent;color:#f5efe3;border-color:#262838}' +
    '@keyframes cookieUp{from{opacity:0;transform:translateY(20px)}}' +
    '@media (prefers-reduced-motion:reduce){.cookie-bar{animation:none}}';
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.className = 'cookie-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Cookie notice');
  var policy = (location.pathname.indexOf('privacy-policy') >= 0 ? '' : '/privacy-policy') + '#cookies';
  bar.innerHTML =
    '<p>We do not use tracking or advertising cookies. We only store your choice here and load our fonts from Google. ' +
    '<a href="' + policy + '">Learn more</a></p>' +
    '<div class="cb"><button class="dec" type="button">Decline</button><button class="acc" type="button">Accept</button></div>';

  function choose(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    bar.remove();
    var C = window.SPEEDY_CONFIG;
    if (!C) return;
    fetch(C.supabaseUrl + '/rest/v1/rpc/record_cookie_consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey },
      body: JSON.stringify({ choice: choice }),
      keepalive: true,
    }).catch(function () {});
  }
  bar.querySelector('.acc').onclick = function () { choose('accepted'); };
  bar.querySelector('.dec').onclick = function () { choose('declined'); };
  document.body.appendChild(bar);
})();
