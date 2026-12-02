(() => {
  const root = document.getElementById('specimens');
  if (!root) return;

  const palette = {
    Brand: [
      ['Apple Blue', '#0071e3', 'A vivid fill for Buy and Learn More buttons. It draws attention to the purchase action on a monochrome page.'],
    ],
    Accent: [
      ['Electric Link', '#2997ff', 'On a dark product canvas, this brighter blue marks inline links to feature details and local section navigation.'],
      ['Cobalt Link', '#0066cc', 'Link text for white comparison panels and light utility areas.'],
      ['Optical Yellow', '#ffd500', 'A small highlight for camera measurements and specifications.'],
    ],
    Neutrals: [
      ['Obsidian', '#000000', 'The black ground behind product photography, feature tiles, and controls.'],
      ['Graphite', '#0e0e0e', 'A near-black surface for raised controls and local navigation.'],
      ['Carbon', 'linear-gradient(#1d1d1f, #000000 288px)', 'A charcoal fade for information bands and comparison surfaces.'],
      ['Steel', '#333336', 'Quiet outlines around cards and dark translucent controls.'],
      ['Slate', '#6e6e73', 'Secondary rules, field outlines, and lower-emphasis interface text.'],
      ['Ash', '#86868b', 'Supporting descriptions, inactive states, and small metadata.'],
      ['Porcelain', '#f5f5f7', 'Light text on dark scenes and an alternate pale background.'],
      ['White', '#ffffff', 'Bright comparison panels, high-contrast lettering, and icons.'],
    ],
    Semantic: [
      ['Copper New', '#b64400', 'A warm accent for release labels and small New markers.'],
    ],
  };

  const display = 'SF Pro Display';
  const body = 'SF Pro Text';
  const scale = [
    ['display-xl', 96, 600, 1.04, -.015, display],
    ['display', 80, 600, 1.05, -.015, display],
    ['48px', 48, 600, 1, -.003, display],
    ['44px', 44, 400, 1, -.003, body],
    ['hero-product-name', 32, 600, 1.13, .004, display],
    ['feature-stat', 28, 600, 1, .007, display],
    ['26px', 26, 600, 1.47, -.015, body],
    ['21px', 21, 600, 1.38, .011, display],
    ['20px', 20, 400, 1.47, -.019, body],
    ['product-label', 19, 600, 1.21, .012, display],
    ['17px', 17, 400, 1.47, -.022, body],
    ['17px', 17, 400, 1.47, 0, body],
    ['17px', 17, 600, 1.47, -.022, body],
    ['section-nav', 17, 500, 1.47, -.022, body],
    ['body', 14, 400, 1.29, -.016, body],
    ['body-strong', 14, 600, 1.29, -.016, body],
    ['utility-nav', 12, 400, 1.33, -.01, body],
  ];
  const fonts = [
    ['Body', body, '400, 500, 600', '12–44px · 6 values', '1–1.47 · 7 values', '-0.264–-0.132px · 6 values', 'Used for menus, purchase buttons, specifications, and longer passages. Slightly tightened tracking keeps the interface compact alongside the product photography.'],
    ['Caption', display, '500, 600', '19–96px · 9 values', '1–1.38 · 10 values', '-1.44–0.228px · 9 values', 'Used for product names, section titles, and feature numbers. The two largest sizes pair a semibold weight with tighter tracking to keep the headline visually cohesive.'],
  ];
  const spacing = [['Density', 'comfortable'], ['Section gap', '24px'], ['Card padding', '16px'], ['Element gap', '4px']];
  const radii = [['links', '10px'], ['navigation', '20px'], ['cards', '28px'], ['images', '28px'], ['compactButtons', '36px'], ['buttons', '170px'], ['inputs', '980px']];
  const guidelines = {
    Do: [
      'Set edge-to-edge product images and feature tiles against Obsidian (#000000).',
      'Pair Porcelain (#f5f5f7) headlines with Ash (#86868b) supporting text on dark backgrounds.',
      'For a hero heading, set SF Pro Display to 80px, weight 600, with an 84px line height and −1.2px tracking.',
      'Give media, comparison panels, and feature tiles a 28px corner radius.',
      'Use Apple Blue (#0071e3) for the filled Buy and Learn More actions.',
      'Use Electric Link (#2997ff) on dark surfaces and Cobalt Link (#0066cc) on white.',
      'Set global navigation to 44px high and give the local product bar a 20px radius.',
    ],
    "Don’t": [
      'Avoid drop shadows on product imagery and comparison cards. The 28px corners define their edges.',
      'Keep Apple Blue off section backgrounds and feature-card surfaces.',
      'Avoid square purchase buttons and feature-tile corners smaller than 28px.',
    ],
  };

  const paths = {
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    cross: '<path d="m18 6-12 12M6 6l12 12"/>',
  };
  const icon = (name) => `<svg class="sp-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  const copyIcon = () => `<span class="sp-copy-icon">${icon('copy')}</span>`;
  const group = (title, content) => `<div class="sp-group"><h3>${title}</h3>${content}</div>`;
  const section = (title, content) => `<section class="sp-section"><h2>${title}</h2>${content}</section>`;
  const swatch = ([name, value, description]) => {
    const gradient = value.startsWith('linear-gradient');
    const light = ['Optical Yellow', 'Porcelain', 'White'].includes(name);
    return `<button class="sp-swatch" type="button" data-copy="${value}" aria-label="Copy ${name}, ${value}">
      <span class="sp-color" style="background:${value}"><span class="sp-copy-badge${light ? ' sp-badge-dark' : ''}">${icon('copy')}<span>Copy</span></span></span>
      <span class="sp-swatch-name">${name}</span><span class="sp-value">${gradient ? 'Gradient' : value}</span>
      <span class="sp-description">${description}</span></button>`;
  };
  const colors = Object.entries(palette).map(([name, entries]) => group(name, `<div class="sp-swatches">${entries.map(swatch).join('')}</div>`)).join('');

  const samples = scale.map(([name, size, weight, lineHeight, tracking, family], i) =>
    `<div class="sp-type-row"${i >= 8 ? ' hidden' : ''}>
      <div class="sp-type-meta"><span>${name}</span><span>${size}px · ${weight} · ${lineHeight}</span></div>
      <button class="sp-phrase" type="button" title='Click to copy "${family}"' data-copy="${family}" style="font-family:'${family}',sans-serif;font-size:${Math.min(size, 56)}px;font-weight:${weight};line-height:${lineHeight};letter-spacing:${tracking}em">The quick brown fox jumps</button>
    </div>`).join('');
  const typeScale = `<div class="sp-group"><div class="sp-type-caption"><h3>Type Scale</h3><span>Minor Third (1.2) from 16px base</span></div>
    <div class="sp-panel"><div id="sp-type-steps">${samples}</div><button class="sp-expand" type="button" aria-expanded="false" aria-controls="sp-type-steps">Show all 17 steps</button></div></div>`;
  const labels = ['Weight', 'Sizes', 'Line height', 'Letter spacing', 'Fallback'];
  const fontCards = fonts.map(([role, name, weight, sizes, heights, tracking, description]) => {
    const values = [weight, sizes, heights, tracking, 'Inter'];
    return `<article class="sp-font"><span class="sp-font-role">${role}</span>
      <button class="sp-font-name" style="font-family:'${name}',sans-serif" type="button" data-copy="${name}" title='Click to copy "${name}"'>${name}${copyIcon()}</button>
      <dl class="sp-measures">${labels.map((label, i) => `<div><dt>${label}</dt><dd>${values[i]}</dd></div>`).join('')}</dl>
      <p class="sp-font-note">${description}</p></article>`;
  }).join('');

  function measureTable(entries, radius = false) {
    const rows = entries.map(([label, value]) => {
      let preview = '';
      if (radius) preview = `<div class="sp-corner"><i style="border-radius:${value}"></i></div>`;
      else if (label !== 'Density') preview = `<div class="sp-bar" style="width:${value}"></div>`;
      return `<tr><td>${label}</td><td><button class="sp-token" type="button" data-copy="${value}" title="Click to copy">${value}${copyIcon()}</button></td><td aria-hidden="true">${preview}</td></tr>`;
    }).join('');
    return `<div class="sp-panel"><table class="sp-table${radius ? ' sp-radii' : ''}"><thead><tr><th scope="col">${radius ? 'Element' : 'Purpose'}</th><th scope="col">Value</th><th scope="col">Preview</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const ruleLists = Object.entries(guidelines).map(([label, rules]) => group(label, `<ul class="sp-rules ${label === 'Do' ? 'sp-do' : 'sp-avoid'}">${rules.map(rule => `<li>${icon(label === 'Do' ? 'check' : 'cross')}<span>${rule}</span></li>`).join('')}</ul>`)).join('');
  root.innerHTML = [
    section('Color Palette', colors),
    section('Typography', typeScale + group('Fonts', `<div class="sp-panel">${fontCards}</div>`)),
    section('Spacing &amp; Shape', group('Spacing', measureTable(spacing)) + group('Border Radius', measureTable(radii, true)) + group('Shadows', '<div class="sp-shadows"><div>Shadow 1</div><div>Shadow 2</div></div>')),
    section('Guidelines', ruleLists),
    '<span class="sp-status" role="status" aria-live="polite"></span>',
  ].join('');

  const status = root.querySelector('.sp-status');
  let feedbackTimer;
  let lastCopy;
  function clearFeedback() {
    if (lastCopy) {
      lastCopy.classList.remove('sp-copied');
      const badge = lastCopy.querySelector('.sp-copy-badge');
      if (badge) badge.innerHTML = icon('copy') + '<span>Copy</span>';
      const image = lastCopy.querySelector('.sp-copy-icon');
      if (image) image.innerHTML = icon('copy');
    }
    status.textContent = '';
  }

  async function copy(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return;
      } catch { /* Some browsers expose the API while denying write permission. */ }
    }
    const input = document.createElement('textarea');
    input.value = value;
    input.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(input);
    const focused = document.activeElement;
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    if (!ok) throw new Error('Clipboard unavailable');
  }

  root.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.classList.contains('sp-expand')) {
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      root.querySelectorAll('.sp-type-row').forEach((row, i) => { row.hidden = i >= 8 && !expanded; });
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = expanded ? 'Show less' : 'Show all 17 steps';
      return;
    }
    const value = button.dataset.copy;
    if (!value) return;
    clearTimeout(feedbackTimer);
    clearFeedback();
    try {
      await copy(value);
      lastCopy = button;
      button.classList.add('sp-copied');
      const badge = button.querySelector('.sp-copy-badge');
      if (badge) badge.innerHTML = icon('check') + '<span>Copied</span>';
      const image = button.querySelector('.sp-copy-icon');
      if (image) image.innerHTML = icon('check');
      status.textContent = `Copied ${value}`;
    } catch {
      status.textContent = `Copy unavailable: ${value}`;
    }
    feedbackTimer = setTimeout(clearFeedback, 1700);
  });
})();
