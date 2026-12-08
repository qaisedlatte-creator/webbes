// 8 Dec 2026 (Friday): Imperial Trading demo. Sends ONE salary breakdown to the Webbes TEST number only
// (never to the fake staff numbers). Goes out through the official WhatsApp Cloud API number 80750 89157 via n8n.
import { NextRequest, NextResponse } from 'next/server'

const TEST_TO = '918075959157'
let window0 = 0, count = 0

export async function POST(req: NextRequest) {
  const hook = process.env.DEMO_WA_HOOK
  if (!hook) return NextResponse.json({ ok: false, error: 'demo sender not configured' }, { status: 503 })
  let b: { text?: unknown; name?: unknown }
  try { b = await req.json() } catch { return NextResponse.json({ ok: false, error: 'bad json' }, { status: 400 }) }
  const text = typeof b.text === 'string' ? b.text.slice(0, 900) : ''
  const name = typeof b.name === 'string' ? b.name.replace(/[^\w .'-]/g, '').slice(0, 40) : 'Staff'
  if (!text) return NextResponse.json({ ok: false, error: 'empty' }, { status: 400 })
  const now = Date.now()
  if (now - window0 > 10 * 60e3) { window0 = now; count = 0 }
  if (++count > 30) return NextResponse.json({ ok: false, error: 'demo limit: 30 messages per 10 min' }, { status: 429 })
  try {
    const r = await fetch(hook, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: TEST_TO, customer: name, send: true, textOnly: true, msg: `[DEMO · Imperial Trading payroll]\n${text}` }),
    })
    const j = await r.json().catch(() => ({}))
    const ok = Array.isArray(j?.messages) && j.messages.length > 0
    return NextResponse.json({ ok, id: ok ? j.messages[0].id : undefined, error: ok ? undefined : 'WhatsApp did not accept it (24 h window?)' })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error).message || e) }, { status: 502 })
  }
}
