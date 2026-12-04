const copy = {
  zh: {heading:'作品目录',count:n=>n+' 件作品',sort:'作品排序',featured:'精选',latest:'最新',name:'名称',preview:'预览作品',save:'收藏',unsave:'取消收藏',pause:'暂停动态预览',play:'播放动态预览',locked:'需要密码',categories:{'3d':'三维','2d':'交互',video:'影像',factory:'工业资源',other:'收藏'}},
  en: {heading:'The work library',count:n=>n+' projects',sort:'Sort projects',featured:'Featured',latest:'Recent',name:'A–Z',preview:'Preview',save:'Save',unsave:'Unsave',pause:'Pause motion previews',play:'Play motion previews',locked:'Password required',categories:{'3d':'3D','2d':'Interactive',video:'Film',factory:'Industry',other:'Collection'}},
  ja: {heading:'作品ライブラリ',count:n=>n+' 件の作品',sort:'並べ替え',featured:'おすすめ',latest:'新着',name:'名前順',preview:'プレビュー',save:'保存',unsave:'保存を解除',pause:'動画プレビューを停止',play:'動画プレビューを再生',locked:'パスワードが必要',categories:{'3d':'3D','2d':'インタラクティブ',video:'映像',factory:'産業資料',other:'コレクション'}},
  ko: {heading:'작품 라이브러리',count:n=>'작품 '+n+'개',sort:'작품 정렬',featured:'추천',latest:'최신',name:'이름순',preview:'미리 보기',save:'저장',unsave:'저장 해제',pause:'미리 보기 일시 정지',play:'미리 보기 재생',locked:'비밀번호 필요',categories:{'3d':'3D','2d':'인터랙티브',video:'영상',factory:'산업 자료',other:'컬렉션'}},
  es: {heading:'Biblioteca de proyectos',count:n=>n+' proyectos',sort:'Ordenar proyectos',featured:'Destacados',latest:'Recientes',name:'A–Z',preview:'Vista previa',save:'Guardar',unsave:'Quitar de guardados',pause:'Pausar las vistas previas',play:'Reproducir las vistas previas',locked:'Se requiere contraseña',categories:{'3d':'3D','2d':'Interactivo',video:'Vídeo',factory:'Industria',other:'Colección'}}
};

