import express from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const bundled = JSON.parse(await readFile(new URL('./src/content.json', import.meta.url), 'utf8'));
const app = express();
app.disable('x-powered-by');
const port = Number(process.env.PORT ?? 3001);
const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));
const id = 'monish-gowda-gs';
const uri = process.env.MONGODB_URI;
let client;
let collection;

if (uri) {
  try {
    client = new MongoClient(uri, {serverSelectionTimeoutMS: 3000});
    const candidate = client.db(process.env.MONGODB_DB || 'portfolio').collection('portfolio');
    await candidate.updateOne({_id: id}, {$setOnInsert: {content: bundled}}, {upsert: true});
    collection = candidate;
  } catch {
    console.warn('MongoDB setup failed. Serving bundled portfolio content.');
    await client?.close();
    client = undefined;
  }
} else {
  console.info('MONGODB_URI is unset. Serving bundled portfolio content.');
}

app.get('/api/portfolio', async (_request, response) => {
  let content = bundled;
  let source = 'bundled';
  if (collection) {
    try {
      const stored = await collection.findOne({_id: id});
      if (stored?.content) {
        content = stored.content;
        source = 'mongodb';
      }
    } catch {
      console.warn('MongoDB read failed. Serving bundled portfolio content.');
    }
  }
  response.set({'Cache-Control': 'no-store', 'X-Portfolio-Source': source}).json(content);
});
app.use('/api', (_request, response) => response.status(404).json({error: 'Endpoint not found'}));
app.use(express.static(dist));
app.use(express.static(publicDirectory));

const server = app.listen(port, '0.0.0.0', () => console.info(`Portfolio listening on port ${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => {
    await client?.close();
  }));
}
