/* Foundouble — site behaviour. No dependencies. */
(function () {
  'use strict';
  var site = document.querySelector('.site');
  if (!site) return;
  var root = document.documentElement;
  var scenes = Array.prototype.slice.call(site.querySelectorAll('.scene'));
  var N = scenes.length;
  var stage = site.querySelector('.stage');
  var ticks = Array.prototype.slice.call(site.querySelectorAll('.ticks i'));
  var navLinks = Array.prototype.slice.call(site.querySelectorAll('.navlinks a'));
  var whereNo = document.getElementById('where-no');
  var whereName = document.getElementById('where-name');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrow = window.matchMedia('(max-width: 760px)');
  var current = -1;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- background stage: one layer per scene, images loaded only near the current scene ---------- */
  var canvas = stage.querySelector('.motif');
  var layers = scenes.map(function (s) {
    var d = document.createElement('div');
    d.className = 'layer ' + (s.classList.contains('l') ? 'l' : 'd');
    d.setAttribute('data-on', 'false');
    d.innerHTML = '<img alt="" decoding="async"><span class="tint"></span>';
    stage.insertBefore(d, canvas);
    return d;
  });
  function load(i) {
    if (i < 0 || i >= N) return;
    var img = layers[i].firstChild;
    var src = scenes[i].getAttribute(narrow.matches ? 'data-m' : 'data-d');
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  }


  /* ---------- moving figures: a few scenes carry a line drawing tied to what they say ---------- */
  var ctx = canvas.getContext('2d');
  var raf = 0, fig = '', figStart = 0, ink = '244,242,238', W = 0, H = 0, small = false;
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight; small = W < 760;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seg(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function dot(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  // each figure loops: draw in, hold, fade out
  function cycle(t, len) { var p = (t % len) / len; return { p: p, out: p > 0.88 ? 1 - (p - 0.88) / 0.12 : 1 }; }
  function branch(x, y, ang, len, d, g) {
    var k = clamp(g - d);
    if (d >= 7 || k <= 0) return;
    var x2 = x + Math.cos(ang) * len * k, y2 = y + Math.sin(ang) * len * k;
    seg(x, y, x2, y2);
    if (k >= 1) { dot(x2, y2, 2); branch(x2, y2, ang - 0.38, len * 0.74, d + 1, g); branch(x2, y2, ang + 0.38, len * 0.74, d + 1, g); }
  }
  var rnd = []; for (var q = 0, sd = 7; q < 120; q++) { sd = (sd * 16807) % 2147483647; rnd.push(sd / 2147483647); }
  var figures = {
    // one becomes two becomes four: the company that makes the next ones possible
    tree: function (t, a) {
      var c = cycle(t, 18); ctx.globalAlpha = a * c.out;
      branch(small ? W * 0.5 : W * 0.76, H * (small ? 0.99 : 0.95), -1.5708, H * (small ? 0.16 : 0.2), 0, clamp(c.p / 0.6) * 7);
    },
    // experience compounds: every ring is wider than the one before by the same ratio
    rings: function (t, a) {
      var c = cycle(t, 16), n = 8, g = clamp(c.p / 0.7) * n, cx = small ? W * 0.5 : W * 0.78, cy = H * (small ? 0.72 : 0.5);
      for (var i = 0; i < n; i++) {
        var k = ease(g - i); if (k <= 0) break;
        ctx.globalAlpha = a * c.out * k;
        ctx.beginPath(); ctx.arc(cx, cy, H * (small ? 0.022 : 0.034) * Math.pow(1.42, i) * (0.86 + 0.14 * k), 0, 6.2832); ctx.stroke();
      }
      ctx.globalAlpha = a * c.out; dot(cx, cy, 2.5);
    },
    // one line from 2015 through four chapters
    path: function (t, a) {
      var c = cycle(t, 16), g = ease(c.p / 0.7), marks = [0.1, 0.36, 0.62, 0.9];
      var px = function (u) { return W * (0.06 + 0.9 * u); };
      var py = function (u) { return H * ((small ? 0.9 : 0.86) - (small ? 0.16 : 0.5) * u) + Math.sin(u * 7.2) * H * (small ? 0.025 : 0.06); };
      ctx.globalAlpha = a * c.out; ctx.beginPath();
      for (var u = 0; u <= g; u += 0.005) { if (u === 0) ctx.moveTo(px(u), py(u)); else ctx.lineTo(px(u), py(u)); }
      ctx.stroke();
      marks.forEach(function (m) { if (g >= m) dot(px(m), py(m), 3.5); });
    },
    // founders × Foundouble: two circles that keep meeting
    pair: function (t, a) {
      var R = H * (small ? 0.07 : 0.13), cx = small ? W * 0.62 : W * 0.8, cy = H * (small ? 0.09 : 0.2);
      var d = R * (0.5 + 0.7 * (0.5 + 0.5 * Math.cos(t * 0.5)));
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(cx - d, cy, R, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + d, cy, R, 0, 6.2832); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(cx - d, cy, R, 0, 6.2832); ctx.clip();
      ctx.globalAlpha = a * 0.3; ctx.beginPath(); ctx.arc(cx + d, cy, R, 0, 6.2832); ctx.fill(); ctx.restore();
    },
    // the next ten years: change gathering speed
    streaks: function (t, a) {
      var c = cycle(t, 12), v = 0.12 + c.p * c.p * 2.4, travel = 12 * (0.12 * c.p + 0.8 * c.p * c.p * c.p), n = small ? 22 : 40;
      ctx.globalAlpha = a * c.out * ease(c.p / 0.08);
      for (var i = 0; i < n; i++) {
        var sp = 0.4 + rnd[i] * 0.9, L = 18 + v * sp * (small ? 70 : 150);
        var x = ((rnd[i + 40] * (W + L)) + travel * sp * W * 0.35) % (W + L) - L, y = H * (0.06 + 0.88 * rnd[i + 80]);
        seg(x, y, x + L, y);
      }
    }
  };
  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    if (!fig) { raf = 0; return; }
    var t = (now - figStart) / 1000;
    var a = (ink === '14,14,13' ? 0.24 : 0.3) * (small ? 0.6 : 1) * ease(t / 1.4);
    ctx.strokeStyle = ctx.fillStyle = 'rgb(' + ink + ')'; ctx.lineWidth = 1;
    figures[fig](t, a);
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function figure(scene) {
    var name = scene ? scene.getAttribute('data-motif') || '' : '';
    if (!figures[name]) name = '';
    fig = name; figStart = performance.now();
    if (scene) ink = scene.classList.contains('l') ? '14,14,13' : '244,242,238';
    if (name) { fit(); if (!raf) raf = requestAnimationFrame(frame); }
    else if (ctx) ctx.clearRect(0, 0, W, H);
  }
  window.addEventListener('resize', function () { if (fig) fit(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (fig && !raf) raf = requestAnimationFrame(frame);
  });

  /* ---------- which scene is on screen ---------- */
  function geom() {
    var vh = window.innerHeight, pos = window.scrollY;
    var tops = [], heights = [], idx = 0;
    scenes.forEach(function (s, i) {
      var t = s.getBoundingClientRect().top + pos;
      tops.push(t); heights.push(s.offsetHeight);
      if (t <= pos + vh * 0.5) idx = i;
    });
    return { vh: vh, pos: pos, tops: tops, heights: heights, idx: idx };
  }
  function label() {
    if (current < 0 || !whereName) return;
    whereNo.textContent = pad(current + 1) + ' / ' + N;
    whereName.textContent = scenes[current].getAttribute('data-name') || '';
  }
  function activate(i) {
    if (i === current) return;
    current = i;
    var on = site.getAttribute('data-motion') === 'on';
    scenes.forEach(function (s, k) { s.setAttribute('data-on', String(!on || k === i)); });
    layers.forEach(function (l, k) { l.setAttribute('data-on', String(on && k === i)); });
    ticks.forEach(function (t, k) { t.setAttribute('data-on', String(k === i)); });
    var g = scenes[i].getAttribute('data-group');
    navLinks.forEach(function (a) {
      if (a.getAttribute('data-group') === g) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (prevBtn) prevBtn.disabled = i === 0;
    if (nextBtn) nextBtn.disabled = i === N - 1;
    if (on) { load(i); load(i + 1); load(i - 1); }
    figure(on ? scenes[i] : null);
    if (typeof tabClock === 'function') tabClock(scenes[i] === journeyScene);
    label();
  }
  function measure() { activate(geom().idx); }
  function setMotion() {
    var on = !reduce.matches;
    site.setAttribute('data-motion', on ? 'on' : 'off');
    root.classList.toggle('paged', on);
    current = -1;
    measure();
  }

  /* ---------- one scene per gesture ---------- */
  var lockUntil = 0, acc = 0, lastT = 0, lastAbs = 0, nativeT = 0, tail = false;
  function go(n) {
    var g = geom();
    var i = Math.max(0, Math.min(N - 1, n));
    if (i === g.idx && Math.abs(g.tops[i] - g.pos) < 2) return;
    lockUntil = Date.now() + 850;
    tail = true;
    window.scrollTo({ top: g.tops[i], behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function onWheel(e) {
    if (site.getAttribute('data-motion') !== 'on' || menuOpen()) return;
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.target.closest && e.target.closest('textarea')) return;
    var g = geom();
    var now = Date.now(), dy = e.deltaY, abs = Math.abs(dy);
    var gap = now - lastT, prevAbs = lastAbs;
    lastT = now; lastAbs = abs;
    if (now < lockUntil) { e.preventDefault(); return; }
    if (tail) {
      // the momentum of the push that just turned the page: ignore until it stops or a new, stronger push begins
      if (gap < 120 && abs <= prevAbs + 2) { e.preventDefault(); return; }
      tail = false;
    }
    var top = g.tops[g.idx], bottom = top + g.heights[g.idx];
    // a scene taller than the screen is read to its edge first, then needs a fresh push
    if ((dy > 0 && bottom > g.pos + g.vh + 4) || (dy < 0 && top < g.pos - 4)) { nativeT = now; return; }
    e.preventDefault();
    if (now - nativeT < 220) { nativeT = now; return; }
    if (gap > 200) acc = 0;
    acc += dy;
    if (Math.abs(acc) < 24) return;
    var dir = acc > 0 ? 1 : -1;
    acc = 0;
    go(g.idx + dir);
  }
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  if (prevBtn) prevBtn.addEventListener('click', function () { go(current - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { go(current + 1); });
  var onMq = function () { setMotion(); };
  if (reduce.addEventListener) { reduce.addEventListener('change', onMq); narrow.addEventListener('change', function () { if (current >= 0) { load(current); load(current + 1); load(current - 1); } }); }

  /* ---------- mobile menu ---------- */
  var burger = site.querySelector('.burger');
  var menu = document.getElementById('menu');
  function menuOpen() { return menu && !menu.hidden; }
  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    root.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menuOpen()); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); } });

  /* ---------- portfolio tiles: hover on desktop, tap to open on touch ---------- */
  var tiles = Array.prototype.slice.call(site.querySelectorAll('.tile'));
  tiles.forEach(function (t) {
    t.addEventListener('click', function () {
      var open = t.getAttribute('aria-expanded') === 'true';
      tiles.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
      t.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- chapter 02: three parts that take turns every 5 seconds; choosing one holds it ---------- */
  var cols = site.querySelector('.cols3');
  var tabsBox = site.querySelector('.tabs');
  var tabBtns = Array.prototype.slice.call(site.querySelectorAll('.tabs button'));
  var journeyScene = cols ? cols.closest('.scene') : null;
  var tabTimer = 0, tabAuto = true, tabNow = 0;
  function showTab(n) {
    tabNow = (n + tabBtns.length) % tabBtns.length;
    cols.setAttribute('data-tab', String(tabNow));
    tabBtns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === tabNow)); });
  }
  function tabClock(run) {
    clearInterval(tabTimer); tabTimer = 0;
    var go = run && tabAuto && !reduce.matches && !document.hidden;
    if (tabsBox) tabsBox.setAttribute('data-auto', String(go));
    if (go) tabTimer = setInterval(function () { showTab(tabNow + 1); }, 5000);
  }
  tabBtns.forEach(function (b, k) {
    b.addEventListener('click', function () {
      // choosing a part holds it; choosing the held part again lets them take turns again
      tabAuto = !tabAuto && k === tabNow;
      showTab(k);
      tabClock(true);
    });
  });
  document.addEventListener('visibilitychange', function () { tabClock(journeyScene && scenes[current] === journeyScene); });

  /* ---------- contact form ---------- */
  var form = document.getElementById('contact-form');
  var who = document.getElementById('who');
  var done = document.getElementById('form-done');
  var msg = document.getElementById('form-msg');
  var openBtn = document.getElementById('open-form');
  var cta = site.querySelector('.cta');
  function showForm(state) { // 'who' | 'form' | 'done'
    who.hidden = state !== 'who';
    form.hidden = state !== 'form';
    done.hidden = state !== 'done';
    if (cta) cta.hidden = state !== 'who';
    if (state === 'form') form.elements.name.focus({ preventScroll: true });
  }
  function say(text) {
    msg.textContent = text;
    msg.hidden = false;
  }
  if (form) {
    openBtn.addEventListener('click', function () { showForm('form'); });
    document.getElementById('close-form').addEventListener('click', function () { showForm('who'); openBtn.focus(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.hidden = true;
      var f = form.elements, bad = null;
      [f.name, f.email, f.message].forEach(function (el) {
        var ok = el.value.trim() !== '' && el.checkValidity();
        el.setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = el;
      });
      if (bad) {
        say(form.getAttribute(bad === f.email && f.email.value.trim() !== '' ? 'data-err-email' : 'data-err-empty'));
        bad.focus();
        return;
      }
      if (f.botcheck.checked) { showForm('done'); return; }
      var key = site.getAttribute('data-form-key');
      var email = site.getAttribute('data-email');
      var data = { name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim() };
      if (!key) {
        // No form service configured yet: hand the message to the visitor's mail app instead.
        location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('[Foundouble] ' + data.name) +
          '&body=' + encodeURIComponent(data.message + '\n\n' + data.name + '\n' + data.email);
        return;
      }
      var failText = (form.getAttribute('data-err-send') || '').replace('(이메일)', email);
      var send = form.querySelector('[type="submit"]');
      send.disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: '[Foundouble] ' + data.name, from_name: 'foundouble.com', name: data.name, email: data.email, message: data.message })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.success }; }); })
        .then(function (r) {
          if (r.ok) { form.reset(); showForm('done'); }
          else say(failText);
        })
        .catch(function () { say(failText); })
        .then(function () { send.disabled = false; });
    });
  }

  /* ---------- start: always at the first scene unless the address names a section ---------- */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  function toTop() { if (!location.hash) window.scrollTo(0, 0); }
  toTop();
  window.addEventListener('pageshow', function () { toTop(); measure(); });
  setMotion();
  window.addEventListener('load', measure);
})();
