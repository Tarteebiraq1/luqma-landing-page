/* Luqma world: loader, kitchen-door entrance, scroll story. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arNum = n => Number(n).toLocaleString('ar-IQ');
  const scenes = $$('main .scene');

  /* ---------- small helpers ---------- */
  // split headings into words so they can rise one by one (keeps Arabic shaping inside each word)
  $$('.split').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  });

  // today's menu for Sara (scene 3)
  const dish = (n, bg, inner, milk) => `<div class="dish${milk ? ' m' : ''}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="${bg}"/><circle r="38" fill="#fff" stroke="#1A1110" stroke-width="2.5"/>${inner}</svg><span class="nm">${n}</span>${milk ? '<span class="hid">مخفية</span>' : ''}</div>`;
  $('#dishes').innerHTML = [
    ['سباگيتي', '#FFE3D3', '<ellipse rx="24" ry="18" fill="#F3D28A"/><ellipse rx="12" ry="8" fill="#D7332B"/>', 0],
    ['ميني بيتزا', '#FFE0D0', '<circle r="24" fill="#E9B56A"/><circle r="18" fill="#D7332B"/><circle cx="-6" cy="-4" r="4" fill="#FFF1C2"/><circle cx="7" cy="5" r="4" fill="#FFF1C2"/>', 1],
    ['توست بالبيض', '#FFF1C2', '<rect x="-22" y="-20" width="44" height="40" rx="10" fill="#E8B46A"/><circle r="10" fill="#F2B22E"/>', 0],
    ['توست بالجبن', '#FFF1C2', '<rect x="-22" y="-20" width="44" height="40" rx="10" fill="#E8B46A"/><rect x="-16" y="-14" width="32" height="28" rx="6" fill="#FFF6EA"/>', 1],
    ['بان كيك', '#FFE9C9', '<ellipse cy="8" rx="24" ry="9" fill="#C98A42"/><ellipse rx="22" ry="8" fill="#D99A4E"/><ellipse cy="-8" rx="20" ry="7" fill="#E3A85C"/><circle cy="-12" r="5" fill="#FFF3C4"/>', 1]
  ].map(x => dish(...x)).join('');

  // confetti doodles for the arrival (scene 7)
  {
    const svg = $('#confetti'), cols = ['#FF6A1A', '#3DB24F', '#F2C230', '#FF8FA3', '#1F1A2E'];
    let h = '';
    // spread around the top band and the side edges, away from the words and buttons
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) {
      const top = i < 16;
      const x = top ? 3 + rnd() * 92 : (i % 2 ? 1 + rnd() * 5 : 94 + rnd() * 4);
      const y = top ? 3 + rnd() * 24 : 30 + rnd() * 55;
      const r = (i * 47) % 360, c = cols[i % cols.length];
      h += i % 3 === 0
        ? `<use class="cf" href="#d-spark" x="${x}%" y="${y}%" width="22" height="22"/>`
        : `<rect class="cf" x="${x}%" y="${y}%" width="${i % 2 ? 12 : 8}" height="${i % 2 ? 6 : 14}" rx="2" fill="${c}" stroke="#1A1110" stroke-width="1.5" style="transform-box:fill-box;transform-origin:center;transform:rotate(${r}deg)"/>`;
    }
    svg.innerHTML = h;
  }

  // placeholder buttons say plainly that the link comes later
  const toast = $('#toast'); let tt;
  const msg = {
    play: 'رابط Google Play ينضاف لما ينزل التطبيق على المتجر.',
    ios: 'App Store ينضاف إذا نزل التطبيق للآيفون.',
    wa: 'رقم الواتساب ينضاف قبل نشر الموقع.'
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    toast.textContent = msg[b.dataset.ph]; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2800);
  });

  /* ---------- scrolling (Lenis on desktop pointers) ---------- */
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !!(G && ST) && !reduce;
  if (G && ST) G.registerPlugin(ST);
  let lenis = null;
  if (motion && window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
  }
  // where a scene starts on the page (pinned scenes sit inside a spacer)
  const sceneTop = el => {
    const p = el.parentElement;
    const base = p && p.classList.contains('pin-spacer') ? p : el;
    return base.getBoundingClientRect().top + window.scrollY;
  };
  const goTo = (i, instant) => {
    const y = sceneTop(scenes[i]);
    if (lenis && !instant) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: instant || reduce ? 'auto' : 'smooth' });
  };
  d.addEventListener('click', e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault(); goTo(+a.dataset.go);
  });

  /* ---------- world colour + chapters ---------- */
  const world = $('#world'), dots = $$('#chap a'), barI = $('#barI');
  let cur = -1;
  const setScene = i => {
    if (i === cur) return; cur = i;
    dots.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('past', k < i); if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    const c = scenes[i].dataset.bg;
    if (motion) G.to(world, { backgroundColor: c, duration: 0.8, ease: 'power2.out', overwrite: true });
    else world.style.backgroundColor = c;
  };
  if (!(G && ST)) {
    // no animation library: fall back to an observer, scenes keep their own colours
    root.classList.remove('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setScene(scenes.indexOf(e.target)); }), { rootMargin: '-50% 0px -50% 0px' });
    scenes.forEach(s => io.observe(s));
  }

  /* ---------- scroll story ---------- */
  let s1Intro = null;
  if (G && ST) {
    const mm = G.matchMedia();
    // chapter tracking works with or without motion
    const track = () => {
      // which scene is in front: measured from each scene's real start (pins included)
      let marks = [];
      const measure = () => { marks = scenes.map(sceneTop); };
      ST.addEventListener('refresh', measure);
      measure();
      ST.create({ start: 0, end: 'max', onUpdate: self => {
        barI.style.transform = `scaleX(${self.progress})`;
        const y = self.scroll() + innerHeight * 0.45;
        let i = 0; marks.forEach((m, k) => { if (y >= m) i = k; });
        setScene(i);
      } });
      setScene(0);
    };

    mm.add('(prefers-reduced-motion: reduce)', () => { track(); });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ease = 'power3.out';
      const small = () => innerWidth <= 900;

      /* 1 · the question: plays once you walk in, then drifts with scroll */
      s1Intro = G.timeline({ paused: true })
        .from('#s1 .plate svg', { scale: 0.55, rotate: -35, opacity: 0, duration: 1.3, ease: 'back.out(1.3)' })
        .from('#s1 .eye', { y: 18, opacity: 0, duration: 0.7, ease }, 0.15)
        .from('#s1 h1 .w', { yPercent: 110, opacity: 0, rotate: 4, duration: 0.9, stagger: 0.09, ease }, 0.25)
        .from('#s1 .lead', { y: 20, opacity: 0, duration: 0.8, ease }, 0.75)
        .from('#s1 .peek', { yPercent: 80, rotate: 14, duration: 1, ease: 'back.out(1.6)' }, 0.8)
        .from('#s1 .dd', { scale: 0, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2)' }, 0.9)
        .from('#s1 .cue', { y: 16, opacity: 0, duration: 0.6, ease }, 1.2)
        .to('#s1 .peek', { rotate: -9, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.8);
      const s1 = { trigger: '#s1', start: 'top top', end: 'bottom top', scrub: true };
      G.to('#s1 .plate svg', { rotate: 40, yPercent: -10, ease: 'none', scrollTrigger: s1 });
      G.to('#s1 .q1', { y: -140, x: -60, rotate: -40, ease: 'none', scrollTrigger: s1 });
      G.to('#s1 .q2', { y: -90, x: 40, rotate: 30, ease: 'none', scrollTrigger: s1 });
      G.to('#s1 .txt', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { ...s1, start: '20% top' } });
      G.to('#s1 .cue', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#s1', start: 'top top', end: '15% top', scrub: true } });

      /* 2 · the guide hops in, words light up as you read */
      G.timeline({ scrollTrigger: { trigger: '#s2', start: 'top 80%', end: 'center 55%', scrub: 0.7 } })
        .from('#s2 .guide img', { yPercent: 60, scaleY: 0.8, opacity: 0, ease: 'back.out(1.4)' })
        .from('#s2 .bub', { scale: 0, rotate: -12, transformOrigin: '80% 100%', ease: 'back.out(2.2)' }, '-=.2')
        .from('#s2 .eye', { y: 16, opacity: 0, ease }, '<')
        .fromTo('#s2 h2 .w', { opacity: 0.12, y: 10 }, { opacity: 1, y: 0, stagger: 0.18, ease: 'none' }, '<')
        .from('#s2 .lead', { y: 16, opacity: 0, ease })
        .from('#s2 .dd', { scale: 0, opacity: 0, stagger: 0.1, ease: 'back.out(2)' }, '<');
      G.to('#s2 .guide img', { y: -14, rotate: -3, duration: 1.3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      G.to('#s2 .hill', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '#s2', scrub: true } });

      /* 3 · the profile: card builds, milk gets tapped, milk dishes hide (pinned) */
      G.set('#s3 .dish.m svg, #s3 .dish.m .nm', { opacity: 1, filter: 'grayscale(0)' });
      G.set('#s3 .hid', { opacity: 0, scale: 0.4 });
      G.timeline({ scrollTrigger: { trigger: '#s3', start: 'top top', end: () => '+=' + innerHeight * 1.5, pin: true, scrub: 0.7, anticipatePin: 1 } })
        .from('#s3 .eye, #s3 h2, #s3 .lead', { y: 30, opacity: 0, stagger: 0.08, ease })
        .from('#s3 .card', { y: 50, rotate: -3, opacity: 0, ease: 'back.out(1.2)' }, '<.1')
        .from('#s3 .clip', { y: 40, rotate: 10, opacity: 0, ease: 'back.out(1.6)' }, '<.1')
        .from('#s3 .who, #s3 .lab, #s3 .chip', { y: 12, opacity: 0, stagger: 0.05, ease })
        .from('#s3 .dish', { y: 22, scale: 0.8, opacity: 0, stagger: 0.06, ease: 'back.out(1.6)' })
        .fromTo('#s3 .chip.milk .rip', { scale: 0.6, opacity: 1 }, { scale: 1.6, opacity: 0, ease: 'power2.out' }, '+=.25')
        .from('#s3 .chip.milk .on', { scale: 0, opacity: 0, ease: 'back.out(1.8)' }, '<')
        .to('#s3 .dish.m svg, #s3 .dish.m .nm', { opacity: 0.22, filter: 'grayscale(1)', stagger: 0.05, ease }, '+=.1')
        .to('#s3 .hid', { opacity: 1, scale: 1, stagger: 0.08, ease: 'back.out(2)' }, '<.15')
        .from('#s3 .sub', { y: 16, opacity: 0, ease })
        .to({}, { duration: 0.4 });

      /* 4 · the kitchen: ingredients drop into the pot, checks tick (pinned) */
      const kit = $('#s4 .kit');
      const potY = () => kit.clientHeight * 0.64;
      G.set('#s4 .checks path', { strokeDashoffset: 24 });
      const t4 = G.timeline({ scrollTrigger: { trigger: '#s4', start: 'top top', end: () => '+=' + innerHeight * 1.4, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true } })
        .fromTo('#s4 .eye, #s4 h2, #s4 .lead', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease })
        .fromTo('#s4 .kit>img', { scale: 0.85, y: 30, opacity: 0 }, { scale: 1, y: 0, opacity: 1, ease: 'back.out(1.3)' }, '<.1')
        .fromTo('#s4 .disc', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, ease }, '<')
        .fromTo('#s4 .checks li', { x: 24, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.1, ease }, '<.2');
      $$('#s4 .ing').forEach((el, i) => {
        t4.fromTo(el, { y: -80, opacity: 0, rotate: -30 }, { y: potY, rotate: 160, opacity: 1, ease: 'power2.in', duration: 0.6 }, 1 + i * 0.35)
          .fromTo(el, { scale: 1 }, { scale: 0.3, opacity: 0, duration: 0.15, ease: 'power1.in', immediateRender: false }, '>-0.05');
        if (i < 3) t4.fromTo($$('#s4 .checks path')[i], { strokeDashoffset: 24 }, { strokeDashoffset: 0, duration: 0.3, ease: 'power1.out' }, 1.3 + i * 0.4);
      });
      t4.to({}, { duration: 0.4 });
      G.fromTo('#s4 .steam', { opacity: 0.2, y: 10 }, { opacity: 0.95, y: -10, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      /* 5 · the lunchbox fills, closes, gets named and sealed (pinned) */
      G.timeline({ scrollTrigger: { trigger: '#s5', start: 'top top', end: () => '+=' + innerHeight * 1.5, pin: true, scrub: 0.7, anticipatePin: 1 } })
        .from('#s5 .eye, #s5 h2, #s5 .lead', { y: 30, opacity: 0, stagger: 0.08, ease })
        .from('#s5 .box', { y: 60, rotate: 4, opacity: 0, ease: 'back.out(1.3)' }, '<.1')
        .from('#s5 .cp .f', { scale: 0, rotate: -40, opacity: 0, stagger: 0.25, ease: 'back.out(1.6)' })
        .from('#s5 .lid', { yPercent: -150, rotate: -14, opacity: 0, ease: 'power2.in' }, '+=.15')
        .to('#s5 .lb', { y: 6, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' })
        .from('#s5 .stk', { scale: 1.9, rotate: 25, opacity: 0, ease: 'back.out(1.7)' })
        .from('#s5 .seal', { y: 40, scaleX: 0.4, opacity: 0, ease: 'back.out(1.6)' })
        .from('#s5 .dd', { scale: 0, opacity: 0, stagger: 0.1, ease: 'back.out(2)' }, '<')
        .to({}, { duration: 0.4 });

      /* 6 · the road: the town slides by, the bike rides, tracking fills (pinned) */
      const strip = $('#strip'), road = $('#s6 .road');
      const ride = () => Math.max(0, strip.offsetWidth - road.clientWidth); // RTL: the town moves right
      const tstat = $('#tstat'), tsteps = $$('#s6 .steps li'), tsl = $('#tsteps');
      const label = ['استلمنا', 'بالمطبخ', 'بالطريق', 'وصل'];
      const setTrack = p => {
        const k = p < 0.08 ? 1 : p < 0.96 ? 2 : 3;
        tsteps.forEach((li, j) => li.classList.toggle('on', j <= k));
        tstat.textContent = label[k];
        const kf = k === 2 ? 2 + Math.min(1, (p - 0.08) / 0.88) * 0.98 : k;
        tsl.style.setProperty('--p', String(kf / 3));
      };
      setTrack(0);
      G.timeline({ scrollTrigger: { trigger: '#s6', start: 'top top', end: () => '+=' + innerHeight * 2.2, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => setTrack(Math.min(1, Math.max(0, (self.progress - 0.12) / 0.85))) } })
        .fromTo('#s6 .eye, #s6 h2, #s6 .lead', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease, duration: 0.3 })
        .fromTo('#s6 .track', { y: 30, opacity: 0 }, { y: 0, opacity: 1, ease: 'back.out(1.4)', duration: 0.3 }, '<.1')
        .fromTo(strip, { x: 0 }, { x: ride, ease: 'none', duration: 3 }, 0.4)
        .fromTo('#rider', { x: 0 }, { x: () => -road.clientWidth * (small() ? 0.08 : 0.16), ease: 'power1.inOut', duration: 3 }, 0.4);
      G.to('#rider img', { y: -6, duration: 0.18, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      /* 7 · arrival: confetti and the download */
      G.timeline({ scrollTrigger: { trigger: '#s7', start: 'top 75%', end: 'top 15%', scrub: 0.7 } })
        .from('#s7 .glow', { scale: 0.5, opacity: 0, ease })
        .from('#s7 .arr', { x: -80, rotate: -6, opacity: 0, ease: 'back.out(1.3)' }, '<')
        .from('#s7 .eye', { y: 16, opacity: 0, ease }, '<.1')
        .from('#s7 h2 .w', { yPercent: 100, opacity: 0, stagger: 0.07, ease }, '<.05')
        .from('#s7 .lead, #s7 .cta, #s7 .wa, #s7 .foot, #s7 .note', { y: 18, opacity: 0, stagger: 0.06, ease }, '<.2');
      G.from('#confetti .cf', { y: () => G.utils.random(80, 220), opacity: 0, scale: 0.2, stagger: { each: 0.02, from: 'random' }, ease: 'power2.out',
        scrollTrigger: { trigger: '#s7', start: 'top 55%', end: 'top 5%', scrub: 0.6 } });

      track();
    });
  }

  /* ---------- loader (real progress: art + fonts) ---------- */
  const loader = $('#loader'), intro = $('#intro'), pct = $('#pct'), ring = $('#ringP');
  const urls = [...new Set($$('img[data-pre]').map(i => i.getAttribute('src')))];
  let done = 0; const total = urls.length + 1;
  urls.forEach(u => { const im = new Image(); im.onload = im.onerror = () => done++; im.src = u; });
  Promise.all([d.fonts.load('800 40px Baloo', 'لقمة'), d.fonts.load('400 16px Plex', 'لقمة'), d.fonts.load('600 16px Plex', 'لقمة')]).catch(() => {}).finally(() => done++);

  const t0 = performance.now(), minMs = reduce ? 300 : 1500, maxMs = 9000;
  let shown = 0, finished = false;
  const tick = now => {
    const el = now - t0;
    const goal = Math.min(done / total, el / minMs, 1);
    shown += (goal - shown) * (reduce ? 1 : 0.14);
    if (goal - shown < 0.004) shown = goal;
    ring.setAttribute('stroke-dashoffset', String(100 - shown * 100));
    pct.textContent = arNum(Math.round(shown * 100)) + '٪';
    if ((shown >= 1 || el > maxMs) && !finished) { finished = true; setTimeout(openIntro, reduce ? 0 : 250); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  function openIntro() {
    loader.classList.add('out');
    loader.setAttribute('aria-hidden', 'true');
    setTimeout(() => { intro.classList.add('ready'); $('#enter').focus({ preventScroll: true }); }, reduce ? 0 : 380);
    setTimeout(() => { loader.style.display = 'none'; }, reduce ? 320 : 950);
  }

  /* ---------- the entrance ---------- */
  const enter = jump => {
    if (intro.classList.contains('open')) return;
    intro.classList.add('open');
    root.classList.add('entered');
    const after = () => {
      intro.classList.add('gone');
      root.classList.remove('locked');
      if (lenis) lenis.start();
      if (ST) ST.refresh();
      if (jump) goTo(6, true);
      else if (s1Intro) s1Intro.play();
      (jump ? $('#s7 .b1') : $('.brand')).focus({ preventScroll: true });
    };
    setTimeout(after, reduce ? 320 : 1000);
  };
  $('#enter').addEventListener('click', () => enter(false));
  $('#skip').addEventListener('click', () => enter(true));
  intro.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return; // keep focus inside the entrance while it is open
    const f = $$('button', intro), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.addEventListener('load', () => { if (ST) ST.refresh(); });
})();
