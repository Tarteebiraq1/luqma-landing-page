/* Luqma landing: kitchen doors with the app's opening, then a full-screen story told with the app's own scenes. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const secs = $$('main .sec');

  /* ---------- the app's scenes, opened up to fill the screen ---------- */
  // each app scene is a background drawing + the character; the background fills the section,
  // the character stands on its own so the words can sit beside it
  const parts = n => { const t = d.createElement('div'); t.innerHTML = window.sceneBlock(n); return t; };
  $$('[data-bg]').forEach(el => {
    const t = parts(+el.dataset.bg), bg = $('.sc-bg', t);
    bg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    $$('ellipse[cx="165"][cy="196"]', bg).forEach(e => e.remove()); // the app's floor shadow; the character brings its own
    el.append(bg);
  });
  $$('[data-char]').forEach(el => { const t = parts(+el.dataset.char); el.prepend($('.scene', t)); });

  /* the app logo, big, in "meet him" (own ids so the copies do not clash) */
  const logoSVG = $('#introLogo').innerHTML;
  const meet = $('#meetLogo');
  const playMeet = () => { meet.innerHTML = logoSVG.replace(/lqc/g, 'lqc2'); };
  playMeet();

  /* headings that light up word by word (keeps Arabic shaping inside each word) */
  $$('.split').forEach(el => {
    const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  });

  /* confetti for the arrival */
  {
    const svg = $('#confetti'), cols = ['#FF6A1A', '#3DB24F', '#F6B623', '#FF8FA3', '#8E5CC7'];
    let h = '', seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 30; i++) {
      const tb = i < 20, x = tb ? 3 + rnd() * 92 : (i % 2 ? 1 + rnd() * 5 : 94 + rnd() * 4), y = tb ? 9 + rnd() * 20 : 30 + rnd() * 50;
      h += `<rect class="cf" x="${x}%" y="${y}%" width="${i % 2 ? 12 : 8}" height="${i % 2 ? 6 : 14}" rx="3" fill="${cols[i % 5]}" style="transform-box:fill-box;transform-origin:center;transform:rotate(${(i * 47) % 360}deg)"/>`;
    }
    svg.innerHTML = h;
  }

  /* the lunchbox: the lid goes in front of the box (it closes over it), the name sticker sits on the closed lid */
  const lbw = $('.lbw'), lb = $('.lb-art', lbw), lbTag = $('.lb-tag', lbw);
  const foods = $$('.lb-food', lb);
  const lid = $('.lb-lid', lb);
  // the page draws the room and the desk; drop the drawing's own glow and short desk so nothing ends in a hard edge
  lbTag.style.transform = 'translate(-50%,-50%) rotate(-4deg)';
  const placeTag = () => {
    const r = lb.getBoundingClientRect(), w = lbw.getBoundingClientRect();
    lbTag.style.left = ((r.left - w.left) + r.width * (190 / 360)) + 'px';
    lbTag.style.top = ((r.top - w.top) + r.height * (68 / 190)) + 'px';
  };

  const fitLines = () => $$('#kitchen h2, #box h2').forEach(h => {
    h.style.fontSize = '';
    if (innerWidth > 900) return;
    let fs = parseFloat(getComputedStyle(h).fontSize);
    while (h.scrollWidth > h.clientWidth + 1 && fs > 15) { fs -= 0.5; h.style.fontSize = fs + 'px'; }
  });
  fitLines(); addEventListener('resize', fitLines); if (d.fonts) d.fonts.ready.then(fitLines);

  /* ---------- smooth scroll + scroll story (GSAP) ---------- */
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !!(G && ST) && !reduce;
  if (G && ST) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }
  let lenis = null;
  if (motion && window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const top = el => { const p = el.parentElement; return ((p && p.classList.contains('pin-spacer')) ? p : el).getBoundingClientRect().top + window.scrollY; };
  const goTo = (i, instant) => {
    const el = secs[i]; if (!el) return;
    const y = top(el);
    if (lenis) lenis.scrollTo(y, { duration: instant ? 0 : 1.5, immediate: !!instant });
    else window.scrollTo({ top: y, behavior: instant || reduce ? 'auto' : 'smooth' });
  };
  d.addEventListener('click', e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault(); goTo(+a.dataset.go);
  });

  /* tracking card follows the scroll */
  const steps = $$('#steps li'), stepsEl = $('#steps'), tstat = $('#tstat');
  const labels = ['استلمنا', 'بالمطبخ', 'بالطريق', 'وصل'];
  const setTrack = p => {
    const k = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.94 ? 2 : 3;
    steps.forEach((li, j) => li.classList.toggle('on', j <= k));
    stepsEl.style.setProperty('--p', String(k / 3));
    tstat.textContent = labels[k];
  };
  setTrack(0.5);

  // the plate drops onto the table when you walk in
  const dropPlate = () => {
    if (!motion) return;
    G.timeline()
      .fromTo('#q .plate-wrap', { y: () => -innerHeight * 0.9, rotate: -25 }, { y: 0, rotate: 0, duration: 1, ease: 'bounce.out', overwrite: 'auto' })
      .fromTo('#q .pshadow', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
      .fromTo('#q .plate .q', { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2.5)' }, 0.85)
      .fromTo('#q .cut', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 0.5)
      .fromTo('#q .chipf', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(2)' }, 0.7)
      .fromTo('#q h1 .w', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out' }, 0.3);
  };

  const startStory = () => {
    placeTag(); addEventListener('resize', placeTag);
    if (!motion) { $('#milk').classList.add('on'); $$('.dish.m').forEach(x => { x.style.opacity = .35; $('em', x).style.opacity = 1; }); $$('.feat .ok').forEach(o => { o.style.transform = 'none'; }); lbTag.style.opacity = 1; setTrack(1); return; }
    const ease = 'power3.out', vh = () => innerHeight;
    const pin = (sel, len) => ({ trigger: sel, start: 'top top', end: () => '+=' + vh() * len, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true });

    /* 1 · the question: plate turns and lifts as you leave, words drift up */
    const q1 = { trigger: '#q', start: 'top top', end: 'bottom top', scrub: true };
    G.fromTo('#q .plate', { rotate: 0 }, { rotate: 70, ease: 'none', immediateRender: false, scrollTrigger: q1 });
    G.fromTo('#q .chipf.a', { yPercent: 0 }, { yPercent: -220, ease: 'none', immediateRender: false, scrollTrigger: q1 });
    G.fromTo('#q .chipf.b', { yPercent: 0 }, { yPercent: -140, ease: 'none', immediateRender: false, scrollTrigger: q1 });
    G.fromTo('#q .content', { yPercent: 0, opacity: 1 }, { yPercent: -20, opacity: 0.2, ease: 'none', immediateRender: false, scrollTrigger: { ...q1, start: '12% top' } });
    G.fromTo('#q .cue', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#q', start: 'top top', end: '10% top', scrub: true } });

    /* 2 · meet him: the logo grows in from the hill, words light up as you read */
    G.timeline({ scrollTrigger: { trigger: '#hi', start: 'top 80%', end: 'center 52%', scrub: 0.7 } })
      .fromTo('#hi .hill', { yPercent: 40 }, { yPercent: 0, ease })
      .fromTo('#hi .logo-wrap', { scale: 0.4, rotate: -20, yPercent: 30, opacity: 0 }, { scale: 1, rotate: 0, yPercent: 0, opacity: 1, ease: 'back.out(1.5)' }, '<')
      .fromTo('#hi .bubble', { scale: 0, opacity: 0, transformOrigin: '15% 100%' }, { scale: 1, opacity: 1, ease: 'back.out(2.2)' }, '-=.2')
      .fromTo('#hi h2 .w', { opacity: 0.12, y: 14 }, { opacity: 1, y: 0, stagger: 0.18, ease: 'none' }, '<')
      .fromTo('#hi .lead, #hi .next', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, ease });
    ST.create({ trigger: '#hi', start: 'top 55%', onEnter: playMeet, onEnterBack: playMeet });

    // every full scene: the world zooms out a little, the character rises in
    const sceneIn = (tl, id) => tl
      .fromTo(`#${id} .bgw`, { scale: 1.18 }, { scale: 1, ease: 'power2.out' }, 0)
      .fromTo(`#${id} .charw`, { yPercent: 60 }, { yPercent: 0, ease: 'back.out(1.2)' }, 0.1);

    /* 3 · the profile: card builds, milk gets tapped, milk dishes hide (pinned) */
    sceneIn(G.timeline({ scrollTrigger: { ...pin('#kid', 1.7), onUpdate: s => $('#milk').classList.toggle('on', s.progress > 0.55) } }), 'kid')
      .fromTo('#kid .kick, #kid h2, #kid .lead', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease }, 0.1)
      .fromTo('#kid .pcard', { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'back.out(1.2)' })
      .fromTo('#kid .chip', { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, ease })
      .fromTo('#kid .dish', { y: 16, scale: 0.8, opacity: 0 }, { y: 0, scale: 1, opacity: 1, stagger: 0.06, ease: 'back.out(1.6)' })
      .fromTo('#kid .chip.milk .rip', { scale: 0.6, opacity: 1 }, { scale: 1.6, opacity: 0, ease: 'power2.out' }, '+=.2')
      .to('#kid .dish.m', { opacity: 0.35, filter: 'grayscale(1)', stagger: 0.06, ease }, '+=.05')
      .fromTo('#kid .dish em', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, stagger: 0.08, ease: 'back.out(2)' }, '<.1')
      .fromTo('#kid .note-ok', { y: 18, opacity: 0 }, { y: 0, opacity: 1, ease })
      .to({}, { duration: 0.3 });

    /* 4 · the kitchen: ingredients fall into the pot, each promise gets its tick (pinned) */
    const t4 = sceneIn(G.timeline({ scrollTrigger: pin('#kitchen', 1.6) }), 'kitchen')
      .fromTo('#kitchen .kick, #kitchen h2', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease }, 0.1)
      .fromTo('#kitchen .feat', { x: -30, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.08, ease }, 0.3);
    const potY = () => $('#kitchen .charw').clientHeight * 0.64;
    $$('#kitchen .ing').forEach((el, i) => {
      t4.fromTo(el, { y: -160, opacity: 0, rotate: -30, scale: 1 }, { y: potY, rotate: 160, opacity: 1, ease: 'power2.in', duration: 0.55 }, 0.9 + i * 0.32)
        .to(el, { scale: 0.2, opacity: 0, duration: 0.12, ease: 'power1.in' }, '>-0.04');
      if (i < 3) t4.fromTo($$('#kitchen .feat .ok')[i], { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.25, ease: 'back.out(2.4)' }, 1.15 + i * 0.36);
    });
    t4.to({}, { duration: 0.35 });

    /* 5 · the lunchbox: food goes in, the lid comes down, the name sticker goes on (pinned) */
    G.timeline({ scrollTrigger: pin('#box', 1.7) })
      .fromTo('#box .lb-art', { scale: 1.1, transformOrigin: '52% 90%' }, { scale: 1, ease: 'power2.out' }, 0)
      .fromTo('#box .kick, #box h2, #box .lead', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease }, 0.1)
      .fromTo(lid, { y: -70, opacity: 0 }, { y: -34, opacity: 1, ease }, 0.2)
      .fromTo(foods, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, stagger: 0.22, ease: 'back.out(1.7)' })
      .to(lid, { y: 10, rotation: 8, svgOrigin: '190 64', ease: 'power2.in' }, '+=.1')
      .to('#box .lb-art', { y: 6, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' })
      .fromTo(lbTag, { xPercent: -50, yPercent: -50, scale: 1.8, rotate: 20, opacity: 0 }, { xPercent: -50, yPercent: -50, scale: 1, rotate: -4, opacity: 1, ease: 'back.out(1.8)' })
      .fromTo('#box .tag', { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease }, '<')
      .to({}, { duration: 0.3 });

    /* 6 · the road: he rides across the screen while the order moves along (pinned) */
    sceneIn(G.timeline({ scrollTrigger: { ...pin('#road', 2.2), onUpdate: s => setTrack(Math.min(1, Math.max(0, (s.progress - 0.1) / 0.85))) } }), 'road')
      .fromTo('#road .kick, #road h2, #road .lead', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease, duration: 0.3 }, 0.1)
      .fromTo('#road .track', { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'back.out(1.3)', duration: 0.3 }, 0.3)
      .fromTo('#road .sc-city.far', { x: 0 }, { x: () => innerWidth > 900 ? -10 : -3, ease: 'none', duration: 2.4 }, 0.2)
      .fromTo('#road .sc-city.mid', { x: 0 }, { x: () => innerWidth > 900 ? -24 : -7, ease: 'none', duration: 2.4 }, 0.2)
      .fromTo('#road .charw', { x: () => innerWidth > 900 ? innerWidth * 0.05 : innerWidth * 0.12 }, { x: () => innerWidth > 900 ? -innerWidth * 0.04 : -innerWidth * 0.08, ease: 'none', duration: 2.4, immediateRender: false }, 0.2)
      .to({}, { duration: 0.3 });

    /* 7 · arrival: the door, confetti and the download */
    G.timeline({ scrollTrigger: { trigger: '#home', start: 'top 85%', end: 'top 10%', scrub: 0.7 } })
      .fromTo('#home .bgw', { scale: 1.15 }, { scale: 1, ease: 'power2.out' }, 0)
      .fromTo('#home .charw', { x: -120, opacity: 0 }, { x: 0, opacity: 1, ease: 'back.out(1.3)' }, 0.1)
      .fromTo('#home h2 .w', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.07, ease }, 0.2)
      .fromTo('#home .lead, #home .cta, #home .ig, #home .foot, #home .note', { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, ease }, '<.2');
    G.fromTo('#confetti .cf', { y: () => G.utils.random(80, 220), opacity: 0, scale: 0.2 }, { y: 0, opacity: 1, scale: 1, stagger: { each: 0.02, from: 'random' }, ease: 'power2.out',
      scrollTrigger: { trigger: '#home', start: 'top 55%', end: 'top 0%', scrub: 0.6 } });

    ST.addEventListener('refresh', placeTag);
    ST.refresh();
  };

  /* chapter dots, header and progress */
  const dots = $$('#dots a'), hd = $('#hd'), progI = $('#progI');
  const dotIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = secs.indexOf(e.target);
    dots.forEach((a, k) => { a.classList.toggle('on', k === i); if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }), { rootMargin: '-50% 0px -50% 0px' });
  const onScroll = () => {
    const y = window.scrollY, max = root.scrollHeight - innerHeight;
    hd.classList.toggle('solid', y > 10);
    progI.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* placeholder buttons say plainly that the link comes later */
  const toast = $('#toast'); let tt;
  const msg = { play: 'رابط Google Play ينضاف لما ينزل التطبيق على المتجر.', ios: 'App Store ينضاف إذا نزل التطبيق للآيفون.' };
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    toast.textContent = msg[b.dataset.ph]; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2800);
  });

  /* ---------- the entrance: the app's opening on a sign, between the kitchen doors ---------- */
  const intro = $('#intro'), introLogo = $('#introLogo'), bar = $('.bar i', intro);
  const replay = el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
  const playIntro = () => {
    introLogo.innerHTML = logoSVG;
    intro.classList.remove('ready');
    replay(bar); $$('h1,.en,.slog,.halo', intro).forEach(replay);
    const fonts = d.fonts ? d.fonts.ready : Promise.resolve();
    Promise.all([fonts, new Promise(r => setTimeout(r, reduce ? 200 : 2900))]).then(() => {
      intro.classList.add('ready');
      $('#enter').focus({ preventScroll: true });
    });
  };
  let started = false;
  const enter = jump => {
    if (intro.classList.contains('open')) return;
    intro.classList.add('open');                       // the sign lifts, the doors swing open
    root.classList.remove('locked');
    root.classList.add('entered');
    window.scrollTo(0, 0);
    if (lenis) { lenis.scrollTo(0, { immediate: true }); lenis.start(); }
    if (!started) { started = true; secs.forEach(s => dotIO.observe(s)); startStory(); }
    else if (ST) ST.refresh();
    setTimeout(() => intro.classList.add('gone'), reduce ? 50 : 1250);
    if (jump) setTimeout(() => goTo(6, true), 80);
    else setTimeout(dropPlate, reduce ? 0 : 350);
    setTimeout(() => (jump ? $('#home .btn') : $('.brand')).focus({ preventScroll: true }), 900);
  };
  $('#enter').addEventListener('click', () => enter(false));
  $('#skip').addEventListener('click', () => enter(true));
  intro.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button', intro).filter(b => b.offsetParent), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* "back to the start": the doors swing shut again, the sign comes back */
  $('#restart').addEventListener('click', () => {
    if (lenis) { lenis.stop(); lenis.scrollTo(0, { immediate: true, force: true }); }
    window.scrollTo(0, 0);
    root.classList.add('locked');
    intro.classList.remove('gone');
    void intro.offsetWidth;
    requestAnimationFrame(() => { intro.classList.remove('open'); root.classList.remove('entered'); });
    playIntro();
  });

  playIntro();
  onScroll();
})();
