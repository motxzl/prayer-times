(() => {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const start = () => {
    const hero = document.getElementById('countdown-section');
    const revealTargets = document.querySelectorAll(
      '#countdown-section, .home-date-tile, .prayer-card, #app-page-home > .bg-white\\/5, #app-page-events article, #app-page-notifications > *, #app-page-settings > *'
    );

    if (!reduceMotion && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('pt-in-view');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });

      revealTargets.forEach((element, index) => {
        element.classList.add('pt-reveal');
        element.style.setProperty('--pt-reveal-delay', (Math.min(index % 6, 5) * 65) + 'ms');
        observer.observe(element);
      });
    } else {
      revealTargets.forEach((element) => element.classList.add('pt-in-view'));
    }

    if (hero) {
      const phases = [
        [5, 'first-light'], [7, 'morning'], [11, 'midday'],
        [15, 'golden-hour'], [18, 'dusk'], [20, 'night'], [24, 'night']
      ];
      const updatePhase = () => {
        const hour = new Date().getHours();
        const phase = phases.find(([limit]) => hour < limit)?.[1] || 'night';
        hero.dataset.dayPhase = phase;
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
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
