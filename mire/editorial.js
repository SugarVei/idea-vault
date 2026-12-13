(() => {
  const root = document.getElementById('editorial');
  if (!root) return;

  root.innerHTML = `
    <section class="ed-lookbook" id="lookbook" aria-labelledby="lookbook-title">
      <header class="ed-meta ed-ruled"><h2 id="lookbook-title">(02) Lookbook</h2><span>2 frames · Shot 12.11.2026</span></header>
      <div class="ed-spread">
        <figure class="ed-front">
          <img width="603" height="875" src="assets/editorial/front.webp?v=4k-1" loading="lazy" alt="Sera faces the camera in a cherry velvet top, ivory trousers and black gloves.">
          <figcaption class="ed-meta"><b>Look 01 — Front, 19:42</b><span>35 mm · F/2 · 1/250</span></figcaption>
        </figure>
        <div class="ed-right">
          <aside class="ed-credits">
            <h3>Credits</h3>
            <dl>
              <div><dt>Model</dt><dd>Sera, 24</dd></div>
              <div><dt>Styling</dt><dd>Miré Studio</dd></div>
              <div><dt>Set</dt><dd>Studio Sera, Milan</dd></div>
              <div><dt>Light</dt><dd>One softbox, no fill</dd></div>
            </dl>
            <p>Every Miré drop is shot on one character, in one white room, at golden hour. No retouching of the clothes, no second model.</p>
          </aside>
          <figure class="ed-side">
            <img width="335" height="594" src="assets/editorial/mid-turn.webp?v=4k-1" loading="lazy" alt="In profile, Sera turns in wide ivory trousers and narrow red sunglasses.">
            <figcaption class="ed-meta"><b>Mid-turn, 19:44</b><span>180° of 360° · She didn't blink</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section class="ed-manifesto" id="manifesto" aria-labelledby="manifesto-title">
      <header class="ed-meta"><span>(03) Manifesto</span><span>Cherry, #B3122E</span></header>
      <h2 id="manifesto-title" class="ed-statement"><span><em>Dressed</em> <em>to</em> <em>be</em></span><span><em>seen.</em> <em>Built</em> <em>to</em></span><span><em>look</em> <em>back.</em></span></h2>
      <div class="ed-meta"><span>Miré Studio · Milan · Since 2026</span><span>Runs of 200 · No restocks</span></div>
    </section>
    <section class="ed-care" id="care" aria-labelledby="care-title">
      <header class="ed-meta"><h2 id="care-title">(04) Care label</h2><span>Sewn into every piece · Left side seam</span></header>
      <div class="ed-label-stage">
        <div class="ed-label">
          <div class="ed-label-top"><strong>Miré</strong><span>Drop 01 · No. 047 / 200</span></div>
          <p>72% silk, 28% viscose</p>
          <p>Made in Milan, IT</p>
          <svg class="ed-symbols" width="166" height="26" viewBox="0 0 166 26" role="img" aria-label="Wash at 30 degrees, do not bleach, iron low, do not tumble dry" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path d="M2 5l3 17h18l3-17c-3 3-4 3-7 1s-4-2-7 0-5 2-10-1Z"/><text x="14" y="17" font-size="7" font-weight="700" text-anchor="middle" stroke="none" fill="currentColor">30</text>
            <path d="M50 22 61 3l11 19H50ZM50 2l23 21M72 2 50 23"/>
            <path d="M95 19c1-5 4-10 9-11h10l3 11H95Z"/><circle cx="106" cy="15" r="1" fill="currentColor"/>
            <path d="M140 2h21v21h-21zM140 2l21 21m0-21-21 21"/><circle cx="150.5" cy="12.5" r="8"/>
          </svg>
          <strong class="ed-label-message">Do not look<br>away.</strong>
        </div>
      </div>
    </section>
    <section class="ed-guest" id="guest-list" aria-labelledby="guest-title">
      <h2 id="guest-title">Guest list</h2>
      <p class="ed-invite">Drop 02 lands on 14.02. Be first to be seen.</p>
      <p class="ed-micro">Drop 02 · 14.02.2027, 20:00 CET · <span class="ed-countdown"></span></p>
      <div class="ed-signup">
        <p class="ed-micro">Read before wearing.<br>Every piece is numbered by hand, 001–200, and<br>never restocked.</p>
        <form class="ed-form">
          <label class="ed-micro" for="mire-guest-email">Email</label>
          <div class="ed-form-row">
            <input type="email" name="email" id="mire-guest-email" autocomplete="email" placeholder="you@studio.com" required>
            <button class="ed-micro" type="submit">Join</button>
          </div>
          <p role="status" aria-live="polite" class="ed-form-status ed-micro">One email per drop. No sales spam. Unsubscribe in one click.</p>
        </form>
      </div>
    </section>
    <footer class="ed-footer">
      <div class="ed-footer-cols">
        <div class="ed-brand"><strong>Miré</strong><p>Dressed to be seen. Built to look back.</p></div>
        <div><h3>Studio</h3><p>Miré Studio<br>Via della Luce 0, Milan</p></div>
        <div><h3>Help</h3><p>Shipping, 2–4 days EU<br>Returns within 30 days<br>Size guide</p></div>
        <div><h3>Follow</h3><p>Instagram<br>TikTok<br><a href="#guest-list">Guest list</a></p></div>
        <div><h3>Milan</h3><p>17:06 · 2 h to golden hour</p></div>
      </div>
      <div class="ed-meta ed-imprint">
        <span>© 2026 Miré Studio</span><span>Drop 01 / After Hours · 5 pieces · Runs of 200</span>
        <a href="https://www.scrolltide.co/templates/mire">Design reference · Scrolltide ↗</a>
        <a href="https://works.sugarv.mom/mire/source.zip" download="MIRE-After-Hours-source.zip">Download source ↓</a>
        <a href="#the-look">Back to the look ↑</a>
      </div>
    </footer>
  `;

  const form = root.querySelector('.ed-form');
  const status = root.querySelector('.ed-form-status');
  const guestKey = 'mire:guest-list';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const email = form.elements.email.value.trim().toLowerCase();
    if (!email || !form.reportValidity()) return;
    try {
      const stored = JSON.parse(localStorage.getItem(guestKey) || '[]');
      const guests = Array.isArray(stored) ? stored : [];
      if (guests.includes(email)) {
        status.textContent = 'Already on the guest list on this device.';
      } else {
        localStorage.setItem(guestKey, JSON.stringify([...guests, email]));
        status.textContent = 'You’re on the guest list on this device.';
      }
      form.reset();
    } catch {
      status.textContent = 'This browser could not save your entry. Allow local storage and try again.';
    }
  });

  const release = Date.parse('2027-02-14T20:00:00+01:00');
  const daysLeft = Math.ceil((release - Date.now()) / 86400000);
  root.querySelector('.ed-countdown').textContent = daysLeft > 0 ? `In ${daysLeft} days` : 'Drop day has arrived';

  const manifesto = root.querySelector('.ed-manifesto');
  const statement = root.querySelector('.ed-statement');
  const words = [...statement.querySelectorAll('em')];
  const tag = root.querySelector('.ed-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  const clamp = value => Math.max(0, Math.min(1, value));
  function paint() {
    scheduled = false;
    const h = window.innerHeight;
    const tint = clamp((h * 0.92 - manifesto.getBoundingClientRect().top) / (h * 0.45));
    root.style.setProperty('--ed-tint', tint.toFixed(3));
    const rect = statement.getBoundingClientRect();
    const progress = (h * .94 - rect.top) / (rect.height + h * .27);
    words.forEach((word, i) => {
      word.style.opacity = reduced.matches ? '1' : (.12 + .88 * clamp(progress * 10 - i * .9)).toFixed(3);
    });
    const tagRect = tag.parentElement.getBoundingClientRect();
    const t = clamp((h - tagRect.top) / (h + tagRect.height));
    tag.style.setProperty('--tilt', reduced.matches ? '-11deg' : `${-17 + t * 12}deg`);
  }
  function queue() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  reduced.addEventListener('change', queue);
  paint();
})();
