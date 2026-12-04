// Webbes Academy checkout (/academy/kit): three courses, one Cashfree flow.
// Prices are Qais's final decision (5 Dec 2026):
//   Website course  ₹199  (founding: ₹99 for the first 50 seats)
//   AI video course ₹399  (includes the Reel Kit download)
//   AI automation   ₹1,999
// Founding offer: the first 50 buyers (any course, real paid LIVE orders) get the Academy community free.
// After 50: community ₹199/month, and the Website course goes back to ₹199.
//
// Modes (env KIT_PAY_MODE):
//   TEST (default) - Cashfree SANDBOX (KIT_CF_TEST_APP_ID / KIT_CF_TEST_SECRET) or, with no sandbox keys,
//                    a mock order allowed only with ?test=<KIT_TEST_KEY>. The public page shows
//                    "checkout opens Sun 13 Dec, 7 PM" in this mode.
//   LIVE           - live Webbes Cashfree account. Only after Qais says "kit live".

import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

export type CourseId = 'website' | 'ai-video' | 'automation'

export type Course = {
  id: CourseId
  code: string // goes into the order id
  anchor: string // #website, #ai-video, #automation
  name: string
  pricePaise: number
  foundingPricePaise: number | null // only the Website course has a founding price
}

export const COURSES: Record<CourseId, Course> = {
  website: { id: 'website', code: 'web', anchor: 'website', name: 'Websites that don’t look like AI slop', pricePaise: 19900, foundingPricePaise: 9900 },
  'ai-video': { id: 'ai-video', code: 'vid', anchor: 'ai-video', name: 'AI video (includes the Reel Kit)', pricePaise: 39900, foundingPricePaise: null },
  automation: { id: 'automation', code: 'aut', anchor: 'automation', name: 'AI automation', pricePaise: 199900, foundingPricePaise: null },
}

export const FOUNDING_SEATS = 50
export const COMMUNITY_PRICE_PER_MONTH = 199

// The Reel Kit zip now ships inside the AI video course.
export const KIT = {
  name: 'Webbes Reel Kit',
  version: 'v1',
  fileName: 'Webbes-Reel-Kit-v1.zip',
  linkHours: 24 * 7,
}

export function isCourseId(x: unknown): x is CourseId {
  return x === 'website' || x === 'ai-video' || x === 'automation'
}

const API_VERSION = '2023-08-01'

export type KitMode = 'LIVE' | 'TEST'

export function kitMode(): KitMode {
  return (process.env.KIT_PAY_MODE || 'TEST').toUpperCase() === 'LIVE' ? 'LIVE' : 'TEST'
}

function creds(): { base: string; id: string; secret: string } | null {
  if (kitMode() === 'LIVE') {
    if (!process.env.CASHFREE_APP_ID || !process.env.CASHFREE_SECRET_KEY) return null
    const prod = (process.env.CASHFREE_ENV || 'TEST').toUpperCase() === 'PRODUCTION'
    return {
      base: prod ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg',
      id: process.env.CASHFREE_APP_ID,
      secret: process.env.CASHFREE_SECRET_KEY,
    }
  }
  if (process.env.KIT_CF_TEST_APP_ID && process.env.KIT_CF_TEST_SECRET) {
    return { base: 'https://sandbox.cashfree.com/pg', id: process.env.KIT_CF_TEST_APP_ID, secret: process.env.KIT_CF_TEST_SECRET }
  }
  return null
}

export function kitCheckoutState(): { open: boolean; sdkMode: 'production' | 'sandbox'; mode: KitMode } {
  const c = creds()
  return {
    open: kitMode() === 'LIVE' && Boolean(c),
    sdkMode: c?.base.includes('api.cashfree.com') ? 'production' : 'sandbox',
    mode: kitMode(),
  }
}

