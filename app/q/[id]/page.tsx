import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { esc, istString, sendTelegram } from '@/lib/notify'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export const metadata: Metadata = {
  title: 'Your quote from Webbes',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

type Item = { name: string; detail?: string; qty?: number; price: number }

const BOT_RX = /bot|crawler|spider|facebookexternalhit|whatsapp|telegram|slack|discord|preview|curl|headless/i

function money(n: number, cur: string) {
  if (cur === 'INR') return '₹' + n.toLocaleString('en-IN')
  return `${cur} ${n.toLocaleString('en-US')}`
}

async function findQuote(param: string) {
  // URL form: /q/<number>-<slug>, e.g. /q/WB-2026-001-k7p2xq
  const i = param.lastIndexOf('-')
  if (i < 1) return null
  const number = param.slice(0, i).toUpperCase()
  const slug = param.slice(i + 1).toLowerCase()
  try {
    const q = await prisma.webbesQuote.findUnique({ where: { slug } })
    return q && q.number.toUpperCase() === number ? q : null
  } catch (e) {
    console.error('[q] lookup failed', e)
    return null
  }
}

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const q = await findQuote(decodeURIComponent(id))
  if (!q) notFound()

  // Log the view; alert Qais on real opens (not link-preview bots), at most once per 20 minutes per quote.
  const h = await headers()
  const ua = (h.get('user-agent') || '').slice(0, 300)
  const country = h.get('x-vercel-ip-country') || null
  const isBot = !ua || BOT_RX.test(ua)
  try {
    await prisma.quoteView.create({ data: { quoteId: q.id, userAgent: ua, country } })
    if (!isBot) {
      const quiet = q.lastViewedAt && Date.now() - q.lastViewedAt.getTime() < 20 * 60000
      await prisma.webbesQuote.update({ where: { id: q.id }, data: { viewCount: { increment: 1 }, lastViewedAt: new Date() } })
      if (!quiet) {
        const device = /iphone|android|mobile/i.test(ua) ? 'phone' : 'computer'
        await sendTelegram(
          `👀 <b>Quote ${esc(q.number)} opened${q.isTest ? ' (TEST)' : ''}</b>\n` +
            `• ${esc(q.client)} · ${esc(q.title)}\n` +
            `• View ${q.viewCount + 1}, on a ${device}${country ? ` in ${esc(country)}` : ''}, ${esc(istString(new Date()))}\n` +
            `• Good moment to follow up on WhatsApp`,
        )
      }
    }
  } catch (e) {
    console.error('[q] view log failed', e)
  }

  const items = (Array.isArray(q.items) ? q.items : []) as unknown as Item[]
  const expired = q.validUntil.getTime() < Date.now()
  const valid = q.validUntil.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' })
  const issued = q.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' })
  const acceptMsg = encodeURIComponent(`Hi Qais, I'd like to go ahead with quote ${q.number} (${q.title}).`)

  return (
    <main style={{ background: '#f6f7f6', minHeight: '100vh', padding: '24px 16px 64px', fontFamily: 'var(--font-dm-sans), system-ui, sans-serif', color: '#0a0a0a' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', background: '#fff', borderTop: '4px solid #1FB259' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, padding: '24px 20px 8px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" width={36} height={36} alt="Webbes logo" />
            <span style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontWeight: 500, fontSize: 20 }}>webbes</span>
          </div>
          <div style={{ textAlign: 'right', fontSize: 13, color: '#555' }}>
            <div style={{ fontWeight: 700, color: '#0a0a0a', fontSize: 15 }}>Quote {q.number}</div>
            <div>Issued {issued}</div>
            <div style={{ color: expired ? '#b42318' : '#137A3E', fontWeight: 600 }}>{expired ? `Expired ${valid}` : `Valid until ${valid}`}</div>
          </div>
        </header>
        {q.isTest && (
          <p style={{ margin: '8px 20px 0', padding: '8px 12px', background: '#fff4e5', color: '#8a4b00', fontSize: 13, fontWeight: 600 }}>
            TEST QUOTE: made to check the quote links. Not a real offer.
          </p>
        )}
        <section style={{ padding: '16px 20px 8px' }}>
          <p style={{ fontSize: 13, color: '#777', marginBottom: 2 }}>Prepared for</p>
          <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 26, fontWeight: 700, lineHeight: 1.2, marginBottom: 4 }}>{q.client}</h1>
          <p style={{ fontSize: 16, color: '#333' }}>{q.title}</p>
        </section>
        <section style={{ padding: '12px 20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ textAlign: 'left', fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                <th style={{ padding: '10px 0', borderBottom: '1px solid #e5e5e2' }}>Item</th>
                <th style={{ padding: '10px 0', borderBottom: '1px solid #e5e5e2', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td style={{ padding: '14px 12px 14px 0', borderBottom: '1px solid #f0f0ec', verticalAlign: 'top' }}>
                    <div style={{ fontWeight: 600 }}>{it.name}{it.qty && it.qty > 1 ? ` × ${it.qty}` : ''}</div>
                    {it.detail && <div style={{ fontSize: 13, color: '#666', marginTop: 3, lineHeight: 1.5 }}>{it.detail}</div>}
                  </td>
                  <td style={{ padding: '14px 0', borderBottom: '1px solid #f0f0ec', textAlign: 'right', whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                    {money(it.price * (it.qty || 1), q.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={{ padding: '16px 0', fontWeight: 800, fontSize: 17 }}>Total</td>
                <td style={{ padding: '16px 0', fontWeight: 800, fontSize: 20, textAlign: 'right' }}>{money(q.total, q.currency)}</td>
              </tr>
            </tfoot>
          </table>
          {q.notes && <p style={{ fontSize: 14, color: '#444', lineHeight: 1.6, marginTop: 8, whiteSpace: 'pre-line' }}>{q.notes}</p>}
        </section>
        <section style={{ padding: '12px 20px 28px', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {q.payUrl && !expired ? (
            <a href={q.payUrl} style={{ background: '#1FB259', color: '#0a0a0a', fontWeight: 800, padding: '14px 22px', textDecoration: 'none' }}>Pay advance and start</a>
          ) : null}
          <a
            href={`https://wa.me/918075959157?text=${acceptMsg}`}
            style={{ background: q.payUrl ? '#fff' : '#1FB259', border: q.payUrl ? '1.5px solid #0a0a0a' : 'none', color: '#0a0a0a', fontWeight: 800, padding: '14px 22px', textDecoration: 'none' }}
          >
            Accept this quote
          </a>
          <a href="https://www.webbes.in/book" style={{ color: '#137A3E', fontWeight: 600, padding: '14px 4px', textDecoration: 'underline' }}>Questions? Book 10 minutes</a>
        </section>
        <footer style={{ padding: '16px 20px 24px', borderTop: '1px solid #eee', fontSize: 12, color: '#777', lineHeight: 1.6 }}>
          Webbes · Kochi, Kerala · hello@webbes.in · +91 80759 59157. This link is private to you; please don&apos;t share it publicly.
        </footer>
      </div>
    </main>
  )
}
