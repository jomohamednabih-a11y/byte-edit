(function () {
  'use strict';
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // add-to-cart confirmation
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.add-to-cart-btn, .pd-buy');
    var i = b && b.querySelector('i');
    if (!i || b.classList.contains('bt-added')) return;
    b.classList.add('bt-added'); i.classList.replace('fa-cart-plus', 'fa-check');
    setTimeout(function () { b.classList.remove('bt-added'); i.classList.replace('fa-check', 'fa-cart-plus'); }, 1300);
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  var up = 'translateY(44px)';
  // [selector, starting transform]; the first match wins
  var styles = [
    ['#productsGrid .product-card, main a.group, .pd-similar a', 'translateY(48px) scale(.96)'],
    ['#services .product-card, .service-card, .sector-card', 'translateY(56px) scale(.95)'],
    ['#brands .brand-card', 'scale(.85)'],
    ['#byte-about .reveal, #byte-about .grid > *', up],
    ['#contact .scroll-reveal:first-child', 'translateX(56px)'],
    ['#contact .scroll-reveal', 'translateX(-56px)'],
    ['.pd-table tr, .pd-uses li', 'translateX(32px)'],
    ['#brands .scroll-reveal.grid', null],
    ['.scroll-reveal, .reveal, section h2, main h1:not(.pd h1), .pd-block > p, footer .grid > *', up]
  ];

  function show(el, order) {
    if (!el.classList.contains('bt-wait')) return;
    io.unobserve(el);
    el.classList.remove('bt-wait');
    el.animate([{ opacity: 0, transform: el.btFrom }, { opacity: 1, transform: 'none' }],
      { duration: 900, delay: Math.min(order, 6) * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  var io = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (e) { if (e.isIntersecting) show(e.target, order++); });
  }, { rootMargin: '0px 0px -6% 0px' });

  // only content still below the screen is hidden, so nothing visible ever blinks
  function scan() {
    styles.forEach(function (s) {
      $$(s[0]).forEach(function (el) {
        if (el.btSeen || el.closest('#home, header, #cartPanel')) return;
        el.btSeen = true;
        if (!s[1] || el.getBoundingClientRect().top < innerHeight) return;
        el.btFrom = s[1];
        el.classList.remove('product-card-enter');
        el.classList.add('bt-wait');
        io.observe(el);
      });
    });
  }

  // safety net for fast scrolls, anchor jumps, resizing and the back button
  var timer;
  function sweep() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var n = 0;
      $$('.bt-wait').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) show(el, n++);
      });
    }, 160);
  }
  ['scroll', 'resize', 'hashchange', 'pageshow'].forEach(function (t) { addEventListener(t, sweep, { passive: true }); });
  addEventListener('beforeprint', function () { $$('.bt-wait').forEach(function (el) { el.classList.remove('bt-wait'); }); });

  scan(); sweep();
  var grid = document.getElementById('productsGrid');
  if (grid) new MutationObserver(function () { scan(); sweep(); }).observe(grid, { childList: true });
})();
