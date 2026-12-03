import { NextRequest, NextResponse } from 'next/server'
import { KIT, kitOrderPaid, signDownload } from '@/lib/academy/kit'

// The thank-you page calls this with the order id. If Cashfree says PAID, the buyer gets a signed download link at once.
export async function POST(req: NextRequest) {
  let body: { orderId?: string; test?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const orderId = String(body.orderId || '')
  try {
    const r = await kitOrderPaid(orderId, body.test)
    if (!r.paid) return NextResponse.json({ paid: false, status: r.status }, { status: 402 })
    return NextResponse.json({ paid: true, status: r.status, download: signDownload(orderId), hours: KIT.linkHours, file: KIT.fileName })
  } catch (err) {
    console.error('[academy/kit/verify] failed', orderId, err)
    return NextResponse.json({ error: 'Could not check the payment. Please refresh in a minute.' }, { status: 502 })
  }
}
