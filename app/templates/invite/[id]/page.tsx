import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getInvite } from '@/lib/templates/invites'
import TemplateRenderer from '@/components/templates/TemplateRenderer'
import PosterIntro from '@/components/templates/template-01/PosterIntro'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const invite = await getInvite(id)
  if (!invite) return {}
  const title = `${invite.data.brideName} & ${invite.data.groomName}`
  // 10 Dec 2026 (Friday): the couple's poster (data.posterUrl) is the link preview photo on WhatsApp.
  const poster = invite.status === 'paid' ? (invite.data as { posterUrl?: string | null }).posterUrl : null
  const description = `You're invited${invite.data.eventLabel ? ` to the ${invite.data.eventLabel}` : ''}. Tap to open the invitation.`
  return {
    title, description,
    robots: { index: false, follow: false },
    ...(poster ? { openGraph: { title, description, type: 'website', images: [{ url: poster }] }, twitter: { card: 'summary_large_image', title, description, images: [poster] } } : {}),
  }
}

export default async function InvitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invite = await getInvite(id)
  if (!invite) notFound()
  if (invite.status !== 'paid') redirect(`/templates/preview/${id}`)

  return (
    <>
      {invite.rsvpEnabled && invite.rsvpDashboardToken && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[300] bg-white/95 text-black/70 text-[11px] px-4 py-2 rounded-full shadow-lg">
          Your RSVP dashboard:{' '}
          <a href={`/templates/dashboard/${invite.rsvpDashboardToken}`} className="font-semibold underline" style={{ color: '#2563EB' }}>
            view responses
          </a>
        </div>
      )}
      {/* 10 Dec 2026 (Qais): poster stays OFF the page by default; only the WhatsApp link preview uses it. posterIntro: true = show it as an opening page. */}
      {(invite.data as { posterUrl?: string | null; posterIntro?: boolean }).posterIntro === true && (invite.data as { posterUrl?: string | null }).posterUrl && (
        <PosterIntro src={(invite.data as { posterUrl?: string | null }).posterUrl as string} names={`${invite.data.brideName} & ${invite.data.groomName}`} />
      )}
      <TemplateRenderer templateId={invite.templateId} religion={invite.religion} data={invite.data} watermark={false} rsvpEnabled={invite.rsvpEnabled} inviteId={invite.id} />
    </>
  )
}
