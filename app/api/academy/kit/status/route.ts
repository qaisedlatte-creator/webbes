import { NextResponse } from 'next/server'
import { KIT, kitCheckoutState } from '@/lib/academy/kit'

export const dynamic = 'force-dynamic'

// Read by jarvis/academy_comment_dm.py: KIT DMs are only sent while this says open (KIT_PAY_MODE=LIVE).
export function GET() {
  const s = kitCheckoutState()
  return NextResponse.json({ open: s.open, mode: s.mode, price: KIT.pricePaise / 100, later: KIT.laterPricePaise / 100 }, { headers: { 'Cache-Control': 'no-store' } })
}
