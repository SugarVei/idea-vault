const labels = {
  zh: { search: '搜索作品', clear: '清除搜索', results: '搜索结果', empty: '没有找到匹配的作品', count: n => n + ' 个结果' },
  en: { search: 'Search works', clear: 'Clear search', results: 'Search results', empty: 'No matching works', count: n => n + (n === 1 ? ' result' : ' results') },
  ja: { search: '作品を検索', clear: '検索をクリア', results: '検索結果', empty: '該当する作品がありません', count: n => n + ' 件の結果' },
  ko: { search: '작품 검색', clear: '검색 지우기', results: '검색 결과', empty: '일치하는 작품이 없습니다', count: n => '검색 결과 ' + n + '개' },
  es: { search: 'Buscar obras', clear: 'Borrar búsqueda', results: 'Resultados de búsqueda', empty: 'No se encontraron obras', count: n => n + (n === 1 ? ' resultado' : ' resultados') }
};

const normalize = value => String(value ?? '').normalize('NFKD').toLowerCase()
  .replace(/[\p{M}\p{P}\p{Z}\p{S}\s]+/gu, '');
const cleanFields = values => [...new Set(values.flat().map(normalize).filter(Boolean))];
let nextId = 0;

function indexWork(item, index) {
  const titles = cleanFields([item.title, item.titleZh, item.titleEn]);
  const details = item.locked ? [] : cleanFields([
    item.subtitle, item.description, item.kindZh, item.kindEn, item.category,
    item.tags, item.tagsZh, item.tagsEn
  ]);
  return { item, index, titles, fields: [...titles, ...details] };
}

function matchRank(work, compact, terms) {
  if (work.titles.includes(compact)) return 0;
  if (work.titles.some(title => title.startsWith(compact))) return 1;
  if (work.titles.some(title => title.includes(compact))) return 2;
  if (terms.every(term => work.titles.some(title => title.includes(term)))) return 3;
  if (terms.every(term => work.fields.some(field => field.includes(term)))) return 4;
  return -1;
}

export class RoomSearch {
  constructor(host, { onSelect }) {
    this.host = host;
    this.onSelect = onSelect;
    this.id = 'room-search-' + ++nextId;
    this.works = [];
    this.matches = [];
    this.active = -1;
    this.copy = labels.zh;
    this.opened = false;
    this.composing = false;
    this.compositionEnd = -Infinity;
    this.lift = 0;

    host.classList.add('room-search');
    host.innerHTML = `
      <div class="room-search-field">
        <svg aria-hidden="true" class="room-search-glass" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="10.75" cy="10.75" r="6.25"/><path d="m15.5 15.5 4.1 4.1" stroke-linecap="round"/></svg>
        <input class="room-search-input" type="text" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="${this.id}-list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button class="room-search-clear" type="button" hidden><svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg></button>
      </div>
      <div class="room-search-popup" hidden>
        <ul id="${this.id}-list" class="room-search-results" role="listbox"></ul>
        <p class="room-search-empty" hidden></p>
      </div>
      <span class="room-search-status" role="status" aria-live="polite" aria-atomic="true"></span>`;
    this.input = host.querySelector('input');
    this.clear = host.querySelector('button');
    this.popup = host.querySelector('.room-search-popup');
    this.list = host.querySelector('[role="listbox"]');
    this.empty = host.querySelector('.room-search-empty');
    this.status = host.querySelector('[role="status"]');

    this.input.addEventListener('focus', () => this.expand());
    this.input.addEventListener('click', () => this.expand());
    this.input.addEventListener('input', () => {
      this.clear.hidden = !this.input.value;
      if (!this.opened) this.expand();
      else this.filter();
    });
    this.input.addEventListener('compositionstart', () => { this.composing = true; });
    this.input.addEventListener('compositionend', () => {
      this.composing = false;
      this.compositionEnd = performance.now();
      if (this.opened) this.filter();
    });
    host.addEventListener('keydown', event => this.handleKey(event));
    host.addEventListener('focusout', () => queueMicrotask(() => {
      if (!this.contains(document.activeElement)) this.deactivate();
    }));
    // Preserve the input's focus while clicking an option or the clear control.
    host.addEventListener('mousedown', event => {
      if (event.button === 0 && event.target.closest('[role="option"], .room-search-clear')) event.preventDefault();
    });
    this.clear.addEventListener('click', () => {
      this.input.value = '';
      this.clear.hidden = true;
      this.focus();
      this.filter();
    });
    this.list.addEventListener('click', event => {
      const option = event.target.closest('[role="option"]');
      if (option) this.choose(Number(option.dataset.row));
    });
    host.addEventListener('wheel', event => event.stopPropagation(), { passive: true });
    for (const name of ['pointerdown', 'pointerup', 'pointercancel']) {
      host.addEventListener(name, event => event.stopPropagation());
    }
    this.outside = event => { if (!this.contains(event.target)) this.deactivate(); };
    this.updateViewport = () => {
      if (!this.opened) return;
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      const rect = this.host.getBoundingClientRect();
      const baseBottom = rect.bottom + this.lift;
      const baseTop = rect.top + this.lift;
      this.lift = Math.max(0, baseBottom - bottom + 8);
      host.style.setProperty('--room-search-lift', this.lift + 'px');
      host.style.setProperty('--room-search-space', Math.max(54, baseTop - this.lift - top - 12) + 'px');
    };
    this.setItems([], 'zh');
  }

