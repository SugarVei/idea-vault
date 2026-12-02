(() => {
  const models = [
    ['iPhone 14', 25, '80%', '4×'],
    ['iPhone 14 Pro', 22, '60%', '2.8×'],
    ['iPhone 14 Pro Max', 16, '60%', '2.8×'],
    ['iPhone 15', 25, '60%', '2.8×'],
    ['iPhone 15 Pro', 22, '50%', '2.1×'],
    ['iPhone 15 Pro Max', 16, '50%', '2.1×'],
    ['iPhone 16', 23, '30%', '2×'],
    ['iPhone 16 Pro', 18, '30%', '80%'],
    ['iPhone 16 Pro Max', 12, '30%', '80%'],
    ['iPhone 17', 15, '20%', '60%'],
    ['iPhone 17 Pro', 12, '20%', '40%'],
    ['iPhone 17 Pro Max', 6, '20%', '40%'],
  ];
  const slot = document.getElementById('upgrade-grid-slot');
  if (slot) {
    slot.innerHTML = `
      <section class="comparison-panel" id="compare" aria-labelledby="comparison-heading">
        <div class="comparison-head"><h2 id="comparison-heading">Worth the upgrade?<br>You bet.</h2>
          <div class="comparison-select"><label for="compare-secondary">Compare iPhone 18 Pro with</label><select data-compare id="compare-secondary" aria-controls="comparison-tiles"></select></div>
        </div>
        <p class="grid-intro">Inside <strong>iPhone 18 Pro</strong></p>
        <ul class="compare-grid" id="comparison-tiles" aria-live="polite">
          <li class="compare-tile tile-picture"><p>48MP main camera with a <strong>variable aperture</strong></p><img src="assets/product/highlights/grid-main_camera.webp" alt="" loading="lazy"></li>
          <li class="compare-tile tile-chip"><img src="assets/product/highlights/grid-a20_pro_chip.webp" alt="A20 Pro" loading="lazy"><p>Up to <strong data-value="cpu"></strong><br>6-core CPU</p></li>
          <li class="compare-tile tile-battery"><p>Up to</p><p class="big"><strong data-value="hours"></strong> <span class="battery-symbol" aria-hidden="true"></span></p><p>video playback on<br>iPhone 18 Pro Max</p></li>
          <li class="compare-tile tile-charge"><svg aria-hidden="true" class="bolt-symbol" viewBox="0 0 28 42"><path d="M18 1 2 24h10l-3 17 17-25H16z"/></svg><p class="big"><strong>50% charge</strong></p><p>in around 15 minutes with a compatible adapter</p></li>
          <li class="compare-tile tile-picture"><p><strong>18MP Center Stage</strong><br>front camera</p><img src="assets/product/highlights/grid-front_camera.webp" alt="" loading="lazy"></li>
          <li class="compare-tile tile-siri"><img src="assets/product/highlights/grid-siri_ai.webp" alt="" loading="lazy"><p><strong>Siri AI</strong> with expressive voices and systemwide dictation in English.</p></li>
        </ul>
      </section>`;
  }
  const selectors = [...document.querySelectorAll('select[data-compare]')];
  function compare(index) {
    const [, hours, cpu, gpu] = models[index];
    const values = { hours: hours + ' more hours', cpu: cpu + ' faster', gpu: gpu + ' faster' };
    document.querySelectorAll('[data-value]').forEach((el) => {
      if (Object.hasOwn(values, el.dataset.value)) el.textContent = values[el.dataset.value];
    });
    selectors.forEach((select) => {
      select.value = String(index);
    });
  }
  selectors.forEach((select) => {
    models.forEach(([name], index) => select.add(new Option(name, String(index))));
    select.addEventListener('change', () => compare(Number(select.value)));
  });
  compare(4);
})();
