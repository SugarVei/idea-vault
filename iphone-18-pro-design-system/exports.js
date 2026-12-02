(() => {
  'use strict';

  const root = document.getElementById('exports');
  if (!root) return;

  const formats = {
    design: {label: 'DESIGN.md', file: 'DESIGN.md', type: 'text/markdown'},
    tailwind: {label: 'Tailwind v4', file: 'theme.css', type: 'text/css'},
    css: {label: 'CSS Variables', file: 'variables.css', type: 'text/css'},
    tokens: {label: 'Design Tokens', file: 'tokens.json', type: 'application/json'}
  };
  const colors = [
    ['Obsidian', '#000000', 'Product stage, gallery and feature tiles'],
    ['Graphite', '#0e0e0e', 'Navigation and raised controls'],
    ['Carbon', '#1d1d1f', 'Content panels and dark foregrounds'],
    ['Steel', '#333336', 'Dark dividers and control fills'],
    ['Slate', '#6e6e73', 'Secondary outlines and input borders'],
    ['Ash', '#86868b', 'Supporting text and inactive controls'],
    ['Porcelain', '#f5f5f7', 'Light text on the product stage'],
    ['White', '#ffffff', 'Light comparison surfaces and icons'],
    ['Apple Blue', '#0071e3', 'Primary purchase actions'],
    ['Electric Link', '#2997ff', 'Links on dark surfaces'],
    ['Cobalt Link', '#0066cc', 'Links on light surfaces'],
    ['Copper New', '#b64400', 'Release status'],
    ['Optical Yellow', '#ffd500', 'Camera specifications']
  ];
  const slug = value => value.toLowerCase().replaceAll(' ', '-');
  const gradient = 'linear-gradient(#1d1d1f, #000000 288px)';
  const fonts = ['SF Pro Text', 'SF Pro Display'];
  const fontStack = family => `'${family}', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  // Each role specifies family, weight, size, line height and tracking.
  const typeRoles = [
    ['utility-nav', 0, 400, 12, 1.33, -0.12],
    ['body', 0, 400, 14, 1.29, -0.224],
    ['body-strong', 0, 600, 14, 1.29, -0.224],
    ['section-nav', 0, 500, 17, 1.47, -0.374],
    ['product-label', 1, 600, 19, 1.21, 0.228],
    ['feature-stat', 1, 600, 28, 1, 0.196],
    ['hero-product-name', 1, 600, 32, 1.13, 0.128],
    ['display', 1, 600, 80, 1.05, -1.2],
    ['display-xl', 1, 600, 96, 1.04, -1.44]
  ];
  // The JSON scale retains every measurement, including different styles at the same size.
  const measuredType = [
    ['xs', 0, 12, 400, 1, -.01], ['xs-2', 0, 12, 400, 1.33, -.01], ['xs-3', 0, 12, 600, 1.33, -.01],
    ['sm', 0, 14, 500, 1.43, -.016], ['sm-2', 0, 14, 400, 1.43, -.016], ['sm-3', 0, 14, 600, 1.43, -.016],
    ['sm-4', 0, 14, 600, 1.29, -.016], ['sm-5', 0, 14, 400, 1.29, -.016],
    ['lg', 0, 17, 400, 1.47, -.022], ['lg-2', 0, 17, 600, 1.24, -.022], ['lg-3', 0, 17, 400, 1.47, 0],
    ['lg-4', 0, 17, 500, 1.47, -.022], ['lg-5', 0, 17, 400, 1.18, -.022], ['lg-6', 0, 17, 400, 1.24, -.022],
    ['lg-7', 0, 17, 600, 1.47, -.022], ['lg-8', 0, 17, 400, 1, 0], ['lg-9', 1, 19, 600, 1.21, .012], ['lg-10', 1, 19, 500, 1.21, .012],
    ['xl', 0, 20, 400, 1.47, -.019], ['xl-2', 0, 20, 600, 1.47, -.019], ['xl-3', 1, 21, 600, 1.38, .011],
    ['xl-4', 1, 21, 600, 1, .011], ['xl-5', 1, 21, 600, 1.19, .011],
    ['2xl', 0, 26, 600, 1.47, -.015], ['2xl-2', 1, 28, 600, 1.14, .007], ['2xl-3', 1, 28, 600, 1, .007],
    ['3xl', 1, 32, 600, 1.13, .004], ['4xl', 1, 40, 600, 1, 0], ['4xl-2', 0, 44, 400, 1, -.003],
    ['5xl', 1, 48, 600, 1, -.003], ['5xl-2', 1, 48, 600, 1.08, -.003], ['5xl-3', 1, 56, 600, 1.07, -.005],
    ['5xl-4', 1, 80, 600, 1.05, -.015], ['5xl-5', 1, 96, 600, 1.04, -.015]
  ];
  const spaces = [4, 6, 7, 8, 10, 12, 14, 16, 20, 24, 28, 32, 48, 90, 144, 210];
  const layout = {'section-gap': 24, 'card-padding': 16, 'element-gap': 4};
  const radiusScale = {md: 4, lg: 10, '2xl': 20, '3xl': 28, '3xl-2': 32, '3xl-3': 36, full: 120, 'full-2': 170, 'full-3': 980, 'full-4': 999, 'full-5': 9999};
  const radii = {cards: 28, links: 10, pills: 9999, images: 28, inputs: 980, buttons: 170, navigation: 20, compactbuttons: 36};
  const shadows = {subtle: 'rgb(40, 40, 40) 0px 0px 0px 1px', 'subtle-2': 'rgb(110, 110, 115) 0px 0px 0px 1px'};
  const surfaces = {'obsidian-stage': '#000000', 'graphite-chrome': '#0e0e0e', 'carbon-panel': '#1d1d1f', 'white-comparison': '#ffffff'};
  const components = [
    ['Global utility navigation', 'A 44px black bar carries SF Pro Text labels at 12px, weight 400, with −0.12px tracking. Labels use 80% white and icons use #cccccc. The expanded surface is #161617 with a 20px radius.'],
    ['Upgrade announcement strip', 'Pair Carbon with Porcelain body text. Use 14px regular type, a 20px line height, −0.224px tracking and Electric Link for the inline action.'],
    ['Product section navigation', 'Outline the Graphite bar with a 1px #282828 border and 20px corners. Set the title in 19px semibold Display and the links in 17px medium Text with a 25px line height and −0.374px tracking.'],
    ['Blue purchase pill', 'Use white 12px regular type above Apple Blue. Pair a 16px line height and −0.12px tracking with 7px vertical and 14px horizontal padding. The radius is 170px.'],
    ['Dark pricing capsule', 'Place the financing line beside the purchase action. Its background is rgba(66,66,69,0.72), the label is 80% white and the radius is 36px.'],
    ['Outlined explore pill', 'Use a 1px Slate border and fully transparent fill with a 9999px radius. The Porcelain label uses 12px regular Text, 16px line height and −0.12px tracking.'],
    ['Hero product stage', 'Center the hardware on Obsidian. Set the product name at 32px/36px and the headline at 80px/84px. Both use semibold Display. Tighten headline tracking to −1.2px and put pricing at the lower edge.'],
    ['Highlights media frame', 'Clip media to 28px corners. Overlay Porcelain Display lettering and hold playback controls inside a translucent Steel pill.'],
    ['Feature metric tile', 'On a black 28px-radius tile, center a hardware detail, a Porcelain 28px semibold figure with a 28px line height and 0.196px tracking, and Ash supporting text.'],
    ['Upgrade comparison panel', 'Place a grid of black 28px-radius tiles on a Carbon panel with matching corners. Use 40px or larger Porcelain Display type for the heading and Ash for supporting text.'],
    ['Device selector input', 'Pair a 4% white fill with Porcelain text, a 1px Slate border and a 980px radius. Allow 24px left padding and 45px right padding. Focus uses a 1px Apple Blue outline offset by 1px.'],
    ['New release marker', 'Set the text-only marker in 12px semibold Copper New. Give it a 16px line height and −0.12px tracking.'],
    ['Pale comparison card', 'Use Carbon type and Cobalt links on a white surface. Give the card 16px padding and 28px corners.']
  ];
  const guidelines = [
    'Let the product fill a black stage and leave sufficient space around its silhouette.',
    'Use Porcelain for prominent type and Ash for details on dark backgrounds.',
    'Set display type with tight tracking, then return to the text family for controls.',
    'Carry a 28px corner radius across feature tiles, comparison cards and media.',
    'Keep filled blue controls for purchase and discovery actions.',
    'Adjust the link blue to suit its light or dark background.',
    'Use thin borders and tonal changes to define overlapping surfaces.'
  ];

  const pixels = value => `${value}px`;
  const colorProps = colors.map(([name, value]) => [`color-${slug(name)}`, value]);
  const fontProps = fonts.map(name => [`font-${slug(name)}`, fontStack(name)]);
  function properties(object, prefix, transform = value => value) {
    return Object.entries(object).map(([name, value]) => [prefix + name, transform(value)]);
  }
  function cssText(tailwind, full) {
    const themeColors = [...colorProps];
    if (!tailwind) themeColors.splice(3, 0, ['gradient-carbon', gradient]);
    const sections = [['Colors', themeColors], ['Font families', fontProps]];
    if (full) {
      sections.push(['Type scale', typeRoles.flatMap(([role,,, size, line, tracking]) =>
        [[`text-${role}`, pixels(size)], [`leading-${role}`, line], [`tracking-${role}`, pixels(tracking)]])]);
      if (!tailwind) sections.push(['Font weights', properties({regular: 400, medium: 500, semibold: 600}, 'font-weight-')]);
      sections.push(['Spacing', spaces.map(n => [`spacing-${n}`, pixels(n)])]);
      if (!tailwind) sections.push(['Layout', properties(layout, '', pixels)]);
      sections.push(['Border radius', properties(radiusScale, 'radius-', pixels)]);
      if (!tailwind) sections.push(['Named radii', properties(radii, 'radius-', pixels)]);
      sections.push(['Shadows', properties(shadows, 'shadow-')]);
      if (!tailwind) sections.push(['Surfaces', properties(surfaces, 'surface-')]);
    }
    return (tailwind ? '@theme' : ':root') + ' {\n' + sections.map(([name, rows]) =>
      '  /* ' + name + ' */\n' + rows.map(([key, value]) => `  --${key}: ${value};`).join('\n')
    ).join('\n\n') + '\n}';
  }

  const token = (type, value, description) => ({$value: value, $type: type, $description: description});
  function jsonText(full) {
    const group = (object, convert) => Object.fromEntries(Object.entries(object).map(([k, v]) => [k, convert(v, k)]));
    const data = {
      color: Object.fromEntries(colors.map(([name, value, use]) => [slug(name), token('color', value, use)])),
      font: Object.fromEntries(fonts.map((f, i) => [slug(f), token('fontFamily', f, i ? 'Headlines, product titles and prominent figures' : 'Interface labels, controls and body text')]))
    };
    if (full) {
      data.typography = Object.fromEntries(measuredType.map(([name, family, size, weight, line, tracking]) =>
        [name, token('typography', {fontFamily: fonts[family], fontSize: pixels(size), fontWeight: weight, lineHeight: line, letterSpacing: tracking + 'em'}, `${fonts[family]} · ${pixels(size)} · ${weight}`)]));
      data.spacing = Object.fromEntries(spaces.map(n => [n, token('dimension', pixels(n), `Spacing increment of ${pixels(n)}`)]));
      data.radius = group(radiusScale, (n, key) => token('dimension', pixels(n), `Corner radius for ${key}`));
      data.shadow = group(shadows, (value, key) => token('shadow', value, `Edge treatment for ${key}`));
      data.surface = group(surfaces, (value, key) => token('color', value, `Background for ${key.replaceAll('-', ' ')}`));
    }
    data.$extensions = {'com.refero.extraction': {url: 'https://www.apple.com/iphone-18-pro', siteName: 'Apple', extractedAt: '2026-09-20T21:33:20.234Z', variant: full ? 'extended' : 'compact'}};
    return JSON.stringify(data, null, 2);
  }

  const table = (head, rows) => [head, head.map(() => '---'), ...rows].map(row => '| ' + row.join(' | ') + ' |').join('\n');
  const bullets = values => values.map(v => '- ' + v).join('\n');
  function markdownFonts() {
    const metrics = [
      ['Menus, section links, pricing and body text.', '400, 500, 600', [12,14,17,20,26,44], [1,1.18,1.24,1.29,1.33,1.43,1.47], [-.264,-.224,-.374,-.38,-.26,-.132]],
      ['Product names, large headlines and feature numbers.', '500, 600', [19,21,28,32,40,48,56,80,96], [1,1.04,1.05,1.07,1.08,1.13,1.14,1.19,1.21,1.38], [.228,.231,.196,.128,-.12,-.24,-.84,-1.2,-1.44]]
    ];
    return fonts.map((font, i) => {
      const [use, weights, sizes, heights, tracking] = metrics[i];
      return `### ${font}\n\n${use}\n\n` + bullets([
        'Fallback: Inter', 'Weights: ' + weights, 'Sizes: ' + sizes.map(pixels).join(', '), 'Line heights: ' + heights.join(', '),
        'Tracking by size: ' + sizes.map((size, j) => pixels(size) + ' → ' + pixels(tracking[j])).join(', '), 'OpenType feature: `numr`'
      ]);
    }).join('\n\n');
  }
  function markdown(full) {
    const intro = '# Apple — Style Reference\n> A dark hardware gallery for iPhone 18 Pro. Edge lighting brings the camera and metal finish forward. Keep the surrounding field quiet, with porcelain lettering for product details and a small blue purchase control.';
    const sections = [intro, '**Theme:** dark'];
    if (full) sections.push('The palette, typography and dimensions below describe the product page. Each named role connects a visual measurement to its purpose, from compact navigation labels to full-width media frames and product comparisons.',
      'The opening view pairs a close-up of the phone with a large display headline. Later sections move from black to charcoal to introduce feature details. Blue appears on links and purchase controls, while the burgundy finish belongs to the product itself. Rounded media frames contain the photographs. Thin outlines and shifts in surface color provide separation around the compact controls. The comparison view groups individual features in dark tiles, then moves to a white background for the wider product range.');
    sections.push('## ' + (full ? 'Tokens — Colors' : 'Colors') + '\n\n' + table(['Name', 'Value', 'Token', 'Role'], colors.map(([name, value, use]) => [name, '`' + (name === 'Carbon' ? gradient : value) + '`', '`--color-' + slug(name) + '`', use])),
      '## ' + (full ? 'Tokens — Typography' : 'Typography') + '\n\n' + markdownFonts() + '\n\n### Type scale\n\n' + table(['Role', 'Family', 'Weight', 'Size', 'Line height', 'Tracking', ...(full ? ['Token'] : [])], typeRoles.map(([name, f, w, s, l, t]) => [name, fonts[f], w, pixels(s), l, pixels(t), ...(full ? ['`--text-' + name + '`'] : [])])),
      '## ' + (full ? 'Tokens — Spacing & Shapes' : 'Spacing & Layout') + '\n\n**Density:** comfortable\n\n' + bullets(Object.entries(layout).map(([name, n]) => `${name}: ${n}px`)) +
      '\n\n### Spacing scale\n\n' + spaces.map(pixels).join(' · ') + '\n\n### Border radius\n\n' + table(['Element', 'Radius'], Object.entries(radii).map(([name, n]) => [name, pixels(n)])) + '\n\n### Shadows\n\n' + table(['Name', 'Value'], Object.entries(shadows)),
      '## Components\n\n' + components.map(([name, use]) => `### ${name}\n\n${use}`).join('\n\n'),
      "## Do's and Don'ts\n\n" + bullets(guidelines) + '\n\nKeep drop shadows off the media frames. Avoid blue tile backgrounds, bright status badges and rectangular purchase buttons.',
      '## Surfaces\n\n' + table(['Surface', 'Color'], Object.entries(surfaces)),
      '## Elevation\n\nUse a one-pixel edge on the local navigation and compact controls. Put large feature photography directly on the black canvas.',
      '## Imagery\n\nFeature the shape of the hardware against black. Use close crops for lenses, controls and the metal finish. Keep utility icons monochrome except when color carries a technical meaning.',
      '## Layout\n\nStart with the global navigation and announcement, then a product header and a full-width hero. Group technical features in a rounded comparison panel. Introduce white surfaces later for product comparisons.');
    if (full) sections.push('## Agent Prompt Guide\n\n' + bullets(['Frame a single hardware detail against black and pair it with a tightly tracked display headline.', 'Put the primary action beside a translucent pricing capsule.', 'Build comparisons with black tiles and gray supporting text inside a charcoal panel.']));
    sections.push('## Similar Brands\n\nGoogle Store, Samsung, Sony and Tesla feature hardware photography, concise navigation and clear primary controls.');
    if (full) sections.push('## Quick Start\n\n### CSS Custom Properties\n\n```css\n' + cssText(false, true) + '\n```\n\n### Tailwind v4\n\n```css\n' + cssText(true, true) + '\n```');
    return sections.join('\n\n');
  }

  const icons = {
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    spark: '<path d="M12 1v22M1 12h22M4 4l16 16M4 20 20 4M8 2l8 20M2 8l20 8M2 16l20-8M8 22l8-20"/>',
    arrow: '<path d="M5 19 19 5M5 5h14v14"/>'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const paint = (color, value) => `<span class="export-ink-${color}">${escape(value)}</span>`;
  function highlight(source, format) {
    return source.split('\n').map(line => {
      if (format === 'design') {
        if (line.startsWith('#')) return paint('heading', line);
        if (line.startsWith('>')) return paint('quote', line);
        return line.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map(part => {
          if (part.startsWith('**')) return paint('bold', part);
          if (part.startsWith('`')) return paint('literal', part);
          return escape(part);
        }).join('');
      }
      if (format === 'tokens') {
        return line.split(/("(?:\\.|[^"\\])*"(?=:)|"(?:\\.|[^"\\])*"|\b-?[\d.]+\b)/).map((part, i, pieces) => {
          if (part.startsWith('"')) return paint(pieces[i+1]?.startsWith(':') ? 'key' : 'string', part);
          return /^-?[\d.]+$/.test(part) ? paint('literal', part) : escape(part);
        }).join('');
      }
      if (line.trim().startsWith('/*')) return paint('comment', line);
      if (/^(@theme|:root)/.test(line)) return paint(line[0] === '@' ? 'at' : 'selector', line.slice(0, -2)) + ' {';
      const property = line.match(/^(\s*)(--[\w-]+)(: )(.+)(;)$/);
      return property ? property[1] + paint('property', property[2]) + ': ' + paint('literal', property[4]) + ';' : escape(line);
    }).join('\n');
  }

  root.innerHTML = `<div class="export-shell">
    <div class="export-format-scroll"><div class="export-tab-group" role="tablist" aria-label="Export format">${Object.entries(formats).map(([key, {label}]) =>
      `<button type="button" role="tab" class="export-tab" id="export-tab-${key}" data-export-format="${key}" aria-controls="export-code">${label}</button>`).join('')}</div></div>
    <div class="export-toolbar">
      <div class="export-tab-group" role="tablist" aria-label="Export detail">
        <button type="button" role="tab" class="export-tab" data-export-mode="compact" aria-controls="export-code">Compact</button>
        <button type="button" role="tab" class="export-tab" data-export-mode="extended" aria-controls="export-code">Extended</button>
      </div>
      <div class="export-actions"><div class="export-files">
        <button class="export-action export-copy" type="button">${icon('copy')}<span>Copy</span></button>
        <button class="export-action export-download" type="button">${icon('download')}<span></span></button>
      </div><a class="export-connect" href="https://refero.design/mcp" target="_blank" rel="noopener noreferrer">Connect to ${icon('spark')} your AI ${icon('arrow')}</a></div>
    </div>
    <div id="export-code" class="export-code-scroll" role="tabpanel" tabindex="0"><pre class="export-code"><code></code></pre></div>
    <span class="export-status" role="status" aria-live="polite"></span></div>`;

  const code = root.querySelector('code');
  const copy = root.querySelector('.export-copy');
  const download = root.querySelector('.export-download');
  const panel = root.querySelector('#export-code');
  const status = root.querySelector('.export-status');
  let selected = 'design', mode = 'extended', value = '', copiedTimer;
  function markTab(button, active) {
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  }
  function resetCopy() {
    clearTimeout(copiedTimer);
    copy.innerHTML = icon('copy') + '<span>Copy</span>';
    status.textContent = '';
  }
  function render() {
    const format = formats[selected], full = mode === 'extended';
    resetCopy();
    for (const button of root.querySelectorAll('[data-export-format]')) markTab(button, button.dataset.exportFormat === selected);
    for (const button of root.querySelectorAll('[data-export-mode]')) markTab(button, button.dataset.exportMode === mode);
    value = selected === 'design' ? markdown(full) : selected === 'tokens' ? jsonText(full) : cssText(selected === 'tailwind', full);
    code.innerHTML = highlight(value, selected);
    download.querySelector('span').textContent = format.file.slice(format.file.lastIndexOf('.'));
    download.setAttribute('aria-label', 'Download ' + format.file);
    panel.setAttribute('aria-label', format.label + ', ' + mode);
    panel.scrollTop = 0;
  }
  function select(format, scroll = false) {
    const aliases = {'design-md':'design','tailwind-v4':'tailwind','css-variables':'css','design-tokens':'tokens','markdown':'design','json':'tokens'};
    const key = Object.keys(formats).find(id => formats[id].label.toLowerCase() === String(format).toLowerCase()) || aliases[format] || format;
    if (!Object.hasOwn(formats, key)) return;
    selected = key;
    render();
    if (scroll) root.scrollIntoView({block: 'start'});
    window.dispatchEvent(new CustomEvent('style-export-change', {detail: {format: key}}));
  }
  root.querySelectorAll('[data-export-format]').forEach(button => button.addEventListener('click', () => select(button.dataset.exportFormat)));
  root.querySelectorAll('[data-export-mode]').forEach(button => button.addEventListener('click', () => { mode = button.dataset.exportMode; render(); }));
  for (const group of root.querySelectorAll('[role="tablist"]')) {
    group.addEventListener('keydown', event => {
      const buttons = [...group.querySelectorAll('button')], i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      const next = {ArrowLeft: (i + buttons.length - 1) % buttons.length, ArrowRight: (i + 1) % buttons.length, Home: 0, End: buttons.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
      buttons[next].click();
    });
  }
  copy.addEventListener('click', async () => {
    const requested = value;
    let ok = false;
    try {
      await navigator.clipboard.writeText(requested);
      ok = true;
    } catch {
      const temp = document.createElement('textarea');
      temp.value = requested;
      temp.className = 'export-copy-fallback';
      document.body.append(temp);
      temp.select();
      ok = document.execCommand('copy');
      temp.remove();
      copy.focus({preventScroll: true});
    }
    if (value !== requested) return;
    status.textContent = ok ? 'Copied to clipboard' : 'Select the code to copy it manually.';
    if (ok) copy.innerHTML = icon('check') + '<span>Copied</span>';
    else {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(resetCopy, 1800);
  });
  download.addEventListener('click', () => {
    const format = formats[selected], link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([value + '\n'], {type: format.type + ';charset=utf-8'}));
    link.href = url;
    link.download = format.file;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  window.StyleExports = {select, get format() { return selected; }};
  render();
})();
