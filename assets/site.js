/* Zill E Rukh Mushtaq — site behaviour (v2) */
(function () {
  var header = document.querySelector('.site-header');
  var nav = document.getElementById('nav');
  var burger = document.querySelector('.burger');

  // header shadow on scroll
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  var setMenu = function (open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  };
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false); });
  }

  // reveal on scroll
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

/* gallery lightbox */
(function () {
  var lb = document.getElementById('lb'); if (!lb) return;
  var img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap');
  document.querySelectorAll('[data-full]').forEach(function (f) {
    f.addEventListener('click', function () {
      img.src = f.getAttribute('data-full'); img.alt = f.querySelector('img').alt;
      if (cap) cap.innerHTML = f.querySelector('figcaption') ? f.querySelector('figcaption').innerHTML.replace('<b>', '<span>').replace('</b>', '</span>') : '';
      lb.classList.add('open'); document.body.style.overflow = 'hidden';
    });
  });
  var close = function () { lb.classList.remove('open'); document.body.style.overflow = ''; img.src = ''; };
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'BUTTON') close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

/* old one-page links (e.g. /#booking) -> new pages */
(function () {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var map = { profile: '/about/', experience: '/about/#experience', publication: '/publications/', services: '/practice/',
    engagements: '/credentials/', credentials: '/credentials/', record: '/gallery/', gallery: '/gallery/', education: '/about/#education',
    memberships: '/credentials/#memberships', competencies: '/about/#expertise', booking: '/contact/', contact: '/contact/' };
  var h = location.hash.replace('#', ''); if (map[h]) location.replace(map[h]);
})();

/* session video: load YouTube only when the visitor presses play */
(function () {
  document.querySelectorAll('.video[data-yt]').forEach(function (v) {
    var b = v.querySelector('button'); if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = 'Dispute Resolution 2.0 — Day 01';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      v.innerHTML = ''; v.appendChild(f);
    });
  });
})();

/* home: rotating triangular prism of the three shields */
(function () {
  var fig = document.querySelector('.st-show'); if (!fig) return;
  var prism = fig.querySelector('.prism'), faces = fig.querySelectorAll('.face'),
      dots = fig.querySelectorAll('.st-dots button'), cap = fig.querySelector('.st-cap');
  var n = faces.length, step = 0, timer = null, paused = false;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(s) {
    step = s; var k = ((s % n) + n) % n;
    prism.style.setProperty('--r', (-s * 360 / n) + 'deg');
    for (var i = 0; i < n; i++) {
      faces[i].classList.toggle('on', i === k);
      if (i === k) dots[i].setAttribute('aria-current', 'true'); else dots[i].removeAttribute('aria-current');
    }
    if (cap) cap.innerHTML = faces[k].getAttribute('data-cap');
  }
  function play() { clearInterval(timer); if (!still) timer = setInterval(function () { if (!paused && !document.hidden) show(step + 1); }, 4500); }
  for (var i = 0; i < n; i++) (function (i) {
    dots[i].addEventListener('click', function () {
      var k = ((step % n) + n) % n, fwd = (i - k + n) % n;   // always turn forwards
      show(step + fwd); play();
    });
  })(i);
  fig.addEventListener('mouseenter', function () { paused = true; });
  fig.addEventListener('mouseleave', function () { paused = false; });
  show(0); play();
})();

/* ===== home motion set (Dec 2026) ===== */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. hero titles rotate one at a time
  var rot = document.querySelector('.titles.rot');
  if (rot && !still) {
    var li = rot.querySelectorAll('li'), k = 0;
    li[0].classList.add('on');
    setInterval(function () {
      if (document.hidden) return;
      var cur = li[k]; cur.classList.remove('on'); cur.classList.add('out');
      setTimeout(function () { cur.classList.remove('out'); }, 650);
      k = (k + 1) % li.length; li[k].classList.add('on');
    }, 3200);
  }

  // 3. practice tiles: tap to flip on touch screens (hover flips on desktop)
  document.querySelectorAll('.tiles .tile').forEach(function (t) {
    t.addEventListener('click', function (e) {
      if (canHover) return;
      if (!t.classList.contains('flipped')) {
        e.preventDefault();
        document.querySelectorAll('.tiles .tile.flipped').forEach(function (o) { o.classList.remove('flipped'); });
        t.classList.add('flipped');
      } else if (!e.target.closest('a')) { t.classList.remove('flipped'); }
    });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === t) t.classList.toggle('flipped'); });
  });

  // 4. engagement cards tilt toward the pointer
  if (canHover && !still) document.querySelectorAll('.egrid .ecard').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.classList.add('tilting');
      c.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-4px)';
    });
    c.addEventListener('mouseleave', function () { c.classList.remove('tilting'); c.style.transform = ''; });
  });

  // 5. gallery preview: one square at a time flips to its next photo
  var cells = Array.prototype.slice.call(document.querySelectorAll('.flipmosaic figure[data-pool]'));
  if (cells.length && !still) {
    var pools = cells.map(function (f) { return { f: f, list: JSON.parse(f.getAttribute('data-pool')), i: 0 }; });
    pools.forEach(function (p) { p.list.slice(1).forEach(function (it) { var im = new Image(); im.src = it[0]; }); });
    var order = [1, 3, 0, 2], o = 0;
    setInterval(function () {
      if (document.hidden) return;
      var p = pools[order[o % order.length] % pools.length]; o++;
      if (p.list.length < 2) return;
      p.i = (p.i + 1) % p.list.length;
      var it = p.list[p.i], img = p.f.querySelector('img'), cap = p.f.querySelector('figcaption b');
      img.classList.remove('back-in'); img.classList.add('turn'); if (cap) cap.classList.add('fade');
      setTimeout(function () {
        img.src = it[0]; img.alt = it[1]; img.style.objectPosition = it[2];
        img.style.transition = 'none'; img.style.transform = 'rotateY(-90deg)'; img.classList.remove('turn');
        void img.offsetWidth; img.style.transition = ''; img.classList.add('back-in'); img.style.transform = '';
        if (cap) { cap.textContent = it[1]; cap.classList.remove('fade'); }
      }, 400);
    }, 3000);
  }

  // 7. reading progress line
  var bar = document.createElement('div'); bar.className = 'readbar'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var tick = false;
  function upd() { tick = false; var h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  window.addEventListener('resize', upd); upd();
})();
