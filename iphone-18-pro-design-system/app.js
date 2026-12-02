(() => {
  const bar = document.querySelector('.product-bar');
  const explore = document.querySelector('.explore-toggle');
  const menu = document.getElementById('chapter-menu');
  function closeMenu(focus = false) {
    menu.hidden = true;
    explore.setAttribute('aria-expanded', 'false');
    if (focus) explore.focus({ preventScroll: true });
  }
  explore.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    explore.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.addEventListener('click', (event) => {
    if (!menu.hidden && (!bar.contains(event.target) || event.target.closest('a'))) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
  });
  document.addEventListener('focusin', (event) => {
    if (!menu.hidden && !bar.contains(event.target)) closeMenu();
  });
  const updateNav = () => bar.classList.toggle('is-floating', window.scrollY > 50);
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  const highlights = [
    [
      'camera',
      'Camera',
      '48 megapixels. A variable aperture lets you shape light and depth.',
      'A close-up of the burgundy camera and its aperture blades',
    ],
    [
      'battery',
      'Battery life',
      'Up to 45 hours of video playback on iPhone 18 Pro Max.',
      'A movie playing on the iPhone display',
    ],
    [
      'colors',
      'Finishes',
      'Burgundy. Glacier. Silver. Black. Four finishes in two Pro sizes.',
      'Four aluminum iPhone finishes side by side',
    ],
    [
      'chip',
      'A20 Pro chip',
      'A20 Pro brings a dual 16-core Neural Engine and vapor cooling.',
      'The A20 Pro chip and its internal layers',
    ],
    [
      'siri',
      'Siri AI',
      'Siri AI brings personal context to your everyday requests.',
      'Siri on an iPhone 18 Pro display',
    ],
  ];
  const path = 'assets/product/highlights/';
  const track = document.querySelector('.highlight-track');
  const dots = document.querySelector('.highlight-dots');
  const toggle = document.querySelector('.highlight-play');
  const small = matchMedia('(max-width:734px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [];
  const buttons = [];
  for (const [index, [id, label, title, alt]] of highlights.entries()) {
    const card = document.createElement('article');
    card.className = 'highlight-card';
    card.setAttribute('aria-label', index + 1 + ' of 5: ' + label);
    card.innerHTML =
      '<picture><source media="(max-width:734px)"><img loading="lazy" decoding="async"></picture><h3></h3>';
    card.querySelector('source').srcset = path + id + '-portrait.webp';
    const img = card.querySelector('img');
    img.src = path + id + '-wide.webp';
    img.alt = alt;
    card.querySelector('h3').textContent = title;
    if (id !== 'siri') {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('playing', () => video.classList.add('ready'));
      video.addEventListener('error', () => video.classList.remove('ready'));
      card.insertBefore(video, card.lastChild);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Show ' + label);
    button.innerHTML = '<i aria-hidden="true"></i>';
    button.addEventListener('click', () => goTo(index));
    track.append(card);
    dots.append(button);
    cards.push(card);
    buttons.push(button);
  }
  let selected = 0;
  let inView = false;
  let playing = !reduce.matches;
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let scrollTimer = 0;
  let inTransit = false;
  const renderedVideo = () => cards[selected].querySelector('video');
  function labelState() {
    buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === selected)));
    toggle.setAttribute('aria-label', playing ? 'Pause highlights' : 'Play highlights');
    toggle.innerHTML = playing
      ? '<svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><rect x="4" y="2" width="4.5" height="16" rx="1.2"/><rect x="11.5" y="2" width="4.5" height="16" rx="1.2"/></svg>'
      : '<svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M5 2.5 17 10 5 17.5z"/></svg>';
  }
  function syncPlayback() {
    cancelAnimationFrame(frame);
    const run = playing && inView && !document.hidden && !inTransit && !film.open;
    for (const [i, card] of cards.entries()) {
      const video = card.querySelector('video');
      if (!video) continue;
      if (i !== selected || !run) {
        video.pause();
        continue;
      }
      const src = path + highlights[i][0] + (small.matches ? '-portrait.mp4' : '-wide.mp4');
      if (video.getAttribute('src') !== src) {
        video.classList.remove('ready');
        video.src = src;
      }
      if (!video.ended) video.play().catch(() => {});
    }
    last = 0;
    if (run) frame = requestAnimationFrame(updateProgress);
  }
  function updateProgress(now) {
    if (last) elapsed += Math.min(now - last, 150);
    last = now;
    const video = renderedVideo();
    const duration = Math.max(5400, (video?.duration || 0) * 1000 + 500);
    const progress = Math.min(1, elapsed / duration);
    buttons[selected].style.setProperty('--progress', Math.max(0.035, progress));
    if (progress >= 1) {
      goTo((selected + 1) % cards.length);
      return;
    }
    frame = requestAnimationFrame(updateProgress);
  }
  function setCurrent(index) {
    if (index !== selected) {
      const previous = renderedVideo();
      if (previous) {
        previous.pause();
        if (previous.readyState > 0) previous.currentTime = 0;
        previous.classList.remove('ready');
      }
      selected = index;
      elapsed = 0;
      buttons[selected].style.setProperty('--progress', '.035');
    }
    labelState();
  }
  function goTo(index) {
    setCurrent(index);
    const rect = cards[index].getBoundingClientRect();
    const container = track.getBoundingClientRect();
    const delta = rect.left + rect.width / 2 - container.left - container.width / 2;
    inTransit = Math.abs(delta) > 2;
    track.scrollTo({ left: track.scrollLeft + delta, behavior: reduce.matches ? 'instant' : 'smooth' });
    syncPlayback();
  }
  function settle() {
    const rect = track.getBoundingClientRect();
    const mid = rect.left + rect.width / 2;
    let best = 0,
      distance = Infinity;
    cards.forEach((card, i) => {
      const bounds = card.getBoundingClientRect();
      const value = Math.abs(bounds.left + bounds.width / 2 - mid);
      if (value < distance) {
        best = i;
        distance = value;
      }
    });
    inTransit = false;
    setCurrent(best);
    syncPlayback();
  }
  track.addEventListener(
    'scroll',
    () => {
      if (!inTransit) {
        inTransit = true;
        syncPlayback();
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(settle, 130);
    },
    { passive: true },
  );
  track.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = {
      ArrowLeft: Math.max(0, selected - 1),
      ArrowRight: Math.min(4, selected + 1),
      Home: 0,
      End: 4,
    };
    goTo(next[event.key]);
  });
  toggle.addEventListener('click', () => {
    playing = !playing;
    labelState();
    syncPlayback();
  });
  reduce.addEventListener('change', () => {
    playing = !reduce.matches;
    labelState();
    syncPlayback();
  });
  small.addEventListener('change', () => goTo(selected));
  document.addEventListener('visibilitychange', syncPlayback);
  labelState();

  const film = document.querySelector('.film-dialog');
  const player = film.querySelector('video');
  const fallback = film.querySelector('.film-fallback');
  const filmUrl = 'assets/product/player/film.m3u8';
  let library;
  let stream;
  function loadLibrary() {
    if (!library)
      library = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/product/player/hls.min.js';
        script.onload = () => resolve(window.Hls);
        script.onerror = () => {
          library = null;
          reject(new Error('Film player unavailable'));
        };
        document.head.append(script);
      });
    return library;
  }
  function filmFailed() {
    if (film.open) fallback.hidden = false;
  }
  player.addEventListener('error', filmFailed);
  document.querySelector('.film-launch').addEventListener('click', async () => {
    film.showModal();
    fallback.hidden = true;
    syncPlayback();
    if (player.canPlayType('application/vnd.apple.mpegurl')) {
      player.src = filmUrl;
      player.play().catch(() => {});
      return;
    }
    try {
      const Hls = await loadLibrary();
      if (!film.open) return;
      if (!Hls.isSupported()) {
        filmFailed();
        return;
      }
      stream = new Hls({ capLevelToPlayerSize: true });
      stream.on(Hls.Events.ERROR, (_, info) => {
        if (info.fatal) filmFailed();
      });
      stream.on(Hls.Events.MANIFEST_PARSED, () => player.play().catch(() => {}));
      stream.loadSource(filmUrl);
      stream.attachMedia(player);
    } catch {
      filmFailed();
    }
  });
  film.querySelector('.film-close').addEventListener('click', () => film.close());
  film.addEventListener('click', (event) => {
    if (event.target === film) film.close();
  });
  film.addEventListener('close', () => {
    player.pause();
    if (stream) {
      stream.destroy();
      stream = null;
    }
    player.removeAttribute('src');
    player.load();
    syncPlayback();
  });
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    },
    { threshold: 0.22 },
  ).observe(track);
})();
