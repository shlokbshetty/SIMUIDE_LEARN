// Shared animated display. The shell and the electronics sprite sheet stay local.
(() => {
  const source = new URL('assets/pico.png', document.currentScript.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const timers = new WeakMap();
  function mount(node) {
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = `<img alt="" draggable="false" src="${source}">
      <svg viewBox="0 0 1254 1254" fill="none" aria-hidden="true">
        <g class="face">
          <g class="eyes">
            <g class="regular" fill="currentColor">
              <rect x="269" y="600" width="83" height="165" rx="42"/>
              <rect x="548" y="600" width="83" height="165" rx="42"/>
            </g>
            <path class="happy" d="M250 705q59-125 117 0m165 0q60-125 117 0" stroke="currentColor" stroke-width="43" stroke-linecap="round"/>
          </g>
          <g stroke="currentColor" stroke-width="35" stroke-linecap="round">
            <path class="smile" d="M360 831Q448 948 541 831"/>
            <path class="oops" d="M375 882Q450 799 525 882"/>
            <ellipse class="thinking" cx="453" cy="858" rx="40" ry="43"/>
          </g>
          <g fill="#ff9992" opacity=".84">
            <ellipse cx="242" cy="803" rx="48" ry="20"/><ellipse cx="657" cy="803" rx="48" ry="20"/>
          </g>
        </g>
      </svg>`;
  }
  function look(node, x, y) {
    if (reduced.matches) return;
    const r = node.getBoundingClientRect();
    const dx = x - r.left - r.width * .36, dy = y - r.top - r.height * .6;
    const d = Math.max(75, Math.hypot(dx, dy));
    node.style.setProperty('--look-x', (56 * dx / d) + 'px');
    node.style.setProperty('--look-y', (48 * dy / d) + 'px');
  }
  function react(node, mood='talk') {
    clearTimeout(timers.get(node));
    node.dataset.mood = mood;
    timers.set(node, setTimeout(() => delete node.dataset.mood, mood === 'pass' ? 1800 : 1400));
  }
  document.querySelectorAll('.pico').forEach(mount);
  window.Pico = {look, react, mount};
})();