  contains(node) { return node instanceof Node && this.host.contains(node); }
  isOpen() { return this.opened; }
  focus() { this.input.focus({ preventScroll: true }); this.expand(); }

  setItems(items, lang) {
    const key = this.matches[this.active]?.item.key;
    this.works = items.map(indexWork);
    this.copy = labels[lang] || labels.en;
    this.input.placeholder = this.copy.search;
    this.input.setAttribute('aria-label', this.copy.search);
    this.clear.setAttribute('aria-label', this.copy.clear);
    this.clear.title = this.copy.clear;
    this.list.setAttribute('aria-label', this.copy.results);
    this.empty.textContent = this.copy.empty;
    if (this.opened) this.filter(key);
  }

  expand() {
    if (this.opened) return;
    this.opened = true;
    this.popup.hidden = false;
    this.input.setAttribute('aria-expanded', 'true');
    this.updateViewport();
    this.filter();
    document.addEventListener('pointerdown', this.outside, true);
    window.addEventListener('resize', this.updateViewport);
    window.visualViewport?.addEventListener('resize', this.updateViewport);
    window.visualViewport?.addEventListener('scroll', this.updateViewport);
  }

  deactivate() {
    if (!this.opened) return false;
    this.opened = false;
    this.popup.hidden = true;
    this.input.setAttribute('aria-expanded', 'false');
    this.input.removeAttribute('aria-activedescendant');
    this.status.textContent = '';
    this.active = -1;
    document.removeEventListener('pointerdown', this.outside, true);
    window.removeEventListener('resize', this.updateViewport);
    window.visualViewport?.removeEventListener('resize', this.updateViewport);
    window.visualViewport?.removeEventListener('scroll', this.updateViewport);
    this.lift = 0;
    this.host.style.removeProperty('--room-search-lift');
    this.host.style.removeProperty('--room-search-space');
    return true;
  }

  reset() {
    this.deactivate();
    this.composing = false;
    this.input.value = '';
    this.clear.hidden = true;
    this.matches = [];
    this.list.replaceChildren();
  }

  filter(preferredKey) {
    const query = this.input.value.trim();
    const compact = normalize(query);
    const terms = query.split(/\s+/u).map(normalize).filter(Boolean);
    this.matches = compact ? this.works.map(work => ({ work, rank: matchRank(work, compact, terms) }))
      .filter(result => result.rank >= 0)
      .sort((a, b) => a.rank - b.rank || a.work.index - b.work.index)
      .map(result => result.work) : this.works;
    const fragment = document.createDocumentFragment();
    this.matches.forEach(({ item, index }, row) => {
      const option = document.createElement('li');
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.row = String(row);
      option.id = this.id + '-work-' + index;
      const title = document.createElement('span');
      title.className = 'room-search-title';
      title.textContent = item.title;
      option.append(title);
      if (item.subtitle && item.subtitle !== item.title) {
        const kind = document.createElement('span');
        kind.className = 'room-search-kind';
        kind.textContent = item.subtitle;
        option.append(kind);
      }
      fragment.append(option);
    });
    this.list.replaceChildren(fragment);
    this.active = -1;
    this.list.scrollTop = 0;
    this.empty.hidden = this.matches.length > 0;
    this.status.textContent = this.matches.length ? this.copy.count(this.matches.length) : this.copy.empty;
    const previous = preferredKey == null ? -1 : this.matches.findIndex(work => work.item.key === preferredKey);
    this.highlight(previous >= 0 ? previous : compact && this.matches.length ? 0 : -1);
  }

  highlight(row) {
    const old = this.list.children[this.active];
    if (old) old.setAttribute('aria-selected', 'false');
    this.active = row;
    const option = this.list.children[row];
    if (!option) { this.input.removeAttribute('aria-activedescendant'); return; }
    option.setAttribute('aria-selected', 'true');
    this.input.setAttribute('aria-activedescendant', option.id);
    // Scroll only the popup so arrow navigation cannot move the room or the page.
    const deltaTop = option.getBoundingClientRect().top - this.list.getBoundingClientRect().top;
    if (deltaTop < 0) this.list.scrollTop += deltaTop;
    else if (deltaTop + option.offsetHeight > this.list.clientHeight) {
      this.list.scrollTop += deltaTop + option.offsetHeight - this.list.clientHeight;
    }
  }

  choose(row) {
    const result = this.matches[row];
    if (!this.opened || !result) return;
    this.deactivate();
    this.onSelect(result.index);
  }

  handleKey(event) {
    event.stopPropagation();
    if (event.isComposing || this.composing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      if (this.deactivate()) event.preventDefault();
      return;
    }
    if (event.target !== this.input || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.expand();
      if (!this.matches.length) return;
      const last = this.matches.length - 1;
      const row = event.key === 'ArrowDown' ? Math.min(last, this.active + 1) :
        this.active < 0 ? last : Math.max(0, this.active - 1);
      this.highlight(row);
    } else if (event.key === 'Enter' && this.opened) {
      event.preventDefault();
      if (performance.now() - this.compositionEnd < 30) return;
      this.choose(this.active >= 0 ? this.active : 0);
    }
  }
}
