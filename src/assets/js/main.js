// Import GA4 analytics tracking
import './analytics.js';

// Phone number rules per country, for the contact chat (partials/concierge.njk).
// Loaded on demand as a separate chunk, so pages that never check a phone number do not download it.
window.zlLoadPhone = () => import('libphonenumber-js/min');

// Import Alpine.js and plugins
import Alpine from 'alpinejs';
import collapse from '@alpinejs/collapse';

// Import GSAP
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Import Lottie + Search icon animation data
import lottie from 'lottie-web';
import searchSparkleData from '../icons/search-sparkle.json';

// Import Lenis smooth scroll
import Lenis from 'lenis';

// Import Three.js infinity loop
import { initThreeInfinity, initThreeInfinityZoom } from './infinity-threejs.js';

// Import Stripe WebGL Gradient
import { StripeGradient } from './stripe-gradient.js';

// Expose GSAP globally so Alpine x-data can reference it
window.gsap = gsap;

// Resource-download form (lead-capture-form-v2.njk) generates a PDF from
// on-page content client-side. It lives in an x-data attribute string,
// which Vite never import-analyzes, so a bare `import('html2pdf.js')`
// there would try to resolve as a literal browser module specifier and
// fail. Routing the dynamic import through this real module lets Vite
// code-split it into its own chunk instead, loaded only when called.
window.loadHtml2Pdf = () => import('html2pdf.js').then((m) => m.default);

// Register plugins before starting
Alpine.plugin(collapse);

// Make Alpine available globally
window.Alpine = Alpine;

// ─── Smooth Scroll (Lenis) ──────────────────────────────────────
let lenis = null;

function initSmoothScroll() {
  // Honour reduced-motion: fall back to native scrolling
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  // Exposed so other components (e.g. the navbar-v2 mega-menu) can pause/resume
  // page scroll via lenis.stop()/lenis.start() while an overlay is open.
  window.__lenis = lenis;

  // Keep ScrollTrigger in sync with Lenis' scroll position
  lenis.on('scroll', ScrollTrigger.update);

  // Drive Lenis from GSAP's ticker (single RAF loop — avoids jitter)
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Recompute ScrollTrigger's cached trigger positions. Needed whenever Alpine
// toggles an x-show panel of a different height (e.g. the Platform tabs) —
// that reflows everything below it, but ScrollTrigger only knows about the
// layout as it was at initial page load, so reveals below the toggled panel
// (FAQ, CTA, News & Insights, etc.) would otherwise never re-trigger and
// stay stuck at their pre-reveal opacity: 0.
window.refreshScrollTriggers = () => ScrollTrigger.refresh();

// Lenis-aware programmatic scroll (target = px number or element/selector)
function scrollTo(target, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, { immediate });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
  }
}

// ─── Full-Page Background Blob — scroll-driven drift (Homepage) ──
// Single owner of #page-blob-1's transform DURING the hero. The scrub
// ScrollTrigger and the ambient wander never run at the same time —
// we kill one before starting the other, so they can't fight (the old
// "sometimes moves, sometimes not" bug).
let _pageBlobDrift = null;

function buildPageBlobDrift() {
  const pb1 = document.querySelector('#page-blob-1');
  if (!pb1) return null;

  // Drift from the top-left toward the hero mockup, tied to scroll.
  // scrub:1.5 = follows the scroll closely but with a smooth, slight lag.
  return gsap.to(pb1, {
    x: 350,
    y: 220,
    scaleX: 0.85,
    scaleY: 0.8,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero-dark',
      start: 'top -80',
      end: () => '+=' + window.innerHeight * 1.5,
      scrub: 1.5,
    },
  });
}

function initPageBackground() {
  _pageBlobDrift = buildPageBlobDrift();
}

function killPageBlobDrift() {
  if (!_pageBlobDrift) return;
  if (_pageBlobDrift.scrollTrigger) _pageBlobDrift.scrollTrigger.kill();
  _pageBlobDrift.kill();
  _pageBlobDrift = null;
}

// ─── Blob Ambient Float (post-metrics) ───────────────────────────
let _blobAmbientActive = false;

