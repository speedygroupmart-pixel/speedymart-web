// Shared links (speedymart.in/track/<id>, /p/<id>): open the Speedy Mart app when it is installed,
// otherwise its store page (Play Store on Android, App Store on iPhone). The app turns the path into
// the right screen (src/app/+native-intent.tsx in the app). Needs /assets/config.js first.
// On GitHub Pages (no rewrites) these links are served by 404.html; on Vercel, vercel.json rewrites
// them to track/index.html and p/index.html. Sets window.SPEEDY_SHARED_LINK for the page.
//
// Android: an intent link: Chrome (and apps that open links in it, such as WhatsApp) open the app
// when it is installed and the Play Store page when it isn't.
// iPhone: tries the app's own link; if the page is still showing a moment later, the app isn't
// installed, so it goes to the App Store. (Universal Links would skip this guess; they need the
// Apple team ID and a new app build.)
(function () {
  var C = window.SPEEDY_CONFIG || {};
  var PACKAGE = 'com.speedygroup.speedymart';
  var SCHEME = 'speedygroups';
  var ua = navigator.userAgent;
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var playUrl = C.playStoreUrl || 'https://play.google.com/store/apps/details?id=' + PACKAGE;
  var appStoreUrl = C.appStoreUrl || '';

  var path = location.pathname.replace(/^\/+|\/+$/g, '');
  // Only a shared link (track/<id> or p/<id>) opens the app; /track or /p on their own don't.
  var shared = /^(track|p)\/[^/]+$/.exec(path);
  if (!shared) return;
  window.SPEEDY_SHARED_LINK = { kind: shared[1], path: path };
  var appUrl = SCHEME + '://' + path;
  var intentUrl = 'intent://' + path + '#Intent;scheme=' + SCHEME + ';package=' + PACKAGE +
    ';S.browser_fallback_url=' + encodeURIComponent(playUrl) + ';end';

  function openApp(auto) {
    if (isAndroid) {
      location.href = intentUrl;
      return;
    }
    if (!isIOS) return;
    // The app opening (or iOS asking "Open in Speedy Mart?") hides or blurs the page: then stay.
    var left = false;
    var leave = function () { left = true; };
    document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); });
    window.addEventListener('pagehide', leave);
    window.addEventListener('blur', leave);
    location.href = appUrl;
    if (appStoreUrl) {
      setTimeout(function () {
        if (!left && !document.hidden) location.href = appStoreUrl;
      }, auto ? 2500 : 1500);
    }
  }

  function setStore(el, url, soonText) {
    if (!el) return;
    if (url) el.href = url;
    else { el.removeAttribute('href'); el.classList.add('soon'); el.textContent = soonText; }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var open = document.getElementById('open-app');
    if (open) {
      open.href = isAndroid ? intentUrl : appUrl;
      open.addEventListener('click', function (e) { e.preventDefault(); openApp(false); });
      if (!isAndroid && !isIOS) open.hidden = true; // A computer can't open the phone app.
    }
    setStore(document.getElementById('get-play'), playUrl, 'Coming soon on Google Play');
    setStore(document.getElementById('get-ios'), appStoreUrl, 'Coming soon on the App Store');
    // On a phone show only its own store.
    if (isAndroid) { var i = document.getElementById('get-ios'); if (i) i.hidden = true; }
    if (isIOS) { var p = document.getElementById('get-play'); if (p) p.hidden = true; }
    if (isAndroid || isIOS) openApp(true);
  });
})();
