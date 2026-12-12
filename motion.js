// Motion is progressive. Rendering, focus, history and media lifecycles stay synchronous.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const enabled = () => !reduced.matches && !document.hidden && !!Element.prototype.animate;
const settle = 'cubic-bezier(.19, .92, .24, 1)';
const glide = 'cubic-bezier(.22, .75, .18, 1)';
const running = new Map();

function play(el, frames, duration, delay = 0, easing = settle) {
  if (!el || !enabled()) return;
  running.get(el)?.cancel();
  const animation = el.animate(frames, { duration, delay, easing, fill: 'backwards' });
  running.set(el, animation);
  animation.onfinish = animation.oncancel = () => {
    if (running.get(el) === animation) running.delete(el);
  };
  return animation;
}

function arrive(el, transform, duration = 380, delay = 0, opacity = 0) {
  play(el, [{ opacity, transform }, { opacity: 1, transform: 'none' }], duration, delay);
}

const grid = document.querySelector('#grid');
const compact = document.querySelector('#compact-gallery');
const toolbar = document.querySelector('.gallery-toolbar');
const profile = document.querySelector('.profile-actions');
const intro = document.querySelector('.intro');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty-results');
const switcher = document.querySelector('#view-switch');
// Only reserve space on platforms with a physical scrollbar.
document.documentElement.classList.toggle('has-scrollbars', innerWidth > document.documentElement.clientWidth);
const carousels = {
  panorama: document.querySelector('#panorama'),
  arc: document.querySelector('#arc-coverflow'),
  dissolve: document.querySelector('#dissolve-carousel')
};

const visible = rect => rect.width && rect.bottom > 0 && rect.top < innerHeight;

// Reveal each row once on approach. Fast jumps and keyboard focus get the full card immediately.
const approach = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const card = entry.target;
    approach.unobserve(card);
    if (entry.boundingClientRect.top < innerHeight * .72 || card.matches(':focus-within') || running.has(card)) continue;
    arrive(card, 'translateY(18px) scale(.992)', 420, 0, .38);
  }
}, { rootMargin: '0px 0px 24px' });

function measure(mode, observe = false) {
  const cards = new Map();
  const host = mode === 'grid' ? grid : mode === 'compact' ? compact : null;
  if (host && !host.hidden) {
    for (const card of host.children) {
      if (card.hidden || !card.hasAttribute('data-index')) continue;
      const rect = card.getBoundingClientRect();
      if (visible(rect)) {
        const opacity = !observe && running.has(card) ? Number(getComputedStyle(card).opacity) : 1;
        cards.set(card.dataset.index, { card, rect, opacity });
      }
      else if (observe && approach && rect.top >= innerHeight) approach.observe(card);
    }
  }
  return { cards, mode, top: toolbar.getBoundingClientRect().top, count: count.textContent,
    intro: !intro.hidden, empty: !empty.hidden };
}

function revealCarousel(mode, direction, switchMode) {
  const host = carousels[mode];
  if (!host || host.hidden) return;
  const stage = host.querySelector('.' + mode + '-stage');
  const caption = host.querySelector('.' + mode + '-caption, .dissolve-footer');
  if (!switchMode) {
    arrive(stage, 'translateY(9px) scale(.984)', 300, 0, .55);
  } else if (mode === 'dissolve') {
    play(stage, [
      { clipPath: 'inset(7% 32% round 36px)', opacity: .25, transform: 'scale(.94)' },
      { clipPath: 'inset(0% 0% round 20px)', opacity: 1, transform: 'none' }
    ], 510);
  } else if (mode === 'arc') {
    arrive(stage, `translateY(32px) rotate(${direction * 3.5}deg) scale(.94)`, 570);
  } else {
    arrive(stage, `translateX(${direction * 4}%) scale(.95)`, 520);
  }
  arrive(caption, 'translateY(12px)', 380, switchMode ? 82 : 15);
}