function startBlobAmbient() {
  if (_blobAmbientActive) return;
  _blobAmbientActive = true;

  // Hand off control: remove the scroll-driven drift so it can't fight
  // the ambient wander over pb1's transform.
  killPageBlobDrift();

  const pb1 = document.querySelector('#page-blob-1');
  const pb2 = document.querySelector('#page-blob-2');
  const pb3 = document.querySelector('#page-blob-3');
  if (!pb1) return;

  // Clear any residual tweens before the wander takes over.
  gsap.killTweensOf([pb1, pb2, pb3].filter(Boolean));

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // pb1 CSS center is at ~(250px, 200px) in viewport.
  // Keep it within viewport: x shift keeps center in [0, vw], y in [0, vh]
  function wander1() {
    if (!_blobAmbientActive) return;
    gsap.to(pb1, {
      x: gsap.utils.random(-220, vw - 300),
      y: gsap.utils.random(-150, vh - 150),
      scaleX: gsap.utils.random(0.8, 1.6),
      scaleY: gsap.utils.random(0.7, 1.4),
      duration: gsap.utils.random(5, 9),
      ease: 'sine.inOut',
      onComplete: wander1
    });
  }
  wander1();

  if (pb2) {
    function wander2() {
      if (!_blobAmbientActive) return;
      gsap.to(pb2, {
        x: gsap.utils.random(-(vw * 0.3), vw * 0.2),
        y: gsap.utils.random(-vh * 0.2, vh * 0.5),
        scaleX: gsap.utils.random(0.6, 1.5),
        scaleY: gsap.utils.random(0.6, 1.4),
        duration: gsap.utils.random(7, 12),
        ease: 'sine.inOut',
        onComplete: wander2
      });
    }
    gsap.delayedCall(1.5, wander2);
  }

  if (pb3) {
    function wander3() {
      if (!_blobAmbientActive) return;
      gsap.to(pb3, {
        x: gsap.utils.random(-(vw * 0.2), vw * 0.3),
        y: gsap.utils.random(-vh * 0.3, vh * 0.3),
        scaleX: gsap.utils.random(0.5, 1.3),
        scaleY: gsap.utils.random(0.5, 1.2),
        duration: gsap.utils.random(9, 15),
        ease: 'sine.inOut',
        onComplete: wander3
      });
    }
    gsap.delayedCall(3, wander3);
  }
}

function stopBlobAmbient() {
  if (!_blobAmbientActive) return;
  _blobAmbientActive = false;
  const pb1 = document.querySelector('#page-blob-1');
  const pb2 = document.querySelector('#page-blob-2');
  const pb3 = document.querySelector('#page-blob-3');
  // Stop the wander only — the scroll-driven drift is rebuilt by the
  // caller (onEnterBack) after pb1 is reset to its start position.
  gsap.killTweensOf([pb1, pb2, pb3].filter(Boolean));
}

// ─── Hero Background Blob Animation ──────────────────────────────
function initHeroBackground() {
  const b1 = document.querySelector('#hero-blob-1');
  const b2 = document.querySelector('#hero-blob-2');
  const b3 = document.querySelector('#hero-blob-3');
  if (!b1) return;

  // Blob 1 — drift right + down, gentle breathing
  gsap.to(b1, { x: 80, y: 50, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.to(b1, { scale: 1.15, opacity: 0.7, duration: 3.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 0.5 });

  // Blob 2 — medium diagonal, offset phase
  gsap.to(b2, { x: -60, y: 40, duration: 7, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1 });

  // Blob 3 — large sweep
  gsap.to(b3, { x: 50, y: -30, duration: 10, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.5 });
}

// ─── Stripe WebGL Canvas Gradient ────────────────────────────────
function initStripeCanvas() {
  const canvas = document.querySelector('#gradient-canvas');
  if (canvas) {
    window.stripeGradient = new StripeGradient();
    window.stripeGradient.initGradient('#gradient-canvas');
  }
}

// ─── Split headline text into .hero-word spans ────────────────────
function splitHeadlineWords(h1) {
  const result = [];
  h1.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      // Split plain text by spaces, wrap each word
      node.textContent.split(/(\s+)/).forEach(token => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          result.push(document.createTextNode(token));
        } else {
          const span = document.createElement('span');
          span.className = 'hero-word';
          span.textContent = token;
          result.push(span);
        }
      });
    } else if (node.nodeName === 'BR') {
      result.push(node.cloneNode());
    } else if (node.nodeName === 'SPAN') {
      // Colored inner span — keep wrapper, split its text children
      const wrapper = node.cloneNode(false);
      node.childNodes.forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          child.textContent.split(/(\s+)/).forEach(token => {
            if (!token) return;
            if (/^\s+$/.test(token)) {
              wrapper.appendChild(document.createTextNode(token));
            } else {
              const span = document.createElement('span');
              span.className = 'hero-word';
              span.textContent = token;
              wrapper.appendChild(span);
            }
          });
        }
      });
      result.push(wrapper);
    }
  });
  h1.innerHTML = '';
  result.forEach(n => h1.appendChild(n));
}

