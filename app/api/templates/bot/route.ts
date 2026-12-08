// 2 Dec 2026 (Friday): server-to-server API for the WhatsApp wedding bot (n8n). Secured by the x-bot-key header (env BOT_KEY).
//   { action: 'preview', variant, whatsapp, contactName, brideName, groomName, date, time, venue, venueCity, eventLabel, rsvp,
//     optional: nameOrder, monogram, monogramStyle, heroSubtitle, endDate, venueAddress, groomParents, brideParents, mapsUrl }
//      -> creates (or updates, same whatsapp + variant) a DRAFT invite and returns its watermarked preview link
//         (previewUrl = /templates/share/<token>: watermark, no self-serve pay bar, so the customer never sees builder prices).
//         The abandoned-cart reminder is switched off for bot invites (the bot does its own follow-ups).
//   { action: 'paid', id, orderId?, amountPaise? }
//      -> marks the invite paid: the watermark goes off and /templates/invite/<id> becomes the live link (+ RSVP dashboard if enabled).
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getVariant } from '@/lib/templates/posterVariants'
import crypto from 'crypto'
import { deleteInvite, markInvitePaid, upsertInvite } from '@/lib/templates/invites'
import { editInvite } from '@/lib/templates/botEdit'
import type { InviteData } from '@/lib/templates/types'

const SITE = 'https://www.webbes.in'
const s = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function isoDate(raw: string): string {
  if (!raw) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const d = new Date(raw.replace(/(\d+)(st|nd|rd|th)/i, '$1'))
  if (isNaN(d.getTime())) return raw
  if (!/\d{4}/.test(raw)) { const now = new Date(); d.setFullYear(now.getFullYear()); if (d.getTime() < now.getTime() - 864e5) d.setFullYear(now.getFullYear() + 1) }
  return d.toISOString().slice(0, 10)
}

// 4 Dec 2026 (Friday): fields a human fixed by hand (data.lockedFields) are never overwritten by a STALE bot preview.
// 8 Dec 2026 (Friday): but a FRESH customer change must go through. data.botLast = what the bot sent last time: if the bot now
// sends a different value for a locked field, the customer asked for it (Aamir: 'updated' 3x, nothing changed) -> apply it.
// Same value as last time (stale memory) or no history yet -> the hand fix stays.
function lockKeep(prev: Record<string, unknown>, next: Record<string, unknown>, sent: Record<string, unknown> = {}) {
  const locked = Array.isArray(prev.lockedFields) ? (prev.lockedFields as string[]) : []
  const last = (prev.botLast && typeof prev.botLast === 'object' ? prev.botLast : {}) as Record<string, unknown>
  for (const k of locked) {
    if (!(k in prev)) continue
    const fresh = k in sent && k in last && JSON.stringify(sent[k]) !== JSON.stringify(last[k]) && String(sent[k] ?? '') !== ''
    if (!fresh) next[k] = prev[k]
  }
  return next
}

