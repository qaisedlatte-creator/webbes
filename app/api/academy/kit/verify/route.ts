import { NextRequest, NextResponse } from 'next/server'
import { COURSES, KIT, communityLink, courseFromOrderId, courseLink, kitOrderPaid, markPaidAndDeliver, signDownload } from '@/lib/academy/kit'

// The thank-you page (also the buyer's bookmarkable access page) calls this with the order id.
// If Cashfree says PAID: mark the order paid (once), fire delivery (email via n8n), and return the access links.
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
    const { founding, product } = await markPaidAndDeliver(orderId)
    const course = COURSES[product] ?? courseFromOrderId(orderId)
    return NextResponse.json({
      paid: true,
      status: r.status,
      course: course.id,
      courseName: course.name,
      courseUrl: courseLink(course.id),
      founding,
      communityUrl: founding ? communityLink() : null,
      download: course.id === 'ai-video' ? signDownload(orderId) : null,
      hours: KIT.linkHours,
      file: KIT.fileName,
    })
  } catch (err) {
    console.error('[academy/kit/verify] failed', orderId, err)
    return NextResponse.json({ error: 'Could not check the payment. Please refresh in a minute.' }, { status: 502 })
  }
}