// ─── Hero Carousel GSAP Animation ────────────────────────────────
function initHeroCarousel() {
  const slides = document.querySelectorAll('[data-slide]');
  if (!slides.length) return;

  document.querySelectorAll('.hero-headline').forEach(splitHeadlineWords);

  const TOTAL = 3;
  let current = 0;

  // Hide everything first
  gsap.set(slides, { autoAlpha: 0, pointerEvents: 'none' });
  gsap.set(document.querySelectorAll('[data-slide] .hero-word'), { y: 24, autoAlpha: 0 });
  gsap.set(document.querySelectorAll('[data-slide] .inline-block'), { autoAlpha: 0 });

  // ── Indicators: active pill + progress fill ────────────────────
  const DURATION = 7; // seconds per slide
  let paused = false;
  let progressTween = null;
  const dots = Array.from(document.querySelectorAll('[data-dot-pos]'));
  const pauseBtn = document.querySelector('#hero-pause');

  function setActiveDot(index) {
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === index);
      const fill = d.querySelector('.hero-dot-fill');
      if (fill && i !== index) gsap.set(fill, { scaleX: 0 });
    });
  }

  // Fill the active pill over DURATION; advance on complete. The tween
  // IS the autoplay clock, so visual progress and advance stay in sync.
  function startProgress() {
    if (progressTween) progressTween.kill();
    const fill = dots[current] && dots[current].querySelector('.hero-dot-fill');
    if (!fill) return;
    gsap.set(fill, { scaleX: 0 });
    progressTween = gsap.to(fill, {
      scaleX: 1,
      duration: DURATION,
      ease: 'none',
      onComplete: () => goTo((current + 1) % TOTAL),
    });
    if (paused) progressTween.pause();
  }

  // ── Core transition ────────────────────────────────────────────
  function transitionTo(next, prev) {
    // Separate content divs from mockup divs — avoids autoAlpha flash
    const outContent = document.querySelectorAll(`[data-slide="${prev}"]:not(.hero-mockup-slide)`);
    const inContent  = document.querySelectorAll(`[data-slide="${next}"]:not(.hero-mockup-slide)`);
    const outMockup  = document.querySelector(`.hero-mockup-slide[data-slide="${prev}"]`);
    const inMockup   = document.querySelector(`.hero-mockup-slide[data-slide="${next}"]`);

    // Kill in-flight tweens
    outContent.forEach(el => gsap.killTweensOf(el));
    inContent.forEach(el => gsap.killTweensOf(el));
    if (outMockup) gsap.killTweensOf(outMockup);
    if (inMockup)  gsap.killTweensOf(inMockup);

    // Hide any third slide that isn't involved
    slides.forEach(el => {
      const idx = Number(el.getAttribute('data-slide'));
      if (idx !== prev && idx !== next) gsap.set(el, { autoAlpha: 0, pointerEvents: 'none' });
    });

    // Prep incoming
    gsap.set(inContent, { autoAlpha: 0, pointerEvents: 'none' });
    gsap.set(document.querySelectorAll(`[data-slide="${next}"] .hero-word`), { y: 20, autoAlpha: 0 });
    gsap.set(document.querySelectorAll(`[data-slide="${next}"] .inline-block`), { autoAlpha: 0 });

    // EXIT — eyebrow + words out, mockup scales down
    const outEyebrow = document.querySelector(`[data-slide="${prev}"] .inline-block`);
    const outWords   = document.querySelectorAll(`[data-slide="${prev}"] .hero-word`);
    gsap.to(outEyebrow, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' });
    if (outMockup) gsap.to(outMockup, { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: 'power2.in' });

    const exitTarget = outWords.length ? outWords : outContent;
    gsap.to(exitTarget, {
      y: -14, autoAlpha: 0, duration: 0.25, ease: 'power2.in', stagger: 0.02,
      onComplete: () => {
        gsap.set(outContent, { autoAlpha: 0, pointerEvents: 'none' });

        // ENTER — show container, animate children
        gsap.set(inContent, { autoAlpha: 1, pointerEvents: 'auto' });
        const inEyebrow = document.querySelector(`[data-slide="${next}"] .inline-block`);
        const inWords   = document.querySelectorAll(`[data-slide="${next}"] .hero-word`);
        gsap.to(inEyebrow, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
        if (inWords.length) gsap.to(inWords, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.03 });
        // Mockup separate — not part of inContent batch
        if (inMockup) gsap.fromTo(inMockup, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'power2.out' });
      }
    });
  }

  // ── goTo — deduped entry point ─────────────────────────────────
  function goTo(next) {
    if (next === current) return;
    const prev = current;
    current = next;
    setActiveDot(next);
    startProgress();
    transitionTo(next, prev);
  }

  // ── Entrance for slide 0 ───────────────────────────────────────
  const slide0Content = document.querySelectorAll('[data-slide="0"]:not(.hero-mockup-slide)');
  const mockup0       = document.querySelector('.hero-mockup-slide[data-slide="0"]');
  gsap.set(slide0Content, { autoAlpha: 1, pointerEvents: 'auto' });
  gsap.to(document.querySelector('[data-slide="0"] .inline-block'), { autoAlpha: 1, duration: 0.4, ease: 'power2.out' });
  gsap.to(document.querySelectorAll('[data-slide="0"] .hero-word'), { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', stagger: 0.04, delay: 0.1 });
  if (mockup0) gsap.fromTo(mockup0, { autoAlpha: 0, scale: 0.95 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power2.out', delay: 0.2 });
  setActiveDot(0);
  startProgress();

  // ── Wire dots — click to jump; goTo restarts the progress clock ─
  dots.forEach(btn => {
    btn.addEventListener('click', () => goTo(Number(btn.dataset.dotPos)));
  });

  // ── Pause / play toggle (button only) ──────────────────────────
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.classList.toggle('is-paused', paused);
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      if (progressTween) paused ? progressTween.pause() : progressTween.resume();
    });
  }
}

