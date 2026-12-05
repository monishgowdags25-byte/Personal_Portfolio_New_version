# Monish Gowda GS portfolio

A React and Three.js portfolio with a scroll-driven 3D helix and an Express API. The supplied portrait is served as WebP and the original résumé is available as a PDF download.

## Install and develop

Use Node.js 22.12 or later.

```sh
npm ci
npm start
```

In a second terminal, run `npm run dev` and visit `http://localhost:5173`. Vite proxies API requests to Express on port 3001.

## Production

```sh
npm run build
npm start
```

Express binds to `0.0.0.0:3001` by default and serves the production assets and `GET /api/portfolio`. Set `PORT` to change the production listener. Keep port 3001 for the default development proxy.

## MongoDB

Supply a connection string through the environment or your deployment’s secret store. For local development with MongoDB running on the default port:

```sh
MONGODB_URI='mongodb://127.0.0.1:27017' MONGODB_DB='portfolio' npm start
curl -i http://localhost:3001/api/portfolio
```

The server uses an insert-only upsert for the `monish-gowda-gs` document in the `portfolio` collection. Restarting the server preserves stored content. The API reports its source in `X-Portfolio-Source` (`mongodb` or `bundled`). Without a working database, it uses `src/content.json`. The React app also carries that content so it can render when the API is unavailable.

To verify persistence on a connected test database, start the app, confirm the MongoDB source header, edit a field on the seeded document through MongoDB, and restart. Confirm the edit still appears through the API.
