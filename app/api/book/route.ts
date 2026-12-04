import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { esc, emailShell, sendMail, sendTelegram } from '@/lib/notify'
import { buildDays, isValidSlot, istDateTime } from '@/lib/slots'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function takenSet() {
  try {
    const rows = await prisma.callBooking.findMany({
      where: { slotStart: { gte: new Date() }, status: { not: 'cancelled' } },
      select: { slotStart: true },
    })
    return new Set(rows.map(r => r.slotStart.toISOString()))
  } catch (e) {
    console.error('[book] taken lookup failed', e)
    return new Set<string>()
  }
}

export async function GET() {
  const days = buildDays(new Date(), await takenSet())
  return NextResponse.json({ days }, { headers: { 'cache-control': 'no-store' } })
}

function icsFor(id: string, iso: string, name: string) {
  const s = new Date(iso)
  const e = new Date(s.getTime() + 10 * 60000)
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Webbes//Book//EN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${id}@webbes.in`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`,
    `SUMMARY:Webbes 10-minute call (${name.replace(/[,;\\]/g, ' ')})`,
    'DESCRIPTION:Qais will send the Google Meet link on WhatsApp before the call.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
}

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>
  try {
    b = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  if (typeof b.company === 'string' && b.company.trim()) return NextResponse.json({ ok: true })

  const name = String(b.name ?? '').trim().slice(0, 80)
  const digits = String(b.whatsapp ?? '').replace(/[^\d]/g, '')
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 120)
  const business = String(b.business ?? '').trim().slice(0, 160)
  const note = String(b.note ?? '').trim().slice(0, 500) || null
  const slot = String(b.slot ?? '')
  const source = String(b.source ?? '').trim().slice(0, 60) || null

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
  if (digits.length < 10 || digits.length > 15) return NextResponse.json({ error: 'Please enter a valid WhatsApp number.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 })
  if (business.length < 2) return NextResponse.json({ error: 'Please tell us your business name.' }, { status: 400 })
  if (!isValidSlot(slot)) return NextResponse.json({ error: 'That time is no longer available. Please pick another slot.' }, { status: 400 })

  const whatsapp = digits.length === 10 ? `+91${digits}` : `+${digits}`
  const isTest = /zztest/i.test(name)

  let id: string
  try {
    const row = await prisma.callBooking.create({ data: { name, whatsapp, email, business, note, slotStart: new Date(slot), source, isTest } })
    id = row.id
  } catch (e: unknown) {
    const code = (e as { code?: string })?.code
    if (code === 'P2002') return NextResponse.json({ error: 'Someone just took that slot. Please pick another time.' }, { status: 409 })
    console.error('[book] save failed', e)
    return NextResponse.json({ error: 'Could not book right now. Please message us on WhatsApp.' }, { status: 500 })
  }

  const when = istDateTime(slot)
  const first = name.split(/\s+/)[0]
  const waLink = `https://wa.me/${whatsapp.replace('+', '')}?text=${encodeURIComponent(`Hi ${first}, Qais from Webbes here. Here is the Google Meet link for our 10-minute call on ${when}: `)}`
  const [tgOk, mailOk] = await Promise.all([
    sendTelegram(
      `📅 <b>New 10-min call booked${isTest ? ' (TEST)' : ''}</b>\n` +
        `• ${esc(when)} IST\n` +
        `• ${esc(name)} · ${esc(business)}\n` +
        `• ${esc(whatsapp)} · ${esc(email)}\n` +
        (note ? `• Note: ${esc(note)}\n` : '') +
        `• Send the Meet link on WhatsApp:\n${waLink}`,
    ),
    sendMail({
      to: email,
      subject: `Booked: your 10-minute call with Webbes, ${when} IST`,
      text:
        `Hi ${first},\n\nYour 10-minute call with Webbes is booked for ${when} (India time).\n\n` +
        `Qais will send the Google Meet link to your WhatsApp (${whatsapp}) before the call.\n` +
        `Need to change the time? Just reply to this email or WhatsApp +91 80759 59157.\n\nWebbes`,
      html: emailShell(
        `You're booked, ${esc(first)}.`,
        `<p>Your free 10-minute call with Webbes is set for:</p>
<p style="font-size:18px;font-weight:bold;background:#f3faf6;border-left:3px solid #1FB259;padding:12px 14px;margin:0 0 16px">${esc(when)} (India time)</p>
<p>Qais will send the Google Meet link to your WhatsApp <b>${esc(whatsapp)}</b> before the call.</p>
<p>To make the 10 minutes count, have your current website or Instagram link ready, and one thing you want fixed first.</p>
<p style="color:#555">Need a different time? Reply to this email or message <a href="https://wa.me/918075959157" style="color:#137A3E">+91 80759 59157</a>.</p>`,
      ),
      attachments: [{ filename: 'webbes-call.ics', content: icsFor(id, slot, name), contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    }),
  ])
  return NextResponse.json({ ok: true, id, when, alerted: tgOk, emailed: mailOk })
}
