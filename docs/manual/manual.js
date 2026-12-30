// El manual: un capítulo cada vez, su índice, el buscador y las capturas en grande. Sin él se lee igual, todo seguido.
const root = document.documentElement;
const chapters = [...document.querySelectorAll('article')];
const links = [...document.querySelectorAll('.chapters nav a')];
const isMac = /Mac/.test(navigator.platform);

/** Lo que se escribe desde aquí, en el idioma de la página. */
const TEXTS = {
  es: { toc: 'En esta página', around: 'Capítulo anterior y siguiente', none: 'No sale en el manual. Prueba con otra palabra.' },
  en: { toc: 'On this page', around: 'Previous and next chapter', none: 'It is not in the manual. Try another word.' },
}[root.lang];

root.classList.add('js');

// ─── Los colores ───

const COLORS = ['background', 'foreground', 'card', 'muted', 'muted-foreground', 'border', 'primary', 'primary-foreground', 'sidebar'];

/** La app, si el manual está abierto dentro de ella. */
const app = window.parent === window ? undefined : window.parent.document.documentElement;

function paint() {
  if (!app) {
    root.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches);
    return;
  }

  const colors = window.parent.getComputedStyle(app);
  COLORS.forEach((name) => root.style.setProperty(`--${name}`, colors.getPropertyValue(`--${name}`)));
  root.classList.toggle('dark', app.classList.contains('dark'));
}

paint();

if (app) {
  const watcher = new MutationObserver(paint);
  watcher.observe(app, { attributes: true, attributeFilter: ['class', 'data-palette'] });
  window.addEventListener('pagehide', () => watcher.disconnect());
} else {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
}

// ─── Las teclas de cada sistema ───

if (isMac) {
  const NAMES = { Ctrl: '⌘', Mayús: '⇧', Shift: '⇧', Alt: '⌥', Supr: '⌫', Del: '⌫' };
  document.querySelectorAll('kbd').forEach((key) => (key.textContent = NAMES[key.textContent] ?? key.textContent));
}

// ─── Los capítulos ───

/** Lo que se ve al abrir una dirección: un capítulo o uno de sus apartados. */
function open() {
  const wanted = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const chapter = wanted?.closest('article') ?? chapters[0];

  chapters.forEach((one) => one.classList.toggle('is-open', one === chapter));
  links.forEach((link) => mark(link, link.hash === `#${chapter.id}`));
  links.find((link) => link.hash === `#${chapter.id}`)?.scrollIntoView({ block: 'nearest' });
  document.title = `${chapter.querySelector('h1').textContent} · Xpress Suite Pro`;

  if (wanted && wanted !== chapter) {
    wanted.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }

  follow();
}

const mark = (link, isCurrent) => (isCurrent ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));

/** Señala en «En esta página» el apartado que se está leyendo. */
function follow() {
  const chapter = document.querySelector('article.is-open');
  const heads = [...chapter.querySelectorAll('h2[id]')];
  const isAtEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
  const current = isAtEnd ? heads.at(-1) : (heads.findLast((head) => head.getBoundingClientRect().top < 120) ?? heads[0]);
  chapter.querySelectorAll('.toc a').forEach((link) => mark(link, link.hash === `#${current?.id}`));
}

chapters.forEach((chapter, index) => {
  const heads = [...chapter.querySelectorAll('h2[id]')];

  if (heads.length > 1 && !chapter.classList.contains('cover')) {
    const toc = document.createElement('nav');
    toc.className = 'toc';
    toc.setAttribute('aria-label', TEXTS.toc);
    toc.innerHTML = `<b>${TEXTS.toc}</b>`;
    toc.append(...heads.map((head) => linkTo(head.id, head.textContent)));
    chapter.append(toc);
  }

  const next = document.createElement('nav');
  next.className = 'next';
  next.setAttribute('aria-label', TEXTS.around);
  const around = { back: chapters[index - 1], on: chapters[index + 1] };

  for (const [way, one] of Object.entries(around).filter(([, one]) => one)) {
    const link = linkTo(one.id, one.dataset.name);
    link.className = way;
    link.insertAdjacentHTML(way === 'back' ? 'afterbegin' : 'beforeend', '<svg aria-hidden="true"><use href="#i-arrow-right" /></svg>');
    next.append(link);
  }

  chapter.querySelector('.text').append(next);
});

