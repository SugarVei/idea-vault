const activePreviews = new WeakMap();

function sameOriginClip(source) {
  if (!source) return '';
  try {
    const url = new URL(source, document.baseURI);
    return url.origin === location.origin && ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

export function enhanceCatalogPreview(sheet, { motionSrc, type, previewLabel } = {}) {
  activePreviews.get(sheet)?.();
  if (!sheet?.open || !document.body.classList.contains('catalog-mode')) return;
  const gallery = sheet.querySelector('.gallery');
  const main = gallery?.querySelector('.main');
  const info = sheet.querySelector('.info');
  const close = info?.querySelector('.close');
  if (!main || !close) return;

  const controller = new AbortController();
  const { signal } = controller;
  const toolbar = document.createElement('div');
  toolbar.className = 'catalog-preview-toolbar';
  const hadFocus = document.activeElement === close;
  toolbar.append(close);
  sheet.prepend(toolbar);
  if (hadFocus) close.focus({ preventScroll: true });
  let typeLabel;
  if (type) {
    typeLabel = document.createElement('span');
    typeLabel.className = 'catalog-preview-type';
    typeLabel.textContent = type;
    gallery.prepend(typeLabel);
  }
  sheet.scrollTop = 0;

  const thumbs = gallery.querySelector('.thumbs');
  const poster = main.querySelector('img');
  const clipUrl = sameOriginClip(motionSrc);
  let video, filmButton;
  if (clipUrl && !main.querySelector('video')) {
    const original = main.firstElementChild;
    const thumbButtons = thumbs ? Array.from(thumbs.querySelectorAll('button[data-src]')) : [];
    const title = sheet.querySelector('#sheet-title')?.textContent || '';
    const label = previewLabel ? previewLabel + ' · ' + title : title;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    video = document.createElement('video');
    video.className = 'catalog-preview-film';
    video.setAttribute('aria-label', label);
    video.controls = true;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = 'metadata';
    if (poster) video.poster = poster.getAttribute('src');
    main.append(video);

    const displayClip = (show, play) => {
      video.hidden = !show;
      if (original) original.hidden = show;
      filmButton?.setAttribute('aria-current', String(show));
      if (show) thumbButtons.forEach(button => button.setAttribute('aria-current', 'false'));
      if (show && play) video.play().catch(() => {});
      else video.pause();
    };
    if (thumbs) {
      filmButton = document.createElement('button');
      filmButton.type = 'button';
      filmButton.className = 'catalog-preview-film-thumb';
      filmButton.setAttribute('aria-label', label);
      filmButton.title = label;
      if (poster) {
        const cover = document.createElement('img');
        cover.src = poster.getAttribute('src');
        cover.alt = '';
        filmButton.append(cover);
      }
      const glyph = document.createElement('span');
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = '▶';
      filmButton.append(glyph);
      thumbs.prepend(filmButton);
      filmButton.addEventListener('click', () => displayClip(true, true), { signal });
      thumbs.addEventListener('click', event => {
        if (event.target.closest('button[data-src]')) displayClip(false, false);
      }, { signal });
    }
    video.addEventListener('error', () => {
      const wasShowing = !video.hidden;
      displayClip(false, false);
      filmButton?.remove();
      if (wasShowing && thumbButtons.length) thumbButtons[0].click();
    }, { once: true, signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) video.pause();
    }, { signal });
    video.src = clipUrl;
    displayClip(true, !reducedMotion.matches && !navigator.connection?.saveData);
  }

  const observer = new MutationObserver(() => {
    if (!document.body.classList.contains('catalog-mode')) cleanup();
  });
  function cleanup() {
    controller.abort();
    observer.disconnect();
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      const original = main.firstElementChild;
      if (original) original.hidden = false;
      if (thumbs && !thumbs.querySelector('button[data-src][aria-current="true"]')) {
        thumbs.querySelector('button[data-src]')?.click();
      }
    }
    filmButton?.remove();
    typeLabel?.remove();
    if (info.isConnected && close.parentNode === toolbar) {
      const focused = document.activeElement === close;
      info.prepend(close);
      if (focused && sheet.open) close.focus({ preventScroll: true });
    }
    toolbar.remove();
    activePreviews.delete(sheet);
  }
  sheet.addEventListener('close', () => { if (!sheet.open) cleanup(); }, { signal });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  activePreviews.set(sheet, cleanup);
}
