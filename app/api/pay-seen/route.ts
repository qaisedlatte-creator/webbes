import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// 7 Dec 2026 (Friday, for Jarvis): atomic "first time we see this payment?" lock for the n8n wedding bot.
// Cashfree sent the same PAYMENT_SUCCESS_WEBHOOK twice 4 ms apart; n8n staticData could not dedupe the race.
// POST /api/pay-seen  header x-bot-key: BOT_KEY  body {"id": "<cf_payment_id or order_id>"}
//  -> {"first": true} exactly once per id, {"first": false} after that. One INSERT ... ON CONFLICT = atomic in Postgres.
export const dynamic = 'force-dynamic'

let ready: Promise<unknown> | null = null
function ensureTable() {
  ready ??= prisma.$executeRawUnsafe(
    'CREATE TABLE IF NOT EXISTS pay_seen (id TEXT PRIMARY KEY, seen_at TIMESTAMPTZ NOT NULL DEFAULT now())'
  ).catch((e) => { ready = null; throw e })
  return ready
}

export async function POST(req: NextRequest) {
  const key = process.env.BOT_KEY
  if (!key || req.headers.get('x-bot-key') !== key) return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  let id = ''
  try { id = String((await req.json())?.id ?? '').trim() } catch {}
  if (!id || id.length > 200) return NextResponse.json({ error: 'id required' }, { status: 400 })
  await ensureTable()
  const rows = await prisma.$queryRawUnsafe<{ id: string }[]>(
    'INSERT INTO pay_seen (id) VALUES ($1) ON CONFLICT (id) DO NOTHING RETURNING id', id
  )
  return NextResponse.json({ first: rows.length === 1 })
}
