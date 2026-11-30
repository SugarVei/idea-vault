import './hud.css';

const shapes = {
  cinema: '<path d="M3 9h18v10.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5ZM3 9l-.6-4.1L20 2.3l.6 4.1L3 9Zm3.2-4.7L9 7.9m2-4.3 2.8 3.6m2-4.3 2.7 3.4"/><path d="m10 12 5 3-5 3z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  hand: '<path d="M8.2 12V6.6a1.5 1.5 0 0 1 3 0v4.1-6.2a1.5 1.5 0 0 1 3 0v6.1-4.7a1.5 1.5 0 0 1 3 0v5.4-3.5a1.45 1.45 0 0 1 2.9 0v6.6c0 4.1-2.6 7-6.7 7-2.8 0-4.7-1.3-6.2-3.5L3.9 13a1.6 1.6 0 0 1 2.5-1.9l1.8 1.8Z"/>',
  wind: '<path d="M3 9h11.2a3 3 0 1 0-2.9-3.9M2 13h16.1a2.9 2.9 0 1 1-2.9 3.7M6 17h4.2a2.3 2.3 0 1 1-2.3 2.9"/>',
  cloud: '<path d="M7 18.5a4.6 4.6 0 0 1-.6-9.1A6 6 0 0 1 18 10.6a4 4 0 0 1-.2 7.9H7Z"/><path d="M18.4 4.6V2m1.7 4 1.8-1.6"/>',
  fog: '<path d="M2 8c3.8-3 6.3 3 10 0s6.1 2.8 10 0M2 12.7c3.8-3 6.3 3 10 0s6.1 2.8 10 0M2 17.4c3.8-3 6.3 3 10 0s6.1 2.8 10 0"/>',
  glass: '<rect x="3.1" y="3.1" width="17.8" height="17.8" rx="2.7"/><path d="m6.7 12.7 6-6m-6.9 11 5.8-5.8m1.5-1.5L16 7.5"/>',
  sound: '<path d="m11 5-5 4H3v6h3l5 4V5Zm3.5 3.3a5.3 5.3 0 0 1 0 7.4M17.2 5.2a9.5 9.5 0 0 1 0 13.6"/>',
  mute: '<path d="m11 5-5 4H3v6h3l5 4V5Zm4 4 6 6m0-6-6 6"/>',
  fullscreen: '<path d="M3.5 9V3.5H9m6 0h5.5V9m0 6v5.5H15m-6 0H3.5V15"/>',
  restore: '<path d="M3.5 9H9V3.5m6 0V9h5.5m0 6H15v5.5m-6 0V15H3.5"/>',
  eye: '<path d="M2 12s3.5-6.7 10-6.7S22 12 22 12s-3.5 6.7-10 6.7S2 12 2 12Z"/><circle cx="12" cy="12" r="2.7"/>',
  hide: '<path d="M3 3 21 21M9.8 5.5c.7-.2 1.4-.3 2.2-.3 6.5 0 10 6.8 10 6.8a19.4 19.4 0 0 1-3.3 4.1M6.1 6.8A18.8 18.8 0 0 0 2 12s3.5 6.7 10 6.7c1.8 0 3.5-.5 4.9-1.3"/>',
  play: '<path d="m8.2 5.2 9.2 6.8-9.2 6.8Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8.5 6v12m7-12v12" stroke-width="3.3"/>',
};

const weatherTools = [
  ['hand', 'Hand', 'Drag to orbit. Hold a cloud for rain, shake it for lightning, or move the sun.'],
  ['wind', 'Wind brush', 'Drag across the landscape to draw wind.'],
  ['cloud', 'Rain cloud', 'Hold or drag to make rain. In winter, paint snow.'],
  ['fog', 'Fog brush', 'Brush across the landscape to lay down mist.'],
  ['glass', 'Glass', 'Drag to wipe a clear trail through the misted glass.'],
];
const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
const seasonSymbols = ['✿', '☀', '❧', '❄'];

function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + shapes[name] + '</svg>';
}

function button(name, label, extra = '') {
  return '<button type="button" aria-label="' + label + '" title="' + label + '" ' + extra + '>' + icon(name) + '</button>';
}