function linkTo(id, text) {
  const link = document.createElement('a');
  link.href = `#${id}`;
  link.textContent = text;
  return link;
}

window.addEventListener('hashchange', open);
window.addEventListener('scroll', follow, { passive: true });

// ─── El buscador ───

const input = document.querySelector('.search input');
const all = document.querySelector('.chapters nav');
const found = document.querySelector('.found');
const MOST = 30;

/** Sin tildes ni mayúsculas, letra por letra: así lo encontrado se puede señalar en el texto de verdad. */
const plain = (text) => [...text].map((letter) => letter.normalize('NFD')[0].toLowerCase()).join('');

/** Cada trozo del manual, con el apartado al que lleva. */
const pieces = chapters.flatMap((chapter) => {
  let place = { id: chapter.id, title: chapter.dataset.name };

  return [...chapter.querySelectorAll('h2[id], h3, p:not(.crumb), li, td, summary, figcaption, .card')].map((piece) => {
    if (piece.matches('h2')) {
      place = { id: piece.id, title: `${chapter.dataset.name} › ${piece.textContent}` };
    }

    const text = piece.innerText.replace(/\s+/g, ' ').trim();
    return { ...place, text, plain: plain(text), isHead: piece.matches('h2, h3, summary') };
  });
});

function search() {
  const words = plain(input.value).split(/\s+/).filter(Boolean);
  all.hidden = words.length > 0;
  found.hidden = words.length === 0;

  if (words.length === 0) {
    return;
  }

  const seen = new Set();
  const hits = pieces
    .filter((piece) => words.every((word) => piece.plain.includes(word) || plain(piece.title).includes(word)))
    .sort((a, b) => Number(b.isHead) - Number(a.isHead))
    .filter(({ id }) => !seen.has(id) && seen.add(id))
    .slice(0, MOST);

  found.replaceChildren(...hits.map((hit) => resultOf(hit, words)));

  if (hits.length === 0) {
    found.innerHTML = `<p>${TEXTS.none}</p>`;
  }
}

function resultOf({ id, title, text, plain: bare }, words) {
  const link = linkTo(id, '');
  const head = document.createElement('b');
  const part = document.createElement('small');
  head.textContent = title;

  const at = Math.max(0, ...words.slice(0, 1).map((word) => bare.indexOf(word)));
  const from = Math.max(0, at - 30);
  const shown = text.slice(from, from + 110);
  const start = at - from;
  const end = bare.startsWith(words[0], at) ? start + words[0].length : start;
  const lit = document.createElement('mark');
  lit.textContent = shown.slice(start, end);
  part.append(from > 0 ? '…' : '', shown.slice(0, start), lit, shown.slice(end));

  link.append(head, part);
  return link;
}

input.addEventListener('input', search);

window.addEventListener('keydown', (event) => {
  const isTyping = document.activeElement === input;

  if (((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') || (event.key === '/' && !isTyping)) {
    event.preventDefault();
    input.select();
  } else if (event.key === 'Escape' && isTyping) {
    input.value = '';
    search();
    input.blur();
  } else if (event.key === 'Enter' && isTyping) {
    found.querySelector('a')?.click();
  }
});

// Agrandar y achicar es cosa de la app: con el foco aquí dentro no le llegarían esas teclas.
if (app) {
  window.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && ['+', '=', '-', '0'].includes(event.key)) {
      event.preventDefault();
      window.parent.dispatchEvent(new KeyboardEvent('keydown', event));
    }
  });
}

// ─── Las capturas, en grande ───

const viewer = document.querySelector('dialog');

document.querySelectorAll('figure button').forEach((button) => {
  button.addEventListener('click', () => {
    viewer.replaceChildren(...[...button.children].map((picture) => picture.cloneNode()));
    viewer.showModal();
  });
});

viewer.addEventListener('click', () => viewer.close());

open();
