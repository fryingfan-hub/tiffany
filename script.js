(function () {
  'use strict';

  const MOBILE_MAX = 768;
  const SPARKLE_THROTTLE_MS = 45;
  const BUBBLE_SPAWN_INTERVAL = 900;
  const PARTICLE_SPAWN_INTERVAL = 700;
  const ROTATE_INTERVAL = 3000;
  const PAGE_FADE_DURATION = 400;

  function throttle(fn, wait) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }

  function injectRuntimeCSS() {
    const css = `
      /* injected by script.js */
      .neon-hover { position: relative; transition: box-shadow .24s ease; }
      .neon-hover.neon { box-shadow: 0 8px 30px rgba(255,70,150,0.18), 0 0 18px rgba(255,80,160,0.08) !important; transform: translateY(-3px); }
      .page-fade-enter { opacity: 0; transition: opacity ${PAGE_FADE_DURATION}ms ease; }
      .page-fade-ready { opacity: 1; }
      .page-fade-leave { opacity: 1; transition: opacity ${PAGE_FADE_DURATION}ms ease; }
      .page-fade-leave.fade-out { opacity: 0; }
      .rotating-text { display:inline-block; transition: opacity .45s ease, transform .45s ease; }
      .sparkle, .particle, .hero-bubble { pointer-events:none; position:fixed; z-index:9000; will-change: transform, opacity; }
      .sparkle { width:8px; height:8px; border-radius:50%; background: radial-gradient(circle at 30% 30%, #fff, #ff9bcf 60%); filter: blur(.6px); }
      .particle { font-size:16px; color:#ff7fb0; opacity:0.95; }
      .hero-bubble { width:12px; height:12px; border-radius:50%; background: radial-gradient(circle at 30% 30%, #fff, #ffc0dd 60%); opacity:0.95; }
    `;
    const s = document.createElement('style');
    s.type = 'text/css';
    s.appendChild(document.createTextNode(css));
    document.head.appendChild(s);
  }

  function setupSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (!id || id === '#') return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        const nav = document.querySelector('.nav-container');
        const navH = nav ? nav.offsetHeight : 0;
        const top = el.getBoundingClientRect().top + window.pageYOffset - navH - 10;
        window.scrollTo({ top, behavior: 'smooth' });
      }, { passive: true });
    });
  }

  function highlightNavByPath() {
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar a').forEach(a => a.classList.remove('active'));
    const match = Array.from(document.querySelectorAll('.navbar a')).find(a => a.getAttribute('href') === path);
    if (match) match.classList.add('active');
  }

  function setupPageTransitions() {
    document.documentElement.classList.add('page-fade-enter');
    requestAnimationFrame(() => document.documentElement.classList.add('page-fade-ready'));

    document.addEventListener('click', function (e) {
      const a = e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#')) return; 
      if (a.origin && a.origin !== location.origin) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;

      e.preventDefault();
      document.documentElement.classList.add('page-fade-leave');
      requestAnimationFrame(() => document.documentElement.classList.add('fade-out'));
      setTimeout(() => {
        location.href = a.href;
      }, PAGE_FADE_DURATION + 20);
    }, { capture: true });
  }

  function setupSparkleCursor() {
    if (window.innerWidth <= MOBILE_MAX) return;
    let last = 0;
    const handler = throttle(function (e) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      const size = 6 + Math.random() * 8;
      s.style.width = s.style.height = size + 'px';
      s.style.left = (e.clientX - size / 2) + 'px';
      s.style.top = (e.clientY - size / 2) + 'px';
      s.style.opacity = '1';
      document.body.appendChild(s);
      const dy = -40 - Math.random() * 50;
      s.animate([
        { transform: 'translateY(0) scale(1)', opacity: 1 },
        { transform: `translateY(${dy}px) scale(.6)`, opacity: 0 }
      ], { duration: 800 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.2,1)' });
      setTimeout(() => s.remove(), 1600);
    }, SPARKLE_THROTTLE_MS);

    window.addEventListener('mousemove', handler, { passive: true });
  }

  function setupHeroParticles() {
    const hero = document.querySelector('.soft-hero');
    if (!hero || window.innerWidth <= MOBILE_MAX) return;

    const spawnBubble = () => {
      const b = document.createElement('div');
      b.className = 'hero-bubble';
      const size = 8 + Math.random() * 18;
      b.style.width = b.style.height = size + 'px';
      const rect = hero.getBoundingClientRect();
      const left = rect.left + Math.random() * rect.width;
      const top = rect.bottom - 10;
      b.style.left = left + 'px';
      b.style.top = top + 'px';
      document.body.appendChild(b);
      const dx = (Math.random() - 0.5) * 80;
      const dy = -(120 + Math.random() * 140);
      const dur = 1400 + Math.random() * 1200;
      b.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0 }
      ], { duration: dur, easing: 'ease-out' });
      setTimeout(() => b.remove(), dur + 80);
    };

    const bubbleTimer = setInterval(spawnBubble, BUBBLE_SPAWN_INTERVAL);

    const spawnParticle = () => {
      const p = document.createElement('div');
      p.className = 'particle';
      p.textContent = ['✦', '❀', '♡'][Math.floor(Math.random() * 3)];
      const rect = hero.getBoundingClientRect();
      p.style.left = (rect.left + Math.random() * rect.width) + 'px';
      p.style.top = (rect.top + rect.height * (0.6 + Math.random() * 0.35)) + 'px';
      document.body.appendChild(p);
      const dur = 1200 + Math.random() * 1400;
      p.animate([{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(-90px) scale(.6)', opacity: 0 }], { duration: dur, easing: 'ease-out' });
      setTimeout(() => p.remove(), dur + 80);
    };

    const particleTimer = setInterval(spawnParticle, PARTICLE_SPAWN_INTERVAL);

    window.addEventListener('beforeunload', () => {
      clearInterval(bubbleTimer);
      clearInterval(particleTimer);
    }, { passive: true });
  }

  function setupRotatingBanner() {
    const el = document.querySelector('.hero-name-async');
    if (!el) return;
    const phrases = [
      'CTU Tabuelan Extension Campus',
      'IT Student • Developer • Creative',
      'Tiffany Jersey Jeanjaquet',
      'BSIT 2TAB'
    ];
    let idx = 0;
    el.classList.add('rotating-text');
    setInterval(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => {
        idx = (idx + 1) % phrases.length;
        el.textContent = phrases[idx];
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 350);
    }, ROTATE_INTERVAL);
  }

  function setupNeonHover() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.classList.add('neon-hover');
      btn.addEventListener('pointerenter', () => btn.classList.add('neon'));
      btn.addEventListener('pointerleave', () => btn.classList.remove('neon'));
    });
  }

  function mobilePerformanceGuard() {
    const isMobile = window.innerWidth <= MOBILE_MAX || navigator.userAgent.match(/Mobi|Android/i);
    if (isMobile) {
      document.documentElement.classList.add('reduced-motion');
    }
  }

  function init() {
    injectRuntimeCSS();
    setupSmoothAnchors();
    highlightNavByPath();
    setupPageTransitions();
    setupNeonHover();
    mobilePerformanceGuard();
    setupRotatingBanner();

    if (window.innerWidth > MOBILE_MAX) {
      setupSparkleCursor();
      setupHeroParticles();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      
      const wasMobile = document.documentElement.classList.contains('reduced-motion');
      const nowMobile = window.innerWidth <= MOBILE_MAX;
      if (wasMobile !== nowMobile) {
        location.reload();
      }
    }, 400);
  }, { passive: true });

})();
