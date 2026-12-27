// Pico follows lesson endpoints in board coordinates. The host owns the
// student's connections and decides whether a click can advance the lesson.
window.createPicoGuide = function ({el, resolvePinPoint, getAllPins, feedback, pick, start, ask}) {
  const $ = id => document.getElementById(id);
  const board = el.canvasBoard, stage = el.wokwiStage, actor = $('companion');
  const pet = $('pet'), face = pet.querySelector('.pico'), prompt = $('petText');
  const guide = $('petGuide'), target = el.spotlightHitbox;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (v,min,max) => Math.max(min,Math.min(v,max));
  const colors = {red:'#ff5951',orange:'#ff9e41',black:'#171e27',blue:'#62adff',yellow:'#ffdf56',green:'#49dc98'};
  let active = null, dragged = null, manual = null, frame = 0, wrongTimer;
  let position = {x:0,y:0}, lastPin = '';
  const bounds = () => ({w:board.clientWidth,h:board.clientHeight});

  function place(x,y) {
    const {w,h} = bounds();
    position = {x:clamp(x,8,w-actor.offsetWidth-8),y:clamp(y,6,h-actor.offsetHeight-6)};
    actor.style.transform = 'translate3d('+position.x+'px,'+position.y+'px,0)';
  }

  function rest() {
    const {w,h} = bounds();
    if(!w || !h) return;
    const scale = Math.min(1.7,(w-20)/680,Math.max(.1,(h-130)/450));
    stage.style.transform = 'translateY(-19px) scale('+scale+')';
    place(manual?.x ?? w-actor.offsetWidth-22,manual?.y ?? h-actor.offsetHeight-18);
  }

  function speak(text, mood='talk', allowGuide=true) {
    Pico.react(face, mood);
    Pico.react(document.querySelector('.dock-tv'),mood);
    if(active) return;
    prompt.textContent = text;
    guide.hidden = !allowGuide;
    rest();
  }

  let inspection = null;
  function clearFinder() {
    if(!inspection) return;
    inspection.remove();
    inspection=null;
  }
  function locate(ref,lesson) {
    const point=resolvePinPoint(ref);
    if(!point) return false;
    clearFinder();
    const pin = document.createElement('button');
    pin.type='button';
    pin.className='pin-finder';
    pin.textContent=SimuTutor.pinLabel(ref,lesson)+'  ×';
    pin.title='Dismiss pin marker';
    pin.style.left=point.x+'px';
    pin.style.top=point.y+'px';
    pin.dataset.ref=ref;
    pin.classList.toggle('below',point.y<70);
    pin.classList.toggle('near-right',point.x>510);
    pin.classList.toggle('near-left',point.x<165);
    pin.onclick=clearFinder;
    stage.appendChild(pin);
    inspection=pin;
    return true;
  }
  function stop() {
    clearFinder();
    active = manual = null;
    actor.classList.remove('flipped');
    lastPin = '';
    clearTimeout(wrongTimer);
    cancelAnimationFrame(frame);
    el.canvasStage.classList.remove('is-guiding');
    el.spotlightRoot.setAttribute('aria-hidden','true');
    el.spotlightCoach.hidden = true;
    el.startTutorialBtn.setAttribute('aria-pressed','false');
    el.startTutorialBtn.querySelector('span').textContent = 'Guided wiring';
    el.toolMoveBtn.disabled = el.toolWireBtn.disabled = el.simRunBtn.disabled = false;
    rest();
  }

  // Read the rendered transform on every zoom frame, so neither the marker
  // nor its click target drifts ahead of the physical connector.
  function draw() {
    if (!active) return;
    const {from,to,source,color,wire} = active;
    const b = board.getBoundingClientRect(), r = stage.getBoundingClientRect();
    const project = p => ({x:r.left-b.left+p.x*r.width/680, y:r.top-b.top+p.y*r.height/450});
    const a=project(from), z=project(to), current=source?a:z, other=source?z:a;
    const dist = Math.hypot(a.x-z.x,a.y-z.y);
    target.style.left = current.x+'px';
    target.style.top = current.y+'px';
    Pico.look(face,b.left+current.x,b.top+current.y);
    const radius = clamp(dist*.32,6,22), minor = radius*.7;
    const midX=(a.x+z.x)/2, midY=(a.y+z.y)/2;
    const bend = Math.min(70,dist*.2);
    const controlX = midX + (Math.abs(a.x-z.x)<60 ? bend : 0);
    const controlY = midY - bend;
    const path = 'M '+a.x+' '+a.y+' Q '+controlX+' '+controlY+' '+z.x+' '+z.y;
    const tag = (p,ref,isActive,down) => {
      const w = Math.min(b.width-16,ref.length*7.3+22);
      const x = clamp(p.x-w/2, 6,b.width-w-6);
      const y = clamp(p.y + (down ? radius+9 : -radius-34), 2,b.height-28);
      return `<g transform="translate(${x},${y})">
        <rect width="${w}" height="25" rx="6" stroke="${isActive?color:'#ffffff66'}" stroke-width="2" fill="${isActive?'#fff':'#202833'}"/>
        <text x="${w/2}" y="17" font-size="12" font-weight="600" font-family="Consolas,monospace" text-anchor="middle" fill="${isActive?'#17202b':'white'}">${ref.replace(/[<>&]/g,'')}</text>
      </g>`;
    };
    const ring = (p,size,isActive) => `
        <circle cx="${p.x}" cy="${p.y}" r="${size}" fill="none" stroke="#fff" stroke-width="${isActive ? 5 : 3}" opacity=".9"/>
        <circle cx="${p.x}" cy="${p.y}" r="${size}" fill="none" stroke="${color}" stroke-width="${isActive ? 3.5 : 2}" ${isActive?'':'stroke-dasharray="4 3"'}/>
        <circle cx="${p.x}" cy="${p.y}" r="${isActive?5:3}" stroke="white" stroke-width="1.5" fill="${color}"/>`;
    el.spotlightSvg.innerHTML = `
      <defs>
        <mask id="light">
          <rect width="100%" height="100%" fill="white"/>
          <circle cx="${current.x}" cy="${current.y}" r="${radius}" fill="black"/>
          <circle cx="${other.x}" cy="${other.y}" r="${minor}" fill="black"/>
        </mask>
        <marker id="direction" markerWidth="7" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 7 4 0 8 2 4z" fill="${color}"/></marker>
      </defs>
      <rect width="100%" height="100%" fill="#111b2a" opacity=".63" mask="url(#light)"/>
      <path d="${path}" stroke="white" stroke-width="4" opacity=".7" fill="none"/>
      <path class="flow" d="${path}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/>
      ${dist>45 ? `<path d="M${(midX+controlX)/2-(z.x-a.x)*.022} ${(midY+controlY)/2-(z.y-a.y)*.022} L${(midX+controlX)/2} ${(midY+controlY)/2}" stroke="${color}" fill="none" stroke-width="2" marker-end="url(#direction)"/>` : ''}
      ${ring(current,radius,true)}${ring(other,minor,false)}
      ${tag(a,wire.from,source,a.y>=z.y)}${tag(z,wire.to,!source,a.y<z.y)}`;
  }

  function layout() {
    if(!active) return rest();
    clearFinder();
    const {from,to,source,zoom} = active;
    const {w,h}=bounds();
    if(!w || !h) return;
    const top=actor.offsetHeight+18;
    const cx=zoom ? (from.x+to.x)/2 : 340, cy=zoom ? (from.y+to.y)/2 : 225;
    const spanX=zoom ? Math.abs(to.x-from.x) : 680;
    const spanY=zoom ? Math.abs(to.y-from.y) : 450;
    const scale=Math.min(2.55,(w-120)/Math.max(1,spanX),Math.max(48,h-top-124)/Math.max(1,spanY));
    const dx=(340-cx)*scale,dy=(225-cy)*scale+top/2;
    stage.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    const pin=source?from:to;
    const x=w/2+(pin.x-cx)*scale;
    // Shift Pico toward the active pin, even when the two pins are vertical.
    const side=Math.abs(x-w/2)<15 ? (source?-1:1) : Math.sign(x-w/2);
    actor.classList.toggle('flipped',side>0);
    place(x-actor.offsetWidth/2+side*Math.min(50,w*.09),10);
    el.coachZoomBtn.textContent=zoom?'Show board':'Zoom to pins';
    cancelAnimationFrame(frame);
    const end=performance.now()+(reduced.matches ? 0 : 540);
    function track(now) {
      if (!active) return;
      draw();
      if(now<end) frame=requestAnimationFrame(track);
    }
    draw();
    frame=requestAnimationFrame(track);
  }

  function show(ctx, zoom=true, canBack=false) {
    const {wireIndex,wiringSteps,pending}=ctx;
    const wire=wiringSteps[wireIndex];
    if(!wire) return false;
    const from=resolvePinPoint(wire.from),to=resolvePinPoint(wire.to);
    if(!from || !to) return false;
    const source=!pending,ref=source?wire.from:wire.to;
    const color=colors[wire.color] || '#6de9c5';
    active={from,to,source,wire,ref,zoom,color,ctx};
    el.canvasStage.classList.add('is-guiding');
    el.spotlightCoach.hidden=false;
    el.spotlightRoot.setAttribute('aria-hidden','false');
    el.startTutorialBtn.setAttribute('aria-pressed','true');
    el.startTutorialBtn.querySelector('span').textContent='Pause guide';
    el.toolMoveBtn.disabled=el.toolWireBtn.disabled=el.simRunBtn.disabled=true;
    guide.hidden=true;
    prompt.textContent=SimuTutor.instruction(ctx);
    if(ref!==lastPin) Pico.react(face,'talk');
    lastPin=ref;
    target.setAttribute('aria-label','Select '+SimuTutor.pinLabel(ref,ctx.lesson));
    target.dataset.ref=ref;
    el.coachStepLabel.textContent='Wire '+(wireIndex+1)+' of '+wiringSteps.length+' · '+(source?'Start pin':'End pin');
    el.coachSwatch.style.backgroundColor=color;
    el.coachWhy.textContent=wire.why;
    el.coachProgressFill.style.transform='scaleX('+((wireIndex+(source?0:.5))/wiringSteps.length)+')';
    el.coachPrevBtn.disabled=!canBack && source;
    el.coachAutoBtn.textContent='Find pin';
    layout();
    return true;
  }

  function wrong(message) {
    Pico.react(face,'fail');
    prompt.textContent=message;
    feedback(message);
    clearTimeout(wrongTimer);
    wrongTimer=setTimeout(()=>{ if(active) prompt.textContent=SimuTutor.instruction(active.ctx); },2800);
  }

  // Do not advance on an adjacent pin underneath a touch-sized button.
  el.spotlightRoot.addEventListener('click', e => {
    if(!active) return;
    if(e.detail===0 && e.target===target) return pick();
    const r=stage.getBoundingClientRect(), sx=r.width/680, sy=r.height/450;
    let best=Infinity,ref;
    for(const p of getAllPins()) {
      const d=Math.hypot(e.clientX-r.left-p.x*sx,e.clientY-r.top-p.y*sy);
      if(d<best){best=d;ref=p.componentId+':'+p.pinName;}
    }
    const goal=active.source?active.from:active.to;
    const delta=Math.hypot(e.clientX-r.left-goal.x*sx,e.clientY-r.top-goal.y*sy);
    if(delta<22 && delta<=best+.05) return pick();
    const name=SimuTutor.pinLabel(active.ref,active.ctx.lesson);
    wrong((best<12?'That’s '+ref+'. ':'')+'Select '+name+' in the solid ring.');
  });
  el.coachAutoBtn.onclick=()=>{target.focus({preventScroll:true});Pico.react(face,'think');};
  guide.onclick=start;
  board.addEventListener('pointermove',e=>{
    if(dragged) {
      const dx=e.clientX-dragged.x,dy=e.clientY-dragged.y;
      if(Math.hypot(dx,dy)>4) dragged.moved=true;
      if(dragged.moved) {
        actor.classList.add('dragging');
        place(dragged.left+dx,dragged.top+dy);
        manual={...position};
      }
    } else if(!active && e.pointerType!=='touch') Pico.look(face,e.clientX,e.clientY);
  });
  pet.onpointerdown=e=>{
    if(e.button!==0 || active) return;
    dragged={x:e.clientX,y:e.clientY,left:position.x,top:position.y};
    pet.setPointerCapture(e.pointerId);
  };
  pet.onpointerup=pet.onpointercancel=e=>{
    actor.classList.remove('dragging');
    if(dragged?.moved) e.preventDefault();
  };
  pet.onclick=e=>{if(!e.detail || !dragged?.moved) ask();dragged=null;};
  pet.addEventListener('lostpointercapture',()=>{const d=dragged;setTimeout(()=>{if(dragged===d)dragged=null;},0);});
  new ResizeObserver(layout).observe(board);
  return {show,stop,speak,layout,locate,clearFinder,resetPosition:()=>{manual=null;layout();}};
};
