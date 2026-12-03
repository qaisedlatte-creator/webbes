// Webbes Academy · Product #1 · the Reel Kit (keyword KIT).
// Checkout = Cashfree order (same pattern as lib/templates/cashfree.ts), delivery = a signed,
// expiring download link shown on the thank-you page the moment the order reads PAID.
//
// Modes (env KIT_PAY_MODE):
//   TEST (default) - Cashfree SANDBOX. Uses KIT_CF_TEST_APP_ID / KIT_CF_TEST_SECRET when set.
//                    With no sandbox keys, a "mock" order is allowed only with ?test=<KIT_TEST_KEY>,
//                    so the full flow (order -> paid -> download) can be tested with zero money.
//                    The public page shows "checkout opens soon" in this mode.
//   LIVE           - the live Webbes Cashfree account (CASHFREE_APP_ID / CASHFREE_SECRET_KEY, PRODUCTION).
//                    Only switch this on after Qais OKs it.

import crypto from 'crypto'

export const KIT = {
  name: 'Webbes Reel Kit',
  pricePaise: 29900, // founding price, OK'd by Qais 3 Dec 2026
  laterPricePaise: 49900,
  version: 'v1',
  fileName: 'Webbes-Reel-Kit-v1.zip',
  linkHours: 24 * 7,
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

/** What the browser needs to know: can people pay right now, and which Cashfree JS mode to load. */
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

/** In TEST mode with sandbox keys, or LIVE, we create real Cashfree orders. Otherwise a mock (TEST + test key only). */
export function canCreateRealOrder(): boolean {
  return Boolean(creds())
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

function newOrderId(mock: boolean): string {
  return `kit_${mock ? 'mock' : crypto.randomBytes(6).toString('hex')}_${crypto.randomBytes(4).toString('hex')}${Date.now().toString(36)}`
}

export function isKitOrderId(o: string): boolean {
  return /^kit_[a-z0-9]+_[a-z0-9]+$/.test(o) && o.length <= 50
}

export function isMockOrderId(o: string): boolean {
  return o.startsWith('kit_mock_')
}

export async function createKitOrder(buyer: { name: string; email: string; phone: string }, returnUrl: string, mock: boolean) {
  if (mock) {
    return { orderId: newOrderId(true), paymentSessionId: null as string | null }
  }
  const c = creds()
  if (!c) throw new Error('Kit checkout is not configured')
  const orderId = newOrderId(false)
  const res = await fetch(`${c.base}/orders`, {
    method: 'POST',
    headers: { 'x-client-id': c.id, 'x-client-secret': c.secret, 'x-api-version': API_VERSION, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: KIT.pricePaise / 100,
      order_currency: 'INR',
      customer_details: {
        customer_id: `kit_${crypto.createHash('sha256').update(buyer.email).digest('hex').slice(0, 16)}`,
        customer_phone: buyer.phone,
        customer_email: buyer.email,
        customer_name: buyer.name,
      },
      order_meta: { return_url: returnUrl },
      order_note: KIT.name,
      order_tags: { product: 'reel-kit', version: KIT.version },
    }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.message || `Cashfree order create failed (${res.status})`)
  return { orderId: json.order_id as string, paymentSessionId: json.payment_session_id as string }
}

/** PAID only when Cashfree says PAID and the amount matches the kit price. Mock orders count as PAID only in TEST mode AND with the test key. */
export async function kitOrderPaid(orderId: string, testKey?: string | null): Promise<{ paid: boolean; status: string; phone?: string; email?: string }> {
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
  const ok = json.order_status === 'PAID' && Math.round(Number(json.order_amount) * 100) >= KIT.pricePaise && json.order_currency === 'INR'
  return { paid: ok, status: json.order_status, phone: json.customer_details?.customer_phone, email: json.customer_details?.customer_email }
}

// ---------- signed download links ----------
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
  const exp = Number(e)
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false
  if (isMockOrderId(o) && kitMode() !== 'TEST') return false
  const want = Buffer.from(sig(o, exp))
  const got = Buffer.from(s)
  return want.length === got.length && crypto.timingSafeEqual(want, got)
}