export async function POST(req: NextRequest) {
  const key = process.env.BOT_KEY
  if (!key || req.headers.get('x-bot-key') !== key) return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  let b: Record<string, unknown>
  try { b = (await req.json()) as Record<string, unknown> } catch { return NextResponse.json({ error: 'bad json' }, { status: 400 }) }

  if (b.action === 'preview') {
    const variant = getVariant(s(b.variant, 60))
    if (!variant) return NextResponse.json({ error: 'unknown variant' }, { status: 400 })
    const whatsapp = s(b.whatsapp, 20).replace(/\D/g, '')
    const brideName = s(b.brideName), groomName = s(b.groomName)
    if (!whatsapp || !brideName || !groomName) return NextResponse.json({ error: 'whatsapp, brideName and groomName are required' }, { status: 400 })
    const data = {
      brideName, groomName,
      date: isoDate(s(b.date, 40)), time: s(b.time, 60), venue: s(b.venue), venueCity: s(b.venueCity),
      ...(s(b.eventLabel, 60) ? { eventLabel: s(b.eventLabel, 60) } : {}),
      colorPresetId: variant.kind === 'envelope' ? variant.colorPresetId : '',
    }
    const draft = await prisma.invite.findFirst({ where: { whatsapp, templateId: variant.id, status: { not: 'paid' } }, orderBy: { createdAt: 'desc' } })
    // 8 Dec 2026 (Friday): a PAID customer's change (Aamir, Thesni) must edit their paid invite, not build a new draft nobody sees.
    const paidInv = draft ? null : await prisma.invite.findFirst({ where: { whatsapp, status: 'paid' }, orderBy: [{ paidAt: 'desc' }, { updatedAt: 'desc' }] })
    const existing = draft || paidInv
    // 4 Dec 2026 (Friday): a new bot preview must never wipe what the customer already asked for (name order, monogram,
    // wording, parents, photos...). Keep the old data, overwrite only what the bot sends now; accept the extra fields too.
    const prev = (existing?.data as Record<string, unknown>) || {}
    const extra: Record<string, unknown> = {}
    if (b.nameOrder === 'groomFirst' || b.nameOrder === 'brideFirst') extra.nameOrder = b.nameOrder
    if (s(b.monogram, 12)) { extra.monogram = s(b.monogram, 12); if (/^[A-Z](\s*[&+]?\s*)[A-Z]$/.test(s(b.monogram, 12))) extra.monogramStyle = 'caps' }
    if (b.monogramStyle === 'caps' || b.monogramStyle === 'script') extra.monogramStyle = b.monogramStyle
    if (s(b.heroSubtitle, 160)) extra.heroSubtitle = s(b.heroSubtitle, 160)
    // 4 Dec 2026 (Friday, patch 24): a second event (reception on another date/venue) + parents + map pin, like the hand fixes.
    if (s(b.endDate, 40)) { const e = isoDate(s(b.endDate, 40)); if (/^\d{4}-\d{2}-\d{2}$/.test(e)) extra.endDate = e }
    if (s(b.venueAddress, 200)) extra.venueAddress = s(b.venueAddress, 200)
    if (s(b.groomParents, 120)) extra.groomParents = s(b.groomParents, 120)
    if (s(b.brideParents, 120)) extra.brideParents = s(b.brideParents, 120)
    // 8 Dec 2026 (Qais): 2 couples in ONE invite (Rs 1,399) -> optional second couple
    if (s(b.brideName2) && s(b.groomName2)) { extra.brideName2 = s(b.brideName2); extra.groomName2 = s(b.groomName2) }
    if (s(b.brideParents2, 120)) extra.brideParents2 = s(b.brideParents2, 120)
    if (s(b.groomParents2, 120)) extra.groomParents2 = s(b.groomParents2, 120)
    if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\//i.test(s(b.mapsUrl, 200))) extra.mapsUrl = s(b.mapsUrl, 200)
    const sent: Record<string, unknown> = { ...data, ...extra }
    const merged = lockKeep(prev, { ...prev, ...sent }, sent)
    const changed = Object.keys(sent).filter(k => JSON.stringify(prev[k] ?? '') !== JSON.stringify(merged[k] ?? ''))
    const invite = await upsertInvite({
      id: existing?.id, templateId: paidInv ? paidInv.templateId : variant.id, religion: paidInv ? (paidInv.religion as typeof variant.religion) : variant.religion,
      data: { ...merged, botLast: sent } as Partial<InviteData>,
      whatsapp, contactName: s(b.contactName, 40) || undefined, ...(paidInv ? (b.rsvp === true ? { rsvpEnabled: true } : {}) : { rsvpEnabled: b.rsvp === true }),
    })
    const row = await prisma.invite.update({
      where: { id: invite.id },
      data: { reminderSentAt: new Date(), ...(invite.previewShareToken ? {} : { previewShareToken: crypto.randomBytes(16).toString('hex') }) },
    })
    const liveUrl = `${SITE}/templates/invite/${invite.id}`
    return NextResponse.json({ id: invite.id, status: invite.status, previewUrl: invite.status === 'paid' ? liveUrl : `${SITE}/templates/share/${row.previewShareToken}`, editorUrl: `${SITE}/templates/preview/${invite.id}`, liveUrl, changed })
  }

  if (b.action === 'paid') {
    const id = s(b.id, 40)
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
    try {
      const { invite, alreadyPaid } = await markInvitePaid(id, {
        orderId: s(b.orderId, 80) || undefined,
        amountPaidPaise: typeof b.amountPaise === 'number' ? b.amountPaise : undefined,
      })
      return NextResponse.json({
        id, alreadyPaid, liveUrl: `${SITE}/templates/invite/${id}`,
        dashboardUrl: invite.rsvpDashboardToken ? `${SITE}/templates/dashboard/${invite.rsvpDashboardToken}` : '',
      })
    } catch (e) {
      return NextResponse.json({ error: String((e as Error).message || e) }, { status: 404 })
    }
  }
  // 8 Dec 2026 (Friday): customer change request -> write + verify on the real page. Reply "updated" ONLY when ok === true.
  //   { action: 'edit', id? | whatsapp, changes: { field: value }, clear?: [field], respectLocks?: bool, lock?: bool (bot: false) }
  if (b.action === 'edit') {
    const r = await editInvite({
      id: s(b.id, 40) || undefined, whatsapp: s(b.whatsapp, 20) || undefined,
      changes: (b.changes && typeof b.changes === 'object' ? b.changes : {}) as Record<string, unknown>,
      clear: Array.isArray(b.clear) ? (b.clear as unknown[]).map(String) : [], respectLocks: b.respectLocks === true, lock: b.lock !== false,
    })
    return NextResponse.json(r, { status: r.error ? 404 : 200 })
  }
  if (b.action === 'get') {   // read-only: what the invite holds now (for the bot / fallback tool)
    const id = s(b.id, 40), wa = s(b.whatsapp, 20).replace(/\D/g, '')
    const inv = id ? await prisma.invite.findUnique({ where: { id } }) : wa ? await prisma.invite.findFirst({ where: { whatsapp: wa }, orderBy: { updatedAt: 'desc' } }) : null
    if (!inv) return NextResponse.json({ error: 'not found' }, { status: 404 })
    return NextResponse.json({ id: inv.id, status: inv.status, templateId: inv.templateId, updatedAt: inv.updatedAt, data: inv.data, previewUrl: inv.previewShareToken ? `${SITE}/templates/share/${inv.previewShareToken}` : '', liveUrl: `${SITE}/templates/invite/${inv.id}` })
  }
  if (b.action === 'delete') {   // test clean-up only: never deletes a paid invite
    const id = s(b.id, 40)
    const inv = id ? await prisma.invite.findUnique({ where: { id } }) : null
    if (!inv) return NextResponse.json({ error: 'not found' }, { status: 404 })
    if (inv.status === 'paid' && b.force !== true) return NextResponse.json({ error: 'paid invite, pass force:true' }, { status: 409 })
    return NextResponse.json({ deleted: await deleteInvite(id) })
  }
  return NextResponse.json({ error: 'unknown action' }, { status: 400 })
}
