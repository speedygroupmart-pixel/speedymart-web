// Hero phone demo: a looping walk through ordering in the Speedy Mart app.
// Categories, search "To" -> Tomato (add), back to categories, search "Too"
// -> Toor Dal (add), cart, pick Home on a map, Cash on Delivery, rider on the
// way along real roads, delivered.
(function () {
  var root = document.getElementById('phoneDemo');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Products the search box knows about.
  var CATALOG = [
    { name: 'Tomato', size: '500 g', price: 30, cat: 'veg', color: '#e0412f' },
    { name: 'Toor Dal', size: '1 kg', price: 145, cat: 'staples', color: '#e8b23a' },
    { name: 'Tofu', size: '200 g', price: 90, cat: 'dairy', color: '#f3ead2' },
    { name: 'Toothpaste', size: '150 g', price: 99, cat: 'home', color: '#4aa3df' },
    { name: 'Tomato Ketchup', size: '500 g', price: 120, cat: 'snacks', color: '#c0392b' },
    { name: 'Carrot', size: '500 g', price: 35, cat: 'veg', color: '#f08a1c' },
    { name: 'Cabbage', size: '1 pc', price: 40, cat: 'veg', color: '#8fcf6a' },
    { name: 'Capsicum', size: '250 g', price: 45, cat: 'veg', color: '#2e9e4f' },
    { name: 'Cashews', size: '200 g', price: 210, cat: 'staples', color: '#e9cf9b' },
    { name: 'Cauliflower', size: '1 pc', price: 50, cat: 'veg', color: '#f1ecd9' },
  ];

  var $ = function (sel) { return root.querySelector(sel); };
  var scenes = root.querySelectorAll('.scene');
  var badge = $('.pd-badge');
  var input = $('[data-scene=search] .pd-search span');
  var list = $('.pd-results');
  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  function show(name) {
    scenes.forEach(function (s) { s.classList.toggle('on', s.dataset.scene === name); });
    root.dataset.step = name;
  }
  function tap(el) {
    if (!el) return;
    el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap');
  }
  function setBadge(n) {
    badge.textContent = n;
    badge.classList.toggle('show', n > 0);
    badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
  }
  function icon(p) {
    return '<i class="pd-ico">' + (window.pdIcon ? window.pdIcon(p.name) : '') + '</i>';
  }
  // Category tiles get their illustration from the class name (veg, dairy, ...).
  root.querySelectorAll('.pd-cat').forEach(function (c) {
    var key = c.className.replace('pd-cat', '').trim().split(' ')[0];
    var slot = c.querySelector('i');
    if (slot && window.pdIcon) { slot.removeAttribute('style'); slot.innerHTML = window.pdIcon(key); }
  });
  // Cart lines show the product picture too.
  root.querySelectorAll('[data-scene=cart] .pd-line[data-icon]').forEach(function (l) {
    l.querySelector('span').insertAdjacentHTML('afterbegin', '<i class="pd-ico sm">' + window.pdIcon(l.dataset.icon) + '</i>');
  });
  // Show matches for what is typed so far, like the app's search.
  function results(q) {
    var hits = q ? CATALOG.filter(function (p) { return p.name.toLowerCase().indexOf(q.toLowerCase()) === 0; }) : [];
    list.innerHTML = hits.slice(0, 4).map(function (p) {
      return '<div class="pd-row" data-name="' + esc(p.name) + '">' + icon(p) +
        '<div><b>' + esc(p.name) + '</b><small>' + esc(p.size) + '</small><strong>&#8377;' + p.price + '</strong></div>' +
        '<span class="pd-add">ADD<i><b>&minus;</b>1<b>+</b></i></span></div>';
    }).join('');
    list.querySelectorAll('.pd-row').forEach(function (r, i) {
      r.style.animationDelay = i * 40 + 'ms';
    });
  }
  // Type a word into the search box one letter at a time.
  function type(word, start) {
    later(start - 1, function () { input.textContent = ''; results(''); });
    word.split('').forEach(function (ch, i) {
      later(start + i * 260, function () { input.textContent += ch; results(input.textContent); });
    });
    return start + word.length * 260;
  }
  function addRow(name, at, count) {
    later(at, function () {
      var row = list.querySelector('.pd-row[data-name="' + name + '"]');
      if (!row) return;
      row.classList.add('pick');
      var add = row.querySelector('.pd-add');
      tap(add);
      setTimeout(function () { add.classList.add('added'); setBadge(count); }, 220);
    });
  }
  function openSearch(at, catSel) {
    later(at, function () { show('home'); });
    later(at + 900, function () { tap($(catSel)); });
    later(at + 1300, function () { tap($('[data-scene=home] .pd-search-fake')); });
    later(at + 1600, function () { show('search'); });
  }

  function run() {
    timers.forEach(clearTimeout); timers = [];
    root.querySelectorAll('.added,.go,.done,.show').forEach(function (el) { el.classList.remove('added', 'go', 'done', 'show'); });
    setBadge(0); badge.classList.remove('show');
    input.textContent = ''; results('');

    show('splash');
    // Categories, then search "To" -> "Tom" -> Tomato.
    openSearch(1500, '.pd-cat.veg');
    var t = type('Tom', 3400);
    addRow('Tomato', t + 500, 1);
    // Back to categories, then search "To" -> "Too" -> Toor Dal.
    openSearch(t + 1500, '.pd-cat.staples');
    var t2 = type('Too', t + 3400);
    addRow('Toor Dal', t2 + 500, 2);
    // Cart.
    var c = t2 + 1500;
    later(c, function () { tap($('.pd-cart')); });
    later(c + 300, function () { show('cart'); });
    later(c + 1700, function () { tap($('[data-scene=cart] .pd-btn')); });
    // Address on the map.
    later(c + 2000, function () { show('address'); });
    later(c + 2400, function () { $('[data-scene=address]').classList.add('go'); });
    later(c + 3300, function () { $('.pd-home-card').classList.add('show'); });
    later(c + 4300, function () { tap($('[data-scene=address] .pd-btn')); });
    // Payment: Cash on Delivery.
    later(c + 4600, function () { show('pay'); });
    later(c + 5300, function () { tap($('.pd-opt.cod')); $('.pd-opt.cod').classList.add('done'); });
    later(c + 6400, function () { tap($('[data-scene=pay] .pd-btn')); });
    // Tracking: rider follows the roads to Home.
    later(c + 6700, function () {
      show('track');
      $('[data-scene=track]').classList.add('go');
      var m = root.querySelector('#pdRide');
      if (m && m.beginElement) m.beginElement();
    });
    // Delivered.
    later(c + 10600, function () { show('done'); $('[data-scene=done]').classList.add('go'); });
    later(c + 13600, run);
  }

  if (reduce) {
    setBadge(2);
    show('done');
    $('[data-scene=done]').classList.add('go');
    return;
  }
  // Only animate while the phone is on screen and the tab is visible.
  var running = false;
  function start() { if (!running) { running = true; run(); } }
  function stop() { if (running) { running = false; timers.forEach(clearTimeout); timers = []; } }
  var onScreen = false;
  new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    onScreen && !document.hidden ? start() : stop();
  }).observe(root);
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : onScreen && start();
  });
})();
