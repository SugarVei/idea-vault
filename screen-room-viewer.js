import { createScreenRoom } from './screen-room.js';

const strings = {
  zh:{room:'环幕展厅',index:'展厅作品',close:'返回作品目录',prev:'上一件作品',next:'下一件作品',enter:'进入作品',details:'作品详情',unlock:'输入密码',pause:'暂停屏幕',play:'播放屏幕',types:{'3d':'3D 作品','2d':'交互网站',video:'影像作品',factory:'工业资源',other:'收藏'}},
  en:{room:'The screening room',index:'Work index',close:'Back to the catalog',prev:'Previous work',next:'Next work',enter:'Step inside',details:'Project details',unlock:'Enter password',pause:'Pause screen',play:'Play screen',types:{'3d':'3D work','2d':'Interactive site',video:'Film',factory:'Industry',other:'Collection'}},
  ja:{room:'スクリーン展示室',index:'作品一覧',close:'作品一覧に戻る',prev:'前の作品',next:'次の作品',enter:'作品を開く',details:'作品詳細',unlock:'パスワードを入力',pause:'一時停止',play:'再生',types:{'3d':'3D 作品','2d':'ウェブ作品',video:'映像',factory:'産業資料',other:'コレクション'}},
  ko:{room:'스크린 전시실',index:'작품 목록',close:'작품 목록으로',prev:'이전 작품',next:'다음 작품',enter:'작품 열기',details:'작품 정보',unlock:'비밀번호 입력',pause:'화면 일시 정지',play:'화면 재생',types:{'3d':'3D 작품','2d':'인터랙티브',video:'영상',factory:'산업 자료',other:'컬렉션'}},
  es:{room:'Sala de proyección',index:'Índice de obras',close:'Volver al catálogo',prev:'Obra anterior',next:'Obra siguiente',enter:'Abrir proyecto',details:'Ver detalles',unlock:'Introducir contraseña',pause:'Pausar pantalla',play:'Reproducir pantalla',types:{'3d':'Obra 3D','2d':'Web interactiva',video:'Vídeo',factory:'Industria',other:'Colección'}}
};
const symbols = {
  close:'<path d="m6 6 12 12M18 6 6 18"/>', prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',ext:'<path d="M6 18 18 6m-10 0h10v10"/>',
  pause:'<path d="M9 6v12m6-12v12"/>',play:'<path d="m8 5 10 7-10 7z"/>'
};
const svg = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+symbols[key]+'</svg>';
const pad = n => String(n).padStart(2,'0');
const wrap = (n,len) => (n%len+len)%len;
const workName = item => (item.titleEn || item.title).split(/\s+[·|｜]\s+/)[0];
function projectURL(item) {
  if (item.locked) return '';
  try { const url = new URL(item.url || item.key); return /^https?:$/.test(url.protocol) ? url.href : ''; }
  catch { return ''; }
}

