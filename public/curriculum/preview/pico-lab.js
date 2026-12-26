(function () {
  const data = window.SIMUIDE_CURRICULUM;
  if (!data || !Array.isArray(data.lessons) || data.lessons.length === 0) {
    document.getElementById("lessonTitle").textContent = "Run build-preview-data.mjs to bundle lessons.";
    return;
  }

  const GRID = 8;
  const SNAP_THRESHOLD = 20;
  const ESCAPE_DIST = 18;
  const WIRE_PAD = 6;

  const STEP_DEFS = [
    { key: "theory", label: "1. Theory" },
    { key: "calculate", label: "2. Calc" },
    { key: "build", label: "3. Build" },
    { key: "measure", label: "4. Measure" },
    { key: "explain", label: "5. Explain" },
    { key: "fixFault", label: "6. Fault" },
    { key: "challenge", label: "7. Challenge" }
  ];

  const LANG_LABELS = {
    "arduino-cpp": "Arduino C++",
    "bare-metal-c": "Bare-Metal C",
    "avr-assembly": "AVR Assembly",
    "esp-idf-c": "ESP-IDF C",
    "micropython": "MicroPython"
  };

  const WOKWI_TAG_ALIAS = {
    "board-esp32-devkit-c-v4": "wokwi-esp32-devkit-v1",
    "board-ssd1306": "wokwi-ssd1306"
  };
  const COLOR_HEX = {
    red: "#ef4444",
    orange: "#f97316",
    yellow: "#eab308",
    green: "#22c55e",
    blue: "#3b82f6",
    black: "#111827"
  };

  const state = {
    lessonIndex: 0,
    activeStep: "theory",
    rightMode: "canvas",
    canvasTool: "move",
    activeLang: "arduino-cpp",
    showingSolution: false,
    codeEdits: {},
    partPositions: {},
    userWires: {},
    wireStartPin: null,
    wirePreview: null,
    hoveredPin: null,
    hintsShown: 0,
    faultPlanted: false,
    simRunning: true,
    buttonPressed: false,
    potPct: 50,
    sonarCm: 22,
    calcValue: "",
    calcResult: null,
    completedSteps: new Set(),
    messages: [],
    tutorial: {
      active: false,
      stepIndex: 0,
      subStep: "from",
      zoomEnabled: true,
      currentZoom: 1
    }
  };

  const el = {
    select: document.getElementById("lessonSelect"),
    prevBtn: document.getElementById("prevLessonBtn"),
    nextBtn: document.getElementById("nextLessonBtn"),
    waveBadge: document.getElementById("waveBadge"),
    moduleBadge: document.getElementById("moduleBadge"),
    timeMeta: document.getElementById("timeMeta"),
    boardMeta: document.getElementById("boardMeta"),
    lessonTitle: document.getElementById("lessonTitle"),
    questionPrompt: document.getElementById("questionPrompt"),
    stepper: document.getElementById("stepper"),
    stepDetail: document.getElementById("stepDetail"),
    terminalList: document.getElementById("terminalList"),
    revealHintBtn: document.getElementById("revealHintBtn"),
    hintStack: document.getElementById("hintStack"),
    tutorMessages: document.getElementById("tutorMessages"),
    tutorForm: document.getElementById("tutorForm"),
    tutorInput: document.getElementById("tutorInput"),
    explainMeBtn: document.getElementById("explainMeBtn"),
    modeCanvasBtn: document.getElementById("modeCanvasBtn"),
    modeCodeBtn: document.getElementById("modeCodeBtn"),
    toolMoveBtn: document.getElementById("toolMoveBtn"),
    toolWireBtn: document.getElementById("toolWireBtn"),
    startTutorialBtn: document.getElementById("startTutorialBtn"),
    clearWiresBtn: document.getElementById("clearWiresBtn"),
    resetLayoutBtn: document.getElementById("resetLayoutBtn"),
    canvasStage: document.getElementById("canvasStage"),
    canvasBoard: document.getElementById("canvasBoard"),
    codeStage: document.getElementById("codeStage"),
    faultToggleBtn: document.getElementById("faultToggleBtn"),
    simRunBtn: document.getElementById("simRunBtn"),
    runCheckTopBtn: document.getElementById("runCheckTopBtn"),
    wokwiStage: document.getElementById("wokwiStage"),
    partsLayer: document.getElementById("partsLayer"),
    wiresOverlay: document.getElementById("wiresOverlay"),
    pinsOverlay: document.getElementById("pinsOverlay"),
    canvasHint: document.getElementById("canvasHint"),
    meterStrip: document.getElementById("meterStrip"),
    interactiveControls: document.getElementById("interactiveControls"),
    langTabs: document.getElementById("langTabs"),
    toggleCodePresetBtn: document.getElementById("toggleCodePresetBtn"),
    copyCodeBtn: document.getElementById("copyCodeBtn"),
    compileCheckBtn: document.getElementById("compileCheckBtn"),
    codeEditor: document.getElementById("codeEditor"),
    lineGutter: document.getElementById("lineGutter"),
    serialFooter: document.getElementById("serialFooter"),
    spotlightRoot: document.getElementById("spotlightRoot"),
    spotlightSvg: document.getElementById("spotlightSvg"),
    spotlightHitbox: document.getElementById("spotlightHitbox"),
    spotlightCoach: document.getElementById("spotlightCoach"),
    coachSwatch: document.getElementById("coachSwatch"),
    coachStepLabel: document.getElementById("coachStepLabel"),
    coachProgressFill: document.getElementById("coachProgressFill"),
    coachTitle: document.getElementById("coachTitle"),
    coachWhy: document.getElementById("coachWhy"),
    coachZoomBtn: document.getElementById("coachZoomBtn"),
    coachExitBtn: document.getElementById("coachExitBtn"),
    coachPrevBtn: document.getElementById("coachPrevBtn"),
    coachAutoBtn: document.getElementById("coachAutoBtn")
  };

  function currentLesson() { return data.lessons[state.lessonIndex]; }

  function getWiringSteps(lesson) {
    if (lesson.wiringSteps?.length) return lesson.wiringSteps;
    if (Array.isArray(lesson.rightPane.canvas.wiringSteps) && lesson.rightPane.canvas.wiringSteps.length > 0) {
      return lesson.rightPane.canvas.wiringSteps;
    }
    return (lesson.rightPane.canvas.targetConnections || []).map(([from, to, color]) => ({
      from, to, color: color || getWireColor(from, to),
      fromPrompt: `Click source terminal ${from}`,
      toPrompt: `Click target terminal ${to}`,
      why: `Connects ${from} to ${to}.`
    }));
  }

  const waveNames = { 1: "Wave 1 · Uno Core", 2: "Wave 2 · Sensors & Buses", 3: "Wave 3 · ESP32 Cloud" };
  [1, 2, 3].forEach((w) => {
    const groupLessons = data.lessons.map((l, idx) => ({ l, idx })).filter((x) => x.l.wave === w);
    if (groupLessons.length === 0) return;
    const og = document.createElement("optgroup");
    og.label = waveNames[w];
    groupLessons.forEach(({ l, idx }) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = `M${l.module}·L${l.order} — ${l.title}`;
      og.appendChild(opt);
    });
    el.select.appendChild(og);
  });

  function addTutorMessage(role, text, tone = "") {
    state.messages.push({ role, text, tone });
    renderMessages();
    if(initialized && role==="tutor"){
      if(state.tutorial.active || text.length>112) {
        Pico.react(document.querySelector('#pet .pico'),tone||'talk');
        Pico.react(document.querySelector('.dock-tv'),tone||'talk');
      } else guideView.speak(text,tone||'talk',!state.faultPlanted && state.activeStep!=='challenge' && !context().check.ok);
    }
  }

  const $ = id => document.getElementById(id);
  const guideView = createPicoGuide({
    el,resolvePinPoint,getAllPins,
    feedback: text => addTutorMessage("tutor",text,"fail"),
    pick: advanceTutorialStep, start:startTutorial, ask:()=> {
      el.tutorInput.focus();
      if(matchMedia('(max-width: 820px)').matches) document.querySelector('.tutor-dock').scrollIntoView({block:'center'});
    }
  });
  const params = new URLSearchParams(location.search);
  const sequence = [];
  let initialized = false;
  function context() {
    const lesson = currentLesson(), wiringSteps = getWiringSteps(lesson);
    const wires = state.userWires[lesson.id] || [];
    const check = checkLessonWiring(lesson, wires);
    const missing = check.missing[0];
    let index = missing ? wiringSteps.findIndex(w => w.from===missing[0] && w.to===missing[1]) : wiringSteps.length;
    if(index<0) index = check.matched;
    const guiding = state.tutorial.active;
    const pending = guiding ? (state.tutorial.subStep==="to" ? wiringSteps[index]?.from : null)
      : state.wireStartPin ? state.wireStartPin.componentId+":"+state.wireStartPin.pinName : null;
    return { lesson, wires, wiringSteps, wireIndex:index, pending, guiding, check,
      stepIndex:STEP_DEFS.findIndex(s=>s.key===state.activeStep),hintLevel:state.hintsShown,faultPlanted:state.faultPlanted };
  }
  function saveSession() {
    if(!initialized) return;
    const {lesson,wires,check} = context();
    const code = {};
    for(const lang of lesson.supportedLanguages) code[lang]=state.codeEdits[lesson.id+'::'+lang];
    const snapshot={ wires, code, step:state.activeStep, hints:state.hintsShown, lang:state.activeLang,
      calc:state.calcValue, positions:state.partPositions[lesson.id], wired:check.ok,
      revision:JSON.stringify(lesson.rightPane.canvas.targetConnections) };
    try {
      localStorage.setItem('simuide.v1.'+lesson.id,JSON.stringify(snapshot));
      localStorage.setItem('simuide.v1.last',JSON.stringify(lesson.id));
    } catch { $('tutorProgressBadge').textContent='Local · Saving unavailable'; }
  }
  function initLessonWires(lesson) {
    state.userWires[lesson.id] ??= (lesson.rightPane.canvas.starterDiagram.connections || []).map(c=>[...c]);
  }
  function loadLesson(idx) {
    saveSession();
    initialized=false;
    stopTutorial();
    state.lessonIndex = Math.max(0, Math.min(data.lessons.length-1,idx));
    const lesson = currentLesson();
    let prior;
    try {prior=JSON.parse(localStorage.getItem('simuide.v1.'+lesson.id));} catch {}
    if(prior?.revision!==JSON.stringify(lesson.rightPane.canvas.targetConnections)) prior = null;
    if(Array.isArray(prior?.wires) && prior.wires.every(w=>Array.isArray(w) && typeof w[0]==="string" && typeof w[1]==="string")){
      state.userWires[lesson.id] = prior.wires;
      if(prior.positions) state.partPositions[lesson.id]=prior.positions;
      for(const lang of lesson.supportedLanguages) {
        if(typeof prior.code?.[lang]==='string') state.codeEdits[lesson.id+'::'+lang] = prior.code[lang];
      }
    }
    initLessonWires(lesson);
    el.select.value = String(state.lessonIndex);
    el.prevBtn.disabled=state.lessonIndex===0;
    el.nextBtn.disabled=state.lessonIndex===data.lessons.length-1;
    state.activeStep = STEP_DEFS.some(s=>s.key===prior?.step) ? prior.step : "theory";
    state.rightMode = "canvas";
    state.canvasTool = "move";
    state.activeLang=lesson.supportedLanguages.includes(prior?.lang) ? prior.lang : lesson.rightPane.code.defaultLanguage || lesson.supportedLanguages[0];
    state.showingSolution=false;
    state.wireStartPin=state.wirePreview=state.hoveredPin=null;
    state.hintsShown=Math.max(0,Math.min(4,Number(prior?.hints)||0));
    state.faultPlanted=state.activeStep==="fixFault";
    state.simRunning=state.buttonPressed=false;
    state.potPct=50;
    state.sonarCm=22;
    state.calcValue=prior?.calc ?? "";
    const calc=lesson.leftPane.steps.calculate;
    state.calcResult=state.calcValue==="" ? null : Math.abs(Number(state.calcValue)-calc.expectedValue)<=(calc.tolerance??0.5);
    state.completedSteps=new Set();
    if(state.calcResult) state.completedSteps.add('calculate');
    const ctx=context();
    if(ctx.check.ok) state.completedSteps.add('build');
    state.messages=[{role:"tutor",text:SimuTutor.intro(ctx)}];
    el.tutorInput.value='';
    document.querySelector('.left-scroll').scrollTop=0;
    document.querySelector('.terminal-key').open=false;
    document.querySelector('.tutor-dock').classList.remove('expanded');
    el.explainMeBtn.textContent='Expand chat';
    el.explainMeBtn.setAttribute('aria-expanded','false');
    document.title=lesson.title+" · SimuIDE Learn";
    try { history.replaceState(null,'','?lesson='+encodeURIComponent(lesson.id)); } catch {}
    initialized=true;
    renderAll();
    showPrompt();
    saveSession();
  }

  function showPrompt() {
    const ctx=context();
    if(ctx.guiding) return;
    if(ctx.faultPlanted) return guideView.speak("Trace the fault. Which part of the path changed?",'think',false);
    if(ctx.check.ok) return guideView.speak("The wiring matches. Compare it with your prediction.",'pass',false);
    if(ctx.check.extra.length) return guideView.speak(ctx.check.reason,'fail',false);
    guideView.speak(ctx.stepIndex===0 && !ctx.wires.length ? 'I can show you each pin as you wire the circuit.' : SimuTutor.intro(ctx),'talk',ctx.stepIndex!==6);
  }

  function goToStep(key) {
    stopTutorial();
    state.activeStep=key;
    state.faultPlanted=key==='fixFault';
    if(state.faultPlanted) {state.simRunning=false;setCanvasTool('move');setRightMode('canvas');}
    renderStepperAndBody();
    renderCanvas();
    document.querySelector('.left-scroll').scrollTop=0;
    addTutorMessage('tutor',SimuTutor.intro(context()));
    showPrompt();
    saveSession();
  }

  function setRightMode(mode) {
    if(mode==='code') stopTutorial();
    state.rightMode = mode;
    document.querySelector('.right-controls').hidden = mode==='code';
    const isCanvas = mode === "canvas";
    el.modeCanvasBtn.classList.toggle("is-active", isCanvas);
    el.modeCanvasBtn.setAttribute("aria-selected", String(isCanvas));
    el.modeCodeBtn.classList.toggle("is-active", !isCanvas);
    el.modeCodeBtn.setAttribute("aria-selected", String(!isCanvas));
    el.canvasStage.classList.toggle("is-hidden", !isCanvas);
    el.codeStage.classList.toggle("is-visible", !isCanvas);
    if (isCanvas) requestAnimationFrame(()=>{guideView.layout();drawWires();});
  }

  function setCanvasTool(tool) {
    guideView.clearFinder();
    state.canvasTool = tool;
    state.wireStartPin = null;
    state.wirePreview = null;
    el.toolMoveBtn.classList.toggle("is-active", tool === "move");
    el.toolWireBtn.classList.toggle("is-active", tool === "wire");
    el.pinsOverlay.classList.toggle("is-active", tool === "wire");
    document.querySelectorAll(".part-node").forEach((n) => n.classList.toggle("wire-mode", tool === "wire"));
    el.canvasHint.textContent = tool === "wire" ? "Select two pins · Esc cancels" : "Drag parts to move them";
    state.hoveredPin=null;
    guideView.layout();
    drawWires();
    drawPinsOverlay();
  }

  function renderLeftHeaderAndStepper(lesson) {
    el.waveBadge.textContent = `Wave ${lesson.wave}`;
    el.moduleBadge.textContent = `Module ${lesson.module}`;
    el.timeMeta.textContent = `${lesson.estimatedMinutes || 15} min`;
    el.boardMeta.textContent = lesson.board.includes("esp32") ? "ESP32" : "Arduino Uno";
    el.lessonTitle.textContent = lesson.title;
    el.questionPrompt.textContent = lesson.leftPane.questionPrompt;

    el.stepper.innerHTML = "";
    STEP_DEFS.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "step-pill" +
        (state.activeStep === s.key ? " is-active" : "") +
        (state.completedSteps.has(s.key) && state.activeStep !== s.key ? " is-done" : "");
      b.title=s.label;
      b.setAttribute('aria-label',s.label);
      if(state.activeStep===s.key) b.setAttribute('aria-current','step');
      b.textContent=state.activeStep===s.key ? s.label : s.label.split('.')[0];
      b.onclick=()=>goToStep(s.key);
      el.stepper.appendChild(b);
    });
  }

  function renderStepDetail(lesson) {
    const s = lesson.leftPane.steps[state.activeStep];
    let html = "";
    if (state.activeStep === "theory") {
      html = `<h2 class="step-heading">Step 1 · Core concept</h2>
        <p class="question-text">${escapeHtml(s.summary)}</p>
        <div class="formula-bar">${escapeHtml(s.formula)}</div>`;
    } else if (state.activeStep === "calculate") {
      const badge = state.calcResult === null ? "" :
        state.calcResult ? `<span class="status-tag tag-ok">Match (~${s.expectedValue} ${s.unit})</span>`
                         : `<span class="status-tag tag-warn">Expected ~${s.expectedValue} ${s.unit}</span>`;
      html = `<h2 class="step-heading">Step 2 · Predict before powering</h2>
        <p class="question-text">${escapeHtml(s.prompt)}</p>
        <div class="calc-row">
          <input class="calc-input" id="calcGuessInput" type="number" step="any" placeholder="Value" value="${escapeHtml(state.calcValue)}" />
          <span class="meta-mono">${escapeHtml(s.unit)}</span>
          <button class="btn btn-primary" id="checkCalcBtn" type="button">Check prediction</button>
          ${badge}
        </div>`;
    } else if (state.activeStep === "build") {
      const items = (s.instructions || []).map((line) => `<li>${escapeHtml(line)}</li>`).join("");
      html = `<h2 class="step-heading">Step 3 · Wire canvas &amp; firmware</h2>
        <ol class="step-list">${items}</ol>
        <div style="margin-top:12px;">
          <button class="btn btn-tutorial" id="launchStep3TutorialBtn" type="button">Guide me with Pico</button>
        </div>`;
    } else if (state.activeStep === "measure") {
      const probes = (s.probePoints || []).map((p) => `<span class="pin-chip">${escapeHtml(p)}</span>`).join(" ");
      const readings = (s.expectedReadings || []).map((r) => `${escapeHtml(r.metric)}: ${r.min}..${r.max}`).join(" | ");
      html = `<h2 class="step-heading">Step 4 · Compare expected readings</h2>
        <p class="question-text">Probe nodes: ${probes}</p>
        <div class="formula-bar">Expected window: ${readings}</div>`;
    } else if (state.activeStep === "explain") {
      const kcs = (s.keyConcepts || []).map((k) => `<span class="pin-chip">${escapeHtml(k)}</span>`).join(" ");
      html = `<h2 class="step-heading">Step 5 · Explain the behavior</h2>
        <p class="question-text">${escapeHtml(s.prompt)}</p>
        <div class="pin-chips" style="margin-top:12px;">${kcs}</div>`;
    } else if (state.activeStep === "fixFault") {
      html = `<h2 class="step-heading">Step 6 · Diagnose fault</h2>
        <p class="question-text"><strong>Symptom:</strong> ${escapeHtml(s.faultDescription)}</p>
        <details class="diagnosis"><summary>Reveal diagnosis</summary>${escapeHtml(s.expectedDiagnosis)}</details>`;
    } else if (state.activeStep === "challenge") {
      const rules = (s.acceptanceRules || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("");
      html = `<h2 class="step-heading">Step 7 · Unassisted challenge</h2>
        <p class="question-text">${escapeHtml(s.prompt)}</p>
        <ul class="step-list">${rules}</ul>`;
    }
    el.stepDetail.innerHTML = html;

    const nextIndex=context().stepIndex+1;
    if(nextIndex<STEP_DEFS.length && state.activeStep!=='build') {
      const next=STEP_DEFS[nextIndex];
      const b=document.createElement("button");
      b.className="next-step";
      b.textContent="Next · "+next.label.slice(3)+" →";
      b.onclick=()=>goToStep(next.key);
      el.stepDetail.append(b);
    }
    const checkCalcBtn = document.getElementById("checkCalcBtn");
    if (checkCalcBtn) {
      checkCalcBtn.addEventListener("click", () => {
        const valStr = document.getElementById("calcGuessInput").value;
        state.calcValue = valStr;
        const num = parseFloat(valStr);
        if (!Number.isFinite(num)) { document.getElementById("calcGuessInput").focus();return; }
        const ok = Math.abs(num - s.expectedValue) <= (s.tolerance ?? 0.5);
        state.calcResult = ok;
        if(!ok) state.completedSteps.delete("calculate");
        saveSession();
        if (ok) {
          state.completedSteps.add("calculate");
          addTutorMessage("tutor", `Verified prediction (${num} ${s.unit}). Start Guided wiring to step through connections.`, "pass");
        } else {
          addTutorMessage("tutor", `Predicted ${num} ${s.unit}. Re-check ${lesson.leftPane.steps.theory.formula}.`, "fail");
        }
        renderStepperAndBody();
      });
    }
    const launchBtn = document.getElementById("launchStep3TutorialBtn");
    if(launchBtn){
      const done=context().check.ok;
      launchBtn.hidden=state.tutorial.active;
      launchBtn.textContent=done ? "Compare readings →" : state.tutorial.active ? "Pause guide" : "Guide me with Pico";
      launchBtn.onclick=done ? ()=>goToStep('measure') : ()=>state.tutorial.active ? stopTutorial() : startTutorial();
    }
  }

  function renderStepperAndBody() {
    const lesson = currentLesson();
    renderLeftHeaderAndStepper(lesson);
    renderStepDetail(lesson);
  }

  function renderTerminalsAndHints(lesson) {
    el.terminalList.replaceChildren();
    lesson.leftPane.terminalCards.forEach((card) => {
      const div = document.createElement("div");
      div.className = "terminal-item";
      const pinsHtml = (card.pins || []).map((p) => `<span class="pin-chip">${escapeHtml(p)}</span>`).join("");
      div.innerHTML = `
        <div class="terminal-head">
          <span class="terminal-name">${escapeHtml(card.title || card.partType)}</span>
          <span class="terminal-tag">${escapeHtml(card.partType)}</span>
        </div>
        <p class="terminal-rule">${escapeHtml(card.physicalRule)}</p>
        <div class="pin-chips">${pinsHtml}</div>
      `;
      el.terminalList.appendChild(div);
    });

    el.revealHintBtn.textContent = state.hintsShown >= 4 ? "All hints shown (4/4)" : `Next hint (${state.hintsShown}/4)`;
    el.revealHintBtn.disabled = state.hintsShown >= 4;
    el.hintStack.innerHTML = "";
    for (let i = 0; i < state.hintsShown; i++) {
      const h = document.createElement("div");
      h.className = "hint-item";
      h.innerHTML = `<strong>Level ${i + 1}:</strong> ${escapeHtml(lesson.leftPane.hints[i])}`;
      el.hintStack.appendChild(h);
    }
  }

  function renderMessages() {
    el.tutorMessages.innerHTML = "";
    state.messages.forEach((m) => {
      const div = document.createElement("div");
      div.className = "msg " + (m.role === "user" ? "msg-user" : "msg-tutor") +
        (m.tone === "pass" ? " msg-pass" : m.tone === "fail" ? " msg-fail" : "");
      div.textContent = m.text;
      el.tutorMessages.appendChild(div);
    });
    el.tutorMessages.scrollTop = el.tutorMessages.scrollHeight;
  }

  // Legacy CircuitCanvas.tsx Wire Color + Manhattan Obstacle-Aware Router
  function getWireColor(fromName, toName) {
    const names = [String(fromName).toUpperCase(), String(toName).toUpperCase()];
    for (const n of names) {
      if (n.includes("GND") || n.includes("TN.") || n.includes("BN.") || n === "VSS") return "black";
    }
    for (const n of names) {
      if (n.includes("5V") || n.includes("3V3") || n.includes("VCC") || n.includes("VIN") || n.includes("TP.")) return "red";
    }
    for (const n of names) {
      if (/^A\d+$/.test(n) || n.includes("SIG") || n.includes("SDA") || n.includes("SCL") || n.includes("DATA") || n.includes("CLK")) return "blue";
    }
    return "green";
  }

  function escapeDir(px, py, r) {
    const dl = px - r.x, dr = r.x + r.w - px, dt = py - r.y, db = r.y + r.h - py;
    const m = Math.min(dl, dr, dt, db);
    if (m === dt) return { dx: 0, dy: -1 };
    if (m === db) return { dx: 0, dy: 1 };
    if (m === dl) return { dx: -1, dy: 0 };
    return { dx: 1, dy: 0 };
  }

  function segCrossesRect(ax, ay, bx, by, r) {
    const xMin = Math.min(ax, bx), xMax = Math.max(ax, bx);
    const yMin = Math.min(ay, by), yMax = Math.max(ay, by);
    if (xMax <= r.x || xMin >= r.x + r.w || yMax <= r.y || yMin >= r.y + r.h) return false;
    if (Math.abs(ay - by) < 0.5) return ay > r.y && ay < r.y + r.h;
    if (Math.abs(ax - bx) < 0.5) return ax > r.x && ax < r.x + r.w;
    return false;
  }

  function buildPath(pts) {
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], c = pts[i], n = pts[i + 1];
      if (n) {
        const dx1 = c.x - p.x, dy1 = c.y - p.y;
        const dx2 = n.x - c.x, dy2 = n.y - c.y;
        const l1 = Math.hypot(dx1, dy1), l2 = Math.hypot(dx2, dy2);
        const radius = Math.min(5, l1 / 2, l2 / 2);
        if (radius > 0.5 && l1 > 1 && l2 > 1) {
          d += ` L ${c.x - (dx1 / l1) * radius} ${c.y - (dy1 / l1) * radius}`;
          d += ` Q ${c.x} ${c.y} ${c.x + (dx2 / l2) * radius} ${c.y + (dy2 / l2) * radius}`;
          continue;
        }
      }
      d += ` L ${c.x} ${c.y}`;
    }
    return d;
  }

  // Try orthogonal routes along the board edges and adjacent free
  // lanes. Include the endpoint parts as obstacles after the short
  // lead-outs so a ground return cannot fold back over the Uno.
  function routeWire(start, end, obstacles, used) {
    function lead(pin) {
      const r = pin.rect;
      if (!r) return pin;
      const { dx, dy } = escapeDir(pin.x, pin.y, r);
      if (r.breadboard) {
        // Turn between rows so the lead doesn't obscure adjacent holes.
        return { x: pin.x + dx * 5, y: pin.y + dy * 5 };
      }
      let offset = ESCAPE_DIST;
      // Separate neighboring leads leaving the same header.
      while (offset < 50) {
        const x = pin.x + dx * offset, y = pin.y + dy * offset;
        if (x < 6 || y < 6 || x > 674 || y > 444) break;
        if (!used.some(([a,b]) => dx ? a.x === b.x && Math.abs(a.x - x) < 6
                                     : a.y === b.y && Math.abs(a.y - y) < 6)) break;
        offset += 8;
      }
      return {
        x: dx ? Math.max(4, Math.min(676, pin.x + dx * offset)) : pin.x,
        y: dy ? Math.max(4, Math.min(446, pin.y + dy * offset)) : pin.y
      };
    }

    const a = lead(start), b = lead(end);
    const xs = new Set([a.x, b.x, (a.x + b.x) / 2]);
    const ys = new Set([a.y, b.y, (a.y + b.y) / 2]);
    obstacles.forEach(r => {
      xs.add(r.x).add(r.x + r.w);
      ys.add(r.y).add(r.y + r.h);
    });
    used.forEach(([p,q]) => {
      if (p.x === q.x) xs.add(p.x - 8).add(p.x + 8);
      else ys.add(p.y - 8).add(p.y + 8);
    });

    let best, minCost = Infinity;
    function consider(corners) {
      const points = [start, a, ...corners, b, end]
        .filter((p,i,all) => i === 0 || p.x !== all[i-1].x || p.y !== all[i-1].y);
      let cost = 0;
      for (let i = 1; i < points.length; i++) {
        const p = points[i-1], q = points[i], prev = points[i-2];
        const dx = q.x - p.x, dy = q.y - p.y;
        cost += Math.abs(dx) + Math.abs(dy);
        if (prev) {
          const dot = (p.x - prev.x) * dx + (p.y - prev.y) * dy;
          if (dot < 0) cost += 5000; // U-turn
          if (dot === 0) cost += 12;
        }
        if (p !== start && q !== end && obstacles.some(r => segCrossesRect(p.x,p.y,q.x,q.y,r))) cost += 10000;
        for (const [u,v] of used) {
          const overlapX = Math.min(Math.max(p.x,q.x), Math.max(u.x,v.x)) - Math.max(Math.min(p.x,q.x), Math.min(u.x,v.x));
          const overlapY = Math.min(Math.max(p.y,q.y), Math.max(u.y,v.y)) - Math.max(Math.min(p.y,q.y), Math.min(u.y,v.y));
          if ((overlapX > 0 && overlapY > -5) || (overlapY > 0 && overlapX > -5)) cost += 500;
          else if (overlapX >= 0 && overlapY >= 0) cost += 16;
        }
        if (cost >= minCost) return;
      }
      best = points;
      minCost = cost;
    }
    xs.forEach(x => {
      if (x >= 4 && x <= 676) consider([{ x, y: a.y }, { x, y: b.y }]);
    });
    ys.forEach(y => {
      if (y >= 4 && y <= 446) consider([{ x: a.x, y }, { x: b.x, y }]);
    });
    best ??= [start, { x: end.x, y: start.y }, end];
    for (let i = 1; i < best.length; i++) used.push([best[i-1], best[i]]);
    return buildPath(best);
  }

  let activeConnections = [];
  let mountedNodes = new Map();

  function createCustomBreadboardSvg() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "344");
    svg.setAttribute("height", "192");
    svg.setAttribute("viewBox", "0 0 344 192");
    const marks = [];
    // Generate each hole and its electrical target together. The power
    // strips have 25 holes in five groups, the terminal strips have 30.
    svg.pinInfo = [];
    function socket(name, x, y) {
      svg.pinInfo.push({ name, x, y });
      marks.push(`<rect x="${x - 1.9}" y="${y - 1.9}" width="3.8" height="3.8" rx=".65" fill="#384351" stroke="#d4d1c8" stroke-width="1.2"/>`);
    }
    for (const [prefix, y] of [["t", 16], ["b", 166]]) {
      for (let i = 0; i < 25; i++) {
        const x = 32 + (i + Math.floor(i / 5)) * 10;
        socket(`${prefix}p.${i + 1}`, x, y);
        socket(`${prefix}n.${i + 1}`, x, y + 10);
      }
      marks.push(`<path d="M22 ${y - 6}h300" stroke="#e24e47" stroke-width="1.4"/>
        <path d="M22 ${y + 16}h300" stroke="#4482bf" stroke-width="1.4"/>
        <g font-size="12" font-weight="bold">
          <text x="10" y="${y + 3}" fill="#ce2929">+</text>
          <text x="10" y="${y + 13}" fill="#2869ae">−</text>
        </g>`);
    }
    for (let c = 1; c <= 30; c++) {
      const x = 27 + (c - 1) * 10;
      if (c === 1 || c % 5 === 0) {
        marks.push(`<text x="${x}" y="41">${c}</text><text x="${x}" y="157">${c}</text>`);
      }
      Array.from("abcdefghij").forEach((row, i) => {
        const y = 48 + i * 9 + (i >= 5 ? 15 : 0);
        socket(`${c}${i < 5 ? "t" : "b"}.${row}`, x, y);
        if (c === 1) marks.push(`<text x="12" y="${y + 3}">${row}</text><text x="332" y="${y + 3}">${row}</text>`);
      });
    }
    svg.innerHTML = `
      <rect x=".5" y=".5" width="343" height="191" rx="6" fill="#faf9f5" stroke="#c2c5c5"/>
      <rect x="4" y="91" width="336" height="10" rx="2" fill="#e4e3dc"/>
      <g font-family="monospace" font-size="8" fill="#50575c" text-anchor="middle">${marks.join("")}</g>
    `;
    return svg;
  }

  function createCustomRelaySvg(active) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "152");
    svg.setAttribute("height", "80");
    svg.setAttribute("viewBox", "0 0 152 80");
    svg.pinInfo = ["VCC", "GND", "IN", "COM", "NO", "NC"].map((name, i) =>
      ({ name, x: 16 + 24 * i, y: 70 }));
    svg.innerHTML = `
      <rect width="152" height="80" rx="6" fill="#1e3a5f" stroke="#142945"/>
      <rect x="12" y="8" width="96" height="36" rx="3" fill="#2563eb"/>
      <text x="60" y="30" fill="#fff" font-size="11" font-weight="700" font-family="monospace" text-anchor="middle">5V RELAY</text>
      <circle cx="130" cy="26" r="5" fill="${active ? "#22c55e" : "#64748b"}"/>
      ${svg.pinInfo.map(({name, x, y}) => `
        <text x="${x}" y="59" fill="#e5eef7" font-size="9" font-family="monospace" text-anchor="middle">${name}</text>
        <circle cx="${x}" cy="${y}" r="3.5" fill="#141b25" stroke="#d6c595" stroke-width="2"/>
      `).join("")}
    `;
    return svg;
  }

  function getPartPos(lessonId, part) {
    const saved = state.partPositions[lessonId]?.[part.id];
    if (saved) return saved;
    // Two wide layouts need independent banks of parts. Keep the Uno
    // beside the breadboard, and the relay beside the ESP32 VIN header.
    const preset = STAGE_LAYOUTS[lessonId]?.[part.id];
    if (preset) return { x: preset[0], y: preset[1] };
    // The lesson coordinates use a compact diagram grid. Leave space
    // between rows for the full-size SVGs and their wire exits.
    return {
      x: 72 + Math.round((part.left || 0) * 1.2 / GRID) * GRID,
      y: part.type === "wokwi-arduino-uno" ? 120 : 80 + Math.round((part.top || 0) * 1.6 / GRID) * GRID
    };
  }

  const STAGE_LAYOUTS = {
    "m1-l1-blink-external-led": { uno:[24,120], bb:[312,200], r1:[372,112], led1:[530,64] },
    "m0-l1-breadboard": { uno: [24, 120], bb: [312, 184], r1: [360, 96], led1: [512, 64] },
    "m1-l2-series-parallel": {
      uno: [24, 120], bb: [312, 184], r1: [336, 96], led1: [432, 64],
      r2: [504, 96], led2: [600, 64]
    },
    "m9-l3-esp32-mqtt": { esp: [264, 120], relay1: [48, 176], oled1: [464, 56], dht1: [512, 232] }
  };

  function setPartPos(lessonId, partId, x, y) {
    if (!state.partPositions[lessonId]) state.partPositions[lessonId] = {};
    state.partPositions[lessonId][partId] = { x, y };
  }

  function getAllPins() {
    const pins = [];
    mountedNodes.forEach(({ part, compEl, wrap }) => {
      const left = parseFloat(wrap.style.left || "0");
      const top = parseFloat(wrap.style.top || "0");
      (compEl.pinInfo || []).forEach((p) => {
        pins.push({
          componentId: part.id,
          partType: part.type,
          pinName: checkLessonWiring.lessonPin(part.type, p.name),
          x: left + p.x,
          y: top + p.y
        });
      });
    });
    return pins;
  }

  function findNearestPin(pos, pins) {
    let best = null;
    let bestDist = SNAP_THRESHOLD;
    for (const pin of pins) {
      const d = Math.hypot(pin.x - pos.x, pin.y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = pin;
      }
    }
    return best;
  }

  let dragState = null;

  function attachDraggable(wrap, part, lessonId) {
    wrap.addEventListener("pointerdown", (e) => {
      if (state.canvasTool === "wire" || state.tutorial.active) return;
      guideView.clearFinder();
      if (e.button !== 0) return;
      const curX = parseFloat(wrap.style.left || "0");
      const curY = parseFloat(wrap.style.top || "0");
      dragState = {
        lessonId,
        partId: part.id,
        wrap,
        startMouseX: e.clientX,
        startMouseY: e.clientY,
        origX: curX,
        origY: curY,
        moved: false
      };
      wrap.classList.add("is-dragging");
      try { wrap.setPointerCapture?.(e.pointerId); } catch {}
    });
  }

  window.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const stageScale = el.wokwiStage.getBoundingClientRect().width / 680 || 1;
    const dx = (e.clientX - dragState.startMouseX) / stageScale;
    const dy = (e.clientY - dragState.startMouseY) / stageScale;
    if (!dragState.moved && Math.hypot(dx, dy) < 4) return;
    dragState.moved = true;
    const maxX = 680 - dragState.wrap.offsetWidth - GRID;
    const maxY = 450 - dragState.wrap.offsetHeight - GRID;
    const newX = Math.max(GRID, Math.min(Math.floor(maxX / GRID), Math.round((dragState.origX + dx) / GRID)) * GRID);
    const newY = Math.max(3 * GRID, Math.min(Math.floor(maxY / GRID), Math.round((dragState.origY + dy) / GRID)) * GRID);
    dragState.wrap.style.left = `${newX}px`;
    dragState.wrap.style.top = `${newY}px`;
    setPartPos(dragState.lessonId, dragState.partId, newX, newY);
    drawWires();
    drawPinsOverlay();
    if (state.tutorial.active) renderSpotlight();
  });

  function stopDrag() {
    if (!dragState) return;
    dragState.wrap.classList.remove("is-dragging");
    dragState = null;
    saveSession();
  }
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);

  function renderCanvas() {
    guideView.clearFinder();
    const lesson = currentLesson();
    initLessonWires(lesson);
    const canvasData = lesson.rightPane.canvas;
    const activeDiagram = state.faultPlanted ? canvasData.faultDiagram : canvasData.starterDiagram;
    activeConnections = state.faultPlanted
      ? (canvasData.faultDiagram.connections || [])
      : state.userWires[lesson.id];

    el.faultToggleBtn.textContent = state.faultPlanted ? "Return to build" : "Show fault";
    el.faultToggleBtn.classList.toggle("is-active",state.faultPlanted);
    el.simRunBtn.textContent = state.simRunning ? "Power off" : "Power on";
    const status = checkLessonWiring(lesson,activeConnections);
    const healthy = state.simRunning && !state.faultPlanted && status.ok;
    if(!healthy) {state.simRunning=false;el.simRunBtn.textContent="Power on";}
    el.simRunBtn.disabled=state.faultPlanted || state.tutorial.active;
    el.toolWireBtn.disabled=state.faultPlanted || state.tutorial.active;
    el.clearWiresBtn.disabled=$('undoWireBtn').disabled=state.faultPlanted || !activeConnections.length;
    $('undoWireBtn').textContent = status.extra.length && !state.faultPlanted ? "Remove extra" : "Undo";
    $('undoWireBtn').title=status.extra.length ? status.reason : "Remove last wire";
    const volt=lesson.board.includes('esp32') ? '3.3 V' : '5 V';
    let calculation="";
    if(healthy) {
      const resistor=activeDiagram.parts.find(p=>p.type==="wokwi-resistor");
      if(lesson.module<=1 && resistor && activeDiagram.parts.filter(p=>p.type==="wokwi-led").length===1 && Number(resistor.attrs?.value)>0)
        calculation="LED estimate "+(3000/Number(resistor.attrs.value)).toFixed(1)+" mA";
      else if(lesson.id.includes("pot-adc")) calculation="ADC estimate "+Math.round(state.potPct*10.23);
      else if(lesson.id.includes("servo-dial")) calculation="Angle preview "+Math.round(state.potPct*1.8)+"°";
      else if(lesson.id.includes("hcsr04")) calculation="Echo estimate "+Math.round(state.sonarCm*58)+" µs";
    }
    const label=state.faultPlanted ? 'Fault example' : status.extra.length ? 'Check wiring' : status.ok ? 'Wiring matched' : 'Wires';
    el.meterStrip.innerHTML = `
      <div class="meter-kv"><span>${label}</span> <strong>${status.matched}/${status.total}</strong></div>
      <div class="meter-kv"><span>Power</span> <strong>${healthy?volt:'Off'}</strong></div>
      <div class="meter-kv"><span>${calculation||'Local preview'}</span></div>`;
    if(!state.faultPlanted) {
      if(status.ok) state.completedSteps.add('build');
      else state.completedSteps.delete('build');
    }

    el.partsLayer.innerHTML = "";
    mountedNodes = new Map();
    const parts = activeDiagram.parts || [];
    const partTypes = new Set(parts.map((p) => p.type));

    parts.forEach((part) => {
      const wrap = document.createElement("div");
      wrap.className = "part-node" + (state.canvasTool === "wire" ? " wire-mode" : "");
      // Many elements render an SVG inside an inline host only one
      // line of text high. Measure a flex wrapper around the SVG.
      wrap.style.display = "flex";
      wrap.style.touchAction = "none";
      wrap.style.lineHeight = "0";
      wrap.dataset.part = part.id;
      const pos = getPartPos(lesson.id, part);
      wrap.style.left = `${pos.x}px`;
      wrap.style.top = `${pos.y}px`;

      const cap = document.createElement("div");
      cap.className = "part-caption";
      cap.style.lineHeight = "1.2";
      cap.textContent = part.id;
      wrap.appendChild(cap);

      let compEl;
      if (part.type === "wokwi-breadboard-half") {
        compEl = createCustomBreadboardSvg();
      } else if (part.type === "wokwi-relay-module") {
        compEl = createCustomRelaySvg(healthy);
      } else {
        const tag = WOKWI_TAG_ALIAS[part.type] || part.type;
        compEl = document.createElement(tag);
        Object.entries(part.attrs || {}).forEach(([k, v]) => compEl.setAttribute(k, v));

        if (tag === "wokwi-arduino-uno") {
          compEl.ledPower = state.simRunning;
          compEl.led13 = healthy && (!lesson.id.includes("m3-") || state.buttonPressed);
        } else if (tag === "wokwi-esp32-devkit-v1") {
          compEl.ledPower = state.simRunning;
          compEl.led1 = healthy;
        } else if (tag === "wokwi-led") {
          compEl.value = healthy && (!lesson.id.includes("m3-") || state.buttonPressed);
        } else if (tag === "wokwi-buzzer") {
          compEl.hasSignal = healthy && (lesson.id.includes("m2-l3") || (lesson.id.includes("m6-l1") && state.sonarCm < 30));
        } else if (tag === "wokwi-servo") {
          compEl.angle = healthy ? Math.round((state.potPct / 100) * 180) : 0;
        } else if (tag === "wokwi-potentiometer") {
          compEl.value = state.potPct;
          compEl.addEventListener("input", () => {
            state.potPct = Math.round(compEl.value);
            renderCanvas();
          });
        } else if (tag === "wokwi-pushbutton") {
          compEl.addEventListener("button-press", () => { state.buttonPressed = true; renderCanvas(); });
          compEl.addEventListener("button-release", () => { state.buttonPressed = false; renderCanvas(); });
        } else if (tag === "wokwi-hc-sr04") {
          compEl.distance = state.sonarCm;
        } else if (tag === "wokwi-ssd1306") {
          setTimeout(() => {
            if (!compEl.ctx) return;
            compEl.ctx.fillStyle = "#000000";
            compEl.ctx.fillRect(0, 0, 128, 64);
            if (healthy) {
              compEl.ctx.fillStyle = "#74c0fc";
              compEl.ctx.font = "11px monospace";
              compEl.ctx.fillText("Sample display", 10, 18);
              compEl.ctx.fillText("Temp: 24.5 C", 10, 36);
              compEl.ctx.fillText("Hum : 58.0 %", 10, 52);
            }
          }, 60);
        }
      }

      attachDraggable(wrap, part, lesson.id);
      wrap.appendChild(compEl);
      el.partsLayer.appendChild(wrap);
      mountedNodes.set(part.id, { part, compEl, wrap });
    });

    let ctrlHtml = "";
    if (partTypes.has("wokwi-pushbutton")) {
      ctrlHtml += `<button class="btn ${state.buttonPressed ? "btn-primary" : ""}" id="canvasBtnPress" type="button">${state.buttonPressed ? "Release button" : "Hold button"}</button>`;
    }
    if (partTypes.has("wokwi-potentiometer")) {
      ctrlHtml += `<label style="display:flex;align-items:center;gap:8px;">Knob <input id="potSlider" type="range" min="0" max="100" value="${state.potPct}" /> <span class="meta-mono">${state.potPct}%</span></label>`;
    }
    if (partTypes.has("wokwi-hc-sr04")) {
      ctrlHtml += `<label style="display:flex;align-items:center;gap:8px;">Distance <input id="sonarSlider" type="range" min="4" max="100" value="${state.sonarCm}" /> <span class="meta-mono">${state.sonarCm} cm</span></label>`;
    }
    el.interactiveControls.innerHTML = ctrlHtml;

    const btnPress = document.getElementById("canvasBtnPress");
    if (btnPress) btnPress.addEventListener("click", () => { state.buttonPressed = !state.buttonPressed; renderCanvas(); });
    const potSlider = document.getElementById("potSlider");
    if (potSlider) potSlider.addEventListener("input", (e) => { state.potPct = Number(e.target.value); renderCanvas(); });
    const sonarSlider = document.getElementById("sonarSlider");
    if (sonarSlider) sonarSlider.addEventListener("input", (e) => { state.sonarCm = Number(e.target.value); renderCanvas(); });

    const syncDraw = () => {
      drawWires();
      drawPinsOverlay();
      if (state.tutorial.active) renderSpotlight();
    };
    const updates = [];
    mountedNodes.forEach((m) => {
      if (m.compEl && m.compEl.updateComplete) updates.push(m.compEl.updateComplete);
    });
    syncDraw();
    if (updates.length > 0) {
      Promise.all(updates).then(() => requestAnimationFrame(syncDraw));
    } else {
      requestAnimationFrame(syncDraw);
    }
  }

  function getNodeRect(entry) {
    const left = parseFloat(entry.wrap.style.left || "0");
    const top = parseFloat(entry.wrap.style.top || "0");
    return {
      x: left, y: top, w: entry.wrap.offsetWidth, h: entry.wrap.offsetHeight,
      breadboard: entry.part.type === "wokwi-breadboard-half"
    };
  }

  function resolvePinPoint(ref) {
    const idx = ref.indexOf(":");
    if (idx === -1) return null;
    const partId = ref.slice(0, idx);
    const rawPin = ref.slice(idx + 1);
    const entry = mountedNodes.get(partId);
    if (!entry) return null;

    const pinName = checkLessonWiring.renderedPin(entry.part.type, rawPin);

    const pins = entry.compEl.pinInfo || [];
    let found = pins.find((p) => p.name === pinName);
    if (!found && entry.part.type === "board-esp32-devkit-c-v4") {
      found = pins.find((p) => p.name === "D" + pinName || p.name.replace(/^D/, "") === pinName);
    }
    if (!found) return null;

    const left = parseFloat(entry.wrap.style.left || "0");
    const top = parseFloat(entry.wrap.style.top || "0");
    return { x: left + found.x, y: top + found.y, rect: getNodeRect(entry), partId };
  }

  function drawWires() {
    const obstacles = [], used = [], paths = [], caps = [];
    mountedNodes.forEach(entry => {
      const r = getNodeRect(entry);
      if (!r.breadboard) obstacles.push({
        x: r.x - WIRE_PAD, y: r.y - WIRE_PAD, w: r.w + WIRE_PAD * 2, h: r.h + WIRE_PAD * 2
      });
    });

    activeConnections.forEach(([from, to, color]) => {
      const p1 = resolvePinPoint(from);
      const p2 = resolvePinPoint(to);
      if (!p1 || !p2) return;
      const d = routeWire(p1, p2, obstacles, used);
      const stroke = COLOR_HEX[color] || color || "#22c55e";
      paths.push(`<path d="${d}" fill="none" stroke="${escapeHtml(stroke)}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"></path>`);
      caps.push(`<circle cx="${p1.x}" cy="${p1.y}" r="3.2" fill="${escapeHtml(stroke)}" stroke="#fff" stroke-width="0.8" />`);
      caps.push(`<circle cx="${p2.x}" cy="${p2.y}" r="3.2" fill="${escapeHtml(stroke)}" stroke="#fff" stroke-width="0.8" />`);
    });

    if (state.canvasTool === "wire" && state.wireStartPin && state.wirePreview) {
      const d = routeWire(state.wireStartPin, state.wirePreview, [], []);
      paths.push(`<path d="${d}" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="6 4" stroke-linecap="round" />`);
    }

    el.wiresOverlay.innerHTML = paths.join("") + caps.join("");
  }

  function drawPinsOverlay() {
    if (state.canvasTool !== "wire") {
      el.pinsOverlay.innerHTML = "";
      return;
    }
    const pins = getAllPins();
    const dots = pins.map((p) => {
      const isHov = state.hoveredPin && state.hoveredPin.componentId === p.componentId && state.hoveredPin.pinName === p.pinName;
      const isStart = state.wireStartPin && state.wireStartPin.componentId === p.componentId && state.wireStartPin.pinName === p.pinName;
      const r = isHov || isStart ? 5.4 : 2.8;
      const fill = isStart ? "#1d4ed8" : isHov ? "#dc2626" : "#15803d";
      return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="1" opacity="0.92" />`;
    });
    if (state.hoveredPin) {
      const lbl = `${state.hoveredPin.componentId}:${state.hoveredPin.pinName}`;
      const w = Math.max(60, lbl.length * 7.2 + 14);
      dots.push(`<rect x="${state.hoveredPin.x + 10}" y="${state.hoveredPin.y - 24}" width="${w}" height="20" rx="4" fill="#11151c" />`);
      dots.push(`<text x="${state.hoveredPin.x + 17}" y="${state.hoveredPin.y - 10}" fill="#fff" font-size="11" font-family="monospace">${escapeHtml(lbl)}</text>`);
    }
    el.pinsOverlay.innerHTML = dots.join("");
  }

  el.pinsOverlay.addEventListener("mousemove", (e) => {
    if (state.canvasTool !== "wire") return;
    const rect = el.wokwiStage.getBoundingClientRect();
    const pos = { x: (e.clientX - rect.left) * (680 / rect.width), y: (e.clientY - rect.top) * (450 / rect.height) };
    const nearest = findNearestPin(pos, getAllPins());
    state.hoveredPin = nearest;
    if (state.wireStartPin) {
      state.wirePreview = nearest ? { x: nearest.x, y: nearest.y } : pos;
      drawWires();
    }
    drawPinsOverlay();
  });

  el.pinsOverlay.addEventListener("click", (e) => {
    if (state.canvasTool !== "wire") return;
    const rect = el.wokwiStage.getBoundingClientRect();
    const pos = { x: (e.clientX - rect.left) * (680 / rect.width), y: (e.clientY - rect.top) * (450 / rect.height) };
    const nearest = findNearestPin(pos, getAllPins());
    if (!nearest) return;
    if (!state.wireStartPin) {
      state.wireStartPin = nearest;
      state.wirePreview = { x: nearest.x, y: nearest.y };
    } else if (nearest.componentId !== state.wireStartPin.componentId || nearest.pinName !== state.wireStartPin.pinName) {
      const fromRef = `${state.wireStartPin.componentId}:${state.wireStartPin.pinName}`;
      const toRef = `${nearest.componentId}:${nearest.pinName}`;
      const lesson = currentLesson();
      initLessonWires(lesson);
      const pair = getWiringSteps(lesson).find(s=>[s.from,s.to].includes(fromRef) && [s.from,s.to].includes(toRef));
      const color = pair?.color || getWireColor(state.wireStartPin.pinName,nearest.pinName);
      state.userWires[lesson.id].push([fromRef,toRef,color,[]]);
      resetWire();
      const ctx=context();
      if(ctx.check.extra.length) addTutorMessage('tutor',ctx.check.reason+' Use Remove extra to retry.','fail');
      else if(ctx.check.ok) runChecker();
      else addTutorMessage('tutor','Connected '+fromRef+' to '+toRef+'. '+SimuTutor.instruction(ctx));
      saveSession();
      renderStepperAndBody();
      renderCanvas();
    }
    drawPinsOverlay();
  });

  function resetWire() {
    state.wireStartPin=state.wirePreview=state.hoveredPin=null;
    state.simRunning=false;
  }
  function startTutorial() {
    if(state.tutorial.active) return;
    if(state.faultPlanted || state.activeStep==='challenge') goToStep('build');
    const ctx=context();
    if(ctx.check.ok) {
      addTutorMessage("tutor","This diagram is complete. Use Clear wires to practice again.");
      return;
    }
    if(ctx.check.extra.length) {
      addTutorMessage("tutor",ctx.check.reason+" Use Remove extra before resuming.","fail");
      return;
    }
    setRightMode('canvas');
    setCanvasTool('move');
    resetWire();
    state.activeStep="build";
    sequence.length=0;
    state.tutorial.active=true;
    state.tutorial.subStep="from";
    document.querySelector('[data-q="Guide me"]').hidden=true;
    document.querySelector('.left-scroll').scrollTop=0;
    renderStepperAndBody();
    renderCanvas();
    saveSession();
    if(matchMedia('(max-width:820px)').matches) document.querySelector('.right-pane').scrollIntoView({block:'start'});
    if(state.tutorial.active) addTutorMessage("tutor",SimuTutor.instruction(context()));
  }
  function stopTutorial() {
    const wasActive=state.tutorial.active;
    state.tutorial.active=false;
    state.tutorial.subStep="from";
    guideView.stop();
    document.querySelector('[data-q="Guide me"]').hidden=false;
    if(wasActive && initialized){
      renderStepperAndBody();
      showPrompt();
    }
  }
  function advanceTutorialStep() {
    const ctx=context();
    const step=ctx.wiringSteps[ctx.wireIndex];
    if(!ctx.guiding || !step) return;
    if(!ctx.pending) {
      state.tutorial.subStep="to";
      renderSpotlight();
      return;
    }
    const wire=[step.from,step.to,step.color,[]];
    ctx.wires.push(wire);
    sequence.push(wire);
    state.tutorial.subStep="from";
    const next=context();
    saveSession();
    if(next.check.ok || next.check.extra.length || !next.wiringSteps[next.wireIndex]){
      stopTutorial();
      renderCanvas();
      runChecker();
      el.simRunBtn.focus({preventScroll:true});
    }else{
      drawWires();
      renderSpotlight();
      addTutorMessage("tutor",SimuTutor.instruction(next));
    }
  }
  function renderSpotlight() {
    if(!state.tutorial.active) return;
    const ctx=context();
    if(!guideView.show(ctx,state.tutorial.zoomEnabled,sequence.length>0)) {
      stopTutorial();
      addTutorMessage("tutor","I can’t locate this pin on the board. Check the component labels before continuing.","fail");
    }
  }

  // Code Window
  function renderCodeWindow(lesson) {
    el.langTabs.innerHTML = "";
    lesson.supportedLanguages.forEach((lang) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lang-tab" + (state.activeLang === lang ? " is-active" : "");
      b.textContent = LANG_LABELS[lang] || lang;
      b.addEventListener("click", () => { state.activeLang = lang; renderCodeWindow(lesson); });
      el.langTabs.appendChild(b);
    });

    const variant = lesson.rightPane.code.variants[state.activeLang];
    const editKey = `${lesson.id}::${state.activeLang}`;
    const codeText=state.showingSolution ? variant.solutionCode : (state.codeEdits[editKey] ?? variant.starterCode);
    el.toggleCodePresetBtn.textContent=state.showingSolution ? "My code" : "Show solution";
    el.codeEditor.readOnly=state.showingSolution;
    el.compileCheckBtn.disabled=state.showingSolution;
    el.serialFooter.textContent=state.showingSolution ? "Reference solution · Read only" : "Local editor · Compiling and serial output are offline.";
    el.codeEditor.value = codeText;
    updateLineGutter(codeText);
  }

  function updateLineGutter(text) {
    const count = Math.max(1, text.split("\n").length);
    el.lineGutter.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
  }

  function runChecker() {
    const {lesson,check}=context();
    const passed=!state.faultPlanted && check.ok;
    const message=state.faultPlanted ? "Fault example. "+lesson.leftPane.steps.fixFault.faultDescription
      : passed ? "All "+check.total+" wires match the diagram. "+(state.simRunning ? "Power is on." : "Choose Power on to preview the circuit.")
      : check.matched+"/"+check.total+" wires match. "+check.reason;
    el.serialFooter.textContent=message+" Firmware hasn't been compiled.";
    if(passed) state.completedSteps.add("build");
    else if(!state.faultPlanted) state.completedSteps.delete("build");
    addTutorMessage("tutor",message,passed?"pass":"fail");
    renderStepperAndBody();
    saveSession();
    return passed;
  }

  function renderAll() {
    const lesson = currentLesson();
    renderStepperAndBody();
    renderTerminalsAndHints(lesson);
    renderMessages();
    setRightMode(state.rightMode);
    setCanvasTool(state.canvasTool);
    renderCanvas();
    renderCodeWindow(lesson);
  }

  // Event Listeners
  el.select.addEventListener("change", (e) => loadLesson(Number(e.target.value)));
  el.prevBtn.addEventListener("click", () => loadLesson(state.lessonIndex - 1));
  el.nextBtn.addEventListener("click", () => loadLesson(state.lessonIndex + 1));
  el.modeCanvasBtn.addEventListener("click", () => setRightMode("canvas"));
  el.modeCodeBtn.addEventListener("click", () => setRightMode("code"));
  el.toolMoveBtn.addEventListener("click", () => setCanvasTool("move"));
  el.toolWireBtn.addEventListener("click", () => setCanvasTool("wire"));

  el.startTutorialBtn.addEventListener("click", () => {
    if (state.tutorial.active) stopTutorial();
    else startTutorial();
  });
  el.coachExitBtn.onclick=()=>stopTutorial();
  el.coachZoomBtn.onclick=()=>{
    state.tutorial.zoomEnabled=!state.tutorial.zoomEnabled;
    renderSpotlight();
  };
  el.coachPrevBtn.onclick=()=>{
    if(!state.tutorial.active) return;
    if(state.tutorial.subStep==="to") state.tutorial.subStep="from";
    else if(sequence.length){
      const {wires}=context();
      if(sequence.pop()===wires.at(-1)) wires.pop();
      drawWires();
      saveSession();
    }
    renderSpotlight();
  };

  function removeWire(clear) {
    if(state.tutorial.active || state.faultPlanted) return;
    const {check,wires}=context();
    if(!wires.length) return;
    if(clear) wires.length=0;
    else if(check.extra.length) wires.splice(wires.indexOf(check.extra[0]),1);
    else wires.pop();
    resetWire();
    renderCanvas();
    renderStepperAndBody();
    showPrompt();
    saveSession();
  }
  el.clearWiresBtn.onclick=()=>removeWire(true);
  $('undoWireBtn').onclick=()=>removeWire(false);
  el.resetLayoutBtn.onclick=()=>{
    delete state.partPositions[currentLesson().id];
    guideView.resetPosition();
    state.wireStartPin=state.wirePreview=state.hoveredPin=null;
    renderCanvas();
    saveSession();
  };
  el.faultToggleBtn.onclick=()=>goToStep(state.faultPlanted ? 'build' : 'fixFault');
  el.simRunBtn.onclick=()=>{
    if(!state.simRunning && !context().check.ok) return runChecker();
    state.simRunning=!state.simRunning;
    renderCanvas();
    addTutorMessage("tutor",state.simRunning ? "Power preview on. LED and instrument values are estimates. Firmware is offline." : "Power is off. You can adjust the wiring.");
  };
  el.revealHintBtn.onclick=()=>handleTutorQuestion("Give me a hint");

  el.toggleCodePresetBtn.onclick=()=>{
    state.showingSolution=!state.showingSolution;
    renderCodeWindow(currentLesson());
  };
  el.codeEditor.oninput=e=>{
    if(state.showingSolution) return;
    state.codeEdits[currentLesson().id+'::'+state.activeLang]=e.target.value;
    updateLineGutter(e.target.value);
    saveSession();
  };
  el.codeEditor.onscroll=()=>{el.lineGutter.scrollTop=el.codeEditor.scrollTop;};
  el.copyCodeBtn.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(el.codeEditor.value);
      el.copyCodeBtn.textContent='Copied';
      setTimeout(()=>{el.copyCodeBtn.textContent="Copy";},1200);
    }catch{el.codeEditor.select();el.serialFooter.textContent="Code selected. Use your keyboard to copy it.";}
  };
  el.compileCheckBtn.onclick=()=>{
    const variant=currentLesson().rightPane.code.variants[state.activeLang];
    const same=el.codeEditor.value.trim()===variant.solutionCode.trim();
    el.serialFooter.textContent=(same ? "The text matches the reference solution." : "The text differs from the reference. Other solutions are possible.")+" This local editor cannot compile or verify firmware.";
  };
  el.runCheckTopBtn.onclick=runChecker;

  el.explainMeBtn.onclick=()=>{
    const expanded=document.querySelector('.tutor-dock').classList.toggle('expanded');
    el.explainMeBtn.textContent=expanded ? 'Collapse chat' : 'Expand chat';
    el.explainMeBtn.setAttribute('aria-expanded',String(expanded));
    el.tutorMessages.scrollTop=el.tutorMessages.scrollHeight;
  };
  document.querySelectorAll(".prompt-chip").forEach(chip=>chip.onclick=()=>handleTutorQuestion(chip.dataset.q));
  el.tutorForm.onsubmit=e=>{
    e.preventDefault();
    const q=el.tutorInput.value.trim();
    if(q) {el.tutorInput.value="";handleTutorQuestion(q);}
  };
  function handleTutorQuestion(q) {
    const ctx=context();
    addTutorMessage("user",q);
    const reply=SimuTutor.reply(q,ctx);
    switch(reply.action) {
      case "locate":
        if(ctx.guiding) stopTutorial();
        setRightMode("canvas");
        setCanvasTool("move");
        if(!guideView.locate(reply.ref,ctx.lesson)) return addTutorMessage("tutor","I can’t locate that terminal on this board.","fail");
        if(matchMedia('(max-width:820px)').matches) el.canvasBoard.scrollIntoView({block:"center"});
        break;
      case "guide": return startTutorial();
      case "check": return runChecker();
      case "stop": stopTutorial();break;
      case "code": setRightMode('code');break;
      case "hint":
        state.hintsShown+=1;
        renderTerminalsAndHints(ctx.lesson);
        saveSession();
        break;
    }
    addTutorMessage("tutor",reply.text);
  }

  window.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      guideView.clearFinder();
      if(state.tutorial.active) stopTutorial();
      else if(state.wireStartPin) {state.wireStartPin=state.wirePreview=null;drawWires();drawPinsOverlay();}
    }
  });
  window.addEventListener('pagehide',saveSession);
  window.addEventListener('pointerup',saveSession);

  function escapeHtml(str) {
    return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }

  loadLesson(data.lessons.findIndex(l=>l.id===params.get('lesson')));
  if(params.get('guide')==='1') requestAnimationFrame(startTutorial);
})();
