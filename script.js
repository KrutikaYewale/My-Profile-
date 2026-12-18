/* ==========================================================
   Krutika Yewale — Portfolio · script.js
   GSAP + ScrollTrigger + Lenis, vanilla JS
   ========================================================== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const root = document.documentElement;
  const body = document.body;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let lenis = null;

  $('#year').textContent = new Date().getFullYear();

  /* Without GSAP (CDN blocked) or with reduced motion, show everything plainly. */
  if (!hasGSAP || reduced) {
    $('#loader')?.remove();
    body.classList.remove('is-loading');
    initTyping(true);
    initParticles(true);
    initGalaxy();
    initGithub();
    initAssistant();
    initForm();
    initMenu(null);
    initAnchors(null);
    $$('.bar i').forEach(i => (i.style.transform = 'scaleX(1)'));
    $$('.t-item').forEach(i => i.classList.add('is-on'));
    $$('.count').forEach(c => (c.textContent = Number(c.dataset.to).toFixed(+c.dataset.dec || 0)));
    return;
  }

  root.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll (Lenis) ---------- */
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // until loader finishes
  }
  const scrollToTarget = (target, immediate) => {
    if (lenis) lenis.scrollTo(target, { immediate: !!immediate, offset: 0 });
    else (typeof target === 'number' ? window.scrollTo(0, target) : target.scrollIntoView());
  };

  /* ---------- Split text ---------- */
  function splitWords(el) {
    if (el.classList.contains('is-split')) return [];
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.textContent = '';
    const inners = [];
    text.split(' ').forEach((word, i, arr) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span');
      s.textContent = word;
      w.appendChild(s);
      el.appendChild(w);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
      inners.push(s);
    });
    el.classList.add('is-split');
    return inners;
  }
  const splitTargets = $$('.split-words, .split-lines');
  splitTargets.forEach(el => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 115, rotate: 4 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: 0.045 })
    });
  });

  /* ---------- Hero initial state ---------- */
  gsap.set('.hero-title .word', { yPercent: 115 });
  gsap.set(['.hero-eyebrow', '.hero-type', '.hero-sub', '.hero-cta > *', '.float-chip', '.scroll-cue'], { autoAlpha: 0, y: 30 });
  gsap.set('.avatar-wrap', { autoAlpha: 0, scale: 0.82 });
  gsap.set('.nav', { yPercent: -140 });

  /* ---------- Cinematic loader ---------- */
  (function loader() {
    const num = $('#loaderNum');
    const state = { n: 0 };
    const tl = gsap.timeline({ onComplete: exit });
    tl.from('.loader-mark', { scale: 0.4, autoAlpha: 0, duration: 0.9, ease: 'back.out(2)' })
      .from('.loader-name span', { yPercent: 120, duration: 0.9, ease: 'expo.out', stagger: 0.1 }, '-=.5')
      .from('.loader-line, .loader-count', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.1 }, '-=.6')
      .to(state, { n: 100, duration: 2.1, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(state.n)) }, 0.2)
      .to('.loader-bar i', { scaleX: 1, duration: 2.1, ease: 'power2.inOut' }, 0.2);

    function exit() {
      const out = gsap.timeline({ onComplete: () => { $('#loader').remove(); body.classList.remove('is-loading'); lenis && lenis.start(); ScrollTrigger.refresh(); } });
      out.to('.loader-inner', { scale: 1.12, autoAlpha: 0, duration: 0.6, ease: 'power3.in' })
         .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.2')
         .add(heroIntro, '-=.7');
    }
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  })();
  gsap.set('#loader', { clipPath: 'inset(0 0 0% 0)' });

  function heroIntro() {
    const t = gsap.timeline({ defaults: { ease: 'expo.out' } });
    t.to('.nav', { yPercent: 0, duration: 1.2 }, 0)
     .to('.hero-eyebrow', { autoAlpha: 1, y: 0, duration: 1 }, 0.1)
     .to('.hero-title .word', { yPercent: 0, duration: 1.5, stagger: 0.14 }, 0.15)
     .to('.avatar-wrap', { autoAlpha: 1, scale: 1, duration: 1.6 }, 0.25)
     .to('.hero-type', { autoAlpha: 1, y: 0, duration: 1 }, 0.7)
     .to('.hero-sub', { autoAlpha: 1, y: 0, duration: 1 }, 0.85)
     .to('.hero-cta > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, 1)
     .to('.float-chip', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 1.1)
     .to('.scroll-cue', { autoAlpha: 1, y: 0, duration: 1 }, 1.5);
    initTyping(false);
  }

  /* ---------- Typing ---------- */
  function initTyping(instant) {
    const el = $('#typed');
    const roles = ['Computer Engineering Student', 'Full Stack Developer', 'UI/UX Designer', 'AI Enthusiast', 'Hackathon Participant'];
    if (instant) { el.textContent = roles.join(' · '); $('.caret')?.remove(); return; }
    let r = 0, c = 0, del = false;
    (function tick() {
      const word = roles[r];
      el.textContent = word.slice(0, c);
      let wait = del ? 28 : 70;
      if (!del && c === word.length) { del = true; wait = 1700; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
      else c += del ? -1 : 1;
      setTimeout(tick, wait);
    })();
  }

  /* ---------- Cursor, spotlight, mouse glow ---------- */
  if (finePointer) {
    body.classList.add('has-cursor');
    const cur = $('#cursor');
    const label = $('#cursorLabel');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('pointermove', e => {
      xTo(e.clientX); yTo(e.clientY);
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
      const sp = $('#spotlight');
      sp.style.setProperty('--mx', e.clientX + 'px');
      sp.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('is-down'));
    addEventListener('pointerup', () => cur.classList.remove('is-down'));
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a,button,.btn,.pill,.suggest button,[data-tilt],canvas#galaxy');
      cur.classList.toggle('is-link', !!t && !t.matches('[data-tilt],canvas#galaxy'));
      const view = e.target.closest('[data-tilt],canvas#galaxy');
      cur.classList.toggle('is-view', !!view);
      label.textContent = view ? (view.matches('canvas') ? 'Explore' : '') : '';
    });
  }
  // per-card glow
  $$('.case-block').forEach(b => b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--bx', e.clientX - r.left + 'px');
    b.style.setProperty('--by', e.clientY - r.top + 'px');
  }));

  /* ---------- Magnetic buttons ---------- */
  if (finePointer) {
    $$('.magnetic').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,.5)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,.5)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- 3D tilt ---------- */
  if (finePointer) {
    $$('[data-tilt]').forEach(el => {
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  /* ---------- Ripple ---------- */
  $$('[data-ripple]').forEach(btn => btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    btn.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }));

  /* ---------- Scroll progress, nav hide/show, active link ---------- */
  const bar = $('#progressBar');
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      bar.style.transform = `scaleX(${self.progress})`;
      const y = self.scroll();
      nav.classList.toggle('is-hidden', y > 400 && y > lastY + 4);
      if (y < lastY - 4 || y < 400) nav.classList.remove('is-hidden');
      lastY = y;
    }
  });
  $$('.nav-links a').forEach(a => {
    const sec = $(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: s => a.classList.toggle('is-active', s.isActive)
    });
  });

  /* ---------- Parallax ---------- */
  gsap.to('.b1', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
  gsap.to('.b2', { yPercent: -50, ease: 'none', scrollTrigger: { trigger: body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
  gsap.to('.hero-title', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-visual', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.marquee-track', { x: -140, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  if (finePointer) {
    const aw = $('#avatarWrap');
    const ax = gsap.quickTo('.avatar', 'x', { duration: 1, ease: 'power3' });
    const ay = gsap.quickTo('.avatar', 'y', { duration: 1, ease: 'power3' });
    const hx = gsap.quickTo('.float-chip.c1', 'x', { duration: 1.2, ease: 'power3' });
    addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      ax(nx * 26); ay(ny * 20); hx(nx * -40);
    }, { passive: true });
  }

  /* ---------- Reveals ---------- */
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, overwrite: true })
  });

  /* ---------- About: image reveal + counters ---------- */
  const pr = $('.portrait-reveal');
  if (pr) {
    gsap.timeline({ scrollTrigger: { trigger: '.about-portrait', start: 'top 80%', once: true } })
      .to(pr, { scaleY: 0, duration: 1.3, ease: 'expo.inOut' })
      .to('.about-portrait img', { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
  }
  $$('.count').forEach(el => {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = o.v.toFixed(dec)) })
    });
  });

  /* ---------- Timeline ---------- */
  const tl = $('#timeline');
  gsap.to(tl, { '--p': 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.5 } });
  $$('.t-item').forEach(item => {
    gsap.from(item.querySelector('.t-card'), { x: item.matches(':nth-child(even)') ? -60 : 60, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: item, start: 'top 80%', once: true } });
    ScrollTrigger.create({ trigger: item, start: 'top 60%', onToggle: s => item.classList.toggle('is-on', s.isActive || s.progress === 1), onEnter: () => item.classList.add('is-on'), onLeaveBack: () => item.classList.remove('is-on') });
  });

  /* ---------- Projects: title + rail ---------- */
  $$('.case').forEach(c => {
    gsap.from($('.case-no', c), { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 80%', once: true } });
    gsap.from($$('.g-tile', c), { y: 70, autoAlpha: 0, rotateX: -14, duration: 1.2, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: $('.gallery', c), start: 'top 88%', once: true } });
  });

  /* ---------- Experience stacking ---------- */
  const expCards = $$('.exp-card');
  expCards.forEach((card, i) => {
    const next = expCards[i + 1];
    if (!next) return;
    gsap.to(card, { scale: 0.93, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 25%', scrub: true } });
  });

  /* ---------- Achievements / education ---------- */
  gsap.from('.ach-rank', { scale: 0.5, autoAlpha: 0, rotate: -8, duration: 1.6, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.ach-hero', start: 'top 80%', once: true } });
  $$('.bar i').forEach((b, i) => gsap.to(b, { scaleX: 1, duration: 1.8, delay: i * 0.15, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 92%', once: true } }));

  /* ---------- Contact title wiggle on hover ---------- */
  // (kept subtle: handled by split words reveal)

  /* ---------- Page transitions + menu ---------- */
  initMenu(lenis);
  initAnchors(lenis);

  function initMenu(lns) {
    const burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    const set = open => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
      if (lns) open ? lns.stop() : lns.start();
      body.style.overflow = open ? 'hidden' : '';
      if (open && window.gsap) gsap.from('#menu li', { y: 60, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 });
    };
    burger.addEventListener('click', () => set(menu.hidden));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) set(false); });
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  }

  function initAnchors(lns) {
    let busy = false;
    $$('a[href^="#"], #toTop').forEach(el => el.addEventListener('click', e => {
      const href = el.getAttribute('href');
      const id = el.id === 'toTop' ? '#top' : href;
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      if (busy) return;
      if (!window.gsap || reduced) { target.scrollIntoView(); return; }
      busy = true;
      const spans = $$('.curtain span');
      gsap.timeline({ onComplete: () => (busy = false) })
        .to(spans, { yPercent: -101, duration: 0.65, ease: 'expo.inOut', stagger: 0.06 })
        .add(() => { scrollToTarget(id === '#top' ? 0 : target, true); window.ScrollTrigger && ScrollTrigger.refresh(); })
        .to(spans, { yPercent: -202, duration: 0.7, ease: 'expo.inOut', stagger: 0.06 }, '+=.08')
        .set(spans, { yPercent: 0, clearProps: 'transform' });
      history.replaceState(null, '', id);
    }));
  }

  initParticles(false);
  initGalaxy();
  initGithub();
  initAssistant();
  initForm();

  /* ======================================================
     Particles (background)
     ====================================================== */
  function initParticles(still) {
    const cv = $('#particles');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let w, h, dpr, pts = [], mouse = { x: -999, y: -999 }, raf, running = true;
    const count = () => clamp(Math.round(innerWidth / 22), 28, 90);
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
      pts = Array.from({ length: count() }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() * 1.6 + 0.5) * dpr,
        vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (-Math.random() * 0.35 - 0.05) * dpr,
        a: Math.random() * 0.6 + 0.2
      }));
      if (still) draw(true);
    }
    function draw(once) {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!once) {
          const dx = p.x - mouse.x * dpr, dy = p.y - mouse.y * dpr, d = Math.hypot(dx, dy);
          if (d < 160 * dpr) { p.x += (dx / d) * 1.4; p.y += (dy / d) * 1.4; }
          p.x += p.vx; p.y += p.vy;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fillStyle = `rgba(255,214,10,${p.a})`;
        ctx.shadowColor = 'rgba(255,214,10,.9)'; ctx.shadowBlur = 8 * dpr; ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (!once && running) raf = requestAnimationFrame(() => draw(false));
    }
    resize();
    addEventListener('resize', resize);
    if (still) return;
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) draw(false); else cancelAnimationFrame(raf);
    });
    draw(false);
  }

  /* ======================================================
     Skill Galaxy
     ====================================================== */
  function initGalaxy() {
    const cv = $('#galaxy');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const card = $('#galaxyCard');
    const CATS = {
      lang:   { name: 'Core CS',          ring: 0.34, speed: 0.00022 },
      web:    { name: 'Web & Data',       ring: 0.56, speed: -0.00016 },
      hw:     { name: 'Hardware & Tools', ring: 0.76, speed: 0.00012 },
      design: { name: 'Design & AI',      ring: 0.95, speed: -0.0001 }
    };
    const SKILLS = [
      ['C', 'lang', 'One of my core programming languages from the B.Tech Computer Engineering coursework.'],
      ['C++', 'lang', 'Object-oriented programming and problem-solving, a core language on my resume.'],
      ['Java', 'lang', 'A core language, deepened through the Java Full Stack Development certification from EduSkills.'],
      ['DSA', 'lang', 'Data structures and algorithms: a dedicated 1.5-month training and internship at Traillax.'],
      ['HTML', 'web', 'Semantic structure for every interface I build, from internship work to this portfolio.'],
      ['CSS', 'web', 'Layouts, animation and responsive design. Hand-written for this site.'],
      ['JavaScript', 'web', 'Interactivity across my web projects and my Web Development internship.'],
      ['MERN', 'web', 'MongoDB, Express, React and Node: the full stack I used during my 3-month Web Development internship at Traillax.'],
      ['React.js', 'web', 'The front end of PlaceMint, MediSync and CERA.'],
      ['Python', 'web', 'Back-end services for PlaceMint, MediSync and CERA.'],
      ['REST API', 'web', 'The contract between front end and back end in PlaceMint and CERA.'],
      ['PostgreSQL', 'web', 'Relational storage for PlaceMint, MediSync and CERA.'],
      ['Neo4j', 'web', 'Graph database used in PlaceMint and CERA to model relationships.'],
      ['Arduino IDE', 'hw', 'Programming the microcontrollers in my kitchen and industrial safety systems.'],
      ['TinkerCAD', 'hw', 'Designing and simulating circuits for both IoT safety projects.'],
      ['CATIA', 'hw', '3D Experience CATIA: 3D design and modelling software on my technical tools list.'],
      ['Canva', 'design', 'Social media creatives, presentations and branding materials during my Jr. Designer internship.'],
      ['UI/UX', 'design', 'Interface and experience design: a 3-month Jr. Designer internship at Traillax.'],
      ['GenAI', 'design', 'Generative AI Bootcamp Workshop certification from Traillx; I’m an AI enthusiast at heart.']
    ];
    const nodes = [];
    const byCat = {};
    SKILLS.forEach(s => (byCat[s[1]] = byCat[s[1]] || []).push(s));
    Object.entries(byCat).forEach(([cat, list]) => list.forEach((s, i) => nodes.push({
      name: s[0], cat, desc: s[2],
      a: (i / list.length) * Math.PI * 2 + Math.random() * 0.4,
      r: 11 + Math.min(s[0].length, 8) * 0.9, x: 0, y: 0
    })));
    let W, H, dpr, filter = 'all', hover = null, active = null, vis = true, t0 = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const stars = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.2 + 0.3, p: Math.random() * 6 }));

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(t) {
      if (!vis) return requestAnimationFrame(draw);
      const dt = t - t0; t0 = t;
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2 + mouse.x * 18, cy = H / 2 + mouse.y * 12;
      const narrow = W < 600;
      const R = narrow ? W / 2 * 0.86 : Math.min(W, H * 1.55) / 2 * 0.92;
      const tilt = narrow ? 0.86 : 0.52;
      const sc = clamp(W / 760, 0.7, 1);
      // stars
      for (const s of stars) {
        ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 0.001 + s.p);
        ctx.fillStyle = '#fff';
        ctx.fillRect(s.x * W + mouse.x * s.s * 8, s.y * H + mouse.y * s.s * 6, s.s, s.s);
      }
      ctx.globalAlpha = 1;
      // orbits
      for (const [k, c] of Object.entries(CATS)) {
        const dim = filter !== 'all' && filter !== k;
        ctx.beginPath(); ctx.ellipse(cx, cy, R * c.ring, R * c.ring * tilt, 0, 0, 7);
        ctx.strokeStyle = dim ? 'rgba(255,255,255,.05)' : (filter === k ? 'rgba(255,214,10,.5)' : 'rgba(255,255,255,.12)');
        ctx.lineWidth = 1; ctx.setLineDash([4, 8]); ctx.stroke(); ctx.setLineDash([]);
      }
      // sun
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
      g.addColorStop(0, 'rgba(255,214,10,.55)'); g.addColorStop(1, 'rgba(255,214,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFD60A'; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.font = '400 28px "Bebas Neue",Impact,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('K', cx, cy + 1);
      // nodes
      hover = null;
      for (const n of nodes) {
        const c = CATS[n.cat];
        n.a += c.speed * dt * (hoverPaused ? 0.15 : 1);
        n.x = cx + Math.cos(n.a) * R * c.ring;
        n.y = cy + Math.sin(n.a) * R * c.ring * tilt;
      }
      const sorted = [...nodes].sort((a, b) => a.y - b.y);
      for (const n of sorted) {
        const dim = filter !== 'all' && filter !== n.cat;
        const depth = 0.8 + 0.4 * ((n.y - (cy - R * tilt)) / (2 * R * tilt || 1));
        const r = n.r * depth * sc;
        const d = Math.hypot(mouse.px - n.x, mouse.py - n.y);
        const isHover = d < r + 6 && !dim;
        if (isHover) hover = n;
        const isActive = active === n;
        ctx.globalAlpha = dim ? 0.18 : 1;
        if (isHover || isActive) { ctx.shadowColor = '#FFD60A'; ctx.shadowBlur = 28; }
        ctx.beginPath(); ctx.arc(n.x, n.y, r * (isHover ? 1.25 : 1), 0, 7);
        ctx.fillStyle = isActive || isHover ? '#FFD60A' : 'rgba(23,23,23,.95)';
        ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 1.5; ctx.strokeStyle = isActive || isHover ? '#FFE066' : 'rgba(255,214,10,.55)'; ctx.stroke();
        ctx.fillStyle = isActive || isHover ? '#000' : '#fff';
        ctx.font = `500 ${Math.max(8.5, 10.5 * depth * sc)}px Poppins,system-ui,sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (n.name.length > 5 && r < 28) {
          // label below the planet for long names
          ctx.fillStyle = dim ? 'rgba(255,255,255,.4)' : '#fff';
          ctx.fillText(n.name, n.x, n.y + r + 11);
        } else ctx.fillText(n.name, n.x, n.y + 1);
        ctx.globalAlpha = 1;
      }
      hoverPaused = !!hover;
      cv.style.cursor = hover ? 'pointer' : '';
      requestAnimationFrame(draw);
    }
    let hoverPaused = false;
    mouse.px = -999; mouse.py = -999;
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
      mouse.tx = (mouse.px / r.width - 0.5) * 2; mouse.ty = (mouse.py / r.height - 0.5) * 2;
    });
    cv.addEventListener('pointerleave', () => { mouse.px = mouse.py = -999; mouse.tx = mouse.ty = 0; });
    const show = n => {
      active = n;
      card.innerHTML = '';
      const h = document.createElement('h3'); h.textContent = n.name + ' · ' + CATS[n.cat].name;
      const p = document.createElement('p'); p.textContent = n.desc;
      card.append(h, p);
    };
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect();
      mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
      // pick nearest on tap (touch has no hover)
      let best = null, bd = 9e9;
      for (const n of nodes) {
        if (filter !== 'all' && filter !== n.cat) continue;
        const d = Math.hypot(mouse.px - n.x, mouse.py - n.y);
        if (d < bd) { bd = d; best = n; }
      }
      if (best && bd < best.r + 26) show(best);
    });
    cv.addEventListener('pointermove', () => { if (hover && active !== hover && finePointer) show(hover); });
    $$('.pill').forEach(p => p.addEventListener('click', () => {
      $$('.pill').forEach(x => x.classList.remove('is-on'));
      p.classList.add('is-on');
      filter = p.dataset.cat;
      active = null;
      card.innerHTML = '';
      const h = document.createElement('h3'), pp = document.createElement('p');
      h.textContent = filter === 'all' ? 'Skill Galaxy' : CATS[filter].name;
      pp.textContent = filter === 'all' ? 'Pick a planet to see how I’ve used it.' : nodes.filter(n => n.cat === filter).map(n => n.name).join(' · ');
      card.append(h, pp);
    }));
    new IntersectionObserver(([e]) => (vis = e.isIntersecting), { threshold: 0.05 }).observe(cv);
    new ResizeObserver(resize).observe(cv);
    resize();
    requestAnimationFrame(t => { t0 = t; draw(t); });
  }

  /* ======================================================
     GitHub dashboard (live from the public API)
     ====================================================== */
  function initGithub() {
    const USER = 'KrutikaYewale';
    const COLORS = { JavaScript: '#f1e05a', HTML: '#e34c26', CSS: '#7e57c2', Python: '#3572A5', Java: '#b07219', 'C++': '#f34b7d', C: '#aaaaaa', TypeScript: '#3178c6', 'Jupyter Notebook': '#DA5B0B', Shell: '#89e051' };
    const $id = id => document.getElementById(id);
    const setNum = (el, v) => {
      if (window.gsap) { const o = { v: 0 }; gsap.to(o, { v, duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }); }
      else el.textContent = v;
    };
    const fetchAll = () => {
      let cached = null;
      try { cached = JSON.parse(sessionStorage.getItem('gh-' + USER)); } catch {}
      if (cached) return Promise.resolve(cached);
      const get = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      return Promise.all([get(`https://api.github.com/users/${USER}`), get(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`)])
        .then(([u, repos]) => { const d = { u, repos }; try { sessionStorage.setItem('gh-' + USER, JSON.stringify(d)); } catch {} return d; });
    };

    const start = () => fetchAll().then(({ u, repos }) => {
      $id('ghName').textContent = u.name || u.login;
      $id('ghBio').textContent = u.bio || 'Computer Engineering student · Full Stack Developer · UI/UX Designer';
      if (u.avatar_url) { $id('ghAvatar').src = u.avatar_url + '&s=144'; $id('ghAvatar').alt = 'GitHub avatar of ' + (u.name || u.login); }
      const own = repos.filter(r => !r.fork);
      setNum($id('ghRepos'), u.public_repos);
      setNum($id('ghFollowers'), u.followers);
      setNum($id('ghFollowing'), u.following);
      setNum($id('ghStars'), own.reduce((s, r) => s + r.stargazers_count, 0));
      const langs = {};
      own.forEach(r => r.language && (langs[r.language] = (langs[r.language] || 0) + 1));
      const total = Object.values(langs).reduce((a, b) => a + b, 0);
      const lb = $id('langBar'), ll = $id('langLegend');
      lb.innerHTML = ''; ll.innerHTML = '';
      if (total) {
        Object.entries(langs).sort((a, b) => b[1] - a[1]).forEach(([l, n]) => {
          const c = COLORS[l] || '#FFD60A';
          const seg = document.createElement('i'); seg.style.cssText = `width:${(n / total) * 100}%;background:${c}`; seg.title = l; lb.appendChild(seg);
          const li = document.createElement('li'); li.style.setProperty('--c', c); li.textContent = `${l} ${Math.round((n / total) * 100)}%`; ll.appendChild(li);
        });
        window.gsap && gsap.from(lb.children, { scaleX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 });
      } else { ll.innerHTML = '<li style="--c:#555">No language data on public repositories yet</li>'; }
      const list = $id('repoList'); list.innerHTML = '';
      const shown = repos.slice(0, 5);
      if (!shown.length) {
        const li = document.createElement('li'); li.className = 'muted';
        li.textContent = 'No public repositories yet. Project code is shared on request via the contact section.';
        list.appendChild(li);
      }
      shown.forEach(r => {
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
        const d = document.createElement('div');
        const b = document.createElement('b'); b.textContent = r.name;
        const s = document.createElement('small'); s.textContent = r.description || 'Repository on GitHub';
        d.append(b, s);
        const em = document.createElement('em'); em.textContent = (r.language || '—') + (r.stargazers_count ? ` · ★ ${r.stargazers_count}` : '');
        a.append(d, em); li.appendChild(a); list.appendChild(li);
      });
    }).catch(() => {
      $id('ghBio').textContent = 'Live stats are unavailable right now (GitHub’s rate limit or network). The profile link still works.';
      $id('repoList').innerHTML = '<li class="muted">Couldn’t load repositories. Open the profile to see them.</li>';
    });

    // fetch lazily when the section approaches the viewport
    const dash = $id('ghDash');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '400px' });
      io.observe(dash);
    } else start();
  }

  /* ======================================================
     AI-style assistant (answers strictly from resume data)
     ====================================================== */
  function initAssistant() {
    const fab = $('#assistantFab'), panel = $('#assistantPanel'), close = $('#assistantClose');
    const chat = $('#chat'), form = $('#chatForm'), input = $('#chatInput'), sug = $('#suggest');
    if (!fab) return;
    const KB = [
      { k: ['hi', 'hello', 'hey', 'namaste'], a: 'Hi! I’m a small assistant that knows Krutika’s resume. Ask about her projects, skills, internships, education or how to reach her.' },
      { k: ['who', 'about', 'introduce', 'yourself', 'krutika'], a: 'Krutika Kishor Yewale is a B.Tech Computer Engineering student in Nagpur who builds full stack apps and IoT safety systems, and designs interfaces too. She’s an AI enthusiast and a regular at hackathons.' },
      { k: ['project', 'built', 'work', 'portfolio', 'made'], a: 'Five projects: <b>PlaceMint</b> (training and placement assistant), <b>MediSync</b> (healthcare record system), <b>CERA</b> (Smart India Hackathon document assistant), a <b>Smart Kitchen Fire and Gas Safety</b> system, and a <b>Smart Industrial Safety</b> monitoring system. <a href="#projects" data-go>See the case studies</a>.' },
      { k: ['placemint', 'placement'], a: 'PlaceMint is a training and placement assistant connecting students, the college and companies, built with React.js, Python, REST API, PostgreSQL and Neo4j.' },
      { k: ['medisync', 'medical', 'health', 'healthcare'], a: 'MediSync is a healthcare record system that tackles slow document retrieval in healthcare. Stack: React.js, Python and PostgreSQL.' },
      { k: ['cera', 'coal', 'sih', 'smart india'], a: 'CERA (Coal Evident and Retrieval Assistant) answers a Smart India Hackathon problem about document maintenance. Stack: React.js, Python, REST API, PostgreSQL and Neo4j.' },
      { k: ['kitchen', 'fire', 'gas'], a: 'The Smart Kitchen Fire and Gas Safety Monitoring System aims to prevent domestic accidents from fires and gas leaks. It was designed with TinkerCAD and programmed in the Arduino IDE.' },
      { k: ['industrial', 'factory', 'industry'], a: 'The Smart Industrial Safety and Monitoring System focuses on preventing accidents at work and beyond. It was built with TinkerCAD and the Arduino IDE, as a team.' },
      { k: ['skill', 'tech', 'stack', 'language', 'tools', 'know'], a: 'Languages: C, C++, Java. Web: HTML, CSS, JavaScript, the MERN stack, React.js, Python, REST APIs, PostgreSQL, Neo4j. Hardware: Arduino IDE, TinkerCAD, CATIA. Design: Canva and UI/UX. <a href="#skills" data-go>Open the skill galaxy</a>.' },
      { k: ['intern', 'experience', 'traillax', 'job', 'worked'], a: 'At Traillax, Krutika completed three internships: Web Development (3 months, MERN stack), DSA Training (1.5 months) and Jr. Designer (3 months, UI/UX, social creatives and branding).' },
      { k: ['education', 'college', 'study', 'cgpa', 'gpa', 'degree', 'marks', 'school'], a: 'B.Tech in Computer Engineering at Suryodaya College of Engineering and Technology (2025–2029) with a 9.35 CGPA (Sem 1: 9.32, Sem 2: 9.35). HSC: 68.7%. SSC: 86%.' },
      { k: ['achiev', 'hackathon', 'award', 'won', 'ideathon', 'volunteer', 'sandbox'], a: 'She placed <b>5th</b> at The Sandbox hackathon, participated in Sankalp Bharat and two ideathons, and volunteered at Central India Hackathon and Build-X.' },
      { k: ['cert', 'course', 'bootcamp'], a: 'Certifications: Generative AI (GenAI) Bootcamp Workshop (Traillx) and Java Full Stack Development (EduSkills).' },
      { k: ['language', 'speak', 'hindi', 'marathi', 'english'], a: 'She speaks English, Hindi and Marathi.' },
      { k: ['location', 'where', 'live', 'city', 'nagpur', 'based'], a: 'She’s based in Nagpur, Maharashtra, India.' },
      { k: ['contact', 'email', 'reach', 'hire', 'phone', 'call', 'linkedin', 'github', 'talk'], a: 'Email: <a href="mailto:krutikakishoryewale@gmail.com">krutikakishoryewale@gmail.com</a> · Phone: +91 84462 99531 · <a href="https://www.linkedin.com/in/krutika-yewale-130abb400" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/KrutikaYewale" target="_blank" rel="noopener">GitHub</a>.' },
      { k: ['looking', 'available', 'opportunit', 'entry', 'role'], a: 'Krutika is looking for an entry-level opportunity where she can apply her technical skills, learn new technologies and grow. <a href="#contact" data-go>Get in touch</a>.' }
    ];
    const FALLBACK = 'I only know what’s on Krutika’s resume, and I don’t have that one. Try asking about projects, skills, internships, education or contact details, or message her directly from the <a href="#contact" data-go>contact section</a>.';
    const add = (html, who) => {
      const m = document.createElement('div'); m.className = 'msg ' + who;
      if (who === 'me') m.textContent = html; else m.innerHTML = html;
      chat.appendChild(m); chat.scrollTop = chat.scrollHeight;
      $$('[data-go]', m).forEach(a => a.addEventListener('click', e => { e.preventDefault(); toggle(false); const t = $(a.getAttribute('href')); t && (lenis ? lenis.scrollTo(t) : t.scrollIntoView()); }));
    };
    const reply = q => {
      const s = q.toLowerCase();
      let best = null, bs = 0;
      KB.forEach(e => { const sc = e.k.reduce((n, w) => n + (s.includes(w) ? w.length : 0), 0); if (sc > bs) { bs = sc; best = e; } });
      return best ? best.a : FALLBACK;
    };
    const ask = q => {
      q = q.trim(); if (!q) return;
      add(q, 'me');
      const t = document.createElement('div'); t.className = 'msg bot'; t.textContent = '…'; chat.appendChild(t); chat.scrollTop = chat.scrollHeight;
      setTimeout(() => { t.remove(); add(reply(q), 'bot'); }, 450);
    };
    ['Projects', 'Skills', 'Internships', 'Education', 'Contact'].forEach(l => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = l;
      b.addEventListener('click', () => ask(l === 'Projects' ? 'What projects has she built?' : l === 'Skills' ? 'What are her skills?' : l === 'Internships' ? 'What internships has she done?' : l === 'Education' ? 'Tell me about her education' : 'How do I contact her?'));
      sug.appendChild(b);
    });
    let opened = false;
    function toggle(open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', open);
      if (open) {
        if (!opened) { opened = true; add('Hi, I’m Krutika’s portfolio guide. Ask me anything from her resume.', 'bot'); }
        window.gsap && gsap.from(panel, { scale: 0.85, autoAlpha: 0, y: 20, duration: 0.6, ease: 'expo.out' });
        setTimeout(() => input.focus(), 50);
      }
    }
    fab.addEventListener('click', () => toggle(panel.hidden));
    close.addEventListener('click', () => { toggle(false); fab.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); fab.focus(); } });
    form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
  }

  /* ======================================================
     Contact form
     Sends messages to Krutika's inbox through Web3Forms (no server needed).
     1) Get a free access key at https://web3forms.com (enter your email).
     2) Paste it into WEB3FORMS_KEY below.
     Until a key is set, the form falls back to opening the visitor's email app.
     ====================================================== */
  const WEB3FORMS_KEY = '9238fe9d-11dd-4697-a139-d23e6342c384';
  const CONTACT_EMAIL = 'krutikakishoryewale@gmail.com';

  function initForm() {
    const f = $('#contactForm'), note = $('#formNote');
    if (!f) return;
    const btn = $('button[type=submit]', f), btnLabel = $('span', btn);
    const say = (msg, err) => { note.textContent = msg; note.className = 'form-note' + (err ? ' err' : ''); };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const name = f.name.value.trim(), mail = f.email.value.trim(), msg = f.message.value.trim();
      if (f.botcheck && f.botcheck.checked) return; // honeypot: bots tick the hidden box
      if (!name || !msg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return say('Please add your name, a valid email and a message.', true);

      if (!WEB3FORMS_KEY) { // fallback: visitor's email app
        say('Opening your email app with the message ready to send…');
        location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${encodeURIComponent(msg + '\n\n— ' + name + ' (' + mail + ')')}`;
        return;
      }
      btn.disabled = true; btnLabel.textContent = 'Sending…'; say('');
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Portfolio message from ${name}`,
            from_name: 'Portfolio contact form',
            name, email: mail, message: msg
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || res.status);
        f.reset();
        say('Thank you! Your message has been sent. Krutika will reply soon.');
      } catch (err) {
        say(`Couldn’t send that just now. Please email ${CONTACT_EMAIL} directly.`, true);
      } finally {
        btn.disabled = false; btnLabel.textContent = 'Send message';
      }
    });
  }

  /* Final refresh once everything is laid out */
  addEventListener('load', () => ScrollTrigger.refresh());
})();
