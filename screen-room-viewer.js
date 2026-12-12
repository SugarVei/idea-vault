import { createScreenRoom } from './screen-room.js?v=4';
import { RoomSearch } from './room-search.js?v=1';

const strings = {
  zh:{room:'环幕展厅',index:'展厅作品',close:'退出展厅',prev:'上一件作品',next:'下一件作品',enter:'进入作品',details:'作品详情',unlock:'输入密码',pause:'暂停屏幕',play:'播放屏幕',types:{'3d':'3D 作品','2d':'交互网站',video:'影像作品',factory:'工业资源',other:'收藏'}},
  en:{room:'The screening room',index:'Work index',close:'Exit gallery',prev:'Previous work',next:'Next work',enter:'Step inside',details:'Project details',unlock:'Enter password',pause:'Pause screen',play:'Play screen',types:{'3d':'3D work','2d':'Interactive site',video:'Film',factory:'Industry',other:'Collection'}},
  ja:{room:'スクリーン展示室',index:'作品一覧',close:'展示室を出る',prev:'前の作品',next:'次の作品',enter:'作品を開く',details:'作品詳細',unlock:'パスワードを入力',pause:'一時停止',play:'再生',types:{'3d':'3D 作品','2d':'ウェブ作品',video:'映像',factory:'産業資料',other:'コレクション'}},
  ko:{room:'스크린 전시실',index:'작품 목록',close:'전시실 나가기',prev:'이전 작품',next:'다음 작품',enter:'작품 열기',details:'작품 정보',unlock:'비밀번호 입력',pause:'화면 일시 정지',play:'화면 재생',types:{'3d':'3D 작품','2d':'인터랙티브',video:'영상',factory:'산업 자료',other:'컬렉션'}},
  es:{room:'Sala de proyección',index:'Índice de obras',close:'Salir de la sala',prev:'Obra anterior',next:'Obra siguiente',enter:'Abrir proyecto',details:'Ver detalles',unlock:'Introducir contraseña',pause:'Pausar pantalla',play:'Reproducir pantalla',types:{'3d':'Obra 3D','2d':'Web interactiva',video:'Vídeo',factory:'Industria',other:'Colección'}}
};
const overviewLabels = {
  zh: {back:'返回展台总览', dismiss:'关闭作品预览，返回展台总览', hint:'点击墙上的屏幕查看作品', left:'向左转', right:'向右转'},
  en: {back:'Back to the wall', dismiss:'Close preview and return to the wall', hint:'Select a screen to view a work', left:'Turn left', right:'Turn right'},
  ja: {back:'全景に戻る', dismiss:'プレビューを閉じて全景に戻る', hint:'スクリーンを選んで作品を表示', left:'左に回す', right:'右に回す'},
  ko: {back:'전경으로 돌아가기', dismiss:'미리 보기를 닫고 전경으로 돌아가기', hint:'벽면 스크린을 선택해 작품을 보세요', left:'왼쪽으로 회전', right:'오른쪽으로 회전'},
  es: {back:'Volver al muro', dismiss:'Cerrar la vista previa y volver al muro', hint:'Selecciona una pantalla para ver la obra', left:'Girar a la izquierda', right:'Girar a la derecha'}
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
  try { const url = new URL(item.url); return /^https?:$/.test(url.protocol) ? url.href : ''; }
  catch { return ''; }
}

function bindCloseButton(button, action) {
  button.addEventListener('click', action);
  // Some touch browsers omit the click for a tap immediately after a swipe.
  let start;
  button.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.changedTouches[0] : null;
  }, {passive:true});
  button.addEventListener('touchcancel', () => { start = null; });
  button.addEventListener('touchend', event => {
    const first = start;
    start = null;
    const end = event.changedTouches[0];
    if (!first || !end || first.identifier !== end.identifier ||
        Math.hypot(end.clientX - first.clientX, end.clientY - first.clientY) > 12) return;
    const box = button.getBoundingClientRect();
    if (end.clientX < box.left || end.clientX > box.right || end.clientY < box.top || end.clientY > box.bottom) return;
    event.preventDefault();
    action();
  }, {passive:false});
}

