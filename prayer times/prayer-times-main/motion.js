(() => {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const start = () => {
    const hero = document.getElementById('countdown-section');
    const home = document.getElementById('app-page-home');
    const revealSelector = [
      '.home-brand-bar', '.home-date-tile', '.home-date-layout > div:last-child',
      '#countdown-section', '#prayer-times-grid .prayer-card',
      '#app-page-home > section', '#app-page-home > div:has(#location-toggle)',
      '#app-page-events article', '#app-page-notifications > *', '#app-page-settings > *'
    ].join(',');

    const revealTargets = [...document.querySelectorAll(revealSelector)];
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach(el => el.classList.add('pt-in-view'));
    } else {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('pt-in-view');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

      revealTargets.forEach((el, index) => {
        el.classList.add('pt-reveal');
        el.style.setProperty('--pt-reveal-delay', Math.min(index % 7, 6) * 75 + 'ms');
        observer.observe(el);
      });
    }

    if (hero) {
      hero.classList.add('pt-scene-active');
      const phases = [
        [5, 'first-light'], [7, 'morning'], [11, 'midday'],
        [15, 'golden-hour'], [18, 'dusk'], [20, 'night'], [24, 'night']
      ];
      let lastPhase = '';
      const updatePhase = () => {
        const hour = new Date().getHours();
        const phase = phases.find(([limit]) => hour < limit)?.[1] || 'night';
        if (phase !== lastPhase) {
          hero.dataset.dayPhase = phase;
          hero.classList.remove('pt-phase-change');
          void hero.offsetWidth;
          hero.classList.add('pt-phase-change');
          lastPhase = phase;
        }
        let label = hero.querySelector('.pt-scene-label');
        if (!label) {
          label = document.createElement('span');
          label.className = 'pt-scene-label';
          label.setAttribute('aria-hidden', 'true');
          hero.appendChild(label);
        }
        label.textContent = phase.replace('-', ' ').toUpperCase() + ' · PRAYER & TIME';
      };
      updatePhase();
      window.setInterval(updatePhase, 60000);

      // A restrained parallax response makes the astronomical backdrop feel layered.
      if (!reduceMotion) {
        let ticking = false;
        const updateScroll = () => {
          const rect = hero.getBoundingClientRect();
          const offset = Math.max(-32, Math.min(32, -rect.top * 0.055));
          hero.style.setProperty('--pt-scroll-shift', offset.toFixed(1) + 'px');
          ticking = false;
        };
        window.addEventListener('scroll', () => {
          if (ticking) return;
          ticking = true;
          window.requestAnimationFrame(updateScroll);
        }, { passive: true });
        updateScroll();

        // Desktop pointer movement only; touch users keep a stable layout.
        if (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
          hero.addEventListener('pointermove', event => {
            const rect = hero.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width - .5) * 2;
            const y = ((event.clientY - rect.top) / rect.height - .5) * 2;
            hero.style.setProperty('--pt-pointer-x', (x * 7).toFixed(1) + 'px');
            hero.style.setProperty('--pt-pointer-y', (y * 7).toFixed(1) + 'px');
          });
          hero.addEventListener('pointerleave', () => {
            hero.style.setProperty('--pt-pointer-x', '0px');
            hero.style.setProperty('--pt-pointer-y', '0px');
          });
        }
      }
    }

    // Animate meaningful content changes, such as the next prayer switching.
    const prayerName = document.getElementById('next-prayer-name');
    if (prayerName && !reduceMotion && 'MutationObserver' in window) {
      let previous = prayerName.textContent;
      new MutationObserver(() => {
        const current = prayerName.textContent;
        if (current === previous) return;
        previous = current;
        hero?.classList.remove('pt-prayer-change');
        void hero?.offsetWidth;
        hero?.classList.add('pt-prayer-change');
      }).observe(prayerName, { childList: true, characterData: true, subtree: true });
    }

    // Newly rendered or switched page content receives the same reveal language.
    const main = document.getElementById('main-content');
    if (main && !reduceMotion && 'MutationObserver' in window) {
      const pageObserver = new MutationObserver(() => {
        const visiblePage = [...main.querySelectorAll('.app-page')].find(page =>
          !page.hidden && getComputedStyle(page).display !== 'none'
        );
        if (!visiblePage) return;
        visiblePage.classList.remove('pt-page-enter');
        void visiblePage.offsetWidth;
        visiblePage.classList.add('pt-page-enter');
      });
      pageObserver.observe(main, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
