(() => {
  const narrow = window.matchMedia('(max-width: 1023px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverAvailable = window.matchMedia('(hover: hover)');
  const exportsPanel = document.getElementById('exports');
  const preview = document.getElementById('preview');
  const tabBar = document.querySelector('.mobile-tabs');
  const viewTabs = [...tabBar.querySelectorAll('[data-view]')];
  let mobileView = 'preview';

  function updateTabs() {
    for (const tab of viewTabs) {
      const active = tab.dataset.view === mobileView;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    preview.hidden = narrow.matches && mobileView !== 'preview';
    exportsPanel.hidden = narrow.matches && mobileView === 'preview';
  }

  function layout() {
    const slot = narrow.matches ? 'mobile-export-slot' : 'desktop-export-slot';
    document.getElementById(slot).append(exportsPanel);
    updateTabs();
  }

  function selectView(tab) {
    const pinned = tabBar.getBoundingClientRect().top <= 82;
    mobileView = tab.dataset.view;
    if (mobileView !== 'preview') window.StyleExports.select(mobileView);
    updateTabs();
    const start = tab.offsetLeft;
    const end = start + tab.offsetWidth;
    const left = Math.min(start, Math.max(tabBar.scrollLeft, end - tabBar.clientWidth));
    tabBar.scrollTo({left, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    if (pinned) {
      const content = mobileView === 'preview' ? preview : exportsPanel;
      window.scrollBy(0, content.getBoundingClientRect().top - tabBar.getBoundingClientRect().bottom - 24);
    }
  }

  viewTabs.forEach(tab => tab.addEventListener('click', () => selectView(tab)));
  tabBar.addEventListener('keydown', event => {
    const index = viewTabs.indexOf(event.target);
    if (index < 0) return;
    const last = viewTabs.length - 1;
    const positions = {ArrowLeft: (index + last) % viewTabs.length, ArrowRight: (index + 1) % viewTabs.length, Home: 0, End: last};
    if (!(event.key in positions)) return;
    event.preventDefault();
    const tab = viewTabs[positions[event.key]];
    tab.focus({preventScroll: true});
    selectView(tab);
  });
  window.addEventListener('style-export-change', event => {
    if (narrow.matches) return;
    if (mobileView !== 'preview') mobileView = event.detail.format;
  });
  narrow.addEventListener('change', layout);
  layout();

  const hero = document.querySelector('.hero-media');
  const heroClip = hero.querySelector('video');
  function resetHero() {
    heroClip.pause();
    heroClip.currentTime = 0;
    hero.classList.remove('is-playing');
    hero.setAttribute('aria-label', 'Play iPhone 18 Pro preview');
    hero.setAttribute('aria-pressed', 'false');
  }
  function playHero() {
    heroClip.play().catch(() => {});
  }
  heroClip.addEventListener('playing', () => {
    hero.classList.add('is-playing');
    hero.setAttribute('aria-label', 'Pause iPhone 18 Pro preview');
    hero.setAttribute('aria-pressed', 'true');
  });
  heroClip.addEventListener('ended', resetHero);
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && hoverAvailable.matches && !reducedMotion.matches) playHero();
  });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') resetHero();
  });
  hero.addEventListener('click', () => {
    if (heroClip.paused) playHero();
    else resetHero();
  });

  const grid = document.querySelector('.related-grid');
  for (const [name, tagline, href, poster, mark, clip] of relatedStyles) {
    const card = document.createElement('a');
    card.className = 'related-card';
    card.href = href;
    card.innerHTML = '<div class="related-frame"><span class="related-image"><img width="480" height="300" loading="lazy" alt=""></span></div><div class="related-caption"><img width="40" height="40" loading="lazy" alt=""><div><strong></strong><span></span></div></div>';
    const frame = card.querySelector('.related-image');
    frame.querySelector('img').src = 'assets/' + poster;
    card.querySelector('.related-caption img').src = 'assets/' + mark;
    card.querySelector('strong').textContent = name;
    card.querySelector('.related-caption span').textContent = tagline;
    let video;
    if (clip) {
      card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || !hoverAvailable.matches || reducedMotion.matches) return;
        if (!video) {
          video = document.createElement('video');
          video.muted = true;
          video.playsInline = true;
          video.setAttribute('aria-hidden', 'true');
          video.src = clip;
          video.addEventListener('playing', () => frame.classList.add('is-playing'));
          video.addEventListener('ended', () => frame.classList.remove('is-playing'));
          frame.append(video);
        }
        video.play().catch(() => {});
      });
      card.addEventListener('pointerleave', () => {
        if (!video) return;
        video.pause();
        video.currentTime = 0;
        frame.classList.remove('is-playing');
      });
    }
    grid.append(card);
  }

  const promo = document.querySelector('.connect-media');
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !reducedMotion.matches) {
      if (!promo.hasAttribute('src')) promo.src = promo.dataset.src;
      promo.play().catch(() => {});
    } else promo.pause();
  }, {threshold: .15}).observe(promo);
  const logo = document.querySelector('.ai-icon');
  const tools = ['claude', 'chatgpt', 'cursor', 'codex'];
  let iconIndex = 0;
  window.setInterval(() => {
    if (document.hidden || reducedMotion.matches) return;
    iconIndex = (iconIndex + 1) % tools.length;
    logo.style.setProperty('--ai-logo', 'url("assets/' + tools[iconIndex] + '.svg")');
  }, 1800);
})();