// ─── Scroll Reveal Animations ─────────────────────────────────────
function initScrollReveals() {
  // Honour reduced-motion: don't animate opacity/y if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *, [data-reveal-stagger-x] > *').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.classList.add('revealed');
    });
    return;
  }

  // Single reveals (excluding containers or children of staggers to prevent double animation)
  const reveals = document.querySelectorAll('[data-reveal]:not([data-reveal-stagger]):not([data-reveal-stagger] *)');
  reveals.forEach((el) => {
    gsap.fromTo(el,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
        onComplete: () => {
          el.classList.add('revealed');
        }
      }
    );
  });

  // Staggered reveals (animate direct children of a container)
  const staggers = document.querySelectorAll('[data-reveal-stagger]');
  staggers.forEach((container) => {
    const children = Array.from(container.children);
    if (children.length === 0) return;
    
    gsap.fromTo(children,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: container,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
        onComplete: () => {
          children.forEach(child => child.classList.add('revealed'));
        }
      }
    );
  });

  // Staggered reveals sliding in from the left (direct children of a
  // container), one after another as the container scrolls into view.
  const staggersX = document.querySelectorAll('[data-reveal-stagger-x]');
  staggersX.forEach((container) => {
    const children = Array.from(container.children);
    if (children.length === 0) return;

    gsap.fromTo(children,
      { x: -40, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: {
          trigger: container,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
        onComplete: () => {
          children.forEach(child => child.classList.add('revealed'));
        }
      }
    );
  });
}



