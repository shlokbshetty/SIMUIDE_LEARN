(() => {
  const $ = id => document.getElementById(id);
  const lessons = window.SIMUIDE_CURRICULUM?.lessons || [];
  const url = lab => 'curriculum/preview/index.html?lesson=' + encodeURIComponent(lab.id);
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const moduleNumber = lab => Number(lab.module ?? lab.id.match(/^m(\d+)/)?.[1]);
  const groups = [
    { name: 'Circuit basics', level: 'Beginner', parts: ['led', 'resistor'], labs: [] },
    { name: 'Arduino projects', level: 'Intermediate', parts: ['uno'], labs: [] },
    { name: 'Sensors & IoT', level: 'Advanced', parts: ['esp'], labs: [] }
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

  function show(group) {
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
  window.addEventListener('pageshow', () => {
    if (!lessons.length) return;
    const learn = readLearnStore();
    const lastId = learn?.lastLessonId || read('last');
    const last = lessons.find(l => l.id === lastId);
    const targetUrl = url(last || lessons[0]);
    if ($('startLearning')) $('startLearning').href = targetUrl;
    if ($('openLab')) $('openLab').href = targetUrl;
    $('startLearning').querySelector('span').textContent = last ? 'Resume lesson' : 'Start learning';
  });

  const practice = $('practice');
  practice.querySelector('.pin-quiz').onclick = e => {
    if (!e.target.matches('button')) return;
    const correct = e.target === $('longLeg');
    for (const b of practice.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === e.target));
    $('reply').textContent = correct
      ? 'Yes! The longer leg is the anode (+). Put a resistor in series to limit current.'
      : 'That’s the cathode (−). Look for the leg that extends a little farther.';
    Pico.react(practice.querySelector('.pico'), correct ? 'pass' : 'think');
  };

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
    Pico.react(meet.querySelector('.pico'),'pass');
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
    meet.querySelector('p').textContent = 'I’ll point out each pin and explain why you need it.';
    return;
  }
  const demo = {lesson, stepIndex:0, wires:[], wireIndex:0, pending:null, hintLevel:0, guiding:false,
    faultPlanted:false, wiringSteps:lesson.rightPane.canvas.wiringSteps};
  $('sampleQuestions').onclick = e => {
    if(!e.target.matches('button')) return;
    for(const b of $('sampleQuestions').children) b.setAttribute('aria-pressed', String(b === e.target));
    $('sampleAnswer').textContent = SimuTutor.reply(e.target.textContent, demo).text;
    $('sampleAnswer').hidden = false;
    Pico.react(meet.querySelector('.pico'));
  };
})();
