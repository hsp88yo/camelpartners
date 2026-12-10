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

  /* ---------- language ---------- */
  function setLang(lang, save) {
    lang = lang === 'en' ? 'en' : 'ko';
    site.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    Array.prototype.forEach.call(site.querySelectorAll('[data-set-lang]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    });
    if (save) { try { localStorage.setItem('f2-lang', lang); } catch (e) {} }
    label();
  }
  var startLang = null;
  try { startLang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('f2-lang'); } catch (e) {}
  site.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-set-lang]');
    if (b) setLang(b.getAttribute('data-set-lang'), true);
  });

  /* ---------- background stage: one layer per scene, images loaded only near the current scene ---------- */
  var layers = scenes.map(function (s) {
    var d = document.createElement('div');
    d.className = 'layer ' + (s.classList.contains('l') ? 'l' : 'd');
    d.setAttribute('data-on', 'false');
    d.innerHTML = '<img alt="" decoding="async"><span class="tint"></span>';
    stage.appendChild(d);
    return d;
  });
  function load(i) {
    if (i < 0 || i >= N) return;
    var img = layers[i].firstChild;
    var src = scenes[i].getAttribute(narrow.matches ? 'data-m' : 'data-d');
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  }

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
    var lang = site.getAttribute('data-lang');
    whereNo.textContent = pad(current + 1) + ' / ' + N;
    whereName.textContent = scenes[current].getAttribute('data-name-' + lang) || '';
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

  /* ---------- chapter tabs (mobile) ---------- */
  var cols = site.querySelector('.cols3');
  Array.prototype.forEach.call(site.querySelectorAll('.tabs button'), function (b, i, all) {
    b.addEventListener('click', function () {
      cols.setAttribute('data-tab', b.getAttribute('data-tab'));
      Array.prototype.forEach.call(all, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    });
  });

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
  function say(ko, en) {
    msg.textContent = site.getAttribute('data-lang') === 'en' ? en : ko;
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
        say(bad === f.email ? '이메일 주소를 확인해 주세요.' : '세 항목을 모두 적어 주세요.', bad === f.email ? 'Please check the email address.' : 'Please fill in all three fields.');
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
      var send = form.querySelector('[type="submit"]');
      send.disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: '[Foundouble] ' + data.name, from_name: 'foundouble.com', name: data.name, email: data.email, message: data.message })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.success }; }); })
        .then(function (r) {
          if (r.ok) { form.reset(); showForm('done'); }
          else say('전송하지 못했습니다. 잠시 후 다시 시도하거나 ' + email + ' 로 보내 주세요.', 'Could not send. Please try again, or write to ' + email + '.');
        })
        .catch(function () { say('전송하지 못했습니다. 연결을 확인하거나 ' + email + ' 로 보내 주세요.', 'Could not send. Check your connection, or write to ' + email + '.'); })
        .then(function () { send.disabled = false; });
    });
  }

  /* ---------- start ---------- */
  setLang(startLang || 'ko', false);
  setMotion();
  window.addEventListener('load', measure);
})();
