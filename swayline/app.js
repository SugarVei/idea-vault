(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage'), nav = $('#themes'), grab = $('.grab'), panel = $('#options');
  const worlds = { answer: $('.answer'), question: $('.question') };
  const css = (key, value) => stage.style.setProperty(key, value);
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveKey = 'swayline.local.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(saveKey)) || {}; } catch {}
  const persist = () => {try { localStorage.setItem(saveKey, JSON.stringify(saved)); } catch {}};
  let theme = 0, questionNumber = 0, brand, options, width, height, pivotY, length, amplitude, objectScale;
  let angle = .216, velocity = -.72, spin = 0, pointer = null, lastTime = 0, elapsed = 0;
  let paused = reducedMotion, hadRightTurn = false, ctaHold = 0;
  const renderer = window.SwayObjects.create($('#object'));
  const setting = (key, fallback) => options[key] ?? fallback;
  const artKey = s => s.replace(/\s+/g,' ').trim().replace(/[‘’]/g,"'").replace(/…/g,'...').toLowerCase();
  const headlineArt = new Map(Object.entries(window.SwayType || {}));
  function paintPhrase(side, phrase) {
    const el = worlds[side].querySelector('.phrase');
    if (el.dataset.text === phrase && el.dataset.theme === String(theme)) return;
    el.dataset.theme = String(theme);
    const art = headlineArt.get(artKey(phrase));
    el.classList.toggle('extracted', Boolean(art));
    el.replaceChildren();
    if (art) {
      el.style.setProperty('--aw',art.w);
      el.style.setProperty('--ah',art.h);
      el.style.setProperty('--ax',art.x + art.w / 2 - 640);
      el.style.setProperty('--ay',art.y + art.h / 2 - 758 * .455);
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', `0 0 ${art.w} ${art.h}`);
      svg.setAttribute('aria-hidden', 'true');
      svg.style.color = art.color;
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('fill-rule', 'evenodd');
      if (art.hairline) {
        const detail = document.createElementNS(ns, 'path');
        detail.setAttribute('d', art.hairline);
        detail.setAttribute('opacity', '.19');
        svg.append(detail);
      }
      const outline = document.createElementNS(ns, 'path');
      outline.setAttribute('d', art.d);
      svg.append(outline);
      el.append(svg);
    } else {
      el.textContent = phrase;
    }
    el.dataset.text = phrase;
  }
  function setQuestion() {
    const question = setting('question', brand.questions[questionNumber]);
    paintPhrase('question', question);
    $('#description').textContent = brand.name+' '+brand.suffix+'. '+question.replace(/\n/g,' ')+' '+setting('answer',brand.answer).replace(/\n/g,' ');
  }
  function paintBrand() {
    css('--left',setting('left',brand.backgrounds[0])); css('--right',setting('right',brand.backgrounds[1]));
    css('--a-ink',brand.inks[0]); css('--q-ink',brand.inks[1]); css('--btn',brand.button || brand.accent);
    css('--btn-ink',brand.buttonInk); css('--cord',brand.cord);
    setQuestion(); paintPhrase('answer', setting('answer',brand.answer));
  }
  function updatePlayButton() {
    $('#motion').textContent = paused ? 'Resume swing' : 'Pause swing';
    $('#motion').setAttribute('aria-pressed',String(paused));
  }
  function fillForm() {
    $('#edit-question').value = setting('question',brand.questions[questionNumber]);
    $('#edit-answer').value = setting('answer',brand.answer);
    $('#left-color').value = setting('left',brand.backgrounds[0]);
    $('#right-color').value = setting('right',brand.backgrounds[1]);
    $('#speed').value = setting('speed',1); $('#arc').value = setting('arc',1);
    $('#speed-value').value = Number($('#speed').value).toFixed(2)+'×';
    $('#arc-value').value = Math.round(Number($('#arc').value)*100)+'%';
    updatePlayButton();
  }
  function refreshLayout() {
    width = stage.clientWidth; height = stage.clientHeight;
    pivotY = -height * 1.05;
    length = height * 1.68;
    amplitude = Math.asin(Math.min(.395, width * .405 / length));
    objectScale = Math.min(height / 758, Math.max(.62,width / 1050));
  }
  function choose(index, showTab = true) {
    theme=index; brand=brands[index]; options=saved[index] || (saved[index]={});
    stage.dataset.theme=index; questionNumber=0; hadRightTurn=false; ctaHold=0;
    $('.mark').textContent=brand.mark; $('.identity strong').textContent=brand.name; $('.suffix').textContent=brand.suffix;
    $('#cta span').textContent=brand.action;
    document.title='Swayline · '+brand.name+' '+brand.suffix;
    for(const world of Object.values(worlds)){
      world.querySelector('footer b').textContent=brand.line;
      world.querySelector('footer small').textContent=brand.domain;
    }
    Array.from(nav.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
    if(showTab){
      const button=nav.children[index];
      if(button.offsetLeft < nav.scrollLeft+4) nav.scrollTo({left:button.offsetLeft-6,behavior:reducedMotion?'instant':'smooth'});
      else if(button.offsetLeft+button.offsetWidth>nav.scrollLeft+nav.clientWidth-4)
        nav.scrollTo({left:button.offsetLeft+button.offsetWidth-nav.clientWidth+6,behavior:reducedMotion?'instant':'smooth'});
    }
    renderer.set(index); paintBrand(); fillForm(); render();
  }
  function render() {
    const slope=Math.tan(angle), top=width/2-pivotY*slope, bottom=top+height*slope;
    worlds.answer.style.clipPath='polygon(0 0,'+top+'px 0,'+bottom+'px 100%,0 100%)';
    if(width<=900) css('--identity-edge',(top+38*slope-(width<=600?48:52))+'px');
    const x=width/2+length*Math.sin(angle), y=pivotY+length*Math.cos(angle);
    const size=brand.size*objectScale;
    const cord=$('.cord'); cord.style.height=(y/Math.cos(angle)+2)+'px';
    cord.style.transform='translateX('+top+'px) rotate('+(-angle)+'rad)';
    const objRotation = angle;
    renderer.render({x,y,size,angle:objRotation,spin,time:elapsed});
    const areaWidth=Math.max(55,size*.78),areaHeight=Math.max(55,size*1.12);
    grab.style.width=areaWidth+'px'; grab.style.height=areaHeight+'px';
    grab.style.transformOrigin='50% 0';
    grab.style.transform='translate('+(x-areaWidth/2)+'px,'+(y-4)+'px) rotate('+(-angle)+'rad)';
    if(theme===2){
      const beam=$('.beam'),beamW=size*2.5;
      beam.style.width=beamW+'px';beam.style.height=size*2.5+'px';
      beam.style.transform='translate('+(x-beamW*.5+Math.sin(angle)*size*.57)+'px,'+(y+size*.53)+'px) rotate('+(-angle)+'rad)';
    }
  }
  function frame(time) {
    const dt=lastTime?Math.min((time-lastTime)/1000,.045):0;
    lastTime=time;
    if(!paused || pointer) elapsed+=dt;
    if(!pointer && !paused){
      const speed=setting('speed',1),target=amplitude*setting('arc',1),frequency=2.85*speed;
      if(ctaHold > 0) {
        ctaHold-=dt;
        const holdAngle=Math.asin(Math.min(.95,width*.40/(height*.455-pivotY)));
        const delta=holdAngle-angle;
        velocity+=(delta*55-velocity*11)*dt;
      } else {
        const energy=angle*angle+(velocity/frequency)**2;
        const gain=clamp(1-energy/(target*target),-2,1);
        velocity+=(-frequency*frequency*Math.sin(angle)+gain*1.75*velocity)*dt;
        if(energy<target*target*.0005) velocity+=frequency*target*.85*dt;
      }
      angle+=velocity*dt;
      const rightOfText=angle>target*.76;
      if(rightOfText&&!hadRightTurn && velocity<0 && ctaHold<=0 && panel.hidden){
        questionNumber=(questionNumber+1)%brand.questions.length; setQuestion(); hadRightTurn=true;
      }
      if(angle<0) hadRightTurn=false;
    }
    if(!paused || pointer) spin+=(Math.sin(elapsed*1.8)*.19+velocity*.51-spin)*Math.min(1,dt*5);
    if(!paused || pointer) render();
    requestAnimationFrame(frame);
  }
  function startDrag(e) {
    if(e.button!==0 || pointer || (e.target.closest('header,#customise,#options')!==null)) return;
    ctaHold=0;
    const mouseAngle=Math.atan2(e.clientX-width/2, e.clientY-pivotY);
    pointer={id:e.pointerId, offset:angle-mouseAngle, previous:angle, time:e.timeStamp};
    stage.setPointerCapture(e.pointerId); stage.classList.add('dragging'); velocity=0;
  }
  function moveDrag(e) {
    if(!pointer || e.pointerId!==pointer.id) return;
    const next=clamp(Math.atan2(e.clientX-width/2,e.clientY-pivotY)+pointer.offset,-.84,.84);
    const dt=Math.max(.004,(e.timeStamp-pointer.time)/1000);
    velocity=clamp(.55*velocity+.45*(next-pointer.previous)/dt,-3,3);
    angle=next;pointer.previous=next;pointer.time=e.timeStamp;render();
  }
  function finishDrag(e) {
    if(!pointer || pointer.id!==e.pointerId) return;
    if(e.timeStamp-pointer.time>90)velocity=0;
    pointer=null;stage.classList.remove('dragging');
    if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
    render();
  }
  brands.forEach((item,i)=>{
    const button=document.createElement('button');
    button.textContent=item.tab; button.style.setProperty('--dot',item.accent);button.addEventListener('click',()=>choose(i));nav.append(button);
  });
  nav.addEventListener('wheel',e=>{
    if(nav.scrollWidth>nav.clientWidth && Math.abs(e.deltaY)>Math.abs(e.deltaX)){
      nav.scrollLeft+=e.deltaY;e.preventDefault();
    }
  },{passive:false});
  nav.addEventListener('keydown',e=>{
    let index=theme;
    if(e.key==='ArrowRight') index=(theme+1)%brands.length;
    else if(e.key==='ArrowLeft')index=(theme+brands.length-1)%brands.length;
    else if(e.key==='Home')index=0;else if(e.key==='End')index=brands.length-1;else return;
    e.preventDefault();choose(index);nav.children[index].focus({preventScroll:true});
  });
  stage.addEventListener('pointerdown',startDrag);stage.addEventListener('pointermove',moveDrag);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>stage.addEventListener(type,finishDrag));
  function swing(direction){
    if(paused)angle=direction*amplitude;else velocity=direction*amplitude*3.8;
    render();
  }
  grab.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)){e.preventDefault();swing(e.key==='ArrowLeft'?-1:1);}
  });
  $('#cta').addEventListener('click',()=>{
    ctaHold=1.65;
    if(paused){angle=Math.atan2(width*.4,height*.455-pivotY);render();}
    $('#status').textContent=setting('answer',brand.answer).replace(/\n/g,' ');
  });
  function togglePanel(open,restoreFocus=false) {
    panel.hidden=!open; $('#customise').setAttribute('aria-expanded',String(open));
    if(open){fillForm();$('#close').focus({preventScroll:true});}
    else if(restoreFocus)$('#customise').focus({preventScroll:true});
  }
  $('#customise').onclick=()=>togglePanel(panel.hidden); $('#close').onclick=()=>togglePanel(false,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)togglePanel(false,true);});
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('#options,#customise'))togglePanel(false);},true);
  for(const [id,key] of [['edit-question','question'],['edit-answer','answer'],['left-color','left'],['right-color','right'],['speed','speed'],['arc','arc']]){
    $('#'+id).addEventListener('input',e=>{
      let value=e.target.value;
      if(['speed','arc'].includes(key))value=Number(value);
      if(value==='')delete options[key];else options[key]=value;
      $('#speed-value').value=Number($('#speed').value).toFixed(2)+'×';
      $('#arc-value').value=Math.round(Number($('#arc').value)*100)+'%';
      persist();paintBrand();render();
    });
  }
  $('#reset').onclick=()=>{options=saved[theme]={};persist();paintBrand();fillForm();render();};
  $('#motion').onclick=()=>{paused=!paused;updatePlayButton();render();};
  new ResizeObserver(()=>{refreshLayout();render();}).observe(stage);
  document.addEventListener('visibilitychange',()=>{lastTime=0;});
  refreshLayout();angle=amplitude*.57;velocity=-amplitude*2.3;
  choose(0,false);requestAnimationFrame(frame);
})();

