import { createMannequin } from './mannequin.js?v=refined';
import { createFittingOrbit } from './fitting-orbit.js?v=orbit';

const status = document.querySelector('#fitting-status');
const garments = [...document.querySelectorAll('.garment')];
const modelCards = [...document.querySelectorAll('.model-card')];
const models = new Map(modelCards.map(card => {
  const shape = card.dataset.model;
  const stage = card.querySelector('.model-stage');
  return [shape, {
    card,
    stage,
    select: card.querySelector('.model-select'),
    reset: card.querySelector('.reset-outfit'),
    height: card.querySelector('.model-height'),
    weight: card.querySelector('.model-weight'),
    mannequin: createMannequin(stage.querySelector('.mannequin-canvas'), { shape }),
    top: null,
    bottom: null,
  }];
}));

let active = models.get('male');
active.top = garments.find(button => button.dataset.garment === 'tee');
active.bottom = garments.find(button => button.dataset.garment === 'chinos');

function updateWardrobe() {
  for (const garment of garments) {
    garment.setAttribute('aria-pressed', String(active[garment.dataset.slot] === garment));
  }
}

function chooseModel(model) {
  active = model;
  for (const option of models.values()) {
    option.card.classList.toggle('is-active', option === model);
    option.select.setAttribute('aria-pressed', String(option === model));
  }
  updateWardrobe();
}

function updateMeasure(field, unit) {
  const value = Number(field.value);
  const label = value + ' ' + unit;
  field.nextElementSibling.value = label;
  field.setAttribute('aria-valuetext', label);
  const progress = (value - Number(field.min)) / (Number(field.max) - Number(field.min));
  field.style.setProperty('--progress', (progress * 100).toFixed(1) + '%');
  return value;
}

function render(model, present = false) {
  const { top, bottom } = model;
  model.stage.dataset.equippedTop = top?.dataset.garment ?? '';
  model.stage.dataset.equippedBottom = bottom?.dataset.garment ?? '';
  model.reset.disabled = !top && !bottom;
  const values = {
    height: updateMeasure(model.height, 'cm'),
    weight: updateMeasure(model.weight, 'kg'),
    top: top?.querySelector('img') ?? null,
    bottom: bottom?.querySelector('img') ?? null,
  };
  model.mannequin.update(values);
  model.orbit?.update(values, present);
}

function fit(model, garment) {
  const slot = garment?.dataset.slot;
  if (!model || (slot !== 'top' && slot !== 'bottom')) return;
  model[slot] = garment;
  chooseModel(model);
  render(model, true);
  status.textContent = model.select.textContent + '已穿上' + garment.getAttribute('aria-label');
}

function bindSelection(control, model) {
  let touch = null;
  control.addEventListener('click', () => chooseModel(model));
  control.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.pointerType === 'touch') {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  control.addEventListener('pointercancel', event => {
    if (touch?.id === event.pointerId) touch = null;
  });
  control.addEventListener('pointerup', event => {
    if (touch?.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - touch.x, event.clientY - touch.y);
    touch = null;
    if (distance < 8) chooseModel(model);
  });
}

for (const model of models.values()) {
  bindSelection(model.select, model);
  model.orbit = createFittingOrbit(model.stage, {
    shape: model.stage.dataset.model,
    onSelect: () => chooseModel(model),
  });
  model.reset.addEventListener('click', () => {
    model.top = null;
    model.bottom = null;
    render(model, true);
    chooseModel(model);
    model.select.focus();
    status.textContent = model.select.textContent + '已清除服装';
  });

  for (const slider of [model.height, model.weight]) {
    slider.addEventListener('focus', () => chooseModel(model));
    slider.addEventListener('input', () => render(model));
  }
  render(model);
}
chooseModel(active);

document.addEventListener('fitting:drop', event => {
  fit(models.get(event.detail.model), event.detail.garment);
});
document.addEventListener('fitting:pick', event => fit(active, event.detail.garment));

for (const inspect of document.querySelectorAll('.inspect-garment')) {
  inspect.addEventListener('click', () => {
    const garment = inspect.previousElementSibling;
    document.dispatchEvent(new CustomEvent('fitting:inspect', { detail: { garment, trigger: inspect } }));
  });
}

window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  for (const model of models.values()) {
    model.orbit.dispose();
    model.mannequin.destroy();
  }
});