const featuredCovers = ['dala-homepage-cover','fruit-jelly-cover','weatherglass-cover','iphone-18-pro-design-system-cover','slush-homepage-cover','case-studio-cover','procedural-buildings-cover','agent-loading-states'];
const paths = {
  arrow:'<path d="M4 8h8M9 5l3 3-3 3"/>',
  bookmark:'<path d="M4.5 2.5h7v11l-3.5-2.2-3.5 2.2z"/>',
  pause:'<path d="M6 4v8m4-8v8"/>',
  play:'<path d="m5 3 7 5-7 5z"/>',
  lock:'<rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.3 7V5a2.7 2.7 0 0 1 5.4 0v2"/>'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45">'+paths[name]+'</svg>';
const make = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
function dateValue(item) {
  return Date.parse(item.date) || Date.parse(String(item.year || '')) || 0;
}
function featuredRank(item) {
  const file = item.coverSrc.split('/').pop()?.split('.')[0];
  const rank = featuredCovers.indexOf(file);
  return rank < 0 ? featuredCovers.length : rank;
}

function discardVideo(video) {
  if (!video) return;
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.remove();
}

export class CatalogGallery {
  constructor(host, actions) {
    this.host = host;
    this.actions = actions;
    this.intro = document.querySelector('#catalog-intro');
    this.items = [];
    this.sort = 'featured';
    this.cards = new Map();
    this.visible = new Map();
    this.active = false;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.motion = !this.reduced.matches && !navigator.connection?.saveData;
    this.reduced.addEventListener('change', () => this.setMotion(!this.reduced.matches && !navigator.connection?.saveData));
    this.headingCount = make('p','catalog-count');
    this.heading = make('h1','catalog-title');
    this.heading.id = 'catalog-title';
    const titleBlock = make('div','catalog-heading');
    titleBlock.append(this.headingCount,this.heading);
    this.controls = make('div','catalog-controls');
    this.sorter = make('div','catalog-sort');
    this.sorter.setAttribute('role','group');
    for (const key of ['featured','latest','name']) {
      const button = make('button','catalog-sort-option');
      button.type = 'button';
      button.dataset.sort = key;
      button.addEventListener('click', () => {
        if (this.sort === key) return;
        this.sort = key;
        this.render();
      });
      this.sorter.append(button);
    }
    this.motionButton = make('button','catalog-motion');
    this.motionButton.type = 'button';
    this.motionButton.addEventListener('click', () => this.setMotion(!this.motion));
    this.controls.append(this.sorter,this.motionButton);
    this.intro.replaceChildren(titleBlock,this.controls);
    this.list = make('ul','catalog-list');
    this.list.setAttribute('aria-labelledby',this.heading.id);
    this.host.replaceChildren(this.list);
    this.observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .28) this.visible.set(entry.target,entry.intersectionRatio);
        else this.visible.delete(entry.target);
      }
      this.syncVideos();
    },{threshold:[0,.28,.65,.9]});
    this.host.addEventListener('pointerover', event => {
      const frame = event.target.closest('.catalog-card');
      if (event.pointerType !== 'touch' && frame !== this.hovered) { this.hovered = frame; this.syncVideos(); }
    });
    this.host.addEventListener('pointerleave', () => { this.hovered = null; this.syncVideos(); });
    this.host.addEventListener('focusin', event => { this.focused = event.target.closest('.catalog-card'); this.syncVideos(); });
    this.host.addEventListener('focusout', event => { this.focused = event.relatedTarget?.closest?.('.catalog-card'); this.syncVideos(); });
    document.addEventListener('visibilitychange', () => this.syncVideos());
    const dialogs = new MutationObserver(() => this.syncVideos());
    for (const dialog of document.querySelectorAll('dialog')) dialogs.observe(dialog,{attributes:true,attributeFilter:['open']});
  }

  setItems(items, lang) {
    this.lang = lang;
    this.text = copy[lang] || copy.en;
    this.items = items;
    this.render();
  }

  setActive(active) {
    this.active = active;
    this.syncVideos();
  }

  setMotion(on) {
    this.motion = on;
    if (this.text) this.updateMotionButton();
    this.syncVideos();
  }

  updateMotionButton() {
    const label = this.motion ? this.text.pause : this.text.play;
    this.motionButton.setAttribute('aria-label',label);
    this.motionButton.title = label;
    this.motionButton.innerHTML = icon(this.motion ? 'pause' : 'play');
    this.motionButton.hidden = !this.items.some(item => item.motionSrc);
  }

  render() {
    const txt = this.text;
    this.headingCount.textContent = txt.count(this.items.length);
    this.heading.textContent = txt.heading;
    this.sorter.setAttribute('aria-label',txt.sort);
    for (const btn of this.sorter.children) {
      btn.textContent = txt[btn.dataset.sort];
      btn.setAttribute('aria-pressed',String(this.sort === btn.dataset.sort));
    }
    this.updateMotionButton();
    const collator = new Intl.Collator(this.lang,{sensitivity:'base',numeric:true});
    const ordered = [...this.items].sort((a,b) => {
      if (this.sort === 'latest') return dateValue(b) - dateValue(a);
      if (this.sort === 'name') return collator.compare(a.title,b.title);
      if (a.pinned || b.pinned) return Number(b.pinned)-Number(a.pinned);
      return featuredRank(a)-featuredRank(b);
    });
    const remaining = new Set(ordered.map(item=>item.key));
    for (const [key,card] of this.cards) {
      if (remaining.has(key)) continue;
      this.observer.unobserve(card);
      this.visible.delete(card);
      discardVideo(card.querySelector('video'));
      card.remove();
      this.cards.delete(key);
    }
    let cursor = this.list.firstElementChild;
    ordered.forEach((item,index) => {
      let card = this.cards.get(item.key);
      if (!card) {
        card = this.makeCard();
        this.cards.set(item.key,card);
        this.observer.observe(card);
      }
      this.updateCard(card,item,index);
      if (card !== cursor) this.list.insertBefore(card,cursor);
      cursor = card.nextElementSibling;
    });
    this.syncVideos();
  }

  makeCard() {
    const card = make('li','catalog-card');
    const open = make('button','catalog-open');
    open.type = 'button';
    open.addEventListener('click', () => this.actions.onOpen(card.project.index,open));
    const media = make('span','catalog-media');
    const image = make('img','catalog-image');
    image.alt = '';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      const other = card.project?.wallSrc;
      if (other && image.getAttribute('src') !== other) image.src = other;
      else image.hidden = true;
    });
    const monogram = make('span','catalog-monogram');
    monogram.setAttribute('aria-hidden','true');
    const preview = make('span','catalog-preview-link');
    media.append(monogram,image,preview);
    const meta = make('span','catalog-meta');
    const words = make('span','catalog-words');
    const title = make('span','catalog-project-title');
    const type = make('span','catalog-kind');
    words.append(title,type);
    const category = make('span','catalog-category');
    meta.append(words,category);
    open.append(media,meta);
    const save = make('button','catalog-save');
    save.type = 'button';
    save.innerHTML = icon('bookmark');
    save.addEventListener('click', () => this.actions.onBookmark(card.project.index));
    card.append(open,save);
    card.ui = {open,media,image,preview,monogram,title,type,category,save};
    return card;
  }

  updateCard(card,item,index) {
    const {open,media,image,preview,monogram,title,type,category,save} = card.ui;
    card.project = item;
    const label = item.locked ? this.text.locked : this.text.preview;
    open.setAttribute('aria-label',label+' · '+item.title);
    card.classList.toggle('catalog-locked',item.locked);
    media.style.setProperty('--cover-color',item.accent || '#273a47');
    if (item.locked) monogram.innerHTML = icon('lock');
    else monogram.textContent = item.title.slice(0,1);
    const src = item.locked ? '' : (item.coverSrc || item.wallSrc);
    if (src !== image.dataset.cover) {
      image.dataset.cover = src;
      image.hidden = !src;
      image.loading = index < 6 ? 'eager' : 'lazy';
      if (src) image.src = src;
      else image.removeAttribute('src');
    }
    if (preview.dataset.label !== label) {
      preview.dataset.label = label;
      preview.replaceChildren(document.createTextNode(label));
      preview.insertAdjacentHTML('beforeend',icon('arrow'));
    }
    title.textContent = item.title;
    type.textContent = item.subtitle;
    category.textContent = this.text.categories[item.category] || item.category;
    const bookmarkLabel = (item.bookmarked ? this.text.unsave : this.text.save)+' · '+item.title;
    save.setAttribute('aria-label',bookmarkLabel);
    save.title = bookmarkLabel;
    save.setAttribute('aria-pressed',String(item.bookmarked));
  }

  syncVideos() {
    const playing = this.active && this.motion && !document.hidden && !document.querySelector('dialog[open]');
    const eligible = playing ? [...this.visible.keys()].filter(card => card.project?.motionSrc) : [];
    const priority = card => card === this.hovered || card === this.focused ? 2 : this.visible.get(card);
    eligible.sort((a,b) => priority(b)-priority(a));
    const winners = new Set(eligible.slice(0,3));
    for (const card of this.cards.values()) {
      let video = card.querySelector('video');
      if (video && video.getAttribute('src') !== card.project.motionSrc) {
        discardVideo(video);
        video = null;
      }
      if (!winners.has(card)) {
        if (video && !video.paused) video.pause();
        card.classList.remove('catalog-playing');
        continue;
      }
      if (!video) {
        video = make('video','catalog-video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('aria-hidden','true');
        video.addEventListener('playing', () => card.classList.toggle('catalog-playing',this.active && this.motion && !video.paused));
        video.addEventListener('error', () => card.classList.remove('catalog-playing'));
        video.src = card.project.motionSrc;
        card.ui.media.insertBefore(video,card.ui.preview);
      }
      if (video.paused && !video.error) video.play().catch(()=>{});
    }
  }
}
