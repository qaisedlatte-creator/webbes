import { NextResponse } from 'next/server'
import { COURSES, COMMUNITY_PRICE_PER_MONTH, FOUNDING_SEATS, kitCheckoutState, seatsLeft } from '@/lib/academy/kit'

export const dynamic = 'force-dynamic'

// Read by jarvis/academy_comment_dm.py (KIT DMs only while open = true, i.e. KIT_PAY_MODE=LIVE) and the seats counter.
export async function GET() {
  const s = kitCheckoutState()
  const left = await seatsLeft()
  const courses = Object.values(COURSES).map((c) => ({
    id: c.id,
    url: `https://www.webbes.in/academy/kit#${c.anchor}`,
    price: c.pricePaise / 100,
    now: (left > 0 && c.foundingPricePaise ? c.foundingPricePaise : c.pricePaise) / 100,
  }))
  return NextResponse.json(
    { open: s.open, mode: s.mode, seatsTotal: FOUNDING_SEATS, seatsLeft: left, communityPerMonth: COMMUNITY_PRICE_PER_MONTH, courses },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
