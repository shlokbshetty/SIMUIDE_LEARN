(() => {
  const $ = id => document.getElementById(id);
  const lessons = window.SIMUIDE_CURRICULUM?.lessons || [];
  const url = lab => 'curriculum/preview/index.html?lesson=' + encodeURIComponent(lab.id);
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const moduleNumber = lab => Number(lab.module ?? lab.id.match(/^m(\d+)/)?.[1]);
  const groups = [
    { id: 'beginner', name: 'Circuit basics', level: 'Beginner', parts: ['led', 'resistor'], labs: [] },
    { id: 'intermediate', name: 'Arduino projects', level: 'Intermediate', parts: ['uno'], labs: [] },
    { id: 'advanced', name: 'Sensors & IoT', level: 'Advanced', parts: ['esp'], labs: [] }
  ];
  for (const lab of lessons) {
    const module = moduleNumber(lab);
    const group = module < 2 ? 0 : lab.wave > 1 || module >= 8 ? 2 : 1;
    groups[group].labs.push(lab);
  }

  // The catalog, launch links and sample conversation use only published lessons.
  const guides = lessons.filter(l => (l.wiringSteps || l.rightPane?.canvas?.wiringSteps)?.length);
  const led = guides.find(l => l.id === 'm1-l1-blink-external-led')
    || guides.find(l => l.id === 'm0-l2-complete-circuit')
    || guides.find(l => l.rightPane.canvas.starterDiagram.parts.some(p => p.type === 'wokwi-led'));
  const lesson = led || guides[0];
  for (const link of document.querySelectorAll('[data-guide]')) {
    if (!lesson) link.hidden = true;
    else {
      link.href = url(lesson) + '&guide=1';
      if (!led) link.textContent = 'Try guided wiring';
    }
  }
  if (!lessons.length) {
    $('empty').hidden = false;
    for (const id of ['allLabs', 'openLab', 'startLearning']) if ($(id)) $(id).hidden = true;
  }

  function read(key) {
    try { return JSON.parse(localStorage.getItem('simuide.v1.' + key)); } catch { return null; }
  }
  function readLearnStore() {
    try { return JSON.parse(localStorage.getItem('simuide.learn.v1')); } catch { return null; }
  }

  function lessonLink(lab) {
    const link = document.createElement('a');
    const learn = readLearnStore();
    const isDone = Boolean(learn?.completedLabs?.includes(lab.id) || read(lab.id)?.wired);
    link.href = url(lab);
    link.className = 'lesson-link';
    link.innerHTML = `<span>${String(lessons.indexOf(lab)+1).padStart(2,'0')}</span><strong></strong>
      ${isDone ? '<small>Completed</small>' : ''}
      <span class="time"></span>${icon('arrow')}`;
    link.querySelector('strong').textContent = lab.title;
    if (Number(lab.estimatedMinutes) > 0) {
      link.querySelector('.time').innerHTML = icon('clock') + Number(lab.estimatedMinutes) + ' min';
    }
    return link;
  }

  /** Link the certificate of a finished track, or of the whole course. */
  async function showCertificate(id) {
    const link = $('catalogCertificate');
    link.hidden = true;
    const progress = await import('./progress.mjs');
    if (!progress.certificateStatus(id, lessons, progress.loadProgressStore()).earned) return;
    link.href = 'curriculum/preview/certificate.html?for=' + id;
    link.hidden = false;
  }

  function show(group) {
    void showCertificate(group?.id || 'course');
    $('catalogName').textContent = group?.name || 'All lessons';
    $('lessonList').replaceChildren();
    const list = group ? group.labs : lessons;
    for (const module of new Set(list.map(moduleNumber))) {
      const section = document.createElement('section');
      const label = document.createElement('h4');
      label.textContent = 'Module ' + module;
      section.append(label, ...list.filter(l => moduleNumber(l) === module).map(lessonLink));
      $('lessonList').append(section);
    }
    $('catalog').showModal();
    $('lessonList').scrollTop = 0;
  }

  for (const group of groups) {
    if (!group.labs.length) continue;
    const b = document.createElement('button');
    b.className = 'track';
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-controls','catalog');
    const count = group.labs.length;
    b.innerHTML = `<span class="level"><span class="bars"><i></i><i></i><i></i></span>${group.level}</span>
      <strong>${group.name}</strong>
      <span class="track-meta">${icon('book')}${count} ${count === 1 ? 'lesson' : 'lessons'}</span>
      ${group === groups[0] ? '<span class="details">Explore breadboards, LED polarity and the role of a resistor.</span>' : ''}
      <span class="track-arrow">${icon('arrow')}</span>
      ${group.parts.map(p => '<span class="part '+p+'" aria-hidden="true"></span>').join('')}`;
    b.onclick = () => show(group);
    $('tracks').appendChild(b);
  }
  $('allLabs').onclick = () => show();
  $('closeCatalog').onclick = () => $('catalog').close();
  function showResume() {
    if (!lessons.length) return;
    const learn = readLearnStore();
    const lastId = learn?.lastLessonId || read('last');
    const last = lessons.find(l => l.id === lastId);
    const targetUrl = url(last || lessons[0]);
    if ($('startLearning')) $('startLearning').href = targetUrl;
    if ($('openLab')) $('openLab').href = targetUrl;
    $('startLearning').querySelector('span').textContent = last ? 'Resume lesson' : 'Start learning';
  }
  window.addEventListener('pageshow', showResume);
  window.addEventListener('simuide-learn-switched', showResume);

  const mascot = document.querySelector('.scene .pico');
  document.addEventListener('pointermove', e => Pico.look(mascot,e.clientX,e.clientY));
  document.querySelector('.hero-pico').onpointerenter = () => Pico.react(mascot,'pass');
  const menu = $('hamburger');
  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open));
    $('nav').classList.toggle('open',open);
  }
  menu.onclick = () => toggle(!$('nav').classList.contains('open'));
  $('nav').onclick = () => toggle(false);
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('#nav, #hamburger')) toggle(false);
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') toggle(false); });
  const meet = $('meet');
  document.querySelectorAll('[data-meet]').forEach(b => b.onclick = () => {
    meet.showModal();
    meet.scrollTop = 0;
  });
  $('closeMeet').onclick = () => meet.close();
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  }
  if (!led) {
    $('sampleQuestions').hidden = true;
    meet.querySelector('small').hidden = true;
    return;
  }
  if (lesson.id === 'm1-l1-blink-external-led') {
    meet.querySelector('.meet-intro p').textContent = 'We’ll start at pin D8 on the Arduino Uno, then add a resistor and an LED.';
  }
  const demo = {lesson, stepIndex:0, wires:[], wireIndex:0, pending:null, hintLevel:0, guiding:false,
    faultPlanted:false, wiringSteps:lesson.rightPane.canvas.wiringSteps};
  const answer = $('sampleAnswer');
  const text = answer.querySelector('p');
  const hear = $('hearAnswer');
  const label = hear.querySelector('span');
  const synth = window.speechSynthesis;
  let line = null;
  let audioEl = null;
  let audioUrl = null;
  let reqCtrl = null;

  // Preview is opt-in and independent of the learner's lab mute setting.
  hear.hidden = !synth || !window.SpeechSynthesisUtterance;
  function resetPreview() {
    line = null;
    if (audioEl) { audioEl.pause(); audioEl = null; }
    if (audioUrl) { try { URL.revokeObjectURL(audioUrl); } catch {} audioUrl = null; }
    if (reqCtrl) { reqCtrl.abort(); reqCtrl = null; }
    meet.classList.remove('speaking');
    label.textContent = 'Listen';
  }
  function stopPreview() {
    if (!line && !audioEl && !reqCtrl) return;
    resetPreview();
    try { synth?.cancel(); } catch {}
  }
  hear.onclick = async () => {
    if (line || audioEl || reqCtrl) return stopPreview();
    const spoken = PicoCoach.pronounce(text.textContent).slice(0, 400);
    label.textContent = 'Stop';
    const ctrl = new AbortController();
    reqCtrl = ctrl;
    const t = setTimeout(() => ctrl.abort(), 3000);
    try {
      const resp = await fetch('/api/tutor/speech', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: spoken }),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (reqCtrl !== ctrl) return;
      reqCtrl = null;
      if (resp.ok) {
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        audioUrl = url;
        const a = new Audio(url);
        audioEl = a;
        a.onplaying = () => { if (audioEl === a) meet.classList.add('speaking'); };
        a.onended = a.onerror = () => { if (audioEl === a) resetPreview(); };
        await a.play();
        return;
      }
    } catch {
      clearTimeout(t);
      if (reqCtrl !== ctrl) return;
      reqCtrl = null;
    }
    const speech = new SpeechSynthesisUtterance(spoken);
    line = speech;
    if (PicoCoach.applyVoice) PicoCoach.applyVoice(speech, synth, 'en-US');
    else { speech.lang = 'en-US'; speech.pitch = 1.0; }
    speech.onstart = () => {
      if (line === speech) meet.classList.add('speaking');
    };
    speech.onend = speech.onerror = event => {
      if (line !== speech) return;
      resetPreview();
      if (event.type === 'error') label.textContent = 'Retry audio';
    };
    try { synth.speak(speech); } catch { resetPreview(); hear.hidden = true; }
  };
  meet.addEventListener('close', stopPreview);
  window.addEventListener('pagehide', stopPreview);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPreview(); });

  for (const item of $('sampleQuestions').querySelectorAll('details')) {
    item.ontoggle = () => {
      if (!item.open && !item.contains(answer)) return;
      stopPreview();
      if (!item.open) return;
      label.textContent = 'Listen';
      text.textContent = SimuTutor.reply(item.querySelector('summary').textContent, demo).text;
      item.append(answer);
      answer.hidden = false;
    };
  }
})();
