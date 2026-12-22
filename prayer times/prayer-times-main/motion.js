(() => {
  'use strict';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const compact = window.matchMedia?.('(max-width: 760px)').matches ?? false;
  const phases = [[5,'first-light'],[7,'morning'],[11,'midday'],[15,'golden-hour'],[18,'dusk'],[24,'night']];
  const sceneMarkup = () => {
    const stars = Array.from({length: 14}, (_, i) => {
      const x = (i * 73 + 19) % 960;
      const y = (i * 47 + 13) % 390;
      const r = i % 5 === 0 ? 1.8 : .9;
      return '<circle class="pt-star" cx="' + x + '" cy="' + y + '" r="' + r + '" style="--star-delay:' + (i % 9) * .37 + 's"/>';
    }).join('');
    return '<div class="pt-cinematic-scene" aria-hidden="true">' +
      '<svg class="pt-scene-svg" viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<linearGradient id="pt-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07101f"/><stop offset=".55" stop-color="#263b55"/><stop offset="1" stop-color="#71879a"/></linearGradient>' +
      '<linearGradient id="pt-horizon" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b6c7d6" stop-opacity=".42"/><stop offset="1" stop-color="#101d2d" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="pt-sun-glow"><stop stop-color="#e8edf2" stop-opacity=".75"/><stop offset=".25" stop-color="#b9cbdc" stop-opacity=".22"/><stop offset="1" stop-color="#9fb9d2" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="pt-arch" x1="0" y1="0" x¶»§q«^