export class ScreenRoomViewer {
  constructor(dialog, actions) {
    this.dialog = dialog;
    this.actions = actions;
    this.items = [];
    this.angle = 0;
    this.target = 0;
    this.chosen = 0;
    this.raf = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.paused = this.reduced.matches || !!navigator.connection?.saveData;
    dialog.classList.add('room-viewer');
    dialog.innerHTML = `
      <div class="room-stage">
        <canvas class="room-wall" aria-hidden="true"></canvas>
        <div class="room-optics" aria-hidden="true"></div>
        <div class="room-projection">
          <div class="room-picture"><img class="room-poster" alt=""><span class="room-initial" aria-hidden="true"></span></div>
          <a class="room-enter" target="_blank" rel="noopener noreferrer"><span></span>${svg('ext')}</a>
        </div>
        <div class="room-contact" aria-hidden="true"></div>
        <img class="room-visitor" src="room-media/visitor.webp" alt="" draggable="false">
        <div class="room-legibility" aria-hidden="true"></div>
        <div class="room-top"><span class="room-label"></span><button class="room-close" type="button">${svg('close')}</button></div>
        <nav class="room-index"></nav>
        <section class="room-caption" aria-live="polite" aria-atomic="true">
          <div class="room-sequence"><strong></strong><i aria-hidden="true"></i><span></span></div>
          <h2 class="room-name"></h2><p class="room-subtitle"></p><p class="room-description"></p>
          <button type="button" class="room-details"><span></span>${svg('arrow')}</button>
        </section>
        <div class="room-steppers"><button type="button" class="room-motion"></button><button type="button" class="room-prev">${svg('prev')}</button><button type="button" class="room-next">${svg('next')}</button></div>
      </div>`;
    this.stage = dialog.querySelector('.room-stage');
    const get = name => this.stage.querySelector('.room-'+name);
    this.canvas=get('wall'); this.projection=get('projection'); this.picture=get('picture');
    this.poster=get('poster'); this.initial=get('initial'); this.enter=get('enter'); this.label=get('label');
    this.caption=get('caption'); this.sequence=get('sequence'); this.name=get('name');
    this.name.tabIndex=-1;
    this.subtitle=get('subtitle'); this.desc=get('description'); this.index=get('index');
    this.details=get('details'); this.closeBtn=get('close'); this.prev=get('prev'); this.next=get('next'); this.motion=get('motion');
    this.closeBtn.addEventListener('click', () => dialog.close());
    // A tap immediately after a swipe can finish without a synthesized click.
    // Handle that tap here and suppress the delayed click through to the catalog.
    let closeTouch;
    this.closeBtn.addEventListener('touchstart', event => {
      closeTouch=event.touches.length===1 ? event.changedTouches[0] : null;
    },{passive:true});
    this.closeBtn.addEventListener('touchcancel',()=>{closeTouch=null;});
    this.closeBtn.addEventListener('touchend', event => {
      const end=event.changedTouches[0], start=closeTouch;
      closeTouch=null;
      if (!start || !end || start.identifier!==end.identifier || Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>12) return;
      const box=this.closeBtn.getBoundingClientRect();
      if (end.clientX<box.left || end.clientX>box.right || end.clientY<box.top || end.clientY>box.bottom) return;
      event.preventDefault();
      if (dialog.open) dialog.close();
    },{passive:false});
    this.prev.addEventListener('click', () => this.step(-1));
    this.next.addEventListener('click', () => this.step(1));
    this.details.addEventListener('click', () => this.openDetails(this.details));
    this.enter.addEventListener('click', event => { if (!this.enter.hasAttribute('href')) { event.preventDefault(); this.openDetails(this.enter); } });
    this.enter.addEventListener('keydown', event => { if (event.key===' ' && !this.enter.hasAttribute('href')) { event.preventDefault(); this.openDetails(this.enter); } });
    this.motion.addEventListener('click', () => { this.paused = !this.paused; this.playback(); });
    this.poster.addEventListener('error', () => {
      const item=this.items[this.chosen];
      if (!item || item.locked) return;
      if (item.wallSrc && this.poster.getAttribute('src') !== item.wallSrc) this.poster.src=item.wallSrc;
      else this.poster.hidden=true;
    });
    this.index.addEventListener('click', event => {
      const button=event.target.closest('button[data-position]');
      if (button) this.select(Number(button.dataset.position));
    });
    dialog.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key==='ArrowLeft' || event.key==='ArrowUp') { event.preventDefault(); this.step(-1); }
      if (event.key==='ArrowRight' || event.key==='ArrowDown') { event.preventDefault(); this.step(1); }
      if (event.key==='Home' || event.key==='End') { event.preventDefault(); this.select(event.key==='Home'?0:this.items.length-1); }
    });
    dialog.addEventListener('wheel', event => {
      if (event.ctrlKey || Math.max(Math.abs(event.deltaY), Math.abs(event.deltaX))<7) return;
      event.preventDefault();
      const now=performance.now();
      if (now<(this.nextWheel || 0)) return;
      const delta=Math.abs(event.deltaY)>Math.abs(event.deltaX)?event.deltaY:event.deltaX;
      this.nextWheel=now+420;
      this.step(Math.sign(delta));
    },{passive:false});
    this.stage.addEventListener('pointerdown', event => {
      if (event.target.closest('a,button')) return;
      this.pointer={x:event.clientX,y:event.clientY,id:event.pointerId};
    });
    this.stage.addEventListener('pointercancel',()=>{this.pointer=null;});
    this.stage.addEventListener('pointerup',event=>{
      if (event.pointerId!==this.pointer?.id) return;
      const dx=event.clientX-this.pointer.x, dy=event.clientY-this.pointer.y;
      this.pointer=null;
      if (Math.max(Math.abs(dx),Math.abs(dy))>35) { this.step((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1); return; }
      if (event.target===this.canvas) {
        const b=this.canvas.getBoundingClientRect();
        const idx=this.scene?.hitTest(event.clientX-b.left,event.clientY-b.top) ?? -1;
        if (idx>=0) this.select(idx);
      }
    });
    this.canvas.addEventListener('pointermove',event=>{
      if (event.pointerType!=='mouse') return;
      const b=this.canvas.getBoundingClientRect();
      this.canvas.style.cursor=(this.scene?.hitTest(event.clientX-b.left,event.clientY-b.top) ?? -1)>=0?'pointer':'default';
    });
    this.resize = new ResizeObserver(()=>this.invalidate());
    this.resize.observe(this.stage);
    this.reduced.addEventListener('change', () => { this.paused=this.reduced.matches; this.playback(); this.invalidate(); });
    document.addEventListener('visibilitychange',()=>this.playback());
    const stacked = new MutationObserver(()=>this.playback());
    for (const other of document.querySelectorAll('dialog')) if (other!==dialog) stacked.observe(other,{attributes:true,attributeFilter:['open']});
    dialog.addEventListener('close',()=>{
      if (dialog.open) return;
      cancelAnimationFrame(this.raf); this.raf=0; this.pointer=null;
      this.clearFilm();
      this.scene?.destroy(); this.scene=null;
      actions.onExit?.();
    });
  }

  setItems(items,lang) {
    const old=this.items[this.chosen]?.key;
    this.items=items;
    this.txt=strings[lang] || strings.en;
    if (!this.dialog.open) return;
    if (!items.length) { this.dialog.close(); return; }
    this.chosen=Math.max(0,items.findIndex(item=>item.key===old));
    this.angle=this.target=this.chosen;
    this.scene?.setItems(items);
    this.paintSelection(false);
  }

  open(originalIndex, trigger) {
    if (!this.items.length) return;
    this.trigger=trigger;
    if (!this.dialog.open) this.dialog.showModal();
    if (!this.scene) {
      try { this.scene=createScreenRoom(this.canvas,{onReady:()=>this.invalidate()}); }
      catch { this.stage.classList.add('room-flat'); }
    }
    this.scene?.setItems(this.items);
    const selected=this.items.findIndex(item=>item.index===originalIndex);
    const first=this.items.findIndex(item=>item.key.includes('/weatherglass/'));
    this.chosen=selected>=0?selected:Math.max(0,first);
    this.angle=this.target=this.chosen;
    this.paintSelection(false);
    this.name.focus({preventScroll:true});
  }

  step(direction) { if(this.items.length>1) this.select(wrap(this.chosen+direction,this.items.length)); }

  select(index) {
    if (!this.items[index] || index===this.chosen) return;
    let delta=index-this.chosen;
    const count=this.items.length;
    if (Math.abs(delta)>count/2) delta-=Math.sign(delta)*count;
    this.chosen=index;
    this.target+=delta;
    this.paintSelection(true);
  }

  paintSelection(animate) {
    const item=this.items[this.chosen], txt=this.txt;
    const accessibleName = workName(item);
    this.dialog.setAttribute('aria-label',txt.room);
    this.index.setAttribute('aria-label',txt.index);
    const detailLabel=(item.locked?txt.unlock:txt.details);
    this.closeBtn.title=txt.close; this.closeBtn.setAttribute('aria-label',txt.close);
    this.prev.title=txt.prev; this.prev.setAttribute('aria-label',txt.prev);
    this.next.title=txt.next; this.next.setAttribute('aria-label',txt.next);
    this.prev.disabled=this.next.disabled=this.items.length<2;
    this.label.textContent=txt.types[item.category] || txt.room;
    this.sequence.firstElementChild.textContent=pad(this.chosen+1);
    this.sequence.lastElementChild.textContent=pad(this.items.length);
    this.name.textContent=accessibleName;
    this.name.classList.toggle('room-long-name',accessibleName.length>23);
    this.subtitle.textContent=item.subtitle || '';
    this.desc.textContent=item.description || '';
    this.details.firstElementChild.textContent=detailLabel;
    this.details.setAttribute('aria-label',detailLabel+' · '+item.title);
    const url=projectURL(item);
    this.enter.firstElementChild.textContent=url?txt.enter:detailLabel;
    if (url) { this.enter.href=url; this.enter.removeAttribute('role'); }
    else { this.enter.removeAttribute('href'); this.enter.setAttribute('role','button'); }
    this.enter.tabIndex=0;
    this.enter.setAttribute('aria-label',(url?txt.enter:detailLabel)+' · '+item.title);
    this.stage.style.setProperty('--room-light',item.key.includes('/weatherglass/')?'#e5b1c4':(item.accent || '#c6b0d8'));
    this.initial.textContent=item.locked?'•••':accessibleName.slice(0,1);
    const src=item.locked?'':(item.roomPoster || item.coverSrc || item.wallSrc);
    this.poster.hidden=!src;
    if (src) this.poster.src=src; else this.poster.removeAttribute('src');
    this.setFilm(item.locked?'':(item.roomFilm || item.motionSrc));
    this.paintIndex();
    if (animate && !this.reduced.matches) {
      this.picture.animate([{opacity:.3,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'cubic-bezier(.18,.72,.22,1)'});
      this.caption.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:270});
    }
    this.invalidate();
  }

  paintIndex() {
    const count=this.items.length,limit=Math.min(7,count);
    const start=Math.max(0,Math.min(this.chosen-3,count-limit));
    const focused=this.index.contains(document.activeElement);
    this.index.replaceChildren();
    for (let i=start;i<start+limit;i++) {
      const btn=document.createElement('button');
      btn.type='button'; btn.dataset.position=i;
      btn.textContent=workName(this.items[i]); btn.title=this.items[i].title;
      if (i===this.chosen) btn.setAttribute('aria-current','true');
      this.index.append(btn);
    }
    if (focused) this.index.querySelector('[aria-current]')?.focus({preventScroll:true});
  }

  openDetails(origin) {
    if (this.items[this.chosen]) this.actions.onDetails(this.items[this.chosen].index,origin);
  }

  clearFilm() {
    if (!this.video) return;
    this.video.pause(); this.video.removeAttribute('src'); this.video.load(); this.video.remove(); this.video=null;
  }

  setFilm(src) {
    if (src && this.video?.dataset.src===src) { this.playback(); return; }
    this.clearFilm();
    if (src) {
      const video=document.createElement('video'); this.video=video;
      video.dataset.src=src; video.className='room-film'; video.muted=true; video.defaultMuted=true;
      video.loop=true; video.playsInline=true; video.preload='metadata'; video.setAttribute('aria-hidden','true');
      video.addEventListener('playing',()=>video.classList.add('room-film-ready'));
      video.addEventListener('error',()=>{if(this.video===video){this.clearFilm();this.playback();}},{once:true});
      video.src=src; this.picture.append(video);
    }
    this.playback();
  }

  playback() {
    if (!this.dialog.open || !this.txt) return;
    if (!this.video && document.activeElement===this.motion) {
      (this.next.disabled?this.closeBtn:this.next).focus({preventScroll:true});
    }
    this.motion.hidden=!this.video;
    const label=this.paused?this.txt.play:this.txt.pause;
    this.motion.title=label; this.motion.setAttribute('aria-label',label);
    this.motion.innerHTML=svg(this.paused?'play':'pause');
    if (!this.video) return;
    if (this.paused || document.hidden || document.querySelector('dialog[open]:not(#screen-room)')) this.video.pause();
    else this.video.play().catch(()=>{});
  }

  invalidate() {
    if (!this.dialog.open || !this.scene || this.raf) return;
    this.raf=requestAnimationFrame(now=>{
      this.raf=0;
      const elapsed=Math.min(64,Math.max(1,now-(this.lastFrame || now-16)));
      this.lastFrame=now;
      const diff=this.target-this.angle;
      this.angle=this.reduced.matches || Math.abs(diff)<.002?this.target:this.angle+diff*(1-Math.exp(-elapsed/100));
      this.scene.draw({selected:this.chosen,angle:this.angle,time:now/1000,reduced:this.reduced.matches});
      if (this.angle!==this.target) this.invalidate();
    });
  }
}
