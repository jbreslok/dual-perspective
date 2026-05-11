import { events } from './src/events.js';

const timeline = document.getElementById('timeline');
const activeCardYear = document.getElementById('active-card-year');
const activeTitle = document.getElementById('active-title');
const lightboxRoot = document.getElementById('lightbox-root');

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function openLightbox(source) {
  lightboxRoot.innerHTML = `
    <div class="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title">
      <div class="lightbox__content">
        <button class="lightbox__close" type="button" aria-label="Close source image">
          <span aria-hidden="true">&times;</span>
        </button>
        <img src="${source.src}" alt="${source.alt}">
        <div class="lightbox__caption">
          <p>${source.year}</p>
          <h2 id="lightbox-title">${source.title}</h2>
          <p class="lightbox__source-caption">${source.caption}</p>
          <span>${source.perspective}</span>
        </div>
      </div>
    </div>
  `;

  const dialog = lightboxRoot.querySelector('.lightbox');
  const closeButton = lightboxRoot.querySelector('.lightbox__close');
  const close = () => {
    document.body.classList.remove('is-lightbox-open');
    lightboxRoot.innerHTML = '';
    window.removeEventListener('keydown', onKeyDown);
  };
  const onKeyDown = (event) => {
    if (event.key === 'Escape') close();
  };

  document.body.classList.add('is-lightbox-open');
  closeButton.focus();
  closeButton.addEventListener('click', close);
  dialog.addEventListener('mousedown', (event) => {
    if (event.target === dialog) close();
  });
  window.addEventListener('keydown', onKeyDown);
}

function perspectivePanel(side, event, content) {
  const article = makeElement('article', `perspective perspective-${side}`);
  article.append(makeElement('div', 'perspective__rail'));
  article.append(makeElement('p', 'perspective__label', content.perspectiveLabel));
  article.append(makeElement('h3', '', content.title));
  article.append(makeElement('p', 'perspective__body', content.body));

  const button = makeElement('button', 'source-frame');
  if (content.imageUrl) {
    button.type = 'button';
    button.setAttribute('aria-label', `Open source image for ${content.title}`);
    button.innerHTML = `
      <img src="${content.imageUrl}" alt="${content.imageAlt}" loading="lazy">
      <span class="source-frame__caption">${content.imageCaption}</span>
    `;
    button.addEventListener('click', () =>
      openLightbox({
        src: content.imageUrl,
        alt: content.imageAlt,
        title: content.title,
        year: event.yearLabel,
        perspective: content.perspectiveLabel,
        caption: content.imageCaption,
      }),
    );
    article.append(button);
  } else {
    const missing = makeElement('div', 'source-frame source-frame--missing');
    missing.setAttribute('role', 'note');
    missing.innerHTML = `
      <span class="source-frame__caption source-frame__caption--static">${content.imageCaption}</span>
    `;
    article.append(missing);
  }

  return article;
}

events.forEach((event, index) => {
  const section = makeElement('section', 'event-row');
  section.id = `event-${event.year}`;
  section.style.setProperty('--event-index', index);
  section.setAttribute('aria-labelledby', `${section.id}-title`);

  const marker = makeElement('div', 'event-row__center-marker');
  marker.setAttribute('aria-hidden', 'true');
  marker.append(makeElement('span', '', event.yearLabel));

  const title = makeElement('div', 'event-row__title');
  title.append(makeElement('p', '', event.yearLabel));
  const heading = makeElement('h2', '', event.eventTitle);
  heading.id = `${section.id}-title`;
  title.append(heading);

  const panels = makeElement('div', 'event-row__panels');
  panels.append(perspectivePanel('left', event, event.left));
  panels.append(perspectivePanel('right', event, event.right));

  section.append(marker, title, panels);
  timeline.append(section);
});

function getActiveZone() {
  const viewportMiddle = window.innerHeight / 2;

  for (const event of events) {
    const section = document.getElementById(`event-${event.year}`);
    if (!section) continue;

    const titles = [...section.querySelectorAll('.perspective h3')];
    const media = [...section.querySelectorAll('.source-frame')];
    if (!titles.length || !media.length) continue;

    const zoneTop = Math.min(
      ...titles.map((title) => title.getBoundingClientRect().top),
    );
    const zoneBottom = Math.max(
      ...media.map((frame) => frame.getBoundingClientRect().bottom),
    );

    if (viewportMiddle >= zoneTop && viewportMiddle <= zoneBottom) {
      return event;
    }
  }

  return null;
}

function updateActiveTimelineCard() {
  const event = getActiveZone();
  const card = document.querySelector('.timeline-spine__card');

  if (!event) {
    card.classList.add('is-hidden');
    return;
  }

  activeCardYear.textContent = event.yearLabel;
  activeTitle.textContent = event.eventTitle;
  card.classList.remove('is-hidden');
}

updateActiveTimelineCard();
window.addEventListener('scroll', updateActiveTimelineCard, { passive: true });
window.addEventListener('resize', updateActiveTimelineCard);
