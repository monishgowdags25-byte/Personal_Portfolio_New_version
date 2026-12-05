# Monish Gowda GS · Portfolio

An interactive portfolio built with React, Three.js, Express, Node.js, and MongoDB. The original portrait and résumé are used as local build assets.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run build
npm start
```

The app and API are served on port 3000 by default. Set `PORT` to change it. For frontend development, start the API on port 3000 and run `npm run dev` in a second terminal. Vite proxies API requests to Express.

## Use MongoDB

Set `MONGODB_URI` in the environment or a local `.env` file before running `npm start`. Use a MongoDB user with read and write access to the portfolio database. Set `MONGODB_DATABASE` to override the default database name, `monish_portfolio`.

On the first run, the server seeds the `portfolios` collection with a document whose ID is `monish`. Subsequent starts preserve that document. The frontend reads it through `GET /api/portfolio`. Run without a MongoDB URI to use the bundled résumé-based content.
