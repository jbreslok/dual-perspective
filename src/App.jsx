import { useEffect, useMemo, useRef, useState } from 'react';
import { events } from './events.js';

function useActiveEvent(eventIds) {
  const [activeId, setActiveId] = useState(eventIds[0]);
  const [isCardVisible, setIsCardVisible] = useState(false);

  useEffect(() => {
    const getActiveZone = () => {
      const viewportMiddle = window.innerHeight / 2;

      for (const id of eventIds) {
        const section = document.getElementById(id);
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
          return id;
        }
      }

      return null;
    };

    const updateActiveEvent = () => {
      const visibleId = getActiveZone();
      setIsCardVisible(Boolean(visibleId));
      if (visibleId) setActiveId(visibleId);
    };

    updateActiveEvent();
    window.addEventListener('scroll', updateActiveEvent, { passive: true });
    window.addEventListener('resize', updateActiveEvent);

    return () => {
      window.removeEventListener('scroll', updateActiveEvent);
      window.removeEventListener('resize', updateActiveEvent);
    };
  }, [eventIds]);

  return { activeId, isCardVisible };
}

function PerspectivePanel({ side, event, content, onImageOpen }) {
  return (
    <article className={`perspective perspective-${side}`}>
      <div className="perspective__rail" aria-hidden="true" />
      <p className="perspective__label">{content.perspectiveLabel}</p>
      <h3>{content.title}</h3>
      <p className="perspective__body">{content.body}</p>
      {content.imageUrl ? (
        <button
          className="source-frame"
          type="button"
          onClick={() =>
            onImageOpen({
              src: content.imageUrl,
              alt: content.imageAlt,
              title: content.title,
              year: event.yearLabel,
              perspective: content.perspectiveLabel,
              caption: content.imageCaption,
            })
          }
          aria-label={`Open source image for ${content.title}`}
        >
          <img src={content.imageUrl} alt={content.imageAlt} loading="lazy" />
          <span className="source-frame__caption">{content.imageCaption}</span>
        </button>
      ) : (
        <div className="source-frame source-frame--missing" role="note">
          <span className="source-frame__caption source-frame__caption--static">
            {content.imageCaption}
          </span>
        </div>
      )}
    </article>
  );
}

function EventRow({ event, index, onImageOpen }) {
  const eventId = `event-${event.year}`;

  return (
    <section
      className="event-row"
      id={eventId}
      aria-labelledby={`${eventId}-title`}
      style={{ '--event-index': index }}
    >
      <div className="event-row__center-marker" aria-hidden="true">
        <span>{event.yearLabel}</span>
      </div>
      <div className="event-row__title">
        <p>{event.yearLabel}</p>
        <h2 id={`${eventId}-title`}>{event.eventTitle}</h2>
      </div>
      <div className="event-row__panels">
        <PerspectivePanel
          side="left"
          event={event}
          content={event.left}
          onImageOpen={onImageOpen}
        />
        <PerspectivePanel
          side="right"
          event={event}
          content={event.right}
          onImageOpen={onImageOpen}
        />
      </div>
    </section>
  );
}

function TimelineSpine({ activeEvent, isCardVisible }) {
  return (
    <aside className="timeline-spine" aria-live="polite" aria-label="Active timeline event">
      <div className="timeline-spine__line" aria-hidden="true" />
      <div className={`timeline-spine__card${isCardVisible ? '' : ' is-hidden'}`}>
        <span>{activeEvent.yearLabel}</span>
        <strong>{activeEvent.eventTitle}</strong>
        <i aria-hidden="true" />
      </div>
    </aside>
  );
}

function Lightbox({ source, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!source) return undefined;

    const previousActive = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.classList.add('is-lightbox-open');
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('is-lightbox-open');
      window.removeEventListener('keydown', handleKeyDown);
      previousActive?.focus?.();
    };
  }, [source, onClose]);

  if (!source) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox__content">
        <button
          ref={closeButtonRef}
          className="lightbox__close"
          type="button"
          onClick={onClose}
          aria-label="Close source image"
        >
          <span aria-hidden="true">&times;</span>
        </button>
        <img src={source.src} alt={source.alt} />
        <div className="lightbox__caption">
          <p>{source.year}</p>
          <h2 id="lightbox-title">{source.title}</h2>
          <p className="lightbox__source-caption">{source.caption}</p>
          <span>{source.perspective}</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [lightboxSource, setLightboxSource] = useState(null);
  const eventIds = useMemo(() => events.map((event) => `event-${event.year}`), []);
  const { activeId, isCardVisible } = useActiveEvent(eventIds);
  const activeEvent =
    events.find((event) => `event-${event.year}` === activeId) ?? events[0];

  return (
    <>
      <main className="archive-shell">
        <header className="archive-header">
          <div className="archive-header__left">
            <h1>The Dual-Perspective Archive</h1>
          </div>
          <a className="archive-header__sources" href="#sources">Sources</a>
        </header>

        <TimelineSpine activeEvent={activeEvent} isCardVisible={isCardVisible} />

        <div className="archive-columns" aria-hidden="true">
          <span>Zionist / Israeli Historical Narrative</span>
          <span>Arab / Palestinian Historical Narrative</span>
        </div>

        <div className="timeline">
          {events.map((event, index) => (
            <EventRow
              key={event.year}
              event={event}
              index={index}
              onImageOpen={setLightboxSource}
            />
          ))}
        </div>

        <section className="sources-anchor" id="sources" aria-label="Sources">
          <h2>Sources</h2>
          <p>Source list coming soon.</p>
        </section>
      </main>

      <Lightbox source={lightboxSource} onClose={() => setLightboxSource(null)} />
    </>
  );
}
