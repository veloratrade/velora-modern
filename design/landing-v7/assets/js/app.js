/* VELORA v7 page glue: loader 0–100 (preloads the first clips as Blobs), mounts the scroll-world
   scrub engine, ghost words, live scroll %, counter-up stats, nav jumps, pricing toggle. */
(function () {
  var cfg = window.VELORA_CFG;
  var coarse = matchMedia('(hover: none) and (pointer: coarse)').matches;
  var mobile = coarse || matchMedia('(max-width: 860px)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = /[?&]capture/.test(location.search);
  var preloaded = {};
  var order = [];
  cfg.sections.forEach(function (s, i) {
    order.push(mobile ? s.clipMobile : s.clip);
    if (i < cfg.connectors.length) order.push(mobile ? cfg.connectorsMobile[i] : cfg.connectors[i]);
  });
  var gate = order.slice(0, 3);           // unveil + first connector + chapter 01 gate the loader
  var rest = order.slice(3);

  var numEl = document.getElementById('loaderNum'), barEl = document.getElementById('loaderBar');
  var shown = 0, target = 0;
  function tick() {
    shown += (target - shown) * 0.18; if (target - shown < 0.5) shown = target;
    numEl.textContent = Math.round(shown); barEl.style.width = shown + '%';
    if (shown < 100) requestAnimationFrame(tick); else setTimeout(done, 250);
  }
  function fetchBlob(url, onp) {
    if (location.protocol === 'file:') return Promise.resolve(null);
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var total = +r.headers.get('content-length') || 0;
      if (!r.body || !total) return r.blob();
      var reader = r.body.getReader(), got = 0, chunks = [];
      function pump() {
        return reader.read().then(function (x) {
          if (x.done) return new Blob(chunks, { type: 'video/mp4' });
          chunks.push(x.value); got += x.value.length; onp(got / total); return pump();
        });
      }
      return pump();
    }).then(function (b) { if (b) preloaded[url] = b; return b; }).catch(function () { return null; });
  }
  var parts = gate.map(function () { return 0; });
  function upd() { target = Math.min(99, parts.reduce(function (a, b) { return a + b; }, 0) / parts.length * 100); }
  requestAnimationFrame(tick);
  Promise.all(gate.map(function (u, k) { return fetchBlob(u, function (p) { parts[k] = p; upd(); }).then(function () { parts[k] = 1; upd(); }); }))
    .then(function () { target = 100; });
  setTimeout(function () { target = 100; }, 15000);     // never trap the visitor behind the loader

  var api, booted = false;
  function done() {
    if (booted) return; booted = true;
    api = mountScrollWorld(document.getElementById('world'), {
      sections: cfg.sections, connectors: cfg.connectors, connectorsMobile: cfg.connectorsMobile,
      preloaded: preloaded, allowHTML: true, nav: false, atmosphere: true,
      hint: 'برای تماشای داستان ولورا پیمایش کنید', diveScroll: 1.45, snap: capture, connScroll: 0.85, crossfade: 0.06
    });
    document.getElementById('loader').classList.add('done');
    document.body.classList.remove('is-loading');
    // keep downloading the rest of the film in the background, in flight order
    rest.reduce(function (p, u) { return p.then(function () { return preloaded[u] ? 0 : fetchBlob(u, function () {}); }); }, Promise.resolve());
    onScroll();
  }

  // ---- ghost words, progress %, header, counters ----
  var ghosts = [].slice.call(document.querySelectorAll('.ghosts span'));
  var bar = document.getElementById('progress'), pct = document.getElementById('pct'), hdr = document.getElementById('hdr');
  var counted = {};
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  function onScroll() {
    if (!api) return;
    var y = scrollY, vh = innerHeight, end = api.end();
    var doc = document.documentElement.scrollHeight - vh;
    var p = clamp(y / Math.max(1, doc), 0, 1);
    bar.style.transform = 'scaleX(' + p + ')';
    pct.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
    hdr.classList.toggle('scrolled', y > 40);
    document.body.classList.toggle('past-flight', y > end + vh * 0.2);
    var secs = api.sections();
    secs.forEach(function (s, i) {
      var pr = (y - s.start) / (s.end - s.start);
      var op = (pr < -0.1 || pr > 1.05) ? 0 : Math.sin(Math.PI * clamp((pr + 0.1) / 1.15, 0, 1));
      if (i === 0) op = pr > 1.05 ? 0 : Math.max(op, clamp(1 - pr / 0.9, 0, 1));
      var g = ghosts[i]; if (!g) return;
      g.style.opacity = (op * 1).toFixed(3);
      g.style.transform = 'translate(-50%,-50%) translateY(' + ((0.5 - clamp(pr, 0, 1)) * 10).toFixed(2) + 'vh)';
      if (!counted[i] && pr > 0.2 && pr < 0.9) { counted[i] = 1; countUp(document.querySelectorAll('.sw-copy')[i]); }
    });
  }
  addEventListener('scroll', function () { requestAnimationFrame(onScroll); }, { passive: true });
  addEventListener('resize', onScroll);

  function countUp(root) {
    if (!root) return;
    [].forEach.call(root.querySelectorAll('[data-count]'), function (el) {
      var to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = reduce ? 1 : 1400;
      (function step(now) {
        var k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        el.textContent = (to * e).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  // nav: jump to a chapter inside the flight
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-jump]'); if (!a || !api) return;
    e.preventDefault(); api.jumpTo(+a.dataset.jump);
  });

  // pricing toggle (monthly / yearly)
  var tg = document.querySelector('.toggle');
  if (tg) tg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(tg.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
    var y = b.dataset.period === 'y';
    document.getElementById('proPrice').textContent = y ? '20' : '29';
    document.getElementById('proPer').textContent = y ? '/ ماهانه، صورت‌حساب سالانه' : '/ ماهانه';
  });
  // newsletter (mock)
  var f = document.getElementById('news');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault(); var i = document.getElementById('newsEmail'), m = document.getElementById('newsMsg');
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value);
    i.setAttribute('aria-invalid', ok ? 'false' : 'true');
    m.className = 'news__msg ' + (ok ? 'ok' : 'err'); m.textContent = ok ? 'ثبت شد؛ به‌زودی خبرتان می‌کنیم.' : 'لطفاً یک ایمیل معتبر وارد کنید.';
  });
  // test hook: scroll positions where each chapter's copy peaks
  window.__pos = function () { return api ? api.sections().map(function (s, i) { return Math.round(s.start + (s.end - s.start) * (i === 0 ? 0.62 : 0.5)); }) : []; };
  if (capture) {
    window.__veloraReady = function () { return booted; };
    // resolves once every visible clip has painted the frame for the current scroll position
    window.__settled = function () {
      return new Promise(function (res) {
        var n = 0;
        (function chk() {
          n++;
          var vs = [].slice.call(document.querySelectorAll('.sw-scene')).filter(function (e) { return +e.style.opacity > 0.001; })
            .map(function (e) { return e.querySelector('video'); });
          var busy = vs.some(function (v) { return !v || v.seeking || v.readyState < 2; });
          if ((!busy && n > 2) || n > 40) requestAnimationFrame(function () { requestAnimationFrame(res); }); else requestAnimationFrame(chk);
        })();
      });
    };
  }
})();
