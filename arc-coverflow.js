// Independent implementation of the publicly visible Coverflow 5 arc layout.
// The application owns project data, saved state and protected project access.
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wrap = (value, count) => ((value % count) + count) % count;
const ANGLE = 8;

export class ArcCoverflow {
  constructor(host, actions) {
    this.host = host;
    this.actions = actions;
    this.items = [];
    this.cards = new Map();
    this.labels = {};
    this.index = 0;
    this.position = 0;
    this.frame = 0;
    this.target = null;
    this.wheelDelta = 0;
    this.lastWheel = this.lastStep = -Infinity;
    this.active = false;
    this.drag = null;
    this.captionKey = null;
    this.suppressClickUntil = 0;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    host.classList.add('arc-coverflow');
    host.innerHTML = `
      <div class="arc-stage" tabindex="0" role="region"></div>
      <div class="arc-caption">
        <button type="button" class="arc-title"></button>
        <p class="arc-subtitle"></p>
        <div class="arc-actions">
          <button type="button" class="arc-bookmark pill" aria-pressed="false"></button>
          <span class="arc-count"></span>
          <button type="button" class="arc-pin pill" aria-pressed="false"></button>
        </div>
      </div>
      <span class="arc-announcement" role="status" aria-live="polite" aria-atomic="true"></span>`;
    this.stage = host.querySelector('.arc-stage');
    this.title = host.querySelector('.arc-title');
    this.subtitle = host.querySelector('.arc-subtitle');
    this.count = host.querySelector('.arc-count');
    this.bookmark = host.querySelector('.arc-bookmark');
    this.pin = host.querySelector('.arc-pin');
    this.announcement = host.querySelector('.arc-announcement');

    this.title.addEventListener('click', () => this.openCurrent(this.title));
    this.bookmark.addEventListener('click', () => {
      const item = this.items[this.index];
      if (item) this.actions.onBookmark(item.index);
    });
    this.pin.addEventListener('click', () => {
      const item = this.items[this.index];
      if (item) this.actions.onPin(item.index);
    });
    this.stage.addEventListener('click', event => {
      if (event.target.closest('.carousel-preview')) return;
      const card = event.target.closest('.arc-card');
      if (!this.active || !card || (event.detail && performance.now() < this.suppressClickUntil)) return;
      const slot = Number(card.dataset.slot);
      if (Math.abs(slot - this.position) < .08) this.openCurrent(card.coverButton);
      else this.go(slot);
    });
    this.stage.addEventListener('wheel', event => {
      if (event.ctrlKey || this.drag || this.items.length < 2 || event.target.closest('.carousel-preview')) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && !event.shiftKey) return;
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      const now = performance.now();
      if (now - this.lastWheel > 140 || Math.sign(delta) !== Math.sign(this.wheelDelta)) this.wheelDelta = 0;
      this.lastWheel = now;
      this.wheelDelta += delta * (event.deltaMode === 0 ? 1 : 32);
      if (Math.abs(this.wheelDelta) >= 28 && now - this.lastStep >= 200) {
        this.lastStep = now;
        this.wheelDelta = 0;
        this.go(Math.round(this.target ?? this.position) + Math.sign(delta));
      }
    }, { passive: false });
    this.stage.addEventListener('keydown', event => {
      if (!this.active || event.target.closest('.carousel-preview') || event.altKey || event.ctrlKey || event.metaKey) return;
      const { key } = event;
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
        event.preventDefault();
        if (this.items.length < 2) return;
        const fromCard = Boolean(event.target.closest('.arc-card'));
        if (fromCard) this.stage.focus({ preventScroll: true });
        this.resetDrag();
        if (fromCard) this.focusCard = true;
        const count = this.items.length;
        if (key === 'Home' || key === 'End') {
          const index = key === 'Home' ? 0 : count - 1;
          const offset = wrap(index - this.index + count / 2, count) - count / 2;
          this.go(Math.round(this.position) + offset, null, Math.abs(offset) > 5);
        } else {
          this.go(Math.round(this.target ?? this.position) + (key === 'ArrowRight' ? 1 : -1));
        }
      } else if ((key === 'Enter' || key === ' ') && event.target === this.stage) {
        // Native card buttons handle their own Enter/Space activation.
        event.preventDefault();
        this.openCurrent(this.stage);
      }
    });
    this.stage.addEventListener('pointerdown', event => this.pointerDown(event));
    this.stage.addEventListener('pointermove', event => this.pointerMove(event));
    this.stage.addEventListener('pointerup', event => this.pointerEnd(event));
    this.stage.addEventListener('pointercancel', event => this.pointerEnd(event, true));
    this.stage.addEventListener('pointerleave', event => {
      if (this.drag?.id === event.pointerId && !this.drag.moved) this.pointerEnd(event, true);
    });
    this.stage.addEventListener('lostpointercapture', event => {
      // Transferring a touch's implicit capture from a card bubbles its own loss.
      if (event.target === this.stage && this.drag?.id === event.pointerId && !this.stage.hasPointerCapture(event.pointerId)) this.pointerEnd(event, true);
    });
    this.stage.addEventListener('dragstart', event => {
      if (!event.target.closest('.carousel-preview')) event.preventDefault();
    });
    this.reducedMotion.addEventListener('change', () => {
      if (!this.reducedMotion.matches) return;
      this.titleAnimation?.cancel();
      if (this.target !== null) this.go(this.target);
    });
  }

  setItems(items, labels, focus = -1) {
    const previousKey = this.items[this.index]?.key;
    const sameOrder = items.length === this.items.length && items.every((item, i) => item.key === this.items[i].key);
    if (!sameOrder || focus >= 0) {
      this.resetDrag();
      this.stop();
      const previous = focus >= 0 ? focus : items.findIndex(item => item.key === previousKey);
      this.position = previous >= 0 ? previous : Math.min(4, Math.floor(Math.max(0, items.length - 1) / 2));
    }
    this.items = items;
    this.labels = labels;
    this.stage.setAttribute('aria-label', labels.region);
    this.stage.setAttribute('aria-roledescription', labels.carouselRole);
    this.title.title = labels.details;
    this.paint(true);
  }

  setActive(active) {
    this.active = active;
    this.host.hidden = !active;
    if (!active) {
      this.resetDrag();
      this.stop();
      this.position = Math.round(this.position);
      this.focusCard = false;
      this.titleAnimation?.cancel();
    }
    this.updateCenter();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.target = null;
  }

  go(slot, velocity = null, instant = false) {
    if (this.items.length < 2) return;
    this.stop();
    const distance = slot - this.position;
    if (instant || this.reducedMotion.matches || Math.abs(distance) < .001) {
      this.position = slot;
      this.paint();
      return;
    }
    this.target = slot;
    this.updateCenter();
    const start = performance.now();
    const duration = clamp(305 + Math.abs(distance) * 96, 305, 560);
    // A cubic Hermite curve carries the release speed into a zero-speed landing.
    // Limit the initial slope so a fast flick never shoots past the chosen card.
    const slope = velocity === null ? 3 : clamp(velocity * duration / distance, 0, 3);
    const tick = time => {
      const t = clamp((time - start) / duration, 0, 1);
      this.position = slot - distance * (1 - t) ** 2 * (1 + (2 - slope) * t);
      if (t < 1) this.frame = requestAnimationFrame(tick);
      else this.stop();
      this.paint();
    };
    this.frame = requestAnimationFrame(tick);
  }

  updateCenter() {
    const settled = !this.drag?.moved && this.target === null;
    const current = this.items[this.index];
    const card = this.active && settled && current ? this.cards.get(Math.round(this.position)) : null;
    const item = card ? current : undefined;
    if (this.centerCard === card && this.centerItem === item) return;
    this.centerCard = card;
    this.centerItem = item;
    this.actions.onCenter(this.host, card, item?.index);
    if (!card) return;
    if (this.focusCard && document.activeElement === this.stage) card.coverButton.focus({ preventScroll: true });
    this.focusCard = false;
    this.announcement.textContent = `${item.title}, ${this.index + 1} / ${this.items.length}`;
  }

  // Slots stay on an uninterrupted number line. Only the lookup wraps, so the
  // last and first works travel together even with just two filtered results.
  syncCards(center) {
    const count = this.items.length;
    const range = count > 1 ? 3 : 0;
    for (const [slot, card] of this.cards) {
      if (count && Math.abs(slot - center) <= range) continue;
      if (card.contains(document.activeElement)) this.stage.focus({ preventScroll: true });
      card.remove();
      this.cards.delete(slot);
    }
    if (!count) return;
    for (let slot = center - range; slot <= center + range; slot++) {
      const item = this.items[wrap(slot, count)];
      let card = this.cards.get(slot);
      if (!card) {
        card = document.createElement('div');
        card.className = 'arc-card';
        card.dataset.slot = slot;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'carousel-card-cover';
        card.coverButton = button;
        card.append(button);
        this.cards.set(slot, card);
        this.stage.append(card);
      }
      const selected = slot === center;
      const offset = slot - center;
      const duplicate = offset < -Math.floor(count / 2) || offset >= Math.ceil(count / 2);
      card.dataset.key = item.key;
      card.dataset.index = item.index;
      if (card.coverHtml !== item.coverHtml) {
        card.coverButton.innerHTML = item.coverHtml;
        card.coverHtml = item.coverHtml;
      }
      card.style.zIndex = String(20 - Math.abs(offset));
      card.setAttribute('aria-current', String(selected));
      card.setAttribute('aria-hidden', String(duplicate || Math.abs(offset) > 2));
      card.coverButton.inert = duplicate || Math.abs(offset) > 2;
      card.coverButton.tabIndex = selected ? 0 : -1;
      card.coverButton.setAttribute('aria-current', String(selected));
      card.coverButton.setAttribute('aria-label', `${selected ? this.labels.details : this.labels.show}: ${item.title}`);
    }
  }

  paint(refresh = false) {
    const center = Math.round(this.position);
    if (refresh || this.centerSlot !== center) {
      this.centerSlot = center;
      this.index = this.items.length ? wrap(center, this.items.length) : 0;
      this.syncCards(center);
      this.paintCaption();
    }
    for (const [slot, card] of this.cards) {
      const offset = slot - this.position;
      const distance = Math.abs(offset);
      const opacity = clamp((2.95 - distance) / .8, 0, 1);
      // Blend emphasis through the midpoint without waiting on a CSS transition.
      const dim = distance * distance * (3 - 2 * distance);
      card.style.filter = distance > 0 && distance < 1
        ? `saturate(${1 - .4 * dim}) brightness(${1 - .15 * dim})` : '';
      card.style.transform = `rotate(${offset * ANGLE}deg)`;
      card.style.opacity = opacity;
      card.style.pointerEvents = opacity > .15 ? '' : 'none';
    }
    this.updateCenter();
  }

  paintCaption() {
    const current = this.items[this.index];
    if (!current) {
      this.title.textContent = '';
      this.subtitle.textContent = '';
      this.count.textContent = '';
      this.captionKey = null;
      this.announcement.textContent = '';
      return;
    }
    const changed = this.captionKey !== current.key;
    this.title.textContent = current.title;
    this.subtitle.textContent = current.subtitle || '';
    this.count.textContent = `${this.index + 1} / ${this.items.length}`;
    this.bookmark.textContent = current.bookmarked ? this.labels.unbookmark : this.labels.bookmark;
    this.bookmark.setAttribute('aria-pressed', String(current.bookmarked));
    this.pin.textContent = current.pinned ? this.labels.unpin : this.labels.pin;
    this.pin.setAttribute('aria-pressed', String(current.pinned));
    if (changed) {
      this.captionKey = current.key;
      this.titleAnimation?.cancel();
      if (this.active && !this.reducedMotion.matches) {
        this.titleAnimation = this.title.animate(
          [{ opacity: .45, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' }
        );
      }
    }
  }

  openCurrent(trigger) {
    const item = this.items[this.index];
    if (!this.active || !item) return;
    this.stop();
    this.position = Math.round(this.position);
    this.paint();
    this.actions.onOpen(item.index, trigger);
  }

  pointerDown(event) {
    if (!this.active || event.target.closest('.carousel-preview') || !event.isPrimary || event.button !== 0 || this.items.length < 2) return;
    this.stop();
    this.focusCard = false;
    this.suppressClickUntil = 0;
    // Read the actual CSS radius once per gesture, including the mobile layout.
    const card = this.cards.get(Math.round(this.position));
    const pivot = parseFloat(getComputedStyle(card).transformOrigin.split(' ')[1]);
    const radius = pivot - card.offsetHeight / 2;
    this.drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      start: this.position, spacing: radius * ANGLE * Math.PI / 180,
      time: event.timeStamp, velocity: 0, moved: false
    };
    if (event.pointerType === 'mouse') this.stage.focus({ preventScroll: true });
  }

  pointerMove(event) {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      const dy = Math.abs(event.clientY - drag.startY);
      if (dy > Math.abs(dx) && dy > 7) { this.pointerEnd(event, true); return; }
      if (Math.abs(dx) < (event.pointerType === 'mouse' ? 3 : 6)) return;
      drag.moved = true;
      this.stage.setPointerCapture(event.pointerId);
      this.stage.classList.add('is-dragging');
    }
    const next = drag.start - dx / drag.spacing;
    const elapsed = Math.max(4, event.timeStamp - drag.time);
    const speed = (next - this.position) / elapsed;
    // Forget the previous throw after a pause or a deliberate reversal.
    const carry = drag.velocity * speed > 0 && elapsed < 90 ? Math.exp(-elapsed / 32) : 0;
    drag.velocity = carry * drag.velocity + (1 - carry) * speed;
    drag.time = event.timeStamp;
    this.position = next;
    this.paint();
  }

  pointerEnd(event, cancelled = false) {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    this.resetDrag();
    const age = Math.max(0, event.timeStamp - drag.time);
    const velocity = cancelled || this.reducedMotion.matches ? 0 : drag.velocity * clamp((105 - age) / 75, 0, 1);
    const drift = clamp(velocity * 165, -2, 2);
    this.go(Math.round(this.position + drift), velocity);
  }

  resetDrag() {
    const drag = this.drag;
    this.drag = null;
    this.stage.classList.remove('is-dragging');
    if (!drag) return;
    if (drag.moved) this.suppressClickUntil = performance.now() + 400;
    if (this.stage.hasPointerCapture(drag.id)) this.stage.releasePointerCapture(drag.id);
  }
}