export function isTestKey(k: string | null | undefined): boolean {
  const want = process.env.KIT_TEST_KEY
  if (!want || !k) return false
  const a = Buffer.from(k)
  const b = Buffer.from(want)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function canCreateRealOrder(): boolean {
  return Boolean(creds())
}

// ---------- founding seats (real count, LIVE paid orders only) ----------
export async function foundingTaken(mode: KitMode = 'LIVE'): Promise<number> {
  try {
    return await prisma.academyOrder.count({ where: { status: 'PAID', mode, founding: true } })
  } catch (err) {
    console.error('[academy] seat count failed', err)
    return 0
  }
}

/** Seats left on the public counter. Always counts LIVE sales only, so test orders never move it. */
export async function seatsLeft(): Promise<number> {
  return Math.max(0, FOUNDING_SEATS - (await foundingTaken('LIVE')))
}

/** Price right now for a course (Website = ₹99 while founding seats are left). `mode` decides whose seats count. */
export async function currentPricePaise(course: Course, mode: KitMode = kitMode()): Promise<{ paise: number; foundingOpen: boolean }> {
  const left = Math.max(0, FOUNDING_SEATS - (await foundingTaken(mode)))
  const foundingOpen = left > 0
  return { paise: foundingOpen && course.foundingPricePaise ? course.foundingPricePaise : course.pricePaise, foundingOpen }
}

function phone10(raw: string): string {
  const d = (raw || '').replace(/\D/g, '').slice(-10)
  return d.length === 10 ? d : ''
}

export function cleanBuyer(b: { name?: unknown; email?: unknown; phone?: unknown }) {
  const name = String(b.name ?? '').trim().slice(0, 80)
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 120)
  const phone = phone10(String(b.phone ?? ''))
  const errors: string[] = []
  if (name.length < 2) errors.push('Please enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('Please enter a valid email.')
  if (!phone) errors.push('Please enter a 10-digit WhatsApp number.')
  return { name, email, phone, errors }
}

// Order ids: kit_<code>-<hex>_<hex> (real), kit_mock-<code>_<hex> (test mock). Old Reel Kit ids kit_<hex>_<hex> still parse.
function newOrderId(course: Course, mock: boolean): string {
  const tail = `${crypto.randomBytes(4).toString('hex')}${Date.now().toString(36)}`
  return mock ? `kit_mock-${course.code}_${tail}` : `kit_${course.code}-${crypto.randomBytes(5).toString('hex')}_${tail}`
}

export function isKitOrderId(o: string): boolean {
  return /^kit_[a-z0-9-]+_[a-z0-9]+$/.test(o) && o.length <= 60
}

export function isMockOrderId(o: string): boolean {
  return o.startsWith('kit_mock')
}

export function courseFromOrderId(o: string): Course {
  const m = /^kit_(?:mock-)?([a-z]{3})[-_]/.exec(o)
  const found = Object.values(COURSES).find((c) => c.code === m?.[1])
  return found || COURSES['ai-video'] // legacy Reel Kit orders
}

export async function createKitOrder(
  course: Course,
  buyer: { name: string; email: string; phone: string },
  returnUrlFor: (orderId: string) => string,
  mock: boolean,
  source: string | null,
) {
  const mode = kitMode()
  const { paise } = await currentPricePaise(course, mode)
  const orderId = newOrderId(course, mock)
  await prisma.academyOrder.create({
    data: { orderId, product: course.id, amountPaise: paise, mode, name: buyer.name, email: buyer.email, phone: buyer.phone, source: source?.slice(0, 80) || null },
  })
  if (mock) return { orderId, paymentSessionId: null as string | null, amountPaise: paise }

  const c = creds()
  if (!c) throw new Error('Checkout is not configured')
  const res = await fetch(`${c.base}/orders`, {
    method: 'POST',
    headers: { 'x-client-id': c.id, 'x-client-secret': c.secret, 'x-api-version': API_VERSION, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: paise / 100,
      order_currency: 'INR',
      customer_details: {
        customer_id: `acd_${crypto.createHash('sha256').update(buyer.email).digest('hex').slice(0, 16)}`,
        customer_phone: buyer.phone,
        customer_email: buyer.email,
        customer_name: buyer.name,
      },
      order_meta: { return_url: returnUrlFor(orderId) },
      order_note: `Webbes Academy: ${course.id}`,
      order_tags: { product: course.id },
    }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.message || `Cashfree order create failed (${res.status})`)
  return { orderId: json.order_id as string, paymentSessionId: json.payment_session_id as string, amountPaise: paise }
}

/** PAID only when Cashfree says PAID and the amount covers what we asked for. Mock = PAID only in TEST with the test key. */
export async function kitOrderPaid(orderId: string, testKey?: string | null): Promise<{ paid: boolean; status: string }> {
  if (!isKitOrderId(orderId)) return { paid: false, status: 'INVALID' }
  if (isMockOrderId(orderId)) {
    return kitMode() === 'TEST' && isTestKey(testKey) ? { paid: true, status: 'PAID (TEST MOCK)' } : { paid: false, status: 'INVALID' }
  }
  const c = creds()
  if (!c) return { paid: false, status: 'NOT_CONFIGURED' }
  const res = await fetch(`${c.base}/orders/${encodeURIComponent(orderId)}`, {
    headers: { 'x-client-id': c.id, 'x-client-secret': c.secret, 'x-api-version': API_VERSION },
    cache: 'no-store',
  })
  const json = await res.json()
  if (!res.ok) return { paid: false, status: 'NOT_FOUND' }
  const row = await prisma.academyOrder.findUnique({ where: { orderId } }).catch(() => null)
  const want = row?.amountPaise ?? courseFromOrderId(orderId).foundingPricePaise ?? courseFromOrderId(orderId).pricePaise
  const ok = json.order_status === 'PAID' && Math.round(Number(json.order_amount) * 100) >= want && json.order_currency === 'INR'
  return { paid: ok, status: json.order_status }
}

// ---------- mark paid + deliver (idempotent: verify page and Cashfree webhook can both call it) ----------
export function accessUrl(orderId: string): string {
  return `https://www.webbes.in/academy/kit/thanks?order_id=${encodeURIComponent(orderId)}`
}

export function courseLink(course: CourseId): string | null {
  const env = { website: process.env.ACADEMY_WEBSITE_COURSE_URL, 'ai-video': process.env.ACADEMY_AIVIDEO_COURSE_URL, automation: process.env.ACADEMY_AUTOMATION_COURSE_URL }[course]
  return env || null
}

export function communityLink(): string | null {
  return process.env.ACADEMY_COMMUNITY_URL || null
}

export async function markPaidAndDeliver(orderId: string): Promise<{ founding: boolean; product: CourseId }> {
  const row = await prisma.academyOrder.findUnique({ where: { orderId } })
  if (!row) return { founding: false, product: courseFromOrderId(orderId).id }
  if (row.status === 'PAID') return { founding: row.founding, product: row.product as CourseId }

  // Claim the PAID transition once.
  const claimed = await prisma.academyOrder.updateMany({ where: { orderId, status: 'PENDING' }, data: { status: 'PAID', paidAt: new Date() } })
  if (claimed.count === 0) {
    const again = await prisma.academyOrder.findUnique({ where: { orderId } })
    return { founding: Boolean(again?.founding), product: row.product as CourseId }
  }
  const taken = await foundingTaken(row.mode as KitMode)
  const founding = taken < FOUNDING_SEATS
  if (founding) await prisma.academyOrder.update({ where: { orderId }, data: { founding: true } })

  await deliver({ ...row, founding })
  return { founding, product: row.product as CourseId }
}

async function deliver(row: { orderId: string; product: string; amountPaise: number; mode: string; name: string; email: string; phone: string; founding: boolean }) {
  const hook = process.env.ACADEMY_DELIVERY_WEBHOOK
  const course = COURSES[row.product as CourseId] ?? COURSES['ai-video']
  let note = 'no webhook set'
  if (hook) {
    try {
      const r = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-academy-secret': process.env.ACADEMY_DELIVERY_SECRET || '' },
        body: JSON.stringify({
          event: 'academy_paid',
          test: row.mode !== 'LIVE',
          orderId: row.orderId,
          product: course.id,
          productName: course.name,
          amountInr: row.amountPaise / 100,
          founding: row.founding,
          name: row.name,
          email: row.email,
          phone: `91${row.phone}`,
          accessUrl: accessUrl(row.orderId),
          courseUrl: courseLink(course.id),
          communityUrl: row.founding ? communityLink() : null,
          communityPrice: COMMUNITY_PRICE_PER_MONTH,
          seatsLeft: Math.max(0, FOUNDING_SEATS - (await foundingTaken(row.mode as KitMode))),
        }),
        signal: AbortSignal.timeout(8000),
      })
      note = `webhook ${r.status}`
    } catch (err) {
      note = `webhook error: ${err instanceof Error ? err.message : String(err)}`.slice(0, 200)
    }
  }
  await prisma.academyOrder.update({ where: { orderId: row.orderId }, data: { deliveredAt: new Date(), deliveryNote: note } }).catch(() => {})
}

// ---------- signed Reel Kit download links (AI video course) ----------
function secret(): string {
  const s = process.env.KIT_DOWNLOAD_SECRET
  if (!s) throw new Error('KIT_DOWNLOAD_SECRET missing')
  return s
}

function sig(orderId: string, exp: number): string {
  return crypto.createHmac('sha256', secret()).update(`${orderId}.${exp}`).digest('base64url')
}

export function signDownload(orderId: string, hours = KIT.linkHours): string {
  const exp = Math.floor(Date.now() / 1000) + hours * 3600
  return `/api/academy/kit/download?o=${encodeURIComponent(orderId)}&e=${exp}&s=${sig(orderId, exp)}`
}

export function verifyDownload(o: string | null, e: string | null, s: string | null): boolean {
  if (!o || !e || !s || !isKitOrderId(o)) return false
  if (courseFromOrderId(o).id !== 'ai-video') return false
  const exp = Number(e)
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false
  if (isMockOrderId(o) && kitMode() !== 'TEST') return false
  const want = Buffer.from(sig(o, exp))
  const got = Buffer.from(s)
  return want.length === got.length && crypto.timingSafeEqual(want, got)
}
