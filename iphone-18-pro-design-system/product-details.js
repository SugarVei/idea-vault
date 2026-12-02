(() => {
  const root = document.getElementById('product-details');
  if (!root) return;

  const assets = './assets/product/details/';
  const dots = [
    ['Burgundy', '#51323a'], ['Glacier', '#a8b5c5'], ['Silver', '#c9c8c5'], ['Black', '#38383a']
  ];
  const designItems = [
    ['Colors', 'design-burgundy', 'Color-matched glass meets an aluminum unibody in four finishes.'],
    ['Two sizes', 'design-sizes', 'Choose a 6.3-inch Pro or a 6.9-inch Pro Max. Both have Super Retina XDR displays with ProMotion up to 120Hz.'],
    ['New Main camera', 'design-main', 'The 48MP Fusion Main camera changes its aperture to suit the light and depth of the scene.'],
    ['Redesigned Dynamic Island', 'design-island', 'Follow as many as three Live Activities at once, from directions to a live score.'],
    ['Durability', 'design-durability', 'Ceramic Shield 2 covers the front, with Ceramic Shield on the back and aluminum around the sides.'],
    ['Camera Control', 'design-control', 'Open the camera, adjust settings, take a photo or start recording with a single control.'],
    ['Action button', 'design-action', 'Press and hold to open a favorite tool or run a shortcut.']
  ];
  const apertures = [
    ['ƒ/1.48', 'Maximum light', 'aperture-148', 'A seated musician against a red and turquoise background', 'Open the lens to its widest setting for dim interiors and a shallow focal plane.'],
    ['ƒ/1.8', 'Balanced exposure', 'aperture-18', 'Black-and-white portrait beneath a tree', 'The default aperture balances light and separation for everyday portraits.'],
    ['ƒ/2.8', 'More depth', 'aperture-28', 'Three people at different distances on a curved staircase', 'Keep more of a group in focus as faces move farther from the camera.'],
    ['ƒ/4.0', 'Maximum depth', 'aperture-40', 'A portrait with multiple layers of colored light', 'Stop down to bring more foreground and background detail into focus.']
  ];
  const family = [
    ['Siri AI', 'family-siri', 'Siri on the lock screen of a Burgundy iPhone', 'Use your voice to ask questions or take action in apps. Siri AI is available in English.'],
    ['Apple Intelligence', 'family-cleanup', 'A photograph being edited with Clean Up', 'Remove distractions from photos with Clean Up and refine a draft with Writing Tools.'],
    ['Connectivity', 'family-satellite', 'The Messages via satellite connection screen', 'Alongside Wi-Fi 7, Bluetooth 6 and eSIM, supported regions offer Messages via satellite when cellular and Wi-Fi are unavailable.']
  ];
  function picture(name, alt, classes = '') {
    return `<picture class="pd-picture ${classes}"><source media="(max-width: 734px)" srcset="${assets}${name}-small.webp"><img loading="lazy" decoding="async" src="${assets}${name}.webp" alt="${alt}" /></picture>`;
  }
  function changePicture(container, name, alt) {
    container.querySelector('source').srcset = assets + name + '-small.webp';
    const img = container.querySelector('img');
    img.src = assets + name + '.webp';
    img.alt = alt;
  }
  function heading(label, title, classes = '') {
    return `<header class="pd-heading ${classes}"><p class="pd-label">${label}</p><h2>${title}</h2></header>`;
  }
  function mediaStory(still, alt, movie, label) {
    return `<div class="pd-movie" data-pd-film="${movie}">
      ${picture(still, alt)}
      <video muted playsinline preload="none" aria-hidden="true"></video>
      <button class="pd-film-control" type="button" aria-label="Play ${label}" data-label="${label}"><span aria-hidden="true">▶</span></button>
    </div>`;
  }
  function textTabs(items, name) {
    return `<div class="pd-tabs" role="group" aria-label="${name}">${items.map(([label], i) =>
      `<button type="button" aria-pressed="${i === 0}" data-index="${i}">${label}</button>`).join('')}</div>`;
  }
  root.innerHTML = `
    <section class="pd-chapter pd-design" id="design">
      <div class="pd-design-title">${heading('Design', 'One aluminum<br>unibody.', 'pd-align-left')}</div>
      <div class="pd-design-stage">
        ${picture('design-cover', 'Burgundy iPhone 18 Pro, front and back', 'pd-design-photo')}
        <div class="pd-design-overlay">
          <div class="pd-design-menu" role="group" aria-label="Explore the design">
            ${designItems.map(([label], i) => `<button type="button" data-item="${i}" aria-expanded="false" aria-controls="pd-design-detail"><span aria-hidden="true" class="pd-item-icon">${i === 0 ? '●' : '+'}</span>${label}</button>`).join('')}
          </div>
          <div class="pd-design-detail" id="pd-design-detail" hidden>
            <div class="pd-detail-actions"><button type="button" data-step="-1" aria-label="Previous design detail">‹</button><button type="button" data-step="1" aria-label="Next design detail">›</button><button type="button" class="pd-close" aria-label="Close design detail">×</button></div>
            <h3></h3><p class="pd-design-description"></p>
            <div class="pd-colors" role="group" aria-label="Product finish">${dots.map(([name, color], i) => `<button type="button" data-color="${i}" aria-pressed="${i === 0}" title="${name}" aria-label="${name}" style="--finish:${color}"></button>`).join('')}</div>
            <span class="pd-current-color"></span>
          </div>
        </div>
      </div>
    </section>
    <section class="pd-chapter pd-camera" id="cameras">
      <div class="pd-bleed pd-scroll-media">${picture('camera', 'The three Fusion camera lenses on the Black iPhone 18 Pro')}</div>
      <div class="pd-copy">${heading('Pro camera system', 'More control over<br>every shot.')}
        <p class="pd-lead">Three 48MP rear cameras span ultra wide to telephoto. On the Main camera, a variable aperture gives you another way to shape the light and depth in the frame.</p>
        <div class="pd-lens-specs"><div><strong>48MP</strong><span>Fusion Main<br>24 mm and 48 mm</span></div><div><strong>13 mm</strong><span>Fusion Ultra Wide<br>0.5× and macro</span></div><div><strong>8×</strong><span>Optical-quality zoom<br>200 mm equivalent</span></div></div>
      </div>
      <div class="pd-aperture pd-wide"><h3>Four apertures.<br>Four ways to see.</h3>
        <div class="pd-aperture-photo">${picture(apertures[0][2], apertures[0][3])}</div>
        ${textTabs(apertures, 'Main camera aperture')}
        <p class="pd-aperture-caption" aria-live="polite"><strong>${apertures[0][1]}.</strong> ${apertures[0][4]}</p>
      </div>
    </section>
    <section class="pd-chapter pd-video" id="pro-video">
      <div class="pd-copy">${heading('Pro video', 'Cinematic focus.<br>Even after filming.')}</div>
      <div class="pd-film-wrap">${mediaStory('video', 'Cinematic footage shown on iPhone in landscape', 'pro-video', 'cinematic video demonstration')}</div>
      <p class="pd-lead">Add Cinematic effects to an ordinary recording after the shoot. Film in 4K Dolby Vision at up to 120 fps, or use ProRes RAW and Apple Log 2 for a production workflow.</p>
    </section>
    <section class="pd-chapter pd-battery" id="battery">
      <div class="pd-copy">${heading('Battery life', 'More time between<br>charges.')}</div>
      <div class="pd-battery-image pd-scroll-media">${picture('battery', 'Video playing on the Burgundy iPhone 18 Pro in landscape')}</div>
      <div class="pd-battery-metrics">
        <div><span>Up to</span><strong>45 hours</strong><p>of video playback on iPhone 18 Pro Max.</p></div>
        <div><span>Up to</span><strong>50% charge</strong><p>in around 15 minutes with a compatible wired power adapter.</p></div>
      </div>
    </section>
    <section class="pd-chapter pd-performance" id="performance">
      <div class="pd-chip">${mediaStory('performance', 'The A20 Pro processor inside the phone', 'chip-film', 'A20 Pro chip animation')}</div>
      <div class="pd-copy">${heading('Performance', 'A20 Pro.<br>Built from the inside out.')}
        <p class="pd-lead">A dual 16-core Neural Engine powers on-device intelligence. Placing memory beside the silicon helps heat move away from the chip during demanding work.</p>
      </div>
      <div class="pd-cooling pd-wide">${picture('cooling', 'iPhone in Glacier running a multitrack music app')}
        <p class="pd-lead"><strong>A larger vapor chamber.</strong> Three times the surface area helps dissipate heat. Sustained performance is up to 40% faster than on iPhone 17 Pro.</p>
      </div>
    </section>
    <div id="upgrade-grid-slot"></div>
    <section class="pd-chapter pd-family" id="shared-features">
      <div class="pd-copy">${heading('All in the family', 'What comes<br>with iPhone.')}
        <p class="pd-lead">Siri AI, Apple Intelligence and new ways to stay connected come together across the iPhone family.</p>
      </div>
      <div class="pd-family-hero">${picture('family', 'Three iPhones showing Siri AI and the lock screen')}</div>
      <div class="pd-family-grid pd-wide">${family.map(([name, asset, alt, caption]) => `<article>${picture(asset, alt)}<div><h3>${name}</h3><p>${caption}</p></div></article>`).join('')}</div>
    </section>
    <section class="pd-chapter pd-accessories" id="accessories">
      <div class="pd-copy">${heading('Accessories', 'A magnetic fit.')}
        <p class="pd-lead">Pair iPhone with a MagSafe case, wallet or charger. A Wrist Strap or Crossbody Strap keeps it close at hand.</p>
      </div>
      <div class="pd-accessories-image">${picture('accessories', 'Burgundy case and crossbody strap, MagSafe charger, and green case with wallet and wrist strap')}</div>
    </section>`;

  const stage = root.querySelector('.pd-design-stage');
  const menu = stage.querySelector('.pd-design-menu');
  const detail = stage.querySelector('.pd-design-detail');
  const options = [...menu.querySelectorAll('button')];
  const finishes = [...stage.querySelectorAll('[data-color]')];
  const photo = stage.querySelector('picture');
  const close = detail.querySelector('.pd-close');
  let item = -1;
  let finish = 0;
  function updateFinish(index) {
    finish = index;
    const name = dots[finish][0];
    changePicture(photo, 'design-' + name.toLowerCase(), name + ' finish on iPhone 18 Pro');
    stage.querySelector('.pd-current-color').textContent = name;
    finishes.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === finish)));
  }
  function showItem(index) {
    item = index;
    const [title, asset, description] = designItems[item];
    menu.hidden = true;
    detail.hidden = false;
    options.forEach((btn, i) => btn.setAttribute('aria-expanded', String(i === item)));
    detail.querySelector('h3').textContent = title;
    detail.querySelector('.pd-design-description').textContent = description;
    detail.querySelector('.pd-colors').hidden = item !== 0;
    detail.querySelector('.pd-current-color').hidden = item !== 0;
    if (item === 0) updateFinish(finish);
    else changePicture(photo, asset, title + ' on iPhone 18 Pro');
  }
  function closeItem() {
    if (item < 0) return;
    const old = item;
    item = -1;
    detail.hidden = true;
    menu.hidden = false;
    options[old].setAttribute('aria-expanded', 'false');
    changePicture(photo, 'design-cover', 'Burgundy iPhone 18 Pro, front and back');
    options[old].focus({preventScroll: true});
  }
  options.forEach((button, index) => button.addEventListener('click', () => {
    showItem(index);
    close.focus({preventScroll: true});
  }));
  close.addEventListener('click', closeItem);
  stage.addEventListener('keydown', event => { if (event.key === 'Escape') closeItem(); });
  detail.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () =>
    showItem((item + Number(button.dataset.step) + designItems.length) % designItems.length)));
  finishes.forEach((button, i) => button.addEventListener('click', () => updateFinish(i)));
  const aperture = root.querySelector('.pd-aperture');
  const apertureTabs = [...aperture.querySelectorAll('[data-index]')];
  apertureTabs.forEach((button, i) => button.addEventListener('click', () => {
    const [, name, asset, alt, caption] = apertures[i];
    changePicture(aperture.querySelector('picture'), asset, alt);
    apertureTabs.forEach((tab, j) => tab.setAttribute('aria-pressed', String(i === j)));
    aperture.querySelector('.pd-aperture-caption').innerHTML = `<strong>${name}.</strong> ${caption}`;
  }));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const film of root.querySelectorAll('.pd-movie')) {
    const video = film.querySelector('video');
    const control = film.querySelector('button');
    let attempted = false;
    function play() {
      attempted = true;
      if (!video.hasAttribute('src')) video.src = assets + film.dataset.pdFilm + '.mp4';
      video.play().catch(() => { film.classList.remove('pd-playing'); });
    }
    function state() {
      const playing = !video.paused && !video.ended;
      control.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + control.dataset.label);
      control.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
      film.classList.toggle('pd-playing', playing);
    }
    video.addEventListener('playing', () => { film.classList.add('pd-has-frame'); state(); });
    video.addEventListener('pause', state);
    video.addEventListener('ended', state);
    video.addEventListener('error', () => { film.classList.remove('pd-has-frame'); control.hidden = true; });
    control.addEventListener('click', () => video.paused || video.ended ? play() : video.pause());
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !attempted && !reduced.matches) play();
      if (!entry.isIntersecting && !video.paused) video.pause();
    }, {threshold:.45}).observe(film);
    reduced.addEventListener('change', () => {if (reduced.matches) video.pause();});
  }
})();
