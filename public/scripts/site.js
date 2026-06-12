/* ============================================================
   Baseboard Armor — site behaviour (framework-agnostic).
   Loaded by the Astro layout AND the static preview.
   Idempotent, attaches by data-attributes / classes.
   ============================================================ */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* ---- Lucide icons (CDN) ---------------------------------- */
  function drawIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ nameAttr: 'data-lucide' });
    }
  }

  /* ---- Seasonal banner dismiss ----------------------------- */
  function initBanner() {
    var banner = document.querySelector('[data-banner]');
    if (!banner) return;
    try { if (localStorage.getItem('ba_banner_dismissed') === '1') banner.hidden = true; } catch (e) {}
    var btn = banner.querySelector('[data-banner-close]');
    if (btn) btn.addEventListener('click', function () {
      banner.hidden = true;
      try { localStorage.setItem('ba_banner_dismissed', '1'); } catch (e) {}
    });
  }

  /* ---- Mobile nav ------------------------------------------ */
  function initNav() {
    var header = document.querySelector('[data-header]');
    var toggle = document.querySelector('[data-nav-toggle]');
    if (!header || !toggle) return;
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('open'); });
    });
  }

  /* ---- FAQ accordion --------------------------------------- */
  function initAccordion() {
    document.querySelectorAll('.acc__item').forEach(function (item) {
      var btn = item.querySelector('.acc__btn');
      var panel = item.querySelector('.acc__panel');
      if (!btn || !panel) return;
      function setOpen(open) {
        item.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
      }
      if (item.classList.contains('open')) setOpen(true);
      btn.addEventListener('click', function () {
        setOpen(!item.classList.contains('open'));
      });
    });
  }

  /* ---- Segmented control helper ---------------------------- */
  function bindSeg(root, name, onChange) {
    var group = root.querySelector('[data-seg="' + name + '"]');
    if (!group) return function () { return group ? group.querySelector('[aria-pressed="true"]') : null; };
    group.querySelectorAll('button[data-val]').forEach(function (b) {
      b.addEventListener('click', function () {
        group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        onChange(b.getAttribute('data-val'));
      });
    });
  }

  /* ---- Freeze-risk / damage-cost estimator ----------------- */
  function initEstimator() {
    var root = document.querySelector('[data-estimator]');
    if (!root) return;
    var state = { value: 450000, system: 'baseboard', empty: 'weeks' };
    var emptyFactor = { rarely: 0.4, weekends: 0.7, weeks: 1.0, season: 1.4 };
    var sysFactor = { baseboard: 1.0, radiant: 1.15, mixed: 1.1 };
    var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

    var range = root.querySelector('input[name="value"]');
    var valOut = root.querySelector('[data-est-value]');
    var damageOut = root.querySelector('[data-est-damage]');
    var protectOut = root.querySelector('[data-est-protect]');

    function render() {
      var ef = emptyFactor[state.empty], sf = sysFactor[state.system];
      var low = Math.round((state.value * 0.018 * ef * sf) / 500) * 500;
      var high = Math.round((state.value * 0.052 * ef * sf) / 500) * 500;
      if (valOut) valOut.textContent = fmt(state.value);
      if (damageOut) damageOut.textContent = fmt(low) + '–' + fmt(high).replace('$', '');
      if (protectOut) protectOut.textContent = '$600–1,800';
    }
    if (range) range.addEventListener('input', function () { state.value = +range.value; render(); });
    bindSeg(root, 'system', function (v) { state.system = v; render(); });
    bindSeg(root, 'empty', function (v) { state.empty = v; render(); });
    render();
  }

  /* ---- Multi-step quote form ------------------------------- */
  function initQuoteForm() {
    var form = document.querySelector('[data-quote-form]');
    if (!form) return;
    var data = { propType: '', zip: '', system: '', emptyWinter: '', name: '', phone: '', email: '' };
    var step = 0;
    var panels = form.querySelectorAll('.step-panel');
    var bars = form.querySelectorAll('.steps-bar > div');
    var doneEl = form.querySelector('.quote-done');
    var formBody = form.querySelector('[data-form-body]');

    // choice buttons (property type, system, empty)
    form.querySelectorAll('[data-field]').forEach(function (b) {
      b.addEventListener('click', function () {
        var field = b.getAttribute('data-field');
        form.querySelectorAll('[data-field="' + field + '"]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        data[field] = b.getAttribute('data-val');
        clearError(field);
      });
    });

    function show() {
      panels.forEach(function (p, i) { p.classList.toggle('active', i === step); });
      bars.forEach(function (d, i) { d.classList.toggle('done', i <= step); });
      var nextBtn = form.querySelector('[data-next]');
      if (nextBtn) nextBtn.firstChild.nodeValue = (step === 2 ? 'Get my free quote ' : 'Continue ');
      var backBtn = form.querySelector('[data-back]');
      if (backBtn) backBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
    }
    function field(name) { return form.querySelector('.field[data-field-wrap="' + name + '"]'); }
    function markError(name) { var f = field(name); if (f) f.classList.add('invalid'); }
    function clearError(name) {
      var f = field(name); if (f) f.classList.remove('invalid');
      var c = form.querySelector('[data-choice-err="' + name + '"]'); if (c) c.style.display = 'none';
    }

    function validate() {
      var ok = true;
      if (step === 0) {
        if (!data.propType) { showChoiceErr('propType'); ok = false; }
        if (!/^\d{5}$/.test(data.zip)) { markError('zip'); ok = false; }
      } else if (step === 1) {
        if (!data.system) { showChoiceErr('system'); ok = false; }
        if (!data.emptyWinter) { showChoiceErr('emptyWinter'); ok = false; }
      } else if (step === 2) {
        if (!data.name.trim()) { markError('name'); ok = false; }
        if (!/^[\d().+\-\s]{7,}$/.test(data.phone)) { markError('phone'); ok = false; }
        if (!/^\S+@\S+\.\S+$/.test(data.email)) { markError('email'); ok = false; }
      }
      return ok;
    }
    function showChoiceErr(name) { var c = form.querySelector('[data-choice-err="' + name + '"]'); if (c) c.style.display = 'block'; }

    // text inputs
    form.querySelectorAll('input[data-bind]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        data[inp.getAttribute('data-bind')] = inp.value;
        clearError(inp.getAttribute('data-bind'));
      });
    });

    /* Lead delivery. Static site → uses FormSubmit (no backend/account needed);
       emails ngomppermain@gmail.com and CCs rossculliton@gmail.com.
       NOTE: the FIRST submission triggers a one-time activation email to
       ngomppermain@gmail.com — click the link in it once to start receiving leads.
       To switch to a CRM/scheduler later, change LEAD_ENDPOINT / the body below. */
    var LEAD_PRIMARY = 'ngomppermain@gmail.com';
    var LEAD_CC = 'rossculliton@gmail.com';
    function submitLead(payload) {
      console.log('submitLead()', payload);
      var body = {
        _subject: 'New quote request — Baseboard Armor',
        _cc: LEAD_CC,
        _template: 'table',
        Name: payload.name, Phone: payload.phone, Email: payload.email,
        'Property type': payload.propType, ZIP: payload.zip,
        System: payload.system, 'Empty in winter': payload.emptyWinter
      };
      return fetch('https://formsubmit.co/ajax/' + LEAD_PRIMARY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) { if (!r.ok) throw new Error('relay'); }).catch(function () {
        // Fallback: open a prefilled email so the lead is never lost.
        var rows = ['Name: ' + payload.name, 'Phone: ' + payload.phone, 'Email: ' + payload.email,
          'Property: ' + payload.propType, 'ZIP: ' + payload.zip, 'System: ' + payload.system,
          'Empty in winter: ' + payload.emptyWinter];
        window.location.href = 'mailto:' + LEAD_PRIMARY + ',' + LEAD_CC +
          '?subject=' + encodeURIComponent('New quote request — Baseboard Armor') +
          '&body=' + encodeURIComponent(rows.join('\n'));
      });
    }

    form.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!validate()) return;
        if (step === 2) {
          submitLead(data);
          if (formBody) formBody.style.display = 'none';
          if (doneEl) {
            doneEl.classList.add('show');
            var nm = doneEl.querySelector('[data-done-name]');
            if (nm) nm.textContent = (data.name.split(' ')[0] || 'friend');
            var sys = doneEl.querySelector('[data-done-system]');
            if (sys) sys.textContent = (data.system || 'heating').toLowerCase();
          }
          return;
        }
        step++; show();
      });
    });
    form.querySelectorAll('[data-back]').forEach(function (b) {
      b.addEventListener('click', function () { if (step > 0) { step--; show(); } });
    });
    show();
  }

  /* ---- Render media photos as real <img> (robust everywhere) -- */
  function initMedia() {
    document.querySelectorAll('.media').forEach(function (m) {
      if (m.querySelector('.media__img')) return;
      var raw = m.getAttribute('style') || '';
      var match = raw.match(/--img:\s*url\((['"]?)(.*?)\1\)/);
      if (!match || !match[2]) return;
      var cap = m.querySelector('.media__cap');
      var img = document.createElement('img');
      img.className = 'media__img';
      img.src = match[2];
      img.alt = cap ? (cap.textContent || '').trim() : '';
      img.loading = 'lazy';
      img.decoding = 'async';
      m.insertBefore(img, m.firstChild);
    });
  }

  /* ---- Hero image: scroll-driven zoom-out -------------------- */
  function initHeroZoom() {
    var img = document.querySelector('.hero__img');
    if (!img) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var START = 1.04, END = 0.82, MAX = 700, ticking = false;
    function update() {
      if (window.innerWidth <= 920 || reduce) { img.style.removeProperty('--hero-zoom'); return; }
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var t = Math.min(1, Math.max(0, y / MAX));
      img.style.setProperty('--hero-zoom', (START - (START - END) * t).toFixed(3));
    }
    update();
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  /* ---- Flow line: neon-blue pipe, orange fills to screen-center */
  function initFlowline() {
    var main = document.querySelector('main') || document.body;
    if (!main) return;
    var SVGNS = 'http://www.w3.org/2000/svg';
    var hosts = [].slice.call(main.children).filter(function (el) {
      if (el.classList.contains('hero')) return false;
      return el.tagName === 'SECTION' || el.classList.contains('confidence');
    });
    if (!hosts.length) return;

    function isLight(el) {
      return el.classList.contains('section--white') || el.classList.contains('section--sunken');
    }
    // Orthogonal route: cross in the top padding (above copy), run down a side edge
    function route(xin, xout, h) {
      if (Math.abs(xout - xin) < 3) return 'M ' + xin.toFixed(1) + ' 0 L ' + xin.toFixed(1) + ' ' + h.toFixed(1);
      var cy = Math.min(46, h * 0.4);
      var sgn = xout >= xin ? 1 : -1, r = Math.min(16, Math.abs(xout - xin) / 2, cy / 2, (h - cy) / 2);
      return 'M ' + xin.toFixed(1) + ' 0' +
             ' L ' + xin.toFixed(1) + ' ' + (cy - r).toFixed(1) +
             ' Q ' + xin.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + (xin + sgn * r).toFixed(1) + ' ' + cy.toFixed(1) +
             ' L ' + (xout - sgn * r).toFixed(1) + ' ' + cy.toFixed(1) +
             ' Q ' + xout.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + xout.toFixed(1) + ' ' + (cy + r).toFixed(1) +
             ' L ' + xout.toFixed(1) + ' ' + h.toFixed(1);
    }
    // Final run: cross above the heading, down the RIGHT of the word, then into it (the word "burst")
    function routeTo(xin, wl, wr, ty, h) {
      var cyTop = Math.min(46, h * 0.4);
      var xr = wr + 30;
      var s1 = xr >= xin ? 1 : -1;
      var r1 = Math.min(14, cyTop / 2, Math.abs(xr - xin) / 2 || 14);
      var r2 = Math.min(14, Math.max(2, (ty - cyTop) / 2), Math.max(2, (xr - wr) / 2));
      return 'M ' + xin.toFixed(1) + ' 0' +
             ' L ' + xin.toFixed(1) + ' ' + (cyTop - r1).toFixed(1) +
             ' Q ' + xin.toFixed(1) + ' ' + cyTop.toFixed(1) + ' ' + (xin + s1 * r1).toFixed(1) + ' ' + cyTop.toFixed(1) +
             ' L ' + (xr - s1 * r1).toFixed(1) + ' ' + cyTop.toFixed(1) +
             ' Q ' + xr.toFixed(1) + ' ' + cyTop.toFixed(1) + ' ' + xr.toFixed(1) + ' ' + (cyTop + r2).toFixed(1) +
             ' L ' + xr.toFixed(1) + ' ' + (ty - r2).toFixed(1) +
             ' Q ' + xr.toFixed(1) + ' ' + ty.toFixed(1) + ' ' + (xr - r2).toFixed(1) + ' ' + ty.toFixed(1) +
             ' L ' + wr.toFixed(1) + ' ' + ty.toFixed(1);
    }

    var segs = [];

    function build() {
      segs = [];
      hosts.forEach(function (el) {
        el.classList.add('flow-host');
        if (isLight(el)) el.classList.add('flow-host--light'); else el.classList.remove('flow-host--light');
        var old = el.querySelector(':scope > .flowline-seg');
        if (old) old.remove();
      });
      var prevX = null, EDGE = 16, mobile = window.innerWidth <= 700;

      hosts.forEach(function (el, i) {
        var w = el.clientWidth, h = el.offsetHeight;
        if (!w || !h) return;
        if (mobile && !el.querySelector('.flow-end')) return; // mobile: only the CTA/burst run
        var laneL = mobile ? w * 0.22 : EDGE, laneR = mobile ? w * 0.78 : w - EDGE;
        var endEl = el.querySelector('.flow-end'), d, target = null, span = h;
        if (endEl) {
          var hr = el.getBoundingClientRect(), er = endEl.getBoundingClientRect();
          var ty = er.top - hr.top + er.height / 2;
          d = routeTo(prevX == null ? laneL : prevX, er.left - hr.left, er.right - hr.left, ty, h);
          target = endEl; span = ty; prevX = er.right - hr.left;
        } else if (el.classList.contains('confidence')) {
          var xm = w * 0.5;
          d = 'M ' + xm.toFixed(1) + ' 0 L ' + xm.toFixed(1) + ' ' + h.toFixed(1);
          prevX = xm;
        } else {
          var lane = mobile ? ((Math.floor(i / 2) % 2 === 0) ? laneL : laneR) : ((i % 2 === 1) ? laneL : laneR);
          d = route(prevX == null ? lane : prevX, lane, h);
          prevX = lane;
        }

        var wrap = document.createElement('div'); wrap.className = 'flowline-seg';
        var svg = document.createElementNS(SVGNS, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('preserveAspectRatio', 'none');
        var pipe = document.createElementNS(SVGNS, 'path'); pipe.setAttribute('d', d); pipe.setAttribute('class', 'flow-pipe');
        var fill = document.createElementNS(SVGNS, 'path'); fill.setAttribute('d', d); fill.setAttribute('class', 'flow-fill');
        svg.appendChild(pipe); svg.appendChild(fill); wrap.appendChild(svg);
        el.insertBefore(wrap, el.firstChild);

        var len = fill.getTotalLength();
        fill.style.strokeDasharray = len + ' ' + len;
        fill.style.strokeDashoffset = len;
        segs.push({ fill: fill, el: el, len: len, end: target, span: span });
      });
      onScroll();
    }

    function onScroll() {
      if (!segs.length) return;
      var boundary = window.innerHeight * 0.5;
      segs.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        var f = Math.max(0, Math.min(1, (boundary - r.top) / (s.span || r.height || 1)));
        s.fill.style.strokeDashoffset = (s.len * (1 - f)).toFixed(1);
        if (s.end) s.end.classList.toggle('lit', f > 0.96);
      });
    }

    build();
    var ticking = false, t;
    function tick() { if (ticking) return; ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
    window.addEventListener('scroll', tick, { passive: true });
    document.addEventListener('scroll', tick, true);
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(build, 220); }, { passive: true });
    window.addEventListener('load', function () { setTimeout(build, 80); });
  }

  /* ---- Scroll-in reveal ------------------------------------ */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  ready(function () {
    drawIcons();
    initBanner();
    initNav();
    initAccordion();
    initEstimator();
    initQuoteForm();
    initMedia();
    initHeroZoom();
    initFlowline();
    initReveal();
    // icons again after dynamic bits settle
    setTimeout(drawIcons, 200);
  });
})();
