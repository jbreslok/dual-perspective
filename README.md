# The Dual-Perspective Archive

A React + Vite single-page archive with paired Israeli and Palestinian historical narratives, a centered sticky timeline spine, synchronized event rows, responsive image framing, and a full-screen source-image lightbox.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Notes

- The app uses a single document scroll source, so the left and right narratives stay synchronized by layout rather than by competing scroll containers.
- The timeline data lives in `src/events.js`.
- Source images load from the Wikimedia URLs provided in the project brief.
