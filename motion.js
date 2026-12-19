(() => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const main = $('#main-content');
    if (!main) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = $('header', main);
    const hero = $('#next-prayer-card');

    // Small geometric brand mark; the existing wordmark and layout stay intact.
    if (header) {
        const brand = $('h1', header);
        if (brand && !$('.pt-monogram', header)) {
            const mark = document.createElement('span');
            mark.className = 'pt-monogram';
            mark.setAttribute('aria-hidden', 'true');
            mark.innerHTML = '<svg viewBox="0 0 48 48" fill="none"><path d="M24 4 42 14.5v19L24 44 6 33.5v-19L24 4Z" stroke="currentColor" stroke-width="1.4"/><path d="M24 12v23M13 18l11 6 11-6M13 30l11-6 11 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            brand.before(mark);
        }
    }

    // Reveal only major sections. No per-section stagger: content becomes usable sooner.
    const sections = [...main.children].filter(element =>
        element.matches('div, footer') && !['loading', 'main-content'].includes(element.id)
    );

    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
        sections.forEach(element => element.classList.add('is-visible'));
    } else {
        sections.forEach(element => element.classList.add('reveal'));
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
        sections.forEach(element => observer.observe(element));
    }

    // Respect preference changes while the app is open.
    const onMotionPreferenceChange = event => {
        if (!event.matches) return;
        sections.forEach(element => element.classList.add('is-visible'));
    };
    if (reducedMotion.addEventListener) {
        reducedMotion.addEventListener('change', onMotionPreferenceChange);
    } else if (reducedMotion.addListener) {
        reducedMotion.addListener(onMotionPreferenceChange);
    }

    // Keep the hero's time-of-day accent in sync without touching layout.
    if (hero) {
        const updateDayPhase = () => {
            const now = new Date();
            const hour = now.getHours() + now.getMinutes() / 60;
            const phase = hour < 5 ? 'NIGHT'
                : hour < 7 ? 'FIRST LIGHT'
                : hour < 11 ? 'MORNING'
                : hour < 15 ? 'MIDDAY'
                : hour < 18 ? 'GOLDEN HOUR'
                : hour < 20 ? 'DUSK' : 'NIGHT';
            hero.dataset.dayPhase = phase.toLowerCase().replace(' ', '-');

            let label = $('.pt-scene-label', hero);
            if (!label) {
                label = document.createElement('span');
                label.className = 'pt-scene-label';
                label.setAttribute('aria-hidden', 'true');
                hero.append(label);
            }
            label.textContent = phase + ' · YOUR DAILY RHYTHM';
        };
        updateDayPhase();
        window.setInterval(updateDayPhase, 60000);
    }
})();