function positionCards(before, after, reason, direction) {
  const switching = before.mode !== after.mode;
  const dense = after.mode === 'compact';
  let order = 0;
  for (const [key, { card, rect }] of after.cards) {
    const previous = before.cards.get(key);
    const old = previous?.rect;
    const delay = Math.min(125, order++ * (dense ? 9 : 27));
    if (old && reason !== 'load') {
      // Read every new box before animating any of them. Never duplicate demos, videos or iframes.
      const dx = old.left + old.width / 2 - rect.left - rect.width / 2;
      const dy = old.top + old.height / 2 - rect.top - rect.height / 2;
      const scale = Math.min(1.55, Math.max(.55, old.width / rect.width));
      if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(1 - scale) < .002 && previous.opacity === 1 && !switching) continue;
      const travel = `translate(${dx}px, ${dy}px) scale(${scale})`;
      const opacity = switching ? Math.min(.55, previous.opacity) : previous.opacity;
      play(card, [{ transform: travel, opacity }, { transform: 'none', opacity: 1 }],
        switching ? 480 : reason === 'search' ? 270 : 395, 0, glide);
    } else {
      const x = switching ? direction * (dense ? 16 : 10) : 0;
      const y = reason === 'load' ? 28 : dense ? 10 : 16;
      const scale = dense ? .88 : .98;
      const fast = reason === 'search';
      arrive(card, `translate(${x}px, ${y}px) scale(${scale})`, fast ? 270 : 460,
        fast ? delay * .35 : delay, fast ? .35 : .08);
    }
  }
}

// Capture in-flight positions before interrupting a filter or display change.
export function arrange(reason, mode, next, update) {
  if (!enabled()) return update();
  const before = measure(mode);
  for (const [el, animation] of running) {
    if (el.matches('.project-card, .compact-card, .gallery-toolbar, .profile-actions')) animation.cancel();
  }
  if (approach) approach.disconnect();
  update();
  if (next === 'gallery') return;
  const after = measure(next, true);
  const buttons = [...switcher.children];
  const index = name => buttons.findIndex(button => button.dataset.viewMode === name);
  const direction = Math.sign(index(next) - index(mode)) || 1;
  const shift = before.top - after.top;
  if (reason !== 'load' && Math.abs(shift) > 1 && Math.abs(shift) < innerHeight) {
    for (const el of [toolbar, profile]) arrive(el, `translateY(${shift}px)`, 360, 0, 1);
  }
  if (after.intro && !before.intro) arrive(intro, 'translateY(-14px)', 370);
  if (before.count !== after.count) arrive(count, 'translateY(5px)', 260);
  if (after.empty && (!before.empty || reason !== 'search')) arrive(empty, 'translateY(12px) scale(.98)', 330);
  if (after.empty) return;
  positionCards(before, after, reason, direction);
  if (reason !== 'pin' && !(reason === 'search' && before.count === after.count)) {
    revealCarousel(next, direction, reason === 'load' || mode !== next);
  }
}

export function translatePage() {
  arrive(document.querySelector('#title'), 'translateY(12px)', 410);
  arrive(document.querySelector('#chips'), 'translateY(6px)', 310, 35);
}

function sourceFrame(origin) {
  if (!origin) return null;
  const host = origin.closest('#panorama, #arc-coverflow, #dissolve-carousel, #screen-room');
  return host?.querySelector('.room-picture, .carousel-card-cover[aria-current="true"]') ||
    origin.querySelector('.project-frame, .demo-view') || origin;
}

// Match the cover's centre and width, then reveal the rest of the sheet around it.
// The dialog itself moves, so form controls and playing media are never mirrored.
function sheetFrames(dialog, origin) {
  const full = { transform: 'none', clipPath: 'inset(0px round 24px)', opacity: 1 };
  const box = dialog.getBoundingClientRect();
  const media = dialog.querySelector('.main, .tut-main')?.getBoundingClientRect();
  const from = origin?.getBoundingClientRect();
  if (!from || !visible(from) || !media?.width || media.height < 32 || dialog.scrollTop > 10) {
    return [{ ...full, transform: 'translateY(22px) scale(.94)', opacity: 0 }, full];
  }
  const scale = Math.min(1, Math.max(.32, from.width / media.width));
  const centred = (target, size, frame, span, sheet, total) =>
    target + size / 2 - (sheet + total / 2) - (frame + span / 2 - sheet - total / 2) * scale;
  const x = centred(from.left, from.width, media.left, media.width, box.left, box.width);
  const y = centred(from.top, from.height, media.top, media.height, box.top, box.height);
  const inset = [media.top - box.top, box.right - media.right, box.bottom - media.bottom, media.left - box.left]
    .map(v => Math.max(0, v) + 'px').join(' ');
  return [{
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    clipPath: `inset(${inset} round ${Math.min(40, 14 / scale)}px)`, opacity: .52
  }, full];
}

