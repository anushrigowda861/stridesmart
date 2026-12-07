const flakes = document.createDocumentFragment();

for (let index = 0; index < 52; index += 1) {
  const flake = document.createElement('span');
  flake.style.setProperty('--y', `${(index * 61 % 101)}%`);
  flake.style.setProperty('--x', `${(index * 73 % 103) / 1.03}%`);
  flake.style.setProperty('--size', `${2 + (index * 7 % 4)}px`);
  flake.style.setProperty('--duration', `${3 + (index % 6) * 0.7}s`);
  flake.style.setProperty('--delay', `-${(index * 17 % 51) / 8}s`);
  flake.style.setProperty('--opacity', String(0.25 + (index % 7) * 0.09));
  flakes.append(flake);
}
document.querySelectorAll('.snow').forEach((snow) => {
  snow.append(flakes.cloneNode(true));
});

const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.products article')];
const status = document.querySelector('#filter-status');
filters.hidden = false;

function filterBoots(category) {
  filters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });
  cards.forEach((card) => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  });
  const visibleCount = cards.filter((card) => !card.hidden).length;
  status.textContent = `${visibleCount} ${visibleCount === 1 ? 'style' : 'styles'} shown.`;
}

filters.addEventListener('click', (event) => {
  const filter = event.target.closest('button[data-filter]');
  if (filter) filterBoots(filter.dataset.filter);
});

const dialog = document.querySelector('#product-dialog');
const previewImage = document.querySelector('#preview-image');
const previewTitle = document.querySelector('#preview-title');
const previewDescription = document.querySelector('#preview-description');
const specFields = dialog.querySelectorAll('[data-spec]');
const buyForm = document.querySelector('#buy-options');
const buyFeedback = document.querySelector('#buy-feedback');
const openBag = document.querySelector('#open-demo-bag');
const viewBag = document.querySelector('#view-demo-bag');
const bagDialog = document.querySelector('#demo-bag');
const bagItems = document.querySelector('#bag-items');
const bagSummary = document.querySelector('#bag-summary');
const bag = [];
openBag.hidden = false;

function renderBag() {
  const count = bag.reduce((total, item) => total + item.quantity, 0);
  openBag.textContent = `Demo bag (${count})`;
  viewBag.hidden = count === 0;
  bagSummary.textContent = count === 0
    ? 'Your demo bag is empty.'
    : `${count} ${count === 1 ? 'pair' : 'pairs'} in your demo bag.`;

  bagItems.replaceChildren();
  bag.forEach((item, index) => {
    const row = document.createElement('li');
    const info = document.createElement('span');
    const remove = document.createElement('button');
    info.textContent = `${item.style} · ${item.size} · ${item.arch} · Qty ${item.quantity}`;
    remove.type = 'button';
    remove.className = 'text-link';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.style}, ${item.size}, ${item.arch}`);
    remove.addEventListener('click', () => {
      bag.splice(index, 1);
      renderBag();
      bagSummary.focus();
    });
    row.append(info, remove);
    bagItems.append(row);
  });
}

buyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(buyForm);
  const style = previewTitle.textContent;
  const size = data.get('size');
  const arch = data.get('arch');
  const quantity = Number(data.get('quantity'));
  if (!style || !size || !arch || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;

  const existing = bag.find((item) => item.style === style && item.size === size && item.arch === arch);
  if (existing) {
    existing.quantity += quantity;
  } else {
    bag.push({ style, size, arch, quantity });
  }
  renderBag();
  buyFeedback.textContent = `Added ${quantity} ${quantity === 1 ? 'pair' : 'pairs'} to your demo bag.`;
});

openBag.addEventListener('click', () => bagDialog.showModal());
viewBag.addEventListener('click', () => {
  dialog.close();
  bagDialog.showModal();
  bagDialog.addEventListener('close', () => openBag.focus(), { once: true });
});


document.querySelectorAll('[data-preview]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const card = button.closest('article');
    const image = card.querySelector('img');
    previewImage.src = image.src;
    previewImage.alt = image.alt;
    previewTitle.textContent = card.querySelector('h3').textContent;
    previewDescription.textContent = card.querySelector('h3 + p').textContent;
    specFields.forEach((field) => {
      field.textContent = card.dataset[field.dataset.spec];
    });
    dialog.querySelector('.boot-specs').open = false;
    buyForm.querySelector('.arch-options details').open = false;
    buyForm.reset();
    buyFeedback.textContent = '';
    dialog.showModal();
  });
});

const lineup = document.querySelector('#collection');
const lineupPreview = document.querySelector('#lineup-preview');
const insoleVideo = lineupPreview.querySelector('video');
const bootShot = lineupPreview.querySelector('.lineup-boot-shot');
let previewTimeout;

function showLineup() {
  if (!lineupPreview.open) return;

  window.clearTimeout(previewTimeout);
  insoleVideo.pause();
  lineupPreview.close();
  filterBoots('all');

  if (window.location.hash !== '#collection') {
    window.history.pushState(null, '', '#collection');
  }
  lineup.querySelector('h2').focus({ preventScroll: true });
  lineup.scrollIntoView({ block: 'start' });
}

function playBootShot() {
  if (!lineupPreview.open || !bootShot.hidden) return;

  window.clearTimeout(previewTimeout);
  insoleVideo.pause();
  insoleVideo.hidden = true;
  bootShot.hidden = false;
  previewTimeout = window.setTimeout(showLineup, 2500);
}

document.querySelectorAll('[data-lineup-preview]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.shiftKey || event.altKey) return;

    if (typeof lineupPreview.showModal !== 'function'
        || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      filterBoots('all');
      return;
    }

    event.preventDefault();
    bootShot.hidden = true;
    insoleVideo.hidden = false;
    lineupPreview.showModal();
    insoleVideo.currentTime = 0;
    previewTimeout = window.setTimeout(playBootShot, 4500);
    insoleVideo.play().catch(playBootShot);
  });
});

insoleVideo.addEventListener('ended', playBootShot);
insoleVideo.addEventListener('error', playBootShot);
bootShot.addEventListener('animationend', showLineup);
lineupPreview.querySelector('button').addEventListener('click', showLineup);
lineupPreview.addEventListener('cancel', (event) => {
  event.preventDefault();
  showLineup();
});
