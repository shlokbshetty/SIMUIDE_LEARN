// Only create the wave on a theme change. No canvas or idle render loop.
(() => {
  let current;
  function wave(button, update) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }
    current?.skipTransition();
    const box = button?.getBoundingClientRect();
    const x = box?.width ? box.left + box.width / 2 : innerWidth - 32;
    const y = box?.height ? box.top + box.height / 2 : 32;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = current = document.startViewTransition(update);
    transition.ready.then(() => {
      // A gently undulating edge, flattened at the last frame to cover every corner.
      const frames = Array.from({length: 13}, (_, i) => {
        const t = i / 12;
        const points = Array.from({length: 96}, (_, j) => {
          const a = j * Math.PI / 48;
          const r = radius * 1.02 * t + Math.sin(Math.PI * t) * Math.sin(11 * a - 7 * t) * 24;
          return Math.round(x + r * Math.cos(a)) + 'px ' + Math.round(y + r * Math.sin(a)) + 'px';
        });
        return {clipPath: 'polygon(' + points.join(',') + ')'};
      });
      document.documentElement.animate(frames, {
        pseudoElement:'::view-transition-new(root)', duration:540, easing:'cubic-bezier(.33,.05,.18,1)'
      });
    }).catch(() => { /* A newer toggle can skip a pending transition. */ });
    transition.finished.then(() => { if (current === transition) current = null; });
  }
  window.themeWave = wave;

  const button = document.getElementById('themeToggle');
  if (!button) return; // The React sandbox owns its switch and theme state.
  const root = document.documentElement;
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M5 5l1.4 1.4M17.6 17.6L19 19M2 12h2M20 12h2M5 19l1.4-1.4M17.6 6.4L19 5"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>';
  button.setAttribute('role','switch');
  button.setAttribute('aria-label','Dark mode');
  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-checked',String(dark));
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  apply((localStorage.getItem('simuide-theme') || root.dataset.theme) === 'dark');
  button.addEventListener('click', () => wave(button, () => {
    apply(root.dataset.theme !== 'dark');
    localStorage.setItem('simuide-theme', root.dataset.theme);
  }));
})();
