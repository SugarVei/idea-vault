(() => {
  'use strict';

  const hero = document.getElementById('hero');
  if (!hero) return;

  const assets = 'assets/hero/';
  const products = [
    { name: 'Cherry Oval Shades', code: 'OS', price: 190, color: '#99082d', file: 'shades', pin: [634, 65], place: [.292, .163, .09] },
    { name: 'Velvet Night Top', code: 'VT', price: 260, color: '#570c22', file: 'velvet', pin: [664, 221], place: [.731, .275, .142] },
    { name: 'Sheer Mesh Gloves', code: 'SG', price: 85, color: '#38302d', file: 'gloves', pin: [570, 366], place: [.199, .51, .145] },
    { name: 'Low Tide Trousers', code: 'LT', price: 240, color: '#e4decb', file: 'trousers', pin: [684, 503], place: [.758, .657, .166] },
    { name: 'Patent Point Mules', code: 'PM', price: 310, color: '#161412', file: 'mules', pin: [622, 669], place: [.312, .779, .09] }
  ];

  const cards = products.map((item, i) => `
    <div class="film-pin" inert data-side="${i % 2 ? 'right' : 'left'}" style="--swatch:${item.color}">
      <button type="button" class="film-product" data-product="${i}" aria-label="Add ${item.name} to bag, $${item.price}">
        <small>MR01-${item.code} · 1 of 200</small>
        <strong>${item.name}</strong>
        <span class="price-line"><span><i></i>$${item.price}</span><span>+ Add</span></span>
      </button>
    </div>`).join('');

  hero.innerHTML = `
    <div class="film">
      <h1 class="film-title"><span class="vh-text">MIRÉ — Drop 01 / After Hours</span>
        <img src="${assets}mi.svg" alt=""><img src="${assets}re.svg" alt="">
      </h1>
      <div class="film-instructions film-micro">
        <p>Drop 01 — After Hours. <span>Move your cursor:<br>she’s watching.</span></p>
        <a href="#the-look">Scroll — she turns ↓</a>
      </div>
      <img class="film-poster" src="${assets}front.webp?v=4k-1" alt="">
      <canvas class="film-model" width="540" height="680" role="img"
        aria-label="Sera models the five-piece After Hours look in red velvet, cream trousers and cherry oval sunglasses."></canvas>
      ${products.map(item => `<img class="film-float" alt="" hidden src="${assets}${item.file}.webp?v=4k-1">`).join('')}
      <div class="film-turn-copy" hidden>
        <div><strong>Look 01, a full turn</strong><small>Five pieces, one look</small></div>
        <div><strong>Worn by Sera, 24</strong><small>Shot at golden hour, Milan</small></div>
      </div>
      <div class="film-pins">${cards}</div>
      <div class="film-caption film-micro">
        <p>45.4642° N, 9.1900° E<br>Studio Sera, Milan</p>
        <p aria-hidden="true"><span class="film-number">Film 01 · Gaze</span><br><span class="film-frame"></span></p>
      </div>
    </div><span id="the-look" tabindex="-1" aria-label="Shop the look"></span>`;

  const stage = hero.querySelector('.film');
  const canvas = stage.querySelector('.film-model');
  const context = canvas.getContext('2d');
  const poster = stage.querySelector('.film-poster');
  const title = stage.querySelector('.film-title');
  const titleImages = title.querySelectorAll('img');
  const directions = stage.querySelector('.film-instructions');
  const turnCopy = stage.querySelector('.film-turn-copy');
  const pieces = [...stage.querySelectorAll('.film-float')];
  const pins = [...stage.querySelectorAll('.film-pin')];
  const filmNumber = stage.querySelector('.film-number');
  const filmFrame = stage.querySelector('.film-frame');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const portion = (v, start, end) => clamp((v - start) / (end - start));
  const ease = v => v * v * (3 - 2 * v);

  // Eight poses share a sheet. Only decode the current sheet and its neighbours.
  const sheetCache = new Map();
  const frameCount = { gaze: 37, rise: 49, turn: 100 };
  let painted = '';
  let raf = 0;
  let width, height, figureHeight, figureTop, trackStart, travel;
  let highResolution = false;
  let introHeight, introTop;
  let targetGaze = .78;
  let gaze = targetGaze;
  let previousTime = 0;
  let visible = true;

  function schedule() {
    if (!raf) raf = requestAnimationFrame(render);
  }

  function getSheet(sequence, group) {
    if (group < 0 || group > Math.floor((frameCount[sequence] - 1) / 8)) return;
    const key = sequence + '-' + String(group).padStart(2, '0');
    if (sheetCache.has(key)) {
      const cached = sheetCache.get(key);
      sheetCache.delete(key);
      sheetCache.set(key, cached);
      return cached;
    }
    const img = new Image();
    sheetCache.set(key, img);
    if (sheetCache.size > 9) sheetCache.delete(sheetCache.keys().next().value);
    img.onload = () => { if (visible) schedule(); };
    img.src = assets + key + '.webp';
    return img;
  }

  // Load individual enhanced frames when data saving is not requested. A bounded cache and
  // the original sprite sheets keep interaction responsive during slow loads.
  const hdCache = new Map();
  function getEnhancedFrame(sequence, frame) {
    if (frame < 0 || frame >= frameCount[sequence]) return;
    const key = sequence + '-' + String(frame).padStart(3, '0');
    if (hdCache.has(key)) {
      const image = hdCache.get(key);
      hdCache.delete(key);
      hdCache.set(key, image);
      return image;
    }
    const image = new Image();
    hdCache.set(key, image);
    while (hdCache.size > (width <= 640 ? 3 : 5)) hdCache.delete(hdCache.keys().next().value);
    image.onload = () => { if (visible) schedule(); };
    image.src = assets + 'enhanced/' + key + '.webp';
    return image;
  }

  function drawModel(sequence, frame) {
    if (!context) return;
    const group = Math.floor(frame / 8);
    const sheet = getSheet(sequence, group);
    getSheet(sequence, group - 1);
    getSheet(sequence, group + 1);
    if (!sheet?.complete || !sheet.naturalWidth) return;
    const enhanced = highResolution ? getEnhancedFrame(sequence, frame) : null;
    if (highResolution) {
      getEnhancedFrame(sequence, frame - 1);
      getEnhancedFrame(sequence, frame + 1);
    }
    const ready = enhanced?.complete && enhanced.naturalWidth;
    const pose = sequence + frame + (ready ? '-hd' : '-standard');
    if (pose === painted) return;
    const w = sequence === 'turn' ? 226 : 540;
    const n = frame % 8;
    const scale = canvas.height / 680;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    if (ready) {
      context.drawImage(enhanced, (540 - w) / 2 * scale, 0, w * scale, 680 * scale);
    } else {
      context.drawImage(sheet, (n % 4) * w, Math.floor(n / 4) * 680, w, 680, (540 - w) / 2 * scale, 0, w * scale, 680 * scale);
    }
    painted = pose;
    canvas.dataset.quality = ready ? 'enhanced' : 'standard';
    canvas.dataset.frame = sequence + '-' + frame;
    poster.hidden = true;
  }

  function layout() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    trackStart = hero.getBoundingClientRect().top + window.scrollY;
    travel = Math.max(1, hero.offsetHeight - height);
    const narrow = width <= 640;
    highResolution = !navigator.connection?.saveData;
    const scale = highResolution ? (narrow ? 2 : 4) : 1;
    if (canvas.width !== 540 * scale) {
      canvas.width = 540 * scale;
      canvas.height = 680 * scale;
      painted = '';
    }
    figureHeight = narrow ? Math.min(height * .79, width * 1.51) : Math.min(height, width * .925);
    figureTop = (height - figureHeight) * (narrow ? .47 : .5);
    const mobileTitleHeight = Math.min(width * .52, height * .245);
    introHeight = Math.min(width * 1.55, height - 116 - mobileTitleHeight);
    introTop = height - introHeight;
    stage.style.setProperty('--mobile-title-height', mobileTitleHeight + 'px');
    stage.style.setProperty('--mobile-title-top', (introTop - mobileTitleHeight - 8) + 'px');
    stage.style.setProperty('--figure-height', figureHeight + 'px');
    stage.style.setProperty('--figure-top', figureTop + 'px');
    pins.forEach((pin, i) => {
      const [sourceX, sourceY] = products[i].pin;
      const x = width / 2 + (sourceX - 640) * figureHeight / 680;
      const y = figureTop + sourceY * figureHeight / 680;
      pin.style.left = x + 'px';
      pin.style.top = y + 'px';
      const card = pin.querySelector('button');
      const room = i % 2 ? width - x : x;
      const gap = narrow ? Math.max(3, Math.min(12, room - card.offsetWidth - 4)) : Math.min(width * .037, 72);
      pin.style.setProperty('--leader', gap + 'px');
      const pad = narrow ? 7 : 12;
      const cardHeight = card.offsetHeight || 66;
      const topLimit = narrow ? 55 : 48;
      const center = clamp(y, topLimit + cardHeight / 2, height - pad - cardHeight / 2);
      pin.style.setProperty('--nudge', (center - y) + 'px');
    });
    schedule();
  }

  function show(node, opacity) {
    node.hidden = opacity < .002;
    node.style.opacity = String(opacity);
  }

  function render(now) {
    raf = 0;
    const p = clamp((window.scrollY - trackStart) / travel);
    const t = reduced.matches ? (p < .13 ? 0 : p < .44 ? .38 : p < .75 ? .61 : 1) : p;
    if (width <= 640) {
      const shift = ease(portion(t, .035, .29));
      stage.style.setProperty('--figure-height', (introHeight + (figureHeight - introHeight) * shift) + 'px');
      stage.style.setProperty('--figure-top', (introTop + (figureTop - introTop) * shift) + 'px');
    }
    const gazeEnd = .027;
    const riseEnd = .36;
    const turnEnd = .83;
    const rise = portion(t, gazeEnd, riseEnd);
    const turn = portion(t, riseEnd, turnEnd);
    const timeStep = Math.min(48, now - previousTime);
    previousTime = now;
    if (t <= gazeEnd) {
      const aim = reduced.matches ? .51 : targetGaze;
      gaze += (aim - gaze) * (1 - Math.exp(-timeStep / 62));
      drawModel('gaze', Math.round(gaze * 36));
      const angle = Math.round(-20 + gaze * 37);
      filmNumber.textContent = 'Film 01 · Gaze';
      filmFrame.textContent = 'Fr ' + String(Math.round(52 + 122 * gaze)).padStart(3, '0') + ' / 237 · Gaze ' + (angle < 0 ? '−' : '+') + String(Math.abs(angle)).padStart(2, '0') + '°';
      if (visible && Math.abs(aim - gaze) > .001) schedule();
    } else {
      drawModel(t < riseEnd ? 'rise' : 'turn', t < riseEnd ? Math.round(rise * 48) : Math.round(turn * 99));
      filmNumber.textContent = 'Film 02 · The Turn';
      filmFrame.textContent = 'Fr ' + String(Math.round(rise * 209 + turn * 240)).padStart(3, '0') + ' / 449 · ' + (rise < 1 ? 'Rise ' + String(Math.round(rise * 100)).padStart(3, '0') + '%' : 'Rot ' + String(Math.round(turn * 360)).padStart(3, '0') + '°');
    }

    const exit = ease(portion(t, .015, .146));
    show(title, 1 - exit);
    titleImages.forEach((img, i) => { img.style.transform = 'translateX(' + (i ? 1 : -1) * exit * 115 + '%)'; });
    show(directions, 1 - ease(portion(t, .009, .07)));
    directions.inert = directions.hidden;
    show(turnCopy, ease(portion(t, .315, .39)) * (1 - ease(portion(t, .76, .835))));

    pieces.forEach((piece, i) => {
      const loose = ease(portion(turn, .055 + i * .039, .19 + i * .032))
        * (1 - ease(portion(turn, .734 + i * .029, .87 + i * .028)));
      show(piece, loose);
      if (piece.hidden) return;
      const [fx, fy, fw] = products[i].place;
      const narrow = width <= 640;
      const source = products[i].pin;
      const originX = width / 2 + (source[0] - 640) * figureHeight / 680;
      const originY = figureTop + source[1] * figureHeight / 680;
      const x = originX + ((narrow ? (.5 + (fx - .5) * 1.39) : fx) * width - originX) * loose;
      const yFloat = Math.sin(turn * Math.PI * 2 - .4) * height * .043;
      const y = originY + (figureTop + fy * figureHeight + yFloat - originY) * loose;
      const rotation = Math.sin(turn * Math.PI * 2 + i * .24) * 9;
      piece.style.width = Math.min(width * fw * (narrow ? 1.53 : 1), figureHeight * fw * 1.883) + 'px';
      piece.style.left = x + 'px';
      piece.style.top = y + 'px';
      piece.style.transform = 'translate(-50%, -50%) rotate(' + rotation + 'deg) scale(' + (.36 + loose * .64) + ')';
    });

    pins.forEach((pin, i) => {
      const opacity = ease(portion(t, .81 + i * .016, .863 + i * .016));
      const enabled = opacity > .62 && window.scrollY <= trackStart + travel + height * .17;
      pin.inert = !enabled;
      pin.style.visibility = opacity < .002 ? 'hidden' : 'visible';
      pin.style.opacity = String(opacity);
    });
  }

  function aimAt(event) {
    if (!visible || window.scrollY > trackStart + travel * .028) return;
    targetGaze = clamp(event.clientX / width);
    schedule();
  }

  stage.addEventListener('pointermove', aimAt, { passive: true });
  stage.addEventListener('pointerdown', aimAt, { passive: true });
  stage.addEventListener('click', event => {
    const button = event.target.closest('button[data-product]');
    if (button) window.dispatchEvent(new CustomEvent('mire:add', { detail: { index: Number(button.dataset.product) } }));
  });
  window.addEventListener('resize', layout, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  reduced.addEventListener('change', layout);
  document.fonts?.ready.then(layout);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) schedule(); }).observe(stage);
  }
  layout();
  if (location.hash === '#the-look') requestAnimationFrame(() => document.getElementById('the-look').scrollIntoView());
})();