export class ScreenRoomViewer {
  constructor(dialog, actions) {
    this.dialog = dialog;
    this.actions = actions;
    this.items = [];
    this.angle = 0;
    this.target = 0;
    this.chosen = -1;
    this.raf = 0;
    this.frameTime = null;
    this.wheelTime = this.nextWheel = this.wheelPixels = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.paused = this.reduced.matches || !!navigator.connection?.saveData;
    dialog.classList.add('room-viewer');
    dialog.innerHTML = `
      <div class="room-stage room-overview">
        <canvas class="room-wall" aria-hidden="true"></canvas>
        <div class="room-optics" aria-hidden="true"></div>
        <div class="room-projection" hidden>
          <div class="room-picture"><img class="room-poster" alt="" draggable="false"><span class="room-initial" aria-hidden="true"></span></div>
          <button class="room-card-close" type="button">${svg('close')}</button>
          <a class="room-enter" target="_blank" rel="noopener noreferrer"><span></span>${svg('ext')}</a>
        </div>
        <div class="room-contact" aria-hidden="true"></div>
        <img class="room-visitor" src="room-media/visitor.webp" alt="" draggable="false">
        <div class="room-legibility" aria-hidden="true"></div>
        <div class="room-top"><button type="button" class="room-back" hidden>${svg('prev')}<span></span></button><span class="room-label" tabindex="-1"></span><button class="room-close" type="button">${svg('close')}</button></div>
        <nav class="room-index" hidden></nav>
        <div class="room-browse"><p class="room-hint"></p><div class="room-search-host"></div></div>
        <section class="room-caption" hidden aria-live="polite" aria-atomic="true">
          <div class="room-sequence"><strong></strong><i aria-hidden="true"></i><span></span></div>
          <h2 class="room-name"></h2><p class="room-subtitle"></p><p class="room-description"></p>
          <button type="button" class="room-details"><span></span>${svg('arrow')}</button>
        </section>
        <div class="room-steppers"><button type="button" class="room-motion" hidden></button><button type="button" class="room-prev">${svg('prev')}</button><button type="button" class="room-next">${svg('next')}</button></div>
      </div>`;
    this.stage = dialog.querySelector('.room-stage');
    const get = name => this.stage.querySelector('.room-'+name);
    this.canvas=get('wall'); this.projection=get('projection'); this.picture=get('picture');
    this.poster=get('poster'); this.initial=get('initial'); this.enter=get('enter'); this.label=get('label');
    this.caption=get('caption'); this.sequence=get('sequence'); this.name=get('name');
    this.name.tabIndex=-1;
    this.subtitle=get('subtitle'); this.desc=get('description'); this.index=get('index');
    this.details=get('details'); this.closeBtn=get('close'); this.prev=get('prev'); this.next=get('next'); this.motion=get('motion');
    this.back = get('back'); this.browse = get('browse'); this.hint = get('hint');
    this.cardClose = get('card-close');
    this.search = new RoomSearch(get('search-host'), {onSelect: index => this.present(index)});
    this.back.addEventListener('click', () => this.returnToOverview());
    bindCloseButton(this.cardClose, () => this.returnToOverview());
    // Let the route change capture the wall before closing and releasing the canvas.
    const exit = () => actions.onExit ? actions.onExit() : dialog.close();
    bindCloseButton(this.closeBtn, exit);
    dialog.addEventListener('cancel', event => {
      if (this.search.deactivate()) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      if (this.isPresenting()) this.returnToOverview();
      else exit();
    });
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
      if (button) this.present(Number(button.dataset.position));
    });
    dialog.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || this.search.contains(event.target)) return;
      if (event.key==='ArrowLeft' || event.key==='ArrowUp') { event.preventDefault(); this.step(-1); }
      if (event.key==='ArrowRight' || event.key==='ArrowDown') { event.preventDefault(); this.step(1); }
      if (event.key==='Home' || event.key==='End') {
        event.preventDefault();
        const index = event.key === 'Home' ? 0 : this.items.length-1;
        if (this.isPresenting()) this.present(index);
        else if (this.items.length) {
          const center = Math.round(this.target);
          const offset = wrap(index - center, this.items.length);
          this.target = center + (offset > this.items.length / 2 ? offset - this.items.length : offset);
          this.invalidate();
        }
      }
    });
    dialog.addEventListener('wheel', event => this.onWheel(event), { passive: false });
    this.stage.addEventListener('pointerdown', event => this.beginDrag(event));
    this.stage.addEventListener('pointermove', event => this.moveDrag(event));
    this.stage.addEventListener('pointerup', event => this.endDrag(event));
    for (const type of ['pointercancel', 'lostpointercapture']) {
      this.stage.addEventListener(type, event => {
        if (event.pointerId === this.pointer?.id) this.clearDrag();
      });
    }
    this.canvas.addEventListener('pointermove', event => {
      if (this.pointer || event.pointerType !== 'mouse') return;
      const b = this.canvas.getBoundingClientRect();
      const hit = this.scene?.hitTest(event.clientX-b.left, event.clientY-b.top) ?? -1;
      const title = this.items[hit]?.title || '';
      if (this.canvas.title !== title) this.canvas.title = title;
      this.canvas.style.cursor = hit >= 0 ? 'pointer' : 'grab';
    });
    this.resize = new ResizeObserver(()=>this.invalidate());
    this.resize.observe(this.stage);
    this.reduced.addEventListener('change', () => {
      this.paused = this.reduced.matches;
      if (this.reduced.matches) this.stopReveal();
      this.playback();
      this.invalidate();
    });
    document.addEventListener('visibilitychange',()=>this.playback());
    const stacked = new MutationObserver(()=>this.playback());
    for (const other of document.querySelectorAll('dialog')) if (other!==dialog) stacked.observe(other,{attributes:true,attributeFilter:['open']});
    dialog.addEventListener('close',()=>{
      if (dialog.open) return;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.frameTime = null;
      this.clearDrag();
      this.search.deactivate();
      this.showOverview(false);
      this.scene?.destroy(); this.scene=null;
      actions.onExit?.();
    });
  }

  // Rotation is measured in wall columns. Scale a gesture to the size of the
  // artwork in the viewport, so that the same flick works on a phone or desktop.
  columnWidth() {
    return Math.max(96, Math.min(this.canvas.clientWidth * .4, this.canvas.clientHeight * .26));
  }

  beginDrag(event) {
    if (!event.isPrimary || event.button !== 0 || this.pointer ||
        event.target.closest('a,button') || this.search.contains(event.target)) return;
    this.target = this.angle;
    this.pointer = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      x: event.clientX, y: event.clientY, time: event.timeStamp, velocity: 0, axis: null,
      canvasLeft: this.canvas.getBoundingClientRect().left,
      wall: event.target === this.canvas, presenting: this.isPresenting()
    };
    event.target.setPointerCapture(event.pointerId);
  }

  moveDrag(event) {
    const drag = this.pointer;
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (drag.presenting || this.items.length < 2) return;
    const pixels = drag.axis === 'x' ? event.clientX - drag.x : event.clientY - drag.y;
    if (!pixels) return;
    const projected = drag.axis === 'x' ? this.scene?.dragDelta?.(drag.x - drag.canvasLeft, event.clientX - drag.canvasLeft) : null;
    const delta = projected ?? -pixels / this.columnWidth();
    const elapsed = Math.max(1, event.timeStamp - drag.time);
    const weight = -Math.expm1(-elapsed / 32);
    drag.velocity += (delta / elapsed - drag.velocity) * weight;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    this.angle += delta;
    this.target = this.angle;
    this.canvas.removeAttribute('title');
    this.canvas.style.cursor = 'grabbing';
    this.invalidate();
  }

  clearDrag() {
    this.pointer = null;
    this.canvas.style.removeProperty('cursor');
  }

  endDrag(event) {
    const drag = this.pointer;
    if (!drag || event.pointerId !== drag.id) return;
    this.moveDrag(event);
    this.clearDrag();
    if (drag.axis) {
      if (drag.presenting) {
        const distance = drag.axis === 'x' ? event.clientX - drag.startX : event.clientY - drag.startY;
        if (Math.abs(distance) > 35) this.step(-Math.sign(distance));
      } else if (!this.reduced.matches && this.items.length > 1) {
        // A held finger has stopped the wall; only a moving release should coast.
        const age = Math.max(0, event.timeStamp - drag.time);
        const coast = drag.velocity * 110 * Math.exp(-age / 40);
        this.target = this.angle + Math.max(-.85, Math.min(.85, coast));
        this.invalidate();
      }
    } else if (drag.wall) {
      const box = this.canvas.getBoundingClientRect();
      const hit = this.scene?.hitTest(event.clientX - box.left, event.clientY - box.top) ?? -1;
      if (hit >= 0) this.present(hit);
    }
  }

  onWheel(event) {
    if (event.ctrlKey || this.pointer || this.items.length < 2 || this.search.contains(event.target)) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.columnWidth() : 1;
    const pixels = delta * unit;
    if (!this.isPresenting()) {
      this.canvas.removeAttribute('title');
      this.target += Math.max(-2, Math.min(2, pixels / this.columnWidth()));
      this.invalidate();
      return;
    }
    // A trackpad sends fractional deltas throughout a gesture. In a project
    // preview they turn pages; on the wall every delta rotates the camera.
    const now = event.timeStamp;
    if (now - this.wheelTime > 180 || Math.sign(this.wheelPixels) !== Math.sign(pixels)) this.wheelPixels = 0;
    this.wheelTime = now;
    if (now < this.nextWheel) return;
    this.wheelPixels += pixels;
    if (Math.abs(this.wheelPixels) >= 32) {
      this.wheelPixels = 0;
      this.nextWheel = now + 360;
      this.step(Math.sign(pixels));
    }
  }

  isPresenting() { return this.dialog.open && this.chosen >= 0; }

  setItems(items, lang) {
    const old = this.items;
    const previous = old[this.chosen];
    this.items = items;
    this.search.setItems(items, lang);
    this.txt = strings[lang] || strings.en;
    this.overviewText = overviewLabels[lang] || overviewLabels.en;
    if (!this.dialog.open) return;
    if (!items.length) { this.dialog.close(); return; }
    // A background refresh may prepend works. Anchor the camera using the
    // work at the nearest column and preserve any fractional rotation.
    if (old.length) {
      const center = Math.round(this.angle);
      const anchor = old[wrap(center, old.length)]?.key;
      const newIndex = items.findIndex(item => item.key === anchor);
      if (newIndex >= 0) {
        const oldIndexInNewList = wrap(center, items.length);
        const shift = newIndex - oldIndexInNewList;
        this.target += shift;
        this.angle += shift;
      }
    }
    this.chosen = previous ? items.findIndex(item => item.key === previous.key) : -1;
    this.scene?.setItems(items);
    this.updateLabels();
    if (this.isPresenting()) this.paintSelection(false);
    else this.showOverview(Boolean(previous) && !document.querySelector('dialog[open]:not(#screen-room)'));
  }

  open() {
    if (!this.items.length) return;
    this.search.reset();
    if (!this.dialog.open) this.dialog.showModal();
    if (!this.scene) {
      try { this.scene = createScreenRoom(this.canvas, {onReady: () => this.invalidate()}); }
      catch { this.stage.classList.add('room-flat'); }
    }
    this.scene?.setItems(this.items);
    this.chosen = -1;
    this.angle = this.target = 0;
    this.updateLabels();
    this.showOverview(true);
  }

  updateLabels() {
    const txt = this.txt, overview = this.overviewText;
    this.dialog.setAttribute('aria-label', txt.room);
    this.index.setAttribute('aria-label', txt.index);
    this.closeBtn.title = txt.close; this.closeBtn.setAttribute('aria-label', txt.close);
    this.back.lastElementChild.textContent = overview.back;
    this.cardClose.setAttribute('aria-label', overview.dismiss);
    this.cardClose.title = overview.dismiss;
    this.hint.textContent = overview.hint;
    this.prev.disabled = this.next.disabled = this.items.length < 2;
  }

  setStage(presenting) {
    this.stage.classList.toggle('room-overview', !presenting);
    this.projection.hidden = this.caption.hidden = this.index.hidden = this.back.hidden = !presenting;
    this.browse.hidden = presenting;
    if (presenting) this.search.deactivate();
    this.prev.title = presenting ? this.txt.prev : this.overviewText.left;
    this.next.title = presenting ? this.txt.next : this.overviewText.right;
    this.prev.setAttribute('aria-label', this.prev.title);
    this.next.setAttribute('aria-label', this.next.title);
  }

  showOverview(focus) {
    this.stopReveal();
    this.chosen = -1;
    this.clearFilm();
    this.poster.removeAttribute('src');
    this.enter.removeAttribute('href');
    this.setStage(false);
    this.motion.hidden = true;
    this.index.replaceChildren();
    this.name.textContent = this.subtitle.textContent = this.desc.textContent = '';
    this.label.textContent = this.txt.room;
    if (focus) this.label.focus({preventScroll:true});
    this.invalidate();
  }

  returnToOverview() {
    if (!this.isPresenting()) return false;
    this.showOverview(true);
    return true;
  }

  step(direction) {
    if (this.items.length < 2) return;
    if (this.isPresenting()) this.present(wrap(this.chosen + direction, this.items.length), true, direction);
    else {
      this.canvas.removeAttribute('title');
      this.target = Math.round(this.target) + direction;
      this.invalidate();
    }
  }

  present(index, animate = true, step = 0) {
    if (!this.items[index] || this.chosen === index) return;
    const entering = !this.isPresenting();
    if (entering) {
      this.target = this.angle;
      this.clearDrag();
      this.wheelTime = this.nextWheel = this.wheelPixels = 0;
    }
    const distance = wrap(index - this.chosen, this.items.length);
    // With two works, previous and next both point at the same index.
    const direction = entering ? 0 : step || (distance > this.items.length / 2 ? -1 : 1);
    this.chosen = index;
    this.setStage(true);
    this.paintSelection(animate, direction);
    if (entering) this.name.focus({preventScroll:true});
  }

  stopReveal() {
    this.pictureReveal?.cancel();
    this.captionReveal?.cancel();
  }

  paintSelection(animate, direction = 0) {
    const item=this.items[this.chosen], txt=this.txt;
    const accessibleName = workName(item);
    const detailLabel=(item.locked?txt.unlock:txt.details);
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
    this.stage.style.setProperty('--room-light',item.roomFilm?'#e5b1c4':(item.accent || '#c6b0d8'));
    this.initial.textContent=item.locked?'•••':accessibleName.slice(0,1);
    const src=item.locked?'':(item.roomPoster || item.coverSrc || item.wallSrc);
    this.poster.hidden=!src;
    if (src) this.poster.src=src; else this.poster.removeAttribute('src');
    this.setFilm(item.locked?'':(item.roomFilm || item.motionSrc));
    this.paintIndex(animate ? direction : 0);
    this.stopReveal();
    if (animate && !this.reduced.matches && this.picture.animate) {
      // Keep the projection frame, pointer coordinates and playback controls stationary.
      const easing = 'cubic-bezier(.19,.92,.24,1)';
      const transform = direction ? `translateX(${direction * 4}%) scale(1.07)` : 'scale(1.12)';
      this.pictureReveal = this.picture.animate([
        { opacity: .25, transform }, { opacity: 1, transform: 'none' }
      ], { duration: direction ? 430 : 560, easing });
      this.captionReveal = this.caption.animate([
        { opacity: 0, transform: `translate(${direction * 12}px, 10px)` },
        { opacity: 1, transform: 'none' }
      ], { duration: 375, delay: 45, fill: 'backwards', easing });
    }
    this.invalidate();
  }

  paintIndex(direction) {
    const count=this.items.length,limit=Math.min(7,count);
    const scroll = count > limit;
    const start = scroll ? this.chosen - Math.floor(limit / 2) : 0;
    const focused=this.index.contains(document.activeElement);
    this.index.replaceChildren();
    for (let slot=0;slot<limit;slot++) {
      const i = wrap(start + slot, count);
      const btn=document.createElement('button');
      btn.type='button'; btn.dataset.position=i;
      btn.textContent=workName(this.items[i]); btn.title=this.items[i].title;
      if (i===this.chosen) btn.setAttribute('aria-current','true');
      this.index.append(btn);
      if (scroll && direction && !this.reduced.matches && btn.animate) {
        btn.animate([{ transform: `translateY(${direction * 100}%)`, opacity: .6 }, { transform: 'none' }],
          { duration: 375, easing: 'cubic-bezier(.19,.92,.24,1)' });
      }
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
    this.frameTime ??= performance.now();
    this.raf = requestAnimationFrame(now => {
      this.raf = 0;
      const elapsed = Math.max(0, Math.min(48, now - this.frameTime));
      this.frameTime = now;
      const distance = this.target - this.angle;
      if (this.reduced.matches || Math.abs(distance) < .0005) this.angle = this.target;
      else this.angle += distance * -Math.expm1(-elapsed / 110);
      this.scene.draw({selected:this.chosen, angle:this.angle, time:now/1000, reduced:this.reduced.matches});
      if (this.angle !== this.target) this.invalidate();
      else this.frameTime = null;
    });
  }
}
