(() => {
  'use strict';

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const phases = [
    [5, 'first-light'], [7, 'morning'], [11, 'midday'],
    [15, 'golden-hour'], [18, 'dusk'], [24, 'night']
  ];

  const sceneMarkup = () => {
    const stars = Array.from({length: 34}, (_, i) => {
      const x = (i * 73 + 19) % 960;
      const y = (i * 47 + 13) % 390;
      const r = i % 5 === 0 ? 1.8 : .9;
      return '<circle class="pt-star" cx="' + x + '" cy="' + y + '" r="' + r + '" style="--star-delay:' + (i % 9) * .37 + 's"/>';
    }).join('');
    return '<div class="pt-cinematic-scene" aria-hidden="true">' +
      '<div class="pt-scene-grain"></div>' +
      '<svg class="pt-scene-svg" viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<linearGradient id="pt-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07101f"/><stop offset=".55" stop-color="#263b55"/><stop offset="1" stop-color="#71879a"/></linearGradient>' +
      '<linearGradient id="pt-horizon" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b6c7d6" stop-opacity=".42"/><stop offset="1" stop-color="#101d2d" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="pt-sun-glow"><stop stop-color="#e8edf2" stop-opacity=".75"/><stop offset=".25" stop-color="#b9cbdc" stop-opacity=".22"/><stop offset="1" stop-color="#9fb9d2" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="pt-arch" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9e5ee" stop-opacity=".34"/><stop offset="1" stop-color="#748da5" stop-opacity=".04"/></linearGradient>' +
      '</defs>' +
      '<rect width="960" height="420" fill="url(#pt-sky)"/>' +
      '<g class="pt-stars">' + stars + '</g>' +
      '<circle class="pt-celestial-body" cx="760" cy="115" r="110" fill="url(#pt-sun-glow)"/>' +
      '<circle class="pt-celestial-disc" cx="760" cy="115" r="26" fill="#dce7ef" fill-opacity=".88"/>' +
      '<path class="pt-cloud pt-cloud-a" d="M-40 190 C90 135 140 205 245 167 S420 153 500 195 S670 220 760 175 S920 185 1020 145" fill="none" stroke="#d4e0e9" stroke-opacity=".17" stroke-width="34"/>' +
      '<path class="pt-cloud pt-cloud-b" d="M-20 235 C100 185 180 252 300 213 S480 200 600 244 S790 250 980 205" fill="none" stroke="#a9bdce" stroke-opacity=".14" stroke-width="23"/>' +
      '<path d="M0 292 Q170 242 340 290 T680 278 T960 270 V420 H0Z" fill="#0b1726" fill-opacity=".62"/>' +
      '<path d="M0 332 Q180 290 360 330 T720 318 T960 322 V420 H0Z" fill="#07111e" fill-opacity=".82"/>' +
      '<g class="pt-architecture" fill="url(#pt-arch)" stroke="#d6e1ea" stroke-opacity=".36" stroke-width="2">' +
      '<path d="M620 420 V252 Q620 165 704 165 Q788 165 788 252 V420Z"/>' +
      '<path d="M646 420 V260 Q646 190 704 190 Q762 190 762 260 V420Z" fill="#0c1928" fill-opacity=".7"/>' +
      '<path d="M694 165 V142 Q704 125 714 142 V165" fill="none"/>' +
      '<path d="M680 420 V284 Q680 245 704 245 Q728 245 728 284 V420" fill="none" stroke-opacity=".2"/>' +
      '<path d="M590 420 V305 H818 V420" fill="none" stroke-opacity=".2"/>' +
      '</g>' +
      '<path d="M0 370 Q220 342 420 372 T960 360 V420 H0Z" fill="url(#pt-horizon)"/>' +
      '</svg><div class="pt-scene-vignette"></div><div class="pt-scene-light"></div></div>';
  };

  function getPhase() {
    const hour = new Date().getHours();
    return phases.find(([limit]) => hour < limit)?.[1] || 'night';
  }

  function installScene(hero) {
    if (!hero || hero.querySelector('.pt-cinematic-scene')) return;
    hero.insertAdjacentHTML('afterbegin', sceneMarkup());
    hero.classList.add('pt-cinematic-hero');
    hero.dataset.dayPhase = getPhase();
    hero.querySelectorAll('.pt-star').forEach((star, i) => {
      star.style.animationDelay = (i % 8) * -.41 + 's';
    });
    const label = document.createElement('span');
    label.className = 'pt-scene-label';
    label.setAttribute('aria-hidden', 'true');
    hero.appendChild(label);
    const updatePhase = () => {
      const next = getPhase();
      if (hero.dataset.dayPhase !== next) {
        hero.dataset.dayPhase = next;
        hero.classList.remove('pt-phase-change');
        void hero.offsetWidth;
        hero.classList.add('pt-phase-change');
      }
      label.textContent = next.replace('-', ' ').toUpperCase() + '  /  PRAYER & TIME';
    };
    updatePhase();
    window.setInterval(updatePhase, 60000);
  }

  function setupScrollStory(hero) {
    if (!hero || reduced) return;
    let scheduled = false;
    const update = () => {
      const rect = hero.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      hero.style.setProperty('--pt-story-progress', progress.toFixed(3));
      hero.style.setProperty('--pt-story-y', ((progress - .5) * -54).toFixed(1) + 'px');
      hero.style.setProperty('--pt-story-scale', (1.08 - progress * .08).toFixed(3));
      scheduled = false;
    };
    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll, {passive:true});
    update();
  }

  function setupPointer(hero) {
    if (!hero || reduced || !finePointer) return;
    let raf = 0;
    hero.addEventListener('pointermove', event => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - .5) * 2;
        const y = ((event.clientY - rect.top) / rect.height - .5) * 2;
        hero.style.setProperty('--pt-pointer-x', (x * 13).toFixed(1) + 'px');
        hero.style.setProperty('--pt-pointer-y', (y * 10).toFixed(1) + 'px');
      });
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--pt-pointer-x', '0px');
      hero.style.setProperty('--pt-pointer-y', '0px');
    });
  }

  function setupReveals() {
    const selectors = [
      '.home-brand-bar', '.home-date-tile', '.home-date-layout > div:last-child',
      '#countdown-section', '#prayer-times-grid .prayer-card',
      '#app-page-home > section', '#app-page-home > div:has(#location-toggle)',
      '#app-page-events article', '#app-page-notifications > *', '#app-page-settings > *'
    ];
    const targets = [...document.querySelectorAll(selectors.join(','))];
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('pt-in-view'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('pt-in-view');
        observer.unobserve(entry.target);
      });
    }, {threshold:.12, rootMargin:'0px 0px -48px 0px'});
    targets.forEach((el, i) => {
      el.classList.add('pt-reveal');
      el.style.setProperty('--pt-reveal-delay', Math.min(i % 8, 7) * 95 + 'ms');
      observer.observe(el);
    });
  }

  function setupNavigation() {
    const main = document.getElementById('main-content');
    if (!main || reduced || !('MutationObserver' in window)) return;
    let lastPage = '';
    const observer = new MutationObserver(() => {
      const active = [...main.querySelectorAll('.app-page')].find(page =>
        !page.hidden && getComputedStyle(page).display !== 'none'
      );
      if (!active || active.id === lastPage) return;
      lastPage = active.id;
      active.classList.remove('pt-page-enter');
      void active.offsetWidth;
      active.classList.add('pt-page-enter');
      const pieces = active.querySelectorAll('article,section,.prayer-card');
      pieces.forEach((piece, i) => {
        piece.classList.remove('pt-piece-enter');
        piece.style.setProperty('--pt-piece-delay', Math.min(i, 7) * 85 + 'ms');
        void piece.offsetWidth;
        piece.classList.add('pt-piece-enter');
      });
    });
    observer.observe(main, {subtree:true, attributes:true, attributeFilter:['class','hidden','style']});
  }

  function setupPrayerChange(hero) {
    const name = document.getElementById('next-prayer-name');
    if (!name || reduced || !('MutationObserver' in window)) return;
    let previous = name.textContent;
    new MutationObserver(() => {
      const current = name.textContent;
      if (current === previous) return;
      previous = current;
      hero?.classList.remove('pt-prayer-change');
      void hero?.offsetWidth;
      hero?.classList.add('pt-prayer-change');
    }).observe(name, {childList:true, characterData:true, subtree:true});
  }

  function start() {
    const hero = document.getElementById('countdown-section');
    installScene(hero);
    setupScrollStory(hero);
    setupPointer(hero);
    setupReveals();
    setupNavigation();
    setupPrayerChange(hero);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();