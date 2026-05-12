# The Dual-Perspective Archive

A static single-page archive with paired Israeli and Palestinian historical narratives, a centered timeline spine, synchronized event rows, responsive source images, and a full-screen lightbox.

## Local Preview

The GitHub Pages entrypoint is `index.html`. To preview locally with the included static server:

```powershell
node server.mjs
```

Then open:

```text
http://127.0.0.1:4173
```

## Deploy To GitHub Pages

Run this from the project root in a terminal where Git is installed and authenticated with GitHub over SSH:

```powershell
.\deploy-pages.ps1
```

Or from Git Bash, WSL, macOS, or Linux:

```bash
./deploy-pages.sh
```

GitHub Pages should be configured as:

```text
Source: Deploy from a branch
Branch: main
Folder: / (root)
```

The published site URL is:

```text
https://jbreslok.github.io/dual-perspective/
```

## Notes

- `index.html` is the static GitHub Pages entrypoint.
- `standalone.js` renders the timeline from `src/events.js`.
- Images use relative paths under `images/` so they work under the `/dual-perspective/` GitHub Pages subpath.
