import { NextRequest, NextResponse } from 'next/server'
import { getInvite, markInvitePaid } from '@/lib/templates/invites'
import { verifyCashfreeWebhookSignature, inviteIdFromOrderId, getTotalPricePaise } from '@/lib/templates/cashfree'
import { sendPurchaseEvent } from '@/lib/templates/meta-capi'
import { isKitOrderId, isMockOrderId, markPaidAndDeliver } from '@/lib/academy/kit'
import { prisma } from '@/lib/prisma'

const SITE_ORIGIN = 'https://www.webbes.in'

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-webhook-signature')
  const timestamp = req.headers.get('x-webhook-timestamp')

  if (!signature || !timestamp) {
    return NextResponse.json({ error: 'Missing signature headers' }, { status: 400 })
  }

  if (!verifyCashfreeWebhookSignature(rawBody, timestamp, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let event: any
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (event.type === 'PAYMENT_SUCCESS_WEBHOOK' && event.data?.payment?.payment_status === 'SUCCESS') {
    const orderId: string | undefined = event.data?.order?.order_id

    // Webbes Academy courses (order ids kit_...): mark paid + deliver (email via n8n) if the buyer
    // closed the tab before the thank-you page did it, then record the sale for Meta. Never touches invites.
    if (orderId && isKitOrderId(orderId)) {
      if (!isMockOrderId(orderId)) {
        try {
          await markPaidAndDeliver(orderId)
        } catch (err) {
          console.error('[templates/webhook/cashfree] academy mark paid failed', orderId, err)
        }
        const row = await prisma.academyOrder.findUnique({ where: { orderId } }).catch(() => null)
        console.log('[templates/webhook/cashfree] Academy sale', orderId, row?.product)
        const result = await sendPurchaseEvent({
          inviteId: orderId,
          valueInr: row ? row.amountPaise / 100 : Number(event.data?.order?.order_amount) || 0,
          eventSourceUrl: `${SITE_ORIGIN}/academy/kit`,
          whatsapp: event.data?.customer_details?.customer_phone ?? null,
        })
        if (!result.ok) console.error('[templates/webhook/cashfree] Meta CAPI (academy) failed', orderId, result.error)
      }
      return NextResponse.json({ received: true })
    }

    const inviteId = orderId ? inviteIdFromOrderId(orderId) : null

    if (inviteId) {
      try {
        const invite = await getInvite(inviteId)
        const amountPaidPaise = invite ? getTotalPricePaise({ rsvpEnabled: invite.rsvpEnabled, songEnabled: invite.songEnabled }) : undefined
        const { invite: paidInvite, alreadyPaid } = await markInvitePaid(inviteId, { orderId, amountPaidPaise })

        // This request comes from Cashfree's servers, not the customer's
        // browser — no useful IP/UA/cookies here, so match quality relies on
        // the hashed WhatsApp number alone. `alreadyPaid` guards against
        // firing Purchase twice if the client-side verify call already did.
        if (!alreadyPaid && paidInvite.amountPaidPaise != null) {
          const result = await sendPurchaseEvent({
            inviteId,
            valueInr: paidInvite.amountPaidPaise / 100,
            eventSourceUrl: `${SITE_ORIGIN}/templates/preview/${inviteId}`,
            whatsapp: paidInvite.whatsapp,
          })
          if (!result.ok) console.error('[templates/webhook/cashfree] Meta CAPI Purchase send failed', inviteId, result.error)
        }
      } catch (err) {
        console.error('[templates/webhook/cashfree] failed to mark invite paid', inviteId, err)
        return NextResponse.json({ error: 'Could not update invite' }, { status: 500 })
      }
    } else {
      console.error('[templates/webhook/cashfree] could not recover invite id from order', orderId)
    }
  }

  return NextResponse.json({ received: true })
}
