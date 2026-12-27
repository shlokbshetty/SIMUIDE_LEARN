// Shared by the static Learn workbench and React sandbox. Adapted from
// React Bits Thought Line (David Haz, 2026), see vendor/REACT-BITS-LICENSE.txt.
// https://github.com/DavidHDev/react-bits/blob/7b3b7c299dcb84a213443be19245cbdf9df617a4/src/content/Micro/ThoughtLine/ThoughtLine.jsx
(() => {
  const states = {
    connecting: ['Pico is thinking…', 'Checking the tutor connection'],
    waiting: ['Pico is thinking…', 'Waiting for a reply'],
    answered: ['Pico replied', 'Received a reply from Gemini'],
    local: ['Local reply', 'Used the local tutor'],
    error: ['Request failed', 'No reply received']
  };
  const elapsed = ms => {
    if (ms < 100) return '<0.1s';
    const ds = Math.floor(ms / 100);
    return ds < 600 ? (ds / 10).toFixed(1) + 's'
      : Math.floor(ds / 600) + 'm ' + ((ds % 600) / 10).toFixed(1) + 's';
  };

  class PicoThought extends HTMLElement {
    static observedAttributes = ['started', 'phase'];

    connectedCallback() {
      this.innerHTML = `
        <button type="button" class="thought-head" aria-expanded="false">
          <svg class="thought-mark" viewBox="0 0 20 20" aria-hidden="true">
            <path class="pulse" d="M1 10h4l3-7 4 14 3-7h4"/>
            <path class="check" d="m3 10 4 4 10-9"/>
            <path class="error" d="M10 4v7m0 4v.5"/>
          </svg>
          <span class="thought-label" role="status"></span>
          <span class="thought-time" aria-hidden="true"></span>
          <svg class="thought-caret" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
        </button>
        <div class="thought-fold"><div>
          <div class="thought-step"></div>
          <div class="thought-step"></div>
        </div></div>`;
      this.head = this.querySelector('button');
      this.label = this.querySelector('.thought-label');
      this.clock = this.querySelector('.thought-time');
      this.steps = this.querySelectorAll('.thought-step');
      this.head.onclick = () => {
        this.expand(!this.hasAttribute('open'));
        clearTimeout(this.dismiss);
      };
      this.update();
    }

    disconnectedCallback() {
      this.clearTimers();
    }

    clearTimers() {
      clearInterval(this.timer);
      clearTimeout(this.dismiss);
    }

    attributeChangedCallback() {
      // React and Learn both set the request attributes in one synchronous pass.
      if (!this.head || this.queued) return;
      this.queued = true;
      queueMicrotask(() => {
        this.queued = false;
        if (this.isConnected) this.update();
      });
    }

    expand(open) {
      this.toggleAttribute('open', open);
      this.head.setAttribute('aria-expanded', String(open));
      this.querySelector('.thought-fold').setAttribute('aria-hidden', String(!open));
    }

    update() {
      this.clearTimers();
      const phase = this.getAttribute('phase');
      const started = Number(this.getAttribute('started'));
      const working = phase === 'connecting' || phase === 'waiting';
      this.toggleAttribute('data-working', working);
      const finished = Number(this.getAttribute('finished')) || performance.now();
      const remaining = 4000 - (performance.now() - finished);
      this.hidden = !states[phase] || (!working && remaining <= 0);
      if (this.hidden) return;

      if (started !== this.started || !working) this.expand(working);
      this.started = started;
      const [label, detail] = states[phase];
      this.label.textContent = label;
      const parts = Number(this.getAttribute('parts'));
      const wires = Number(this.getAttribute('wires'));
      this.steps[0].textContent = `Checked ${parts} part${parts === 1 ? '' : 's'} and ${wires} wire${wires === 1 ? '' : 's'}`;
      this.steps[1].textContent = detail;
      const tick = () => { this.clock.textContent = elapsed((working ? performance.now() : finished) - started); };
      tick();
      if (working) this.timer = setInterval(tick, 100);
      else this.dismiss = setTimeout(() => {
        if (!this.matches(':focus-within, :hover') && !this.hasAttribute('open')) this.hidden = true;
      }, remaining);
    }
  }

  customElements.define('pico-thought', PicoThought);
})();
