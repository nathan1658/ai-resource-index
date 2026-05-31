# AI Resource Index

Public static resource directory for shared links.

The frontend is built with Vite, React, and Tailwind CSS, and is deployed to GitHub Pages through GitHub Actions.

## Files

- `resources.json`: public sanitized JSON dataset for review.
- `public/resources.json`: public sanitized JSON dataset served by the frontend.
- `index.html`, `src/main.jsx`, `src/index.css`: Vite/React/Tailwind frontend.

## Data Shape

```json
{
  "id": "stable-url-id",
  "title": "Resource title",
  "url": "https://example.com/resource",
  "host": "example.com",
  "category": "Category",
  "createdAt": "2026-05-31T21:47:20+08:00"
}
```

The published dataset intentionally excludes raw chat text, sender names, line numbers, occurrence counts, private/admin/internal links, and common tracking parameters.

## Preview

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Build

```bash
npm run build
```

The production output is written to `dist/`.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the Vite app and publishes `dist/`.