const origins = new WeakMap();
export function expandSheet(dialog, origin) {
  const source = sourceFrame(origin);
  // A fixed control would jump between the viewport and the transforming sheet.
  if (!dialog.classList.contains('is-catalog-preview')) {
    const close = dialog.querySelector('.close');
    const controls = document.createElement('div');
    controls.className = 'sheet-controls';
    dialog.prepend(controls);
    const focused = document.activeElement === close;
    controls.append(close);
    if (focused) close.focus({ preventScroll: true });
  }
  dialog.removeAttribute('data-closing');
  origins.set(dialog, source);
  dialog.scrollTop = 0;
  if (!enabled()) return;
  running.get(dialog)?.cancel();
  play(dialog, sheetFrames(dialog, source), 465);
  const details = dialog.querySelectorAll('.info > :not(.close), .tut-text > :not(.close), .thumbs');
  let i = 0;
  for (const part of details) arrive(part, 'translateY(11px)', 340, 75 + Math.min(5, i++) * 26);
}

export function dismissSheet(dialog) {
  if (!dialog.open || dialog.hasAttribute('data-closing')) return;
  if (!enabled()) return dialog.close();
  const opening = running.get(dialog);
  const style = getComputedStyle(dialog);
  const current = {
    transform: style.transform, opacity: style.opacity,
    clipPath: style.clipPath === 'none' ? 'inset(0px round 24px)' : style.clipPath
  };
  opening?.cancel();
  const [end] = sheetFrames(dialog, origins.get(dialog));
  dialog.setAttribute('data-closing', '');
  dialog.querySelectorAll('video').forEach(video => video.pause());
  const exit = play(dialog, [current, { ...end, opacity: 0 }], 218, 0, 'cubic-bezier(.45,0,.28,1)');
  exit.finished.then(() => {
    if (dialog.open && dialog.hasAttribute('data-closing')) dialog.close();
  }, () => {});
}

for (const dialog of document.querySelectorAll('#sheet, #tutorial')) {
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismissSheet(dialog);
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    running.get(dialog)?.cancel();
    dialog.removeAttribute('data-closing');
    origins.delete(dialog);
  });
}

// Old and new colors meet at the day/night switch. Other interactions remain live.
let themeTransition;
export function changeTheme(button, update) {
  if (!enabled() || !document.startViewTransition) return update();
  themeTransition?.skipTransition();
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2, y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.style.setProperty('--theme-x', x + 'px');
  root.style.setProperty('--theme-y', y + 'px');
  root.style.setProperty('--theme-radius', Math.ceil(radius) + 'px');
  root.classList.add('theme-reveal');
  const transition = themeTransition = document.startViewTransition(update);
  // Superseding a reveal rejects ready even though the state update still runs.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (themeTransition !== transition) return;
    themeTransition = null;
    root.classList.remove('theme-reveal');
    for (const key of ['--theme-x', '--theme-y', '--theme-radius']) root.style.removeProperty(key);
  });
}

function pulse(el) {
  play(el, [{ scale: '.8' }, { scale: '1.12', offset: .48 }, { scale: '1' }], 315, 0, glide);
}

// Delegate so newly mounted gallery, tutorial and video controls share the same feedback.
document.addEventListener('click', event => {
  if (!enabled()) return;
  const button = event.target.closest('button, summary, a');
  if (!button || button.closest('dialog:not([open])')) return;
  if (button.matches('[data-bookmark], [data-pin], #saved, [data-view-mode], .video-start')) {
    pulse(button.querySelector('svg'));
  }
  if (button.matches('.preview-next, .thumbs button')) {
    const thumbs = button.closest('.thumbs');
    const previous = thumbs?.querySelector('[aria-current="true"]');
    const direction = previous?.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1;
    const host = button.closest('.gallery, .tut-media, .project-frame');
    requestAnimationFrame(() => {
      // Run after the selected thumbnail has changed, including the optional film.
      const media = host?.querySelector('.main > :not([hidden]), .tut-main img, :scope > img');
      arrive(media, `translateX(${direction * 13}px) scale(1.035)`, 345, 0, .35);
      arrive(host?.querySelector('.tut-cap, .preview-count'), 'translateY(4px)', 240);
    });
  }
}, true);

reduced.addEventListener('change', () => {
  if (!reduced.matches) return;
  themeTransition?.skipTransition();
  if (approach) approach.disconnect();
  for (const animation of running.values()) {
    if (animation.playState !== 'idle') animation.finish();
  }
});
