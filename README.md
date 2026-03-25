# Snip — URL Shortener

A full-stack URL shortener with click analytics and a dashboard.

**Tech stack:** Vue 3, Express, SQLite, Chart.js, Vite

## Features

- Create short links with optional custom codes
- Redirect tracking with referrer and browser detection
- Dashboard with all links and click counts
- Per-link analytics with clicks-over-time chart
- Copy-to-clipboard, delete links
- Responsive design

## Getting Started

```bash
npm install
npm run dev
```

This starts both the Vite dev server (port 5173) and the Express API (port 3001).

- **Dashboard:** http://localhost:5173
- **Short URL redirects:** http://localhost:3001/s/:code

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/urls` | Create a short URL |
| GET | `/api/urls` | List all URLs with click counts |
| GET | `/api/urls/:id/analytics` | Get analytics for a URL |
| DELETE | `/api/urls/:id` | Delete a URL |
| GET | `/s/:code` | Redirect to original URL |

## Production Build

```bash
npm run build
npm start
```

Serves the built frontend and API from Express on port 3001.
