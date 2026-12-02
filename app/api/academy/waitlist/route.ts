import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const STAGES = ['zero', 'learning', 'freelancing', 'business'] as const

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>
  try {
    b = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  // Honeypot: real people never fill this hidden field.
  if (typeof b.company === 'string' && b.company.trim()) return NextResponse.json({ ok: true })

  const name = String(b.name ?? '').trim().slice(0, 80)
  const whatsappRaw = String(b.whatsapp ?? '').trim()
  const digits = whatsappRaw.replace(/[^\d]/g, '')
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 120)
  const stage = String(b.stage ?? '')
  const source = String(b.source ?? '').trim().slice(0, 60) || null

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
  if (digits.length < 10 || digits.length > 15) return NextResponse.json({ error: 'Please enter a valid WhatsApp number.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 })
  if (!STAGES.includes(stage as (typeof STAGES)[number])) return NextResponse.json({ error: 'Please pick where you are starting.' }, { status: 400 })

  // Indian 10-digit numbers get +91; anything longer keeps its own country code.
  const whatsapp = digits.length === 10 ? `+91${digits}` : `+${digits}`

  try {
    const existing = await prisma.academyWaitlist.findFirst({ where: { whatsapp } })
    if (!existing) {
      await prisma.academyWaitlist.create({ data: { name, whatsapp, email, stage, source } })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[academy/waitlist] save failed', err)
    return NextResponse.json({ error: 'Could not save right now. Please try again, or message us on Instagram.' }, { status: 500 })
  }
}
