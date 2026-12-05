'use client'

import { useState } from 'react'
import Link from 'next/link'

const NEEDS = ['Website', 'E-commerce store', 'WhatsApp automation', 'AI receptionist / chatbot', 'SEO / Google ranking', 'Something else']
const BUDGETS = ['Not sure yet', 'Under ₹15,000', '₹15,000 to ₹40,000', '₹40,000 to ₹1,00,000', 'Above ₹1,00,000', 'AED / USD budget']

const label = {
  display: 'block',
  fontSize: '0.7rem',
  letterSpacing: '0.15em',
  textTransform: 'uppercase' as const,
  fontWeight: 600,
  color: 'rgba(10,10,10,0.55)',
  marginBottom: 8,
}
const input = {
  width: '100%',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid rgba(0,0,0,0.2)',
  borderRadius: 0,
  padding: '12px 0',
  fontSize: '1rem',
  color: '#0a0a0a',
  outline: 'none',
  fontFamily: 'inherit',
} as const

export default function LeadForm({ source }: { source?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const [firstName, setFirstName] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = Object.fromEntries(f.entries()) as Record<string, string>
    setState('sending')
    setError('')
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body, page: typeof window !== 'undefined' ? window.location.pathname : '', source }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'Could not send. Please try WhatsApp instead.')
      setFirstName(String(body.name || '').split(' ')[0])
      setState('done')
      try {
        ;(window as unknown as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'Lead')
      } catch {}
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send.')
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div role="status" style={{ borderTop: '3px solid #1FB259', background: '#f3faf6', padding: '28px 24px' }}>
        <p style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontWeight: 500, fontSize: '1.4rem', marginBottom: 10 }}>
          Thanks{firstName ? `, ${firstName}` : ''}. We got it.
        </p>
        <p style={{ color: 'rgba(10,10,10,0.7)', lineHeight: 1.7, marginBottom: 18 }}>
          A confirmation is in your inbox. Qais will message you on WhatsApp within a few hours. Want to talk sooner?
        </p>
        <Link href="/book" style={{ display: 'inline-block', background: '#1FB259', color: '#0a0a0a', fontWeight: 700, padding: '12px 24px', borderRadius: 100 }}>
          Book a 10-minute call →
        </Link>
      </div>
    )
  }

  return (
    <form id="enquiry" onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 26 }} noValidate={false}>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
      <div>
        <label htmlFor="lf-name" style={label}>Name</label>
        <input id="lf-name" name="name" required minLength={2} autoComplete="name" placeholder="Your name" style={input} />
      </div>
      <div>
        <label htmlFor="lf-wa" style={label}>WhatsApp / phone</label>
        <input id="lf-wa" name="whatsapp" required type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98xxx xxxxx" style={input} />
      </div>
      <div>
        <label htmlFor="lf-email" style={label}>Email</label>
        <input id="lf-email" name="email" required type="email" autoComplete="email" placeholder="you@business.com" style={input} />
      </div>
      <div>
        <label htmlFor="lf-need" style={label}>What do you need?</label>
        <select id="lf-need" name="needType" required defaultValue="" style={{ ...input, appearance: 'auto' }}>
          <option value="" disabled>Pick one</option>
          {NEEDS.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="lf-details" style={label}>A line about your business (optional)</label>
        <textarea id="lf-details" name="details" rows={3} placeholder="e.g. Dental clinic in Kakkanad, want online bookings and WhatsApp replies" style={{ ...input, resize: 'vertical' }} />
      </div>
      <div>
        <label htmlFor="lf-budget" style={label}>Budget (optional)</label>
        <select id="lf-budget" name="budget" defaultValue="" style={{ ...input, appearance: 'auto' }}>
          <option value="">Skip</option>
          {BUDGETS.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      {error && <p role="alert" style={{ color: '#b42318', fontSize: '0.9rem' }}>{error}</p>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button
          type="submit"
          disabled={state === 'sending'}
          style={{ background: '#1FB259', color: '#0a0a0a', border: '1.5px solid #1FB259', borderRadius: 100, cursor: 'pointer', padding: '14px 32px', fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontWeight: 500, fontSize: '0.9rem', opacity: state === 'sending' ? 0.6 : 1 }}
        >
          {state === 'sending' ? 'Sending…' : 'Send enquiry →'}
        </button>
        <a
          href="https://wa.me/918075959157"
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', border: '1.5px solid rgba(0,0,0,0.15)', color: '#0a0a0a', padding: '14px 26px', fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontWeight: 600, fontSize: '0.9rem', borderRadius: 100 }}
        >
          WhatsApp instead
        </a>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'rgba(10,10,10,0.5)' }}>You get an instant confirmation email. We reply on WhatsApp within a few hours.</p>
    </form>
  )
}
