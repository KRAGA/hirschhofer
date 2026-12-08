// Company switch: header bar and Team section both toggle the same state.
const FIRMEN = {
  transport: { name: 'Hirschhofer Transport GmbH', sub: 'TRANSPORT GMBH' },
  logistik: { name: 'Hirschhofer Logistik GmbH', sub: 'LOGISTIK GMBH' },
};

function setFirma(key) {
  document.body.dataset.firma = key;
  document.querySelectorAll('[data-firma-btn]').forEach((btn) => {
    const active = btn.dataset.firmaBtn === key;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active);
  });
  document.querySelectorAll('[data-firma-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.firmaPanel !== key;
  });
  document.querySelectorAll('[data-firma-text]').forEach((el) => {
    el.textContent = FIRMEN[key][el.dataset.firmaText];
  });
}

document.querySelectorAll('[data-firma-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setFirma(btn.dataset.firmaBtn);
    // Clicking in the header jumps to the team of that company.
    if (btn.closest('.firma-bar')) document.getElementById('team').scrollIntoView();
  });
});

// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('main-nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Highlight current section in nav
const links = [...nav.querySelectorAll('a')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('is-current', a.hash === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => {
  const target = document.querySelector(a.hash);
  if (target) observer.observe(target);
});

// Gallery lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');
document.querySelectorAll('.gallery__item').forEach((item) => {
  item.addEventListener('click', () => {
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = item.querySelector('img').alt;
    lightbox.hidden = false;
  });
});
lightbox.addEventListener('click', (e) => {
  if (e.target !== lightboxImg) lightbox.hidden = true;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') lightbox.hidden = true;
});

// Transport request: static site, so compose an e-mail to the dispatch.
const form = document.getElementById('request-form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const error = document.getElementById('form-error');
  if (!form.checkValidity()) {
    error.hidden = false;
    return;
  }
  error.hidden = true;
  const d = Object.fromEntries(new FormData(form));
  const recipient = document.body.dataset.firma === 'logistik'
    ? 'david.marczis@hirschhofer.com'
    : 'istvan.blahovits@hirschhofer.com';
  const body = [
    `Firma: ${d.firma}`,
    `Name: ${d.name}`,
    `E-Mail: ${d.email}`,
    `Telefon: ${d.telefon}`,
    `Beladeort: ${d.von}`,
    `Entladeort: ${d.nach}`,
    `Fahrzeugtyp: ${d.fahrzeug}`,
    `Ladedatum: ${d.datum}`,
    '',
    d.nachricht,
  ].join('\n');
  const subject = `Transportanfrage ${d.von || ''} → ${d.nach || ''}`.trim();
  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.getElementById('year').textContent = new Date().getFullYear();
