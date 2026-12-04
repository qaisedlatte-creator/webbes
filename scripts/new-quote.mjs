// Create a private tracked quote link: https://www.webbes.in/q/<number>-<slug>
// Usage: node scripts/new-quote.mjs quote.json
// quote.json: { "client": "...", "title": "...", "currency": "INR", "validDays": 14,
//               "items": [{ "name": "...", "detail": "...", "qty": 1, "price": 9999 }],
//               "notes": "...", "payUrl": "", "isTest": false }
// Reads DATABASE_URL from .env.local. Never send a price before Qais has OK'd the number.
import fs from 'node:fs'
import crypto from 'node:crypto'
import pg from 'pg'

const env = fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
const url = env.match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m)?.[1]
if (!url) throw new Error('DATABASE_URL missing in .env.local')
const q = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
if (!q.client || !q.title || !Array.isArray(q.items) || !q.items.length) throw new Error('client, title, items required')

const c = new pg.Client({ connectionString: url })
await c.connect()
const year = new Date().getFullYear()
const { rows } = await c.query(`select count(*)::int n from "WebbesQuote" where "number" like $1`, [`WB-${year}-%`])
const number = `WB-${year}-${String(rows[0].n + 1).padStart(3, '0')}`
const slug = crypto.randomBytes(4).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, 'x').slice(0, 6)
const total = q.items.reduce((s, it) => s + Number(it.price) * (Number(it.qty) || 1), 0)
const valid = new Date(Date.now() + (q.validDays || 14) * 86400000)
const id = 'q' + crypto.randomBytes(11).toString('hex')
await c.query(
  `insert into "WebbesQuote" ("id","number","slug","client","title","items","currency","total","validUntil","notes","payUrl","status","isTest")
   values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
  [id, number, slug, q.client, q.title, JSON.stringify(q.items), q.currency || 'INR', total, valid, q.notes || null, q.payUrl || null, q.isTest ? 'test' : 'sent', !!q.isTest],
)
await c.end()
console.log(JSON.stringify({ number, url: `https://www.webbes.in/q/${number}-${slug}`, total }))
