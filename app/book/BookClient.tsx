'use client'

import { useEffect, useState } from 'react'

type Day = { key: string; label: string; slots: string[] }

const GREEN = '#1FB259'
const GREEN_TEXT = '#137A3E'

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true })
}

const field = {
  width: '100%',
  border: '1px solid #d9d9d6',
  borderRadius: 0,
  padding: '13px 14px',
  fontSize: 16,
  fontFamily: 'inherit',
  color: '#0a0a0a',
  background: '#fff',
  outline: 'none',
} as const
const lab = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#2a2a2a' } as const

export default function BookClient() {
  const [days, setDays] = useState<Day[] | null>(null)
  const [loadErr, setLoadErr] = useState('')
  const [day, setDay] = useState<string>('')
  const [slot, setSlot] = useState<string>('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<{ when: string; name: string } | null>(null)
  const [source, setSource] = useState('book')

  async function load() {
    try {
      const r = await fetch('/api/book', { cache: 'no-store' })
      const j = await r.json()
      setDays(j.days || [])
      if (j.days?.length && !day) setDay(j.days[0].key)
    } catch {
      setLoadErr('Could not load times. Please refresh, or message us on WhatsApp.')
    }
  }

  useEffect(() => {
    load()
    try {
      const p = new URLSearchParams(window.location.search)
      const s = p.get('src') || p.get('utm_source')
      if (s) setSource(s.slice(0, 40))
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = days?.find(d => d.key === day)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!slot) return setErr('Pick a time first.')
    const body = Object.fromEntries(new FormData(e.currentTarget).entries())
    setSending(true)
    setErr('')
    try {
      const r = await fetch('/api/book', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body, slot, source }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) {
        setErr(j.error || 'Could not book. Please try another time.')
        if (r.status === 409 || r.status === 400) {
          setSlot('')
          load()
        }
        return
      }
      setDone({ when: j.when, name: String(body.name || '').split(' ')[0] })
      try {
        ;(window as unknown as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'Schedule')
      } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setErr('Network error. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main style={{ background: '#fff', minHeight: '100vh', padding: '88px 16px 64px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {done ? (
          <section role="status" style={{ borderTop: `4px solid ${GREEN}`, background: '#f3faf6', padding: '28px 20px' }}>
            <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 28, fontWeight: 700, marginBottom: 12, lineHeight: 1.15 }}>
              You&apos;re booked{done.name ? `, ${done.name}` : ''}.
            </h1>
            <p style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{done.when} (India time)</p>
            <p style={{ color: '#444', lineHeight: 1.65 }}>
              A confirmation email is on its way with a calendar invite. Qais will send the Google Meet link to your WhatsApp before the call.
            </p>
          </section>
        ) : (
          <>
            <p style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700, color: GREEN_TEXT, marginBottom: 10 }}>
              Free · 10 minutes · Google Meet
            </p>
            <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(28px, 7vw, 40px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 12 }}>
              Book a 10-minute call with Webbes
            </h1>
            <p style={{ color: '#555', lineHeight: 1.6, marginBottom: 28, fontSize: 15 }}>
              Tell us about your business and we&apos;ll tell you, straight, what a website or WhatsApp automation would do for it. No pitch deck. Times are India time (IST).
            </p>

            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>1. Pick a day</h2>
            {!days && !loadErr && <p style={{ color: '#777' }}>Loading times…</p>}
            {loadErr && <p role="alert" style={{ color: '#b42318' }}>{loadErr}</p>}
            {days && days.length === 0 && <p>No free slots in the next two weeks. Please message us on WhatsApp.</p>}
            {days && days.length > 0 && (
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 22, WebkitOverflowScrolling: 'touch' }}>
                {days.map(d => {
                  const on = d.key === day
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => { setDay(d.key); setSlot('') }}
                      aria-pressed={on}
                      style={{ flex: '0 0 auto', minWidth: 84, padding: '10px 12px', border: `1.5px solid ${on ? '#0a0a0a' : '#d9d9d6'}`, background: on ? '#0a0a0a' : '#fff', color: on ? '#fff' : '#0a0a0a', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
                    >
                      {d.label}
                    </button>
                  )
                })}
              </div>
            )}

            {current && (
              <>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>2. Pick a time</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 8, marginBottom: 28 }}>
                  {current.slots.map(s => {
                    const on = s === slot
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlot(s)}
                        aria-pressed={on}
                        style={{ padding: '11px 6px', border: `1.5px solid ${on ? GREEN : '#d9d9d6'}`, background: on ? GREEN : '#fff', color: '#0a0a0a', fontWeight: on ? 700 : 500, fontSize: 14, cursor: 'pointer' }}
                      >
                        {timeLabel(s)}
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            {slot && (
              <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>
                  3. Your details <span style={{ fontWeight: 500, color: GREEN_TEXT }}>· {current?.label}, {timeLabel(slot)}</span>
                </h2>
                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
                <div>
                  <label htmlFor="b-name" style={lab}>Your name</label>
                  <input id="b-name" name="name" required minLength={2} autoComplete="name" style={field} />
                </div>
                <div>
                  <label htmlFor="b-wa" style={lab}>WhatsApp number</label>
                  <input id="b-wa" name="whatsapp" required type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98xxx xxxxx" style={field} />
                </div>
                <div>
                  <label htmlFor="b-email" style={lab}>Email (for the confirmation)</label>
                  <input id="b-email" name="email" required type="email" autoComplete="email" style={field} />
                </div>
                <div>
                  <label htmlFor="b-biz" style={lab}>Business name and city</label>
                  <input id="b-biz" name="business" required minLength={2} placeholder="e.g. Pearl Dental, Kakkanad" style={field} />
                </div>
                <div>
                  <label htmlFor="b-note" style={lab}>What do you want to fix first? (optional)</label>
                  <textarea id="b-note" name="note" rows={2} style={{ ...field, resize: 'vertical' }} />
                </div>
                {err && <p role="alert" style={{ color: '#b42318', fontSize: 14 }}>{err}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  style={{ background: GREEN, color: '#0a0a0a', border: 'none', padding: '16px 20px', fontWeight: 800, fontSize: 16, cursor: 'pointer', opacity: sending ? 0.6 : 1 }}
                >
                  {sending ? 'Booking…' : 'Confirm my call'}
                </button>
                <p style={{ fontSize: 12, color: '#777' }}>You get a confirmation email right away. The Meet link comes on WhatsApp.</p>
              </form>
            )}
            {err && !slot && <p role="alert" style={{ color: '#b42318', fontSize: 14 }}>{err}</p>}
          </>
        )}
        <p style={{ marginTop: 36, fontSize: 14, color: '#555' }}>
          Prefer to just message?{' '}
          <a href="https://wa.me/918075959157" style={{ color: GREEN_TEXT, fontWeight: 600, textDecoration: 'underline' }}>WhatsApp +91 80759 59157</a>
        </p>
      </div>
    </main>
  )
}
