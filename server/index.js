import express from 'express'
import { MongoClient } from 'mongodb'
import { fileURLToPath } from 'node:url'
import { portfolio } from '../src/portfolio.js'

const app = express()
app.disable('x-powered-by')
const uri = process.env.MONGODB_URI
let collection
if (uri) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  await client.connect()
  collection = client.db(process.env.MONGODB_DATABASE || 'monish_portfolio').collection('portfolios')
  await collection.updateOne({ _id: 'monish' }, { $setOnInsert: { content: portfolio } }, { upsert: true })
}

app.get('/api/portfolio', async (_request, response) => {
  const record = collection && await collection.findOne({ _id: 'monish' })
  response.json(record?.content ?? portfolio)
})
app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))
app.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log(`Portfolio server running with ${collection ? 'MongoDB' : 'bundled content'}`)
})
