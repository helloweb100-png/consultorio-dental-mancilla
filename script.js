/* ==========================================================
   Consultorio Dental Mancilla — script.js (vanilla, sin librerías)
   Todo estado oculto inicial vive bajo html.js y siempre tiene respaldo.
   ========================================================== */
(function () {
  'use strict';

  /* Único lugar del número de WhatsApp (formato 52 + 10 dígitos). Vacío = se ocultan los CTA de WhatsApp. */
  const WHATSAPP_NUMBER = '524481020835';

  const root = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktopMQ = window.matchMedia('(min-width: 900px)');
  const safe = fn => { try { fn(); } catch (e) { /* una función que falla no debe romper el resto */ } };
  let vh = window.innerHeight, vw = window.innerWidth;

  /* ---------- WhatsApp ---------- */
  const waLink = text => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  safe(function () {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.setAttribute('href', waLink(a.getAttribute('data-wa')));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
  });

  /* ---------- Cargador (<= 2.4 s) + entrada del hero ---------- */
  const loader = $('#loader');
  let heroStarted = false;
  function startHero() { if (heroStarted) return; heroStarted = true; root.classList.add('hero-go'); }
  safe(function () {
    if (!loader) { startHero(); return; }
    const T = reduced
      ? { burst: 0, close: 0, open: 150, hero: 200, end: 320 }
      : { burst: 1800, close: 1700, open: 1950, hero: 2000, end: 2420 };
    const at = (ms, fn) => setTimeout(fn, Math.max(0, ms - performance.now()));
    const pct = $('#loaderPct');
    if (pct) {
      const dur = reduced ? 200 : 1750;
      (function tick() {
        const v = clamp(performance.now() / dur) * 100;
        pct.textContent = Math.round(v);
        if (v < 100) requestAnimationFrame(tick);
      })();
    }
    at(T.burst, () => loader.classList.add('is-burst'));
    at(T.close, () => loader.classList.add('is-close'));
    at(T.open, () => loader.classList.add('is-open'));
    at(T.hero, startHero);
    at(T.end, () => { if (loader.parentNode) loader.parentNode.removeChild(loader); });
  });
  setTimeout(startHero, 3000); /* respaldo */
  setTimeout(() => { const l = $('#loader'); if (l && l.parentNode) l.parentNode.removeChild(l); }, 3200);

  /* ---------- Sistema de revelado + respaldo por geometría ---------- */
  const revealEls = $$('[data-reveal], [data-mask], [data-wipe], #footMark, details[data-reveal]');
  function reveal(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    const d = parseInt((el.style.getPropertyValue('--d') || '0'), 10) || 0;
    setTimeout(() => el.classList.add('done'), 1600 + d);
    if (io) io.unobserve(el);
  }
  let io = null;
  safe(function () {
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) reveal(e.target); });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  });
  function geometryReveal() {
    revealEls.forEach(el => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .95 && r.bottom > 0) reveal(el);
    });
  }
  /* letras del pie: delay escalonado */
  $$('#footMark span').forEach((s, i) => s.style.setProperty('--li', i));
  if (reduced || !root.classList.contains('js')) revealEls.forEach(reveal);

  /* ---------- Utilidades de progreso ---------- */
  const progress = el => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh + r.height)); };
  const pinProgress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh)); };

  /* ---------- Elementos ---------- */
  const hero = $('#inicio'), hdr = $('#hdr'), bar = $('#progressBar');
  const man = $('#manifiesto'), manP = $('#manP');
  const esp = $('#especialidades'), espTrack = $('#espTrack'), espCount = $('#espCount');
  const cam = $('#camino'), arch = $('#arch'), steps = $$('#steps .step'), camCta = $('#camCta');
  const fam = $('#familia'), blobWrap = $('#blobWrap');
  const mapBox = $('#mapBox'), mapIn = $('#mapIn');
  const foot = $('#foot'), footMark = $('#footMark');
  const toTop = $('#toTop'), toTopRing = $('#toTopRing');
  const dots = $$('#dots a');
  const cards = $$('[data-card]');
  const wire2 = $('#wire2');

  /* ---------- Modo pin (solo si hay movimiento) ---------- */
  let words = [], hls = [];
  let manPinned = false, camPinned = false, hPinned = false;

  function setupManifiesto() {
    if (!man || !manP || manPinned || reduced) return;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = p; s.style.setProperty('--o', 0); frag.appendChild(s); }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('wd')) walk(n);
      });
    };
    walk(manP);
    words = $$('.wd', manP);
    hls = $$('.hl', manP);
    man.classList.add('is-pin');
    manPinned = true;
  }
  function setupCam() {
    if (!cam || camPinned || reduced) return;
    cam.classList.add('is-pin');
    camPinned = true;
  }
  function setupHPin() {
    if (!esp) return;
    const want = desktopMQ.matches && !reduced;
    esp.classList.toggle('is-hpin', want);
    hPinned = want;
    if (!want && espTrack) espTrack.style.transform = '';
    if (!want) cards.forEach(c => { c.style.transform = ''; c.style.opacity = ''; });
  }
  setupManifiesto(); setupCam(); setupHPin();
  desktopMQ.addEventListener && desktopMQ.addEventListener('change', setupHPin);

  /* ---------- Frame update (scroll) ---------- */
  let ticking = false, lastY = -1, boost = 0, lastScrollY = window.scrollY, hdrHidden = false;
  const marqAnims = [];
  safe(function () {
    if (reduced) return;
    $$('.marq__track').forEach(t => { const a = t.getAnimations && t.getAnimations()[0]; if (a) marqAnims.push(a); });
  });

  function update() {
    ticking = false;
    const y = window.scrollY;
    const doc = root.scrollHeight - vh;

    /* barra de progreso + volver arriba */
    const sp = doc > 0 ? clamp(y / doc) : 0;
    if (bar) bar.style.setProperty('--sp', sp.toFixed(4));
    if (toTopRing) toTopRing.setAttribute('stroke-dashoffset', (1 - sp).toFixed(4));

    /* encabezado */
    if (hdr) {
      hdr.classList.toggle('is-scrolled', y > 40);
      const goingDown = y > lastScrollY;
      if (!root.classList.contains('menu-open')) {
        if (goingDown && y > 400 && !hdrHidden) { hdr.classList.add('is-hidden'); hdrHidden = true; }
        else if ((!goingDown || y < 400) && hdrHidden) { hdr.classList.remove('is-hidden'); hdrHidden = false; }
      }
    }
    boost = clamp(boost + Math.abs(y - lastScrollY) * .02, 0, 8);
    lastScrollY = y;

    /* hero */
    if (hero) { const hp = clamp(y / (hero.offsetHeight * .9)); hero.style.setProperty('--hp', hp.toFixed(3)); }

    /* manifiesto */
    if (man) {
      const p = manPinned ? pinProgress(man) : progress(man);
      man.style.setProperty('--p', p.toFixed(3));
      if (manPinned && words.length) {
        const n = words.length, q = clamp((p - .06) / .78) * (n + 3);
        words.forEach((w, i) => w.style.setProperty('--o', clamp((q - i) / 3).toFixed(2)));
        hls.forEach(h => {
          const ws = $$('.wd', h), last = ws[ws.length - 1];
          h.classList.toggle('lit', !!last && parseFloat(last.style.getPropertyValue('--o')) >= .98);
        });
      }
    }

    /* especialidades */
    if (esp) {
      if (hPinned && espTrack) {
        const p = pinProgress(esp);
        const max = Math.max(0, espTrack.scrollWidth - vw);
        espTrack.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
        let best = 0, bd = 1e9;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - vw / 2) / vw;
          const k = clamp(d * 1.6);
          c.style.transform = 'scale(' + (1 - .06 * k).toFixed(3) + ')';
          c.style.opacity = (1 - .45 * k).toFixed(2);
          if (d < bd) { bd = d; best = i; }
        });
        if (espCount) espCount.textContent = '0' + (best + 1);
      } else if (!desktopMQ.matches && !reduced) {
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const r = c.getBoundingClientRect(), rn = next.getBoundingClientRect();
          const stickTop = 88 + i * 18;
          const t = clamp(1 - (rn.top - stickTop) / Math.max(1, r.height));
          c.style.transform = 'scale(' + (1 - .06 * t).toFixed(3) + ')';
          c.style.opacity = (1 - .4 * t).toFixed(2);
        });
      }
    }

    /* camino / portal */
    if (cam && camPinned) {
      const p = pinProgress(cam);
      const q = ease(clamp(p / .22));
      const mobile = vw < 700;
      cam.style.setProperty('--ciy', (lerp(mobile ? 24 : 18, 0, q)).toFixed(2) + '%');
      cam.style.setProperty('--cix', (lerp(mobile ? 8 : 24, 0, q)).toFixed(2) + '%');
      cam.style.setProperty('--cr', (lerp(48, 0, q)).toFixed(1) + 'px');
      cam.style.setProperty('--tt', (1 - clamp(p / .12)).toFixed(3));
      const r = clamp((p - .22) / .63);
      const u = 1 - ease(r);
      if (arch) arch.style.setProperty('--u', u.toFixed(3));
      cam.style.setProperty('--lit', r.toFixed(3));
      cam.style.setProperty('--wd', (1 - clamp((r - .5) / .5)).toFixed(3));
      cam.style.setProperty('--sp2', clamp((p - .85) / .1).toFixed(3));
      const idx = Math.min(steps.length - 1, Math.floor(clamp((p - .22) / .66) * steps.length));
      steps.forEach((s, i) => s.classList.toggle('on', i === idx));
      if (camCta) camCta.classList.toggle('show', p > .88);
    }

    /* familia */
    if (fam && blobWrap) {
      const p = clamp(progress(fam) * 1.8);
      blobWrap.style.setProperty('--bs', (.7 + .3 * ease(p)).toFixed(3));
      blobWrap.style.setProperty('--br', (-14 * (1 - ease(p))).toFixed(2) + 'deg');
    }

    /* mapa */
    if (mapBox && mapIn) {
      const p = clamp(progress(mapBox) * 1.7);
      mapIn.style.setProperty('--ms', (.92 + .08 * ease(p)).toFixed(3));
      mapIn.style.setProperty('--mr', (lerp(80, 32, ease(p))).toFixed(1) + 'px');
    }

    /* doctora (parallax inverso de destellos) */
    const docEl = $('#doctora');
    if (docEl) docEl.style.setProperty('--p', progress(docEl).toFixed(3));

    /* pie: relleno de la palabra gigante */
    if (footMark) footMark.style.setProperty('--fp', (1 - clamp(progress(foot) * 1.3)).toFixed(3));

    /* punto de navegación activo */
    if (dots.length) {
      let cur = null;
      dots.forEach(d => {
        const s = document.getElementById(d.getAttribute('data-t'));
        if (!s) return;
        const r = s.getBoundingClientRect();
        if (r.top <= vh * .5 && r.bottom > vh * .5) cur = d;
      });
      dots.forEach(d => d.classList.toggle('is-active', d === cur));
    }

    geometryReveal();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { vh = window.innerHeight; vw = window.innerWidth; onScroll(); });
  update();
  setTimeout(() => { update(); geometryReveal(); }, 2000);
  window.addEventListener('load', () => { update(); setTimeout(update, 500); });

  /* impulso de la marquesina según velocidad de scroll */
  if (!reduced) {
    (function marqLoop() {
      boost *= .94;
      const rate = 1 + boost;
      marqAnims.forEach(a => { try { a.updatePlaybackRate(rate); } catch (e) { a.playbackRate = rate; } });
      requestAnimationFrame(marqLoop);
    })();
  }

  /* ---------- Puntero: tilt del orbe, cursor, magnético, spotlight ---------- */
  const orbTilt = $('#orbTilt');
  let tx = 0, ty = 0, cx = 0, cy = 0;
  let gx = 0, gy = 0;
  safe(function () {
    if (reduced) return;
    if (hero) hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2;
      ty = ((e.clientY - r.top) / r.height - .5) * 2;
      mouseX = e.clientX - r.left; mouseY = e.clientY - r.top; pointerIn = true;
    });
    if (hero) hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; pointerIn = false; });
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && !finePointer) {
      window.addEventListener('deviceorientation', e => {
        if (e.gamma == null) return;
        gx = clamp(e.gamma / 30, -1, 1); gy = clamp((e.beta - 45) / 30, -1, 1);
        tx = gx; ty = gy;
      }, { passive: true });
    }
    (function tiltLoop() {
      cx = lerp(cx, tx, .08); cy = lerp(cy, ty, .08);
      if (orbTilt) {
        const sp = parseFloat(hero ? hero.style.getPropertyValue('--hp') || 0 : 0);
        orbTilt.style.setProperty('--ry', (cx * 12).toFixed(2) + 'deg');
        orbTilt.style.setProperty('--rx', (-cy * 12 + sp * 14).toFixed(2) + 'deg');
      }
      requestAnimationFrame(tiltLoop);
    })();
  });
  /* tocar un satélite pausa su anillo */
  $$('.chipsat').forEach(c => c.addEventListener('click', () => { const r = c.closest('.ring'); if (r) r.classList.toggle('is-paused'); }));

  safe(function () {
    if (!finePointer || reduced) return;
    const cur = $('#cursor');
    if (!cur) return;
    root.classList.add('has-cursor');
    let mx = -100, my = -100, px = -100, py = -100;
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
    (function loop() { px = lerp(px, mx, .2); py = lerp(py, my, .2); cur.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => { cur.classList.toggle('is-cta', !!e.target.closest('.btn, .tel, .wa__btn')); });
    /* magnético */
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = 'translate(' + (dx * 16).toFixed(1) + 'px,' + (dy * 12).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  });
  /* spotlight de tiles */
  $$('[data-tile]').forEach(t => {
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Partículas canvas ---------- */
  let mouseX = -999, mouseY = -999, pointerIn = false;
  function makeParticles(canvas, opts) {
    if (!canvas || reduced || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, run = false, visible = true, parts = [];
    const count = vw < 700 ? opts.mobile : opts.desktop;
    function size() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk(init) {
      const star = opts.stars || Math.random() < .3;
      return { x: Math.random() * w, y: init ? Math.random() * h : h + 20, r: star ? 4 + Math.random() * 6 : 3 + Math.random() * 9, v: .15 + Math.random() * .5, ph: Math.random() * 6.28, amp: 8 + Math.random() * 22, star, a: .4 + Math.random() * .6, ox: 0 };
    }
    function drawStar(x, y, r, a, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.fillStyle = '#F2C14E';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .28 : r; const ang = i * Math.PI / 4; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    let t = 0;
    function frame() {
      if (!run) return;
      t += .016;
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p, i) => {
        p.y -= p.v;
        let dx = Math.sin(t * .8 + p.ph) * p.amp * .02;
        p.x += dx;
        if (!opts.noPointer && pointerIn) {
          const ddx = p.x - mouseX, ddy = p.y - mouseY, d = Math.hypot(ddx, ddy);
          if (d < 120 && d > 0) { const f = (120 - d) / 120; p.x += ddx / d * f * 3; p.y += ddy / d * f * 3; }
        }
        if (p.y < -30) parts[i] = mk(false);
        if (p.star) drawStar(p.x, p.y, p.r, p.a * (.6 + .4 * Math.sin(t * 2 + p.ph)), t + p.ph);
        else {
          ctx.globalAlpha = p.a * .8;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
          ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(132,80,204,.45)'; ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    function start() { if (run || !visible || document.hidden) return; run = true; requestAnimationFrame(frame); }
    function stop() { run = false; }
    size();
    parts = Array.from({ length: count }, () => mk(true));
    window.addEventListener('resize', () => { size(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    start();
  }
  safe(() => makeParticles($('#heroCanvas'), { mobile: 24, desktop: 56 }));
  safe(() => makeParticles($('#contactCanvas'), { mobile: 14, desktop: 28, stars: true, noPointer: true }));

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- WhatsApp: globo ---------- */
  safe(function () {
    const bubble = $('#waBubble'), close = $('#waBubbleClose');
    if (!bubble || !WHATSAPP_NUMBER) return;
    let seen = false;
    try { seen = sessionStorage.getItem('dm-bubble') === '1'; } catch (e) { /* sin storage */ }
    if (!seen) setTimeout(() => bubble.classList.add('is-on'), 6000);
    if (close) close.addEventListener('click', () => { bubble.classList.remove('is-on'); try { sessionStorage.setItem('dm-bubble', '1'); } catch (e) { /* noop */ } });
  });

  /* ---------- Estado abierto/cerrado + día de hoy ---------- */
  safe(function () {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false });
    const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const parts = fmt.formatToParts(new Date());
    const wd = map[(parts.find(p => p.type === 'weekday') || {}).value];
    let hh = parseInt((parts.find(p => p.type === 'hour') || {}).value, 10); if (hh === 24) hh = 0;
    const mm = parseInt((parts.find(p => p.type === 'minute') || {}).value, 10);
    const now = hh + mm / 60;
    let open = false, text = '';
    if (wd >= 1 && wd <= 5) {
      if (now >= 10 && now < 19) { open = true; text = 'Abierto ahora · hasta las 19:00'; }
      else if (now < 10) text = 'Cerrado · abrimos hoy a las 10:00';
      else text = wd === 5 ? 'Cerrado · el sábado abrimos a las 9:00 (previa cita)' : 'Cerrado · abrimos mañana a las 10:00';
    } else if (wd === 6) {
      if (now >= 9 && now < 15) { open = true; text = 'Abierto ahora · hasta las 15:00 (previa cita)'; }
      else if (now < 9) text = 'Cerrado · abrimos hoy a las 9:00 (previa cita)';
      else text = 'Cerrado · abrimos el lunes a las 10:00';
    } else text = 'Cerrado · abrimos el lunes a las 10:00';
    ['status', 'status2'].forEach((id, i) => {
      const el = document.getElementById(id), t = document.getElementById(i ? 'statusTxt2' : 'statusTxt');
      if (!el || !t) return;
      el.classList.toggle('is-open', open); t.textContent = text;
    });
    $$('.hours tr').forEach(tr => { if ((tr.getAttribute('data-days') || '').split(',').indexOf(String(wd)) > -1) tr.classList.add('today'); });
    $$('.days span').forEach(s => { if (s.getAttribute('data-d') === String(wd)) s.classList.add('today'); });
  });

  /* ---------- Pestañas de familia ---------- */
  safe(function () {
    if (!fam) return;
    const tabs = $$('[role="tab"]', fam);
    function select(tab) {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; p.classList.remove('enter'); if (on) { void p.offsetWidth; p.classList.add('enter'); } }
      });
      fam.setAttribute('data-tab', tab.id === 'tab-adult' ? 'adult' : 'kid');
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + 1) % tabs.length]; n.focus(); select(n); }
      });
    });
  });

  /* ---------- FAQ animado ---------- */
  safe(function () {
    $$('details').forEach(d => {
      const sum = $('summary', d);
      sum.addEventListener('click', e => {
        e.preventDefault();
        if (d.hasAttribute('open')) {
          d.classList.remove('is-open');
          setTimeout(() => { if (!d.classList.contains('is-open')) d.removeAttribute('open'); }, 460);
        } else {
          $$('details.is-open').forEach(o => { if (o !== d) { o.classList.remove('is-open'); setTimeout(() => { if (!o.classList.contains('is-open')) o.removeAttribute('open'); }, 460); } });
          d.setAttribute('open', '');
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        }
      });
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  safe(function () {
    const form = $('#form');
    if (!form) return;
    const nombre = $('#f-nombre'), eN = $('#e-nombre'), eW = $('#e-who'), ok = $('#formOk');
    const validate = () => {
      let good = true;
      if (!nombre.value.trim()) { nombre.setAttribute('aria-invalid', 'true'); eN.textContent = 'Cuéntanos tu nombre para saludarte.'; good = false; }
      else { nombre.removeAttribute('aria-invalid'); eN.textContent = ''; }
      if (!form.querySelector('input[name="para"]:checked')) { eW.textContent = 'Elige para quién es la cita.'; good = false; }
      else eW.textContent = '';
      return good;
    };
    nombre.addEventListener('input', () => { if (nombre.value.trim()) { nombre.removeAttribute('aria-invalid'); eN.textContent = ''; } });
    $$('input[name="para"]', form).forEach(r => r.addEventListener('change', () => { eW.textContent = ''; }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      if (!validate()) { const bad = form.querySelector('[aria-invalid="true"]') || form.querySelector('input[name="para"]'); if (bad) bad.focus(); return; }
      const f = new FormData(form);
      const msg = 'Hola, soy ' + f.get('nombre').toString().trim() + '. Quiero agendar una cita ' + f.get('para') +
        ' en el Consultorio Dental Mancilla. Me interesa: ' + f.get('servicio') + '. Mejor horario: ' + f.get('horario') + '.' +
        (f.get('mensaje').toString().trim() ? ' ' + f.get('mensaje').toString().trim() : '');
      const w = window.open(waLink(msg), '_blank', 'noopener');
      if (!w) window.location.href = waLink(msg);
      if (ok) { ok.hidden = false; setTimeout(() => { ok.hidden = true; form.reset(); }, 6000); }
    });
  });

  /* ---------- Volver arriba ---------- */
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------- Subrayado y primer pase ---------- */
  geometryReveal();
})();
