(() => {
  const host = document.getElementById('product-hero');
  if (!host) return;

  const media = 'assets/product/hero/';
  host.innerHTML = `
    <section class="product-intro" aria-labelledby="product-hero-title">
      <div class="product-intro__stage">
        <div class="product-intro__hardware" aria-hidden="true">
          <picture>
            <source media="(max-width: 734px) and (orientation: portrait)" srcset="${media}pro-small.webp">
            <img src="${media}pro-wide.webp" width="1920" height="1440" alt="" fetchpriority="high">
          </picture>
          <video muted playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>
        </div>
        <picture class="product-intro__lens" aria-hidden="true">
          <source media="(max-width: 734px) and (orientation: portrait)" srcset="${media}lens-small.webp">
          <img src="${media}lens-wide.webp" width="1920" height="1440" alt="" loading="lazy" decoding="async">
        </picture>
        <div class="product-intro__lockup">
          <h1 id="product-hero-title">iPhone&nbsp;18&nbsp;Pro</h1>
          <p>Pro further.</p>
        </div>
      </div>
    </section>`;

  const section = host.querySelector('.product-intro');
  const stage = host.querySelector('.product-intro__stage');
  const video = host.querySelector('video');
  const compact = matchMedia('(max-width: 734px) and (orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let requestedProgress = 0;
  let renderedProgress = -1;
  let animationFrame = 0;
  let viewportOffset = 48;
  let inRange = true;
  let canShowFilm = false;

  const clamp = n => Math.max(0, Math.min(1, n));
  function ease(start, end, value) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  // The hardware movie has a keyframe at least every four frames. Submit one
  // seek at a time, always heading for the latest scroll position.
  function seekFilm() {
    if (reduced.matches || !video.duration || video.seeking) return;
    const lastFrame = Math.max(0, Math.round(video.duration * 30) - 1);
    const wanted = Math.round((1 - requestedProgress) * lastFrame) / 30;
    if (Math.abs(video.currentTime - wanted) > 1 / 65) {
      try { video.currentTime = wanted; } catch { /* The poster is already visible. */ }
    } else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      canShowFilm = true;
      video.classList.toggle('is-ready', requestedProgress > 0);
    }
  }

  function render() {
    animationFrame = 0;
    if (!inRange || reduced.matches) return;
    const travel = section.offsetHeight - stage.offsetHeight;
    const progress = travel > 0 ? clamp((viewportOffset - section.getBoundingClientRect().top) / travel) : 0;
    if (Math.abs(progress - renderedProgress) < .0001) return;
    renderedProgress = progress;
    const zoom = ease(0, .85, progress);
    const lens = ease(.55, .89, progress);
    const copyExit = ease(.18, .57, progress);
    stage.style.setProperty('--hardware-scale', (1 + .65 * zoom).toFixed(4));
    stage.style.setProperty('--hardware-opacity', (1 - ease(.49, .76, progress)).toFixed(4));
    stage.style.setProperty('--hardware-x', (zoom * (compact.matches ? 1 : 11)).toFixed(3) + '%');
    stage.style.setProperty('--hardware-y', (zoom * (compact.matches ? 7 : 2)).toFixed(3) + '%');
    stage.style.setProperty('--lens-opacity', lens.toFixed(4));
    stage.style.setProperty('--lens-scale', (1.12 - .12 * ease(.54, 1, progress)).toFixed(4));
    stage.style.setProperty('--lockup-opacity', (1 - copyExit).toFixed(4));
    stage.style.setProperty('--lockup-y', (-32 * copyExit).toFixed(2) + 'px');
    requestedProgress = ease(0, .73, progress);
    if (canShowFilm) video.classList.toggle('is-ready', requestedProgress > 0);
    seekFilm();
  }
  function scheduleRender() {
    if (!animationFrame && inRange && !reduced.matches) animationFrame = requestAnimationFrame(render);
  }
  function measure() {
    viewportOffset = Number.parseFloat(getComputedStyle(stage).top) || 0;
    renderedProgress = -1;
    scheduleRender();
  }
  function setSource() {
    video.classList.remove('is-ready');
    canShowFilm = false;
    if (reduced.matches) {
      video.removeAttribute('src');
      video.load();
      stage.removeAttribute('style');
    } else {
      video.preload = 'auto';
      video.src = media + (compact.matches ? 'pro-small.mp4' : 'pro-wide.mp4');
    }
    measure();
  }
  video.addEventListener('loadeddata', seekFilm);
  video.addEventListener('seeked', seekFilm);
  video.addEventListener('error', () => video.classList.remove('is-ready'));
  compact.addEventListener('change', setSource);
  reduced.addEventListener('change', setSource);
  window.addEventListener('scroll', scheduleRender, {passive: true});
  window.addEventListener('resize', measure, {passive: true});
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(entries => {
    inRange = entries[0].isIntersecting;
    if (inRange) measure();
  }, {rootMargin: '150px 0px'}).observe(section);
  setSource();
})();