// ─── Stat Counter Count-Up (data-counter="45%" etc.) ──────────────
function initStatCounters() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('[data-counter]').forEach((el) => {
    const raw = el.getAttribute('data-counter').trim();
    const match = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const cleanNum = numStr.replace(/,/g, '');
    const target = parseFloat(cleanNum);
    if (isNaN(target)) return;
    const decimals = cleanNum.includes('.') ? cleanNum.split('.')[1].length : 0;

    const counter = { val: 0 };
    gsap.to(counter, {
      val: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => {
        el.textContent = `${prefix}${counter.val.toFixed(decimals)}${suffix}`;
      },
      onComplete: () => {
        el.textContent = raw;
      },
    });
  });
}

// ─── Blue Section Scroll-Driven Page Color Shift ──────────────────
function initBlueColorShift() {
  const blueSec = document.querySelector('.section-blue');
  const overlay = document.getElementById('page-color-overlay');
  if (!blueSec || !overlay) return;

  const blobs = gsap.utils.toArray('#page-blob-1, #page-blob-2, #page-blob-3');

  gsap.timeline({
    scrollTrigger: {
      trigger: blueSec,
      start: 'top 90%',
      end: 'bottom 10%',
      scrub: 2,
    }
  })
  .fromTo(overlay,
    { backgroundColor: 'rgba(35,87,130,0)' },
    { backgroundColor: 'rgba(35,87,130,1)', ease: 'none', duration: 0.3 }, 0)
  .fromTo(blobs,
    { opacity: 1 },
    { opacity: 0, ease: 'none', duration: 0.3 }, 0)
  .to({}, { duration: 0.4 })
  .to(overlay,
    { backgroundColor: 'rgba(35,87,130,0)', ease: 'none', duration: 0.3 })
  .to(blobs,
    { opacity: 1, ease: 'none', duration: 0.3 }, '<');
}

// ─── FAQ Section — Full Green Background Shift (mirrors blue section) ─
function initFaqGreenGlow() {
  const spotlight = document.getElementById('spotlight-section');
  const ctaBand   = document.getElementById('cta-band-section');
  const faqSec    = document.getElementById('faq-cta-section');
  const glow      = document.getElementById('faq-green-glow');
  const trigEl    = spotlight || ctaBand || faqSec;
  if (!trigEl || !glow) return;

  const blobs = gsap.utils.toArray('#page-blob-1, #page-blob-2, #page-blob-3');

  gsap.timeline({
    scrollTrigger: {
      trigger: trigEl,
      endTrigger: faqSec || ctaBand || trigEl,
      start: 'top 90%',
      end: 'bottom 10%',
      scrub: 2,
    }
  })
  .fromTo(glow,  { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.3 }, 0)
  .fromTo(blobs, { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.3 }, 0)
  .to({}, { duration: 0.4 })
  .to(glow,  { opacity: 0, ease: 'none', duration: 0.3 })
  .to(blobs, { opacity: 1, ease: 'none', duration: 0.3 }, '<');
}

// ─── Zunkiree Search — Lottie Sparkle Icon ───────────────────────
function initSearchIcon() {
  const container = document.querySelector('#search-lottie');
  if (!container) return;

  // Deep-clone the animation data so we can recolor without mutating the import
  const data = JSON.parse(JSON.stringify(searchSparkleData));

  // Recolor the background circle gradient (layer index 4, shape index 1 = gradient fill)
  // Lottie gradient format: [pos, r, g, b, pos, r, g, b, ..., pos, a, pos, a, ...]
  // Replace teal-purple stops → hero green palette (#a8d44a, #76b900, #5a8c00)
  const greenStops0 = [0, 0.659, 0.831, 0.290, 0.55, 0.463, 0.725, 0, 1, 0.353, 0.549, 0, 0, 1, 0.55, 1, 1, 1];
  const greenStops1 = [0, 0.353, 0.549, 0, 0.55, 0.463, 0.725, 0, 1, 0.659, 0.831, 0.290, 0, 1, 0.55, 1, 1, 1];
  try {
    const gradFill = data.layers[4].shapes[1].g.k;
    gradFill.k[0].s = greenStops0;
    gradFill.k[1].s = greenStops1;
    gradFill.k[2].s = greenStops0;
  } catch (_) { /* layer structure mismatch — use original colors */ }

  lottie.loadAnimation({
    container,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    animationData: data,
  });
}

