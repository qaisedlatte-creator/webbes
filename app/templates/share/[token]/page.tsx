import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { consumeShareToken } from '@/lib/templates/invites'
import TemplateRenderer from '@/components/templates/TemplateRenderer'

export const metadata: Metadata = { robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const BOT_NUMBER = '917507589157'
// Link-preview fetchers and our own headless checks must not start the one-sitting window.
const NOT_A_PERSON = /whatsapp|facebookexternalhit|facebot|bot|crawler|spider|preview|headlesschrome|curl|python|node-fetch|undici/i

export default async function SharePreviewPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ staff?: string }> }) {
  const { token } = await params
  const { staff } = await searchParams
  const ua = (await headers()).get('user-agent') || ''
  const count = !(staff === 'wbx7' || NOT_A_PERSON.test(ua))
  const invite = await consumeShareToken(token, { count })

  if (!invite) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center" style={{ background: '#f7f5f0' }}>
        <div>
          <p className="text-lg font-semibold text-black/70">This preview link isn't valid.</p>
          <p className="text-sm text-black/40 mt-2">It may have already been used, or the link is incorrect.</p>
        </div>
      </div>
    )
  }

  // 5 Dec 2026: once paid, the preview link customers already shared opens the clean live invite (no watermark, RSVP works)
  if (invite.status === 'paid') redirect(`/templates/invite/${invite.id}`)

  // 13 Dec 2026: unpaid previews are one sitting only, so the watermarked page can't be sent to guests as the invite.
  if (invite.previewExpired) {
    const wa = `https://wa.me/${BOT_NUMBER}?text=${encodeURIComponent('Hi, please reopen my invite preview')}`
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center" style={{ background: '#f7f5f0' }}>
        <div className="max-w-sm">
          <p className="text-2xl mb-3">💍</p>
          <p className="text-lg font-semibold text-black/75">This free preview has closed</p>
          <p className="text-sm text-black/50 mt-2">Previews open once. Pay the advance to unlock your final invite, with no watermark, ready to send to your guests.</p>
          <a href={wa} className="inline-block mt-6 rounded-full px-6 py-3 text-white text-sm font-semibold" style={{ background: '#25D366' }}>Message us on WhatsApp</a>
        </div>
      </div>
    )
  }

  // Strip the core photo for stock-poster templates the same way the normal
  // preview does — this link is view-once, not a way around that gate.
  const sanitizedData = invite.templateId === 'custom' ? invite.data : { ...invite.data, photoUrl: null }

  return <TemplateRenderer templateId={invite.templateId} religion={invite.religion} data={sanitizedData} watermark />
}
