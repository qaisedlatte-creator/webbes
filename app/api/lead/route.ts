import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { esc, emailShell, sendMail, sendTelegram } from '@/lib/notify'

export const runtime = 'nodejs'

const NEEDS = ['Website', 'E-commerce store', 'WhatsApp automation', 'AI receptionist / chatbot', 'SEO / Google ranking', 'Something else'] as const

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
  const digits = String(b.whatsapp ?? '').replace(/[^\d]/g, '')
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 120)
  const needType = String(b.needType ?? '').trim()
  const details = String(b.details ?? '').trim().slice(0, 2000)
  const budget = String(b.budget ?? '').trim().slice(0, 60) || null
  const page = String(b.page ?? '').trim().slice(0, 120) || null
  const source = String(b.source ?? '').trim().slice(0, 60) || null

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
  if (digits.length < 10 || digits.length > 15) return NextResponse.json({ error: 'Please enter a valid WhatsApp or phone number.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 })
  if (!NEEDS.includes(needType as (typeof NEEDS)[number])) return NextResponse.json({ error: 'Please pick what you need.' }, { status: 400 })

  const whatsapp = digits.length === 10 ? `+91${digits}` : `+${digits}`
  const need = details ? `${needType}: ${details}` : needType
  const isTest = /zztest/i.test(name) // test submissions use a name containing "ZZTEST"

  let id = ''
  try {
    const row = await prisma.webbesLead.create({ data: { name, whatsapp, email, need, budget, source, page, isTest } })
    id = row.id
  } catch (err) {
    console.error('[lead] save failed', err)
    // Still alert Qais so the lead is never lost.
  }

  const first = name.split(/\s+/)[0]
  const waLink = `https://wa.me/${whatsapp.replace('+', '')}`
  const tg = sendTelegram(
    `🔥 <b>New website lead${isTest ? ' (TEST)' : ''}</b>\n` +
      `• ${esc(name)} · ${esc(whatsapp)}\n` +
      `• ${esc(email)}\n` +
      `• Needs: ${esc(need)}\n` +
      (budget ? `• Budget: ${esc(budget)}\n` : '') +
      (page ? `• From: ${esc(page)}${source ? ` (${esc(source)})` : ''}\n` : '') +
      (id ? '' : '• ⚠️ DB save failed, this alert is the only copy\n') +
      `${waLink}`,
  )
  const mail = sendMail({
    to: email,
    subject: `Got it, ${first}. Webbes will reply within a few hours`,
    text:
      `Hi ${first},\n\nThanks for reaching out to Webbes. We got your enquiry about: ${need}\n\n` +
      `Qais will message you on WhatsApp (${whatsapp}) within a few hours, usually the same evening.\n\n` +
      `Want to skip the back and forth? Pick a free 10-minute call: https://www.webbes.in/book\n\n` +
      `Webbes\nhello@webbes.in · +91 80759 59157`,
    html: emailShell(
      `Got it, ${esc(first)}.`,
      `<p>Thanks for reaching out to Webbes. We got your enquiry about:</p>
<p style="background:#f3faf6;border-left:3px solid #1FB259;padding:10px 14px;margin:0 0 16px">${esc(need)}</p>
<p>Qais will message you on WhatsApp at <b>${esc(whatsapp)}</b> within a few hours, usually the same evening.</p>
<p>Want to skip the back and forth? Pick a free 10-minute call:</p>
<p><a href="https://www.webbes.in/book" style="display:inline-block;background:#1FB259;color:#0a0a0a;text-decoration:none;font-weight:bold;padding:12px 22px">Book a 10-minute call</a></p>
<p style="color:#555">Reply to this email any time if you want to add details.</p>`,
    ),
  })
  const [tgOk, mailOk] = await Promise.all([tg, mail])
  return NextResponse.json({ ok: true, saved: Boolean(id), alerted: tgOk, emailed: mailOk })
}
