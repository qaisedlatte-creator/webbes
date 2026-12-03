import { NextRequest, NextResponse } from 'next/server'
import { KIT, canCreateRealOrder, cleanBuyer, createKitOrder, isTestKey, kitCheckoutState } from '@/lib/academy/kit'

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  if (body.company) return NextResponse.json({ error: 'Invalid request' }, { status: 400 }) // honeypot

  const buyer = cleanBuyer(body)
  if (buyer.errors.length) return NextResponse.json({ error: buyer.errors[0] }, { status: 400 })

  const state = kitCheckoutState()
  const tester = isTestKey(typeof body.test === 'string' ? body.test : null)
  // TEST mode: only someone holding the test key can start a checkout (sandbox order, or a mock with no sandbox keys).
  if (!state.open && !tester) {
    return NextResponse.json({ error: 'Checkout opens soon. Follow @webbes.academy to know when.' }, { status: 503 })
  }
  const mock = state.mode === 'TEST' && tester && !canCreateRealOrder()

  const origin = req.headers.get('origin') || new URL(req.url).origin
  const testQs = tester ? `&test=${encodeURIComponent(String(body.test))}` : ''
  const returnUrl = `${origin}/academy/kit/thanks?order_id={order_id}${testQs}`
  try {
    const order = await createKitOrder(buyer, returnUrl, mock)
    return NextResponse.json({ ...order, mock, sdkMode: state.sdkMode, amount: KIT.pricePaise, currency: 'INR' })
  } catch (err) {
    console.error('[academy/kit/checkout] order create failed', err)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 })
  }
}