// ─── Logo Marquee — JS auto-scroll + click-drag ──────────────────
function initLogoMarquee() {
  const container = document.querySelector('#logo-marquee');
  const track     = document.querySelector('#logo-marquee-track');
  if (!container || !track) return;

  // Block native image ghost-drag so dragging moves the strip, not a logo
  track.querySelectorAll('img').forEach(img => { img.draggable = false; });

  const SPEED = 70;                  // px/sec auto-scroll (higher = faster)
  let half = track.scrollWidth / 2;  // width of one logo set (track is duplicated)
  let pos = 0;
  let paused = false;                // hover pause
  let dragging = false;
  let startX = 0, startPos = 0, lastTs = null;

  window.addEventListener('resize', () => { half = track.scrollWidth / 2; });

  function wrap() {
    if (half <= 0) return;
    while (pos <= -half) pos += half;
    while (pos > 0)      pos -= half;
  }

  function frame(ts) {
    if (lastTs === null) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!paused && !dragging) {
      pos -= SPEED * dt;
      wrap();
      track.style.transform = `translateX(${pos}px)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Pause on hover
  container.addEventListener('mouseenter', () => { paused = true; });
  container.addEventListener('mouseleave', () => { paused = false; });

  // Click-drag to slide (mouse + touch via pointer events)
  container.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX;
    startPos = pos;
    container.classList.add('is-grabbing');
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    pos = startPos + (e.clientX - startX);
    wrap();
    track.style.transform = `translateX(${pos}px)`;
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    container.classList.remove('is-grabbing');
    try { container.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);
}

// ─── Infinity Loop Animation ──────────────────────────────────────
function initInfinityLoop() {
  // Section A uses Three.js (see infinity-threejs.js, called in boot)
  // Section B — corner arc paths (SVG, GSAP dashoffset comet)
  document.querySelectorAll('.infinity-corner-path').forEach((path, i) => {
    const len = path.getTotalLength();
    const dash = len * 0.35;
    gsap.set(path, { strokeDasharray: `${dash} ${len - dash}`, strokeDashoffset: 0 });
    gsap.to(path, { strokeDashoffset: -len, duration: 3.5 + i * 0.4, ease: 'none', repeat: -1 });
  });
}

// ─── Boot ─────────────────────────────────────────────────────────
function boot() {
  Alpine.start();
  initSmoothScroll();       // smooth scroll first — ScrollTrigger syncs to Lenis
  initPageBackground();
  initHeroBackground();
  initStripeCanvas();
  initHeroCarousel();
  initScrollReveals();
  initStatCounters();
  initBlueColorShift();
  initFaqGreenGlow();
  initSearchIcon();
  initLogoMarquee();
  initInfinityLoop();
  window.infinityLoop     = initThreeInfinity('infinity-three-canvas');
  window.infinityLoopZoom = initThreeInfinityZoom('infinity-three-canvas-zoom');
  initProductLottie();
  initServiceHeroBlob();
}

// ─── Service hero blob — parallax down on scroll ─────────────────
function initServiceHeroBlob() {
  const blob = document.getElementById('service-hero-blob');
  if (!blob) return;
  gsap.to(blob, {
    y: 180,
    ease: 'none',
    scrollTrigger: {
      trigger: blob.closest('section'),
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
    },
  });
}

// ─── Product intro Lottie animation ─────────────────────────────
function initProductLottie() {
  const el = document.getElementById('lottie-product-intro');
  if (!el) return;
  lottie.loadAnimation({
    container: el,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    path: '/assets/lottie/product-intro.json',
  });
}

// Boot when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