export function createHUD(state, handlers) {
  const hud = document.createElement('div');
  hud.className = 'wg-hud';
  hud.innerHTML = `
    <button class="wg-wordmark" type="button" title="Reset view" aria-label="Reset view">Weatherglass</button>
    <div class="wg-actions wg-panel" role="group" aria-label="Display controls">
      ${button('cinema', 'Cinematic tour', 'data-control="cinema"')}
      ${button('mute', 'Turn ambient sound on', 'data-control="sound"')}
      ${button('fullscreen', 'Enter fullscreen', 'data-control="fullscreen"')}
      ${button('hide', 'Hide controls', 'data-control="hidden"')}
    </div>
    <section class="wg-clock wg-panel" aria-label="Time of day">
      <div class="wg-clock-row">${button('play', 'Play day cycle', 'data-control="play"')}<output class="wg-time">15:14</output></div>
      <div class="wg-timeline">
        <svg viewBox="0 0 124 27" preserveAspectRatio="none" aria-hidden="true">
          <path class="wg-horizon" d="M2 17h120"/>
          <path class="wg-day-arc" d="M2 23 Q32 25 44 13 T64 5 T84 13 T122 23"/>
          <path class="wg-ticks" d="M2 20v2m10-2v2m10-2v2m10-2v3m10-3v2m10-2v2m10-2v3m10-3v2m10-2v2m10-2v3m10-3v2m10-2v2m10-2v2"/>
          <g class="wg-sun"><circle r="3.8"/><path d="M0-6v-2m0 14v2m6-8h2M-6 0h-2m12.4-4.4 1.4-1.4m-10.2 1.4-1.4-1.4m10.2 10.2 1.4 1.4m-10.2-1.4-1.4 1.4"/></g>
        </svg>
        <input type="range" class="wg-hour-input" aria-label="Time of day" min="0" max="1439" step="1" />
      </div>
    </section>
    <div class="wg-tool-group">
      <div class="wg-hint" role="status" aria-live="polite"></div>
      <div class="wg-tools wg-panel" role="group" aria-label="Weather tools">
        ${weatherTools.map(([key,label,tip]) => button(key, label, 'data-tool="' + key + '" aria-description="' + tip + '"')).join('')}
      </div>
    </div>
    <section class="wg-weather wg-panel" aria-label="Weather and season">
      <output class="wg-temp">18°</output><output class="wg-condition">sunny</output>
      <div class="wg-wheel" role="group" aria-label="Select season">
        <div class="wg-wheel-face"></div>
        ${seasons.map((name,i) => '<button type="button" class="wg-season-marker" data-season="' + i + '" aria-label="' + name + '" title="' + name + '"><span aria-hidden="true">' + seasonSymbols[i] + '</span></button>').join('')}
        <button type="button" class="wg-wheel-label" aria-label="Next season" title="Next season">Spring</button>
        <div class="wg-wheel-knob" aria-hidden="true"></div>
      </div>
    </section>`;
  document.body.append(hud);

  const find = selector => hud.querySelector(selector);
  const hintNode = find('.wg-hint');
  const clock = find('.wg-time');
  const hourInput = find('.wg-hour-input');
  const sun = find('.wg-sun');
  const temperature = find('.wg-temp');
  const condition = find('.wg-condition');
  const wheel = find('.wg-wheel');
  const wheelLabel = find('.wg-wheel-label');
  const seasonButtons = [...hud.querySelectorAll('[data-season]')];
  const toolButtons = [...hud.querySelectorAll('[data-tool]')];
  const controls = Object.fromEntries([...hud.querySelectorAll('[data-control]')].map(btn => [btn.dataset.control, btn]));
  let hintTimer;
  let lastMinute = -1;
  let lastTool;
  let lastSeason;

  function hint(message) {
    clearTimeout(hintTimer);
    hintNode.textContent = message;
    hintNode.classList.toggle('is-visible', Boolean(message));
    if (message) hintTimer = setTimeout(() => hintNode.classList.remove('is-visible'), 3000);
  }

  for (const [i,btn] of toolButtons.entries()) {
    const [key, label, tip] = weatherTools[i];
    btn.title = label + ' · ' + tip;
    btn.addEventListener('click', () => { handlers.setTool(key); hint(tip); });
  }
  controls.sound.addEventListener('click', () => handlers.toggleSound());
  controls.cinema.addEventListener('click', () => handlers.toggleTour());
  controls.fullscreen.addEventListener('click', () => handlers.toggleFullscreen());
  controls.hidden.addEventListener('click', () => handlers.toggleHidden());
  controls.play.addEventListener('click', () => handlers.togglePlay());
  find('.wg-wordmark').addEventListener('click', () => handlers.resetView());
  hourInput.addEventListener('input', () => handlers.setHour(Number(hourInput.value) / 60));
  wheelLabel.addEventListener('click', () => handlers.setSeason((state.season + 1) % 4));
  seasonButtons.forEach((btn,i) => btn.addEventListener('click', () => handlers.setSeason(i)));

  let startPoint;
  let dragged = false;
  function positionSeason(event) {
    const rect = wheel.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const degrees = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    const index = Math.floor(degrees / 90);
    if (Math.hypot(dx,dy) > rect.width * .16 && index !== state.season) handlers.setSeason(index);
  }
  wheel.addEventListener('pointerdown', event => {
    if (event.button !== 0 || startPoint) return;
    startPoint = { x: event.clientX, y: event.clientY, id: event.pointerId };
    dragged = false;
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerId !== startPoint?.id) return;
    if (Math.hypot(event.clientX - startPoint.x, event.clientY - startPoint.y) > 4 && !dragged) {
      dragged = true;
      wheel.setPointerCapture(event.pointerId);
    }
    if (dragged) positionSeason(event);
  });
  function endDrag(event) {
    if (event.pointerId !== startPoint?.id) return;
    if (wheel.hasPointerCapture(event.pointerId)) wheel.releasePointerCapture(event.pointerId);
    startPoint = undefined;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  wheel.addEventListener('click', event => {
    if (dragged && event.detail !== 0) { event.stopPropagation(); dragged = false; }
  }, true);

  function updateControl(btn, active, offIcon, onIcon, offLabel, onLabel) {
    const value = String(Boolean(active));
    if (btn.getAttribute('aria-pressed') === value) return;
    btn.setAttribute('aria-pressed', value);
    btn.title = active ? onLabel : offLabel;
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = icon(active ? onIcon : offIcon);
  }

  function render() {
    hud.classList.toggle('wg-hidden', state.hidden);
    updateControl(controls.cinema, state.touring, 'cinema', 'stop', 'Cinematic tour', 'End cinematic tour');
    updateControl(controls.sound, state.sound, 'mute', 'sound', 'Turn ambient sound on', 'Mute ambient sound');
    updateControl(controls.play, state.playing, 'play', 'pause', 'Play day cycle', 'Pause day cycle');
    updateControl(controls.fullscreen, state.fullscreen, 'fullscreen', 'restore', 'Enter fullscreen', 'Exit fullscreen');
    updateControl(controls.hidden, state.hidden, 'hide', 'eye', 'Hide controls', 'Show controls');
    if (lastTool !== state.tool) {
      toolButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tool === state.tool)));
      lastTool = state.tool;
    }
    if (lastSeason !== state.season) {
      wheelLabel.textContent = seasons[state.season];
      wheel.style.setProperty('--season-angle', (35 + state.season * 90) + 'deg');
      seasonButtons.forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === state.season)));
      lastSeason = state.season;
    }
    const minute = Math.floor(((state.hour % 24 + 24) % 24) * 60 + 0.00001) % 1440;
    if (lastMinute !== minute) {
      const time = String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0');
      clock.textContent = time;
      hourInput.value = String(minute);
      hourInput.setAttribute('aria-valuetext', time);
      hourInput.title = 'Drag to change the time · ' + time;
      const fraction = minute / 1440;
      const x = 3 + fraction * 118;
      const y = 24 - 19 * Math.pow(Math.max(0, Math.sin(Math.PI * fraction)), 4);
      sun.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      lastMinute = minute;
    }
    const night = state.hour < 6 || state.hour >= 19.5;
    const weather = state.snow > .28 ? 'snowy' : state.rain > .2 ? 'rainy' : state.fog > .14 ? 'misty' : state.wind > .36 ? 'windy' : night ? 'clear' : 'sunny';
    const degrees = Math.round([16, 26, 12, -1][state.season] + 2.2 * Math.cos((state.hour - 15) * Math.PI / 12) - 4 * (state.rain || 0) - 2 * (state.snow || 0)) + '°';
    if (condition.textContent !== weather) condition.textContent = weather;
    if (temperature.textContent !== degrees) temperature.textContent = degrees;
  }
  render();
  return { render, hint };
}
