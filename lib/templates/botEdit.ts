// 8 Dec 2026 (Friday, Qais 12:36 AM "automate wedding edits"): apply a customer's change to an invite, then PROVE it.
// Used by POST /api/templates/bot { action: 'edit' } (the WhatsApp bot) and by Friday's fallback tool.
// Rules:
//  - Only whitelisted fields, each validated. Anything else -> `skipped` (the bot must NOT say "updated").
//  - lockedFields protect hand fixes from STALE bot previews. A customer's own explicit edit may change a locked field
//    (they are the authority); the field stays locked afterwards and the change is listed in `unlockedEdits` so a human sees it.
//    Pass respectLocks:true to refuse locked fields instead.
//  - After the write: re-read the row AND fetch the real page HTML the customer opens (share link, or live link when paid)
//    and check every new value is really there. `ok` is true only when every requested change is verified on the page.
import { RELIGION_PRESETS } from './religion-themes'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

const SITE = 'https://www.webbes.in'
const str = (max: number) => (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined)
const oneOf = <T extends string>(...vals: T[]) => (v: unknown) => (vals.includes(v as T) ? (v as T) : undefined)
const bool = (v: unknown) => (typeof v === 'boolean' ? v : undefined)

export function isoDate(raw: string): string {
  if (!raw) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const d = new Date(raw.replace(/(\d+)(st|nd|rd|th)/i, '$1'))
  if (isNaN(d.getTime())) return ''
  if (!/\d{4}/.test(raw)) { const now = new Date(); d.setFullYear(now.getFullYear()); if (d.getTime() < now.getTime() - 864e5) d.setFullYear(now.getFullYear() + 1) }
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
}
const date = (v: unknown) => { const s = str(40)(v); if (!s) return undefined; const d = isoDate(s); return d || undefined }
const maps = (v: unknown) => { const s = str(300)(v); return s && /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\//i.test(s) ? s : undefined }
const audio = (v: unknown) => { const s = str(400)(v); return s && (/^\/music\/[\w.-]+\.(m4a|mp3)$/i.test(s) || /^https:\/\/[\w.-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+\.(m4a|mp3)$/i.test(s)) ? s : undefined }
const photo = (v: unknown) => { const s = str(400)(v); return s && /^https:\/\/[\w.-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+\.(jpe?g|png|webp)$/i.test(s) ? s : undefined }

// field -> validator. Blank strings are allowed for optional text (pass "" via clear: [...]).
const FIELDS: Record<string, (v: unknown) => unknown> = {
  brideName: str(120), groomName: str(120), date, endDate: date, time: str(80), venue: str(160), venueCity: str(120),
  venueAddress: str(240), mapsUrl: maps, eventLabel: str(60), heroSubtitle: str(240), closingLine: str(240), footerBlessing: str(240),
  brideParents: str(160), groomParents: str(160),
  brideName2: str(120), groomName2: str(120), brideParents2: str(160), groomParents2: str(160),   // 8 Dec 2026: 2 couples in 1 invite (Rs 1,399)
  nameOrder: oneOf('brideFirst', 'groomFirst'), monogram: str(12),
  monogramStyle: oneOf('script', 'caps'), nameStyle: oneOf('serif', 'script'), showCountdown: bool, showLocation: bool,
  showWeddingDetails: bool, showPetals: bool, audioUrl: audio, photoUrl: photo, posterUrl: photo,   // 10 Dec 2026: couple's poster = opening page + link preview
  colorPresetId: oneOf(...Object.values(RELIGION_PRESETS).flat().map(p => p.id)),   // 8 Dec 2026: recolour (Mufeed: maroon like his reference)
}
const CLEARABLE = new Set(['endDate', 'time', 'venueCity', 'venueAddress', 'mapsUrl', 'heroSubtitle', 'closingLine', 'footerBlessing', 'brideParents', 'groomParents', 'monogram', 'audioUrl', 'photoUrl', 'posterUrl', 'brideName2', 'groomName2', 'brideParents2', 'groomParents2'])

export type EditResult = {
  ok: boolean; id?: string; status?: string; previewUrl?: string; liveUrl?: string; pageUrl?: string
  applied: Record<string, unknown>; skipped: { field: string; reason: string }[]; verified: Record<string, boolean>
  unlockedEdits: string[]; unchanged: string[]; hiddenUntilPaid: string[]; error?: string
}

function pageNeedle(v: unknown): string[] {
  // how a value appears in the page HTML (RSC payload is JSON, sometimes escaped once more)
  if (typeof v === 'boolean') return []          // booleans: checked in the DB row only
  const s = String(v)
  const j = JSON.stringify(s).slice(1, -1)
  const u = (x: string) => x.replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/>/g, '\\u003e')   // RSC escapes these
  const h = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')            // visible HTML text
  const dbl = (x: string) => x.replace(/\\/g, '\\\\').replace(/"/g, '\\"')                                  // JSON inside JSON
  return [...new Set([s, j, u(j), h(s), dbl(j), dbl(u(j))])]
}

export async function editInvite(input: { id?: string; whatsapp?: string; changes?: Record<string, unknown>; clear?: string[]; respectLocks?: boolean; verifyPage?: boolean; lock?: boolean }): Promise<EditResult> {
  const out: EditResult = { ok: false, applied: {}, skipped: [], verified: {}, unlockedEdits: [], unchanged: [], hiddenUntilPaid: [] }
  const wa = String(input.whatsapp || '').replace(/\D/g, '')
  const row = input.id
    ? await prisma.invite.findUnique({ where: { id: String(input.id) } })
    : wa ? await prisma.invite.findFirst({ where: { whatsapp: wa }, orderBy: { updatedAt: 'desc' } }) : null
  if (!row) return { ...out, error: 'invite not found' }
  const prev = { ...((row.data as Record<string, unknown>) || {}) }
  const locked = new Set(Array.isArray(prev.lockedFields) ? (prev.lockedFields as string[]) : [])
  const want: Record<string, unknown> = {}
  for (const [k, raw] of Object.entries(input.changes || {})) {
    const val = FIELDS[k] ? FIELDS[k](raw) : undefined
    if (!FIELDS[k]) { out.skipped.push({ field: k, reason: 'not editable by the bot' }); continue }
    if (val === undefined) { out.skipped.push({ field: k, reason: 'invalid value' }); continue }
    want[k] = val
  }
  for (const k of input.clear || []) {
    if (CLEARABLE.has(k)) want[k] = k === 'audioUrl' || k === 'photoUrl' ? null : ''
    else out.skipped.push({ field: k, reason: 'cannot be cleared' })
  }
  for (const k of Object.keys(want)) {
    if (JSON.stringify(prev[k] ?? null) === JSON.stringify(want[k])) { out.unchanged.push(k); delete want[k]; continue }
    if (locked.has(k)) {
      if (input.respectLocks) { out.skipped.push({ field: k, reason: 'locked (hand fix)' }); delete want[k] }
      else out.unlockedEdits.push(k)
    }
  }
  if (!Object.keys(want).length) {
    out.id = row.id; out.status = row.status
    out.ok = out.unchanged.length > 0 && out.skipped.length === 0   // nothing to do: already like that
    return out
  }
  // backup of the previous data inside the row (last 5 edits)
  const hist = Array.isArray(prev.editHistory) ? (prev.editHistory as unknown[]).slice(-4) : []
  const before: Record<string, unknown> = {}; for (const k of Object.keys(want)) before[k] = prev[k] ?? null
  hist.push({ t: new Date().toISOString(), before })
  // lock (default) = a hand/Friday edit the bot's stale memory must not undo; the bot's own edits pass lock:false
  if (input.lock !== false) for (const k of Object.keys(want)) locked.add(k)
  const next = { ...prev, ...want, lockedFields: [...locked], editHistory: hist }
  const token = row.previewShareToken || crypto.randomBytes(16).toString('hex')
  await prisma.invite.update({ where: { id: row.id }, data: { data: next as object, ...(row.previewShareToken ? {} : { previewShareToken: token }) } })
  out.applied = want; out.id = row.id; out.status = row.status
  out.previewUrl = `${SITE}/templates/share/${token}`; out.liveUrl = `${SITE}/templates/invite/${row.id}`
  // verify 1: the row really holds the new values
  const again = await prisma.invite.findUnique({ where: { id: row.id } })
  const ad = (again?.data as Record<string, unknown>) || {}
  for (const k of Object.keys(want)) out.verified[k] = JSON.stringify(ad[k] ?? null) === JSON.stringify(want[k])
  // verify 2: the page the customer opens shows them
  if (input.verifyPage !== false) {
    out.pageUrl = row.status === 'paid' ? out.liveUrl : out.previewUrl
    let html = ''
    try { const r = await fetch(out.pageUrl + (out.pageUrl.includes('?') ? '&' : '?') + 'v=' + Date.now(), { cache: 'no-store' }); html = r.ok ? await r.text() : '' } catch { html = '' }
    for (const k of Object.keys(want)) {
      const v = want[k]
      if (!out.verified[k]) continue
      if (v === '' || v === null || typeof v === 'boolean') continue   // cleared / toggles: the DB check is the proof
      // the watermarked preview never shows the photo (share page sets photoUrl null until paid): DB check only, flagged
      if (k === 'photoUrl' && row.status !== 'paid') { out.hiddenUntilPaid.push(k); continue }
      out.verified[k] = !!html && pageNeedle(v).some(n => html.includes(n))
    }
  }
  out.ok = Object.values(out.verified).every(Boolean) && out.skipped.length === 0
  return out
}
