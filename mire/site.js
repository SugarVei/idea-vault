(() => {
  'use strict';

  const collection = [
    { code: 'MR01-OS', name: 'Cherry Oval Shades', price: 190 },
    { code: 'MR01-VT', name: 'Velvet Night Top', price: 260 },
    { code: 'MR01-SG', name: 'Sheer Mesh Gloves', price: 85 },
    { code: 'MR01-LT', name: 'Low Tide Trousers', price: 240 },
    { code: 'MR01-PM', name: 'Patent Point Mules', price: 310 }
  ];
  const storageKey = 'mire.drop01.bag.v1';
  const dialog = document.querySelector('#bag-dialog');
  const notice = document.querySelector('.bag-notice');
  const list = document.querySelector('#bag-items');
  const openButton = document.querySelector('#bag-open');
  let noticeTimer;
  let lastFocus;

  function readBag() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    return collection.map((_, index) => {
      const count = saved?.[index];
      return Number.isInteger(count) && count >= 0 && count <= 200 ? count : 0;
    });
  }
  let bag = readBag();

  function updateBag() {
    const count = bag.reduce((sum, qty) => sum + qty, 0);
    document.querySelector('#bag-count').textContent = count;
    openButton.setAttribute('aria-label', 'Open bag, ' + count + (count === 1 ? ' piece' : ' pieces'));
    document.querySelector('#bag-total').textContent = '$' + bag.reduce((sum, qty, index) => sum + qty * collection[index].price, 0);
    list.innerHTML = collection.map((item, index) => {
      if (!bag[index]) return '';
      return `<article class="bag-item">
        <img src="assets/shop/${index}.webp?v=4k-1" alt="">
        <div><div class="shop-code">${item.code}</div>
          <h3>${item.name}</h3>
          <div class="qty">
            <button type="button" data-index="${index}" data-change="-1" aria-label="Remove one ${item.name}">−</button>
            <span>${bag[index]}</span>
            <button type="button" data-index="${index}" data-change="1" aria-label="Add one ${item.name}" ${bag[index] === 200 ? 'disabled' : ''}>+</button>
          </div>
        </div><span class="bag-price">$${bag[index] * item.price}</span>
      </article>`;
    }).join('') || '<p class="bag-empty">Your bag is empty.</p>';
  }

  function announce(text) {
    clearTimeout(noticeTimer);
    notice.textContent = text;
    notice.classList.add('is-visible');
    noticeTimer = setTimeout(() => notice.classList.remove('is-visible'), 1900);
  }

  function changeQuantity(index, change) {
    if (!Number.isInteger(index) || !collection[index]) return;
    const quantity = Math.max(0, Math.min(200, bag[index] + change));
    if (quantity === bag[index]) return;
    bag[index] = quantity;
    try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch {}
    updateBag();
    if (!dialog.open && change > 0) announce(collection[index].name + ' added to bag');
  }

  function openBag() {
    if (dialog.open) return;
    lastFocus = document.activeElement;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    dialog.querySelector('.bag-close').focus();
  }
  openButton.addEventListener('click', openBag);
  window.addEventListener('mire:bag', openBag);
  window.addEventListener('mire:add', event => changeQuantity(event.detail?.index, 1));
  window.addEventListener('mire:product', event => changeQuantity(event.detail?.index, 1));
  list.addEventListener('click', event => {
    const button = event.target.closest('button[data-change]');
    if (!button) return;
    const { index, change } = button.dataset;
    changeQuantity(Number(index), Number(change));
    const next = list.querySelector(`button[data-index="${index}"][data-change="${change}"]:enabled`) || list.querySelector('button:enabled') || dialog.querySelector('.bag-return');
    next.focus();
  });
  dialog.querySelector('.bag-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.bag-return').addEventListener('click', () => dialog.close('shop'));
  dialog.addEventListener('click', event => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (dialog.returnValue !== 'shop') lastFocus?.focus({ preventScroll: true });
    dialog.returnValue = '';
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      bag = readBag();
      updateBag();
    }
  });
  updateBag();
})();
