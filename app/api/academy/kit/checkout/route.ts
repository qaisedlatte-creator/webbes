import { NextRequest, NextResponse } from 'next/server'
import { COURSES, canCreateRealOrder, cleanBuyer, createKitOrder, isCourseId, isTestKey, kitCheckoutState } from '@/lib/academy/kit'

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  if (body.company) return NextResponse.json({ error: 'Invalid request' }, { status: 400 }) // honeypot

  const courseId = body.course ?? 'ai-video' // old Reel Kit form posted no course
  if (!isCourseId(courseId)) return NextResponse.json({ error: 'Unknown course' }, { status: 400 })
  const course = COURSES[courseId]

  const buyer = cleanBuyer(body)
  if (buyer.errors.length) return NextResponse.json({ error: buyer.errors[0] }, { status: 400 })

  const state = kitCheckoutState()
  const tester = isTestKey(typeof body.test === 'string' ? body.test : null)
  if (!state.open && !tester) {
    return NextResponse.json({ error: 'Checkout opens Sun 13 Dec, 7 PM IST. Follow @webbes.academy to know when.' }, { status: 503 })
  }
  const mock = state.mode === 'TEST' && tester && !canCreateRealOrder()

  const origin = req.headers.get('origin') || new URL(req.url).origin
  const testQs = tester ? `&test=${encodeURIComponent(String(body.test))}` : ''
  try {
    const order = await createKitOrder(
      course,
      buyer,
      () => `${origin}/academy/kit/thanks?order_id={order_id}${testQs}`,
      mock,
      typeof body.src === 'string' ? body.src : null,
    )
    return NextResponse.json({ ...order, mock, sdkMode: state.sdkMode, course: course.id, currency: 'INR' })
  } catch (err) {
    console.error('[academy/kit/checkout] order create failed', err)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 })
  }
}
