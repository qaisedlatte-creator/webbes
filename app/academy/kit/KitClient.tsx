'use client'

import { useEffect, useState } from 'react'
import { trackPixelEvent } from '@/lib/meta-pixel-client'

const OR = '#FF6A00'
const SYNE = "var(--font-inter), 'Helvetica Neue', Arial, sans-serif"
const IG = 'https://instagram.com/webbes.academy'

type CourseView = { id: 'website' | 'ai-video' | 'automation'; anchor: string; price: number; now: number }

const COPY: Record<CourseView['id'], { n: string; short: string; title: string; pitch: string; get: string[]; when: string }> = {
  website: {
    n: '01',
    short: 'Websites',
    title: 'Websites that don’t look like AI slop',
    pitch: 'Plan, design and ship a business website that looks hand-made, from a blank page to live, the way we build real Webbes client sites.',
    get: ['A real client site built from blank page to live', 'Layout, type, photos and speed: the details clients notice', 'Copy that sells, and a hand-over clients can use', 'How to quote it (the one-page quote template)'],
    when: 'Lesson 1 opens Sun 13 Dec, 7 PM IST. The next lessons come out every week.',
  },
  'ai-video': {
    n: '02',
    short: 'AI video',
    title: 'AI video',
    pitch: 'Make reels and ads for businesses with AI: script, voice, edit and captions. Starts with the Reel Kit, the system behind our “If I built a website today” reels.',
    get: [
      'The Reel Kit, to download right after you pay: a Claude skill, the white numbered template, a no-code phone player and 13 ready niches',
      'Hooks that stop the scroll, voice, captions and the edit',
      'Ad cuts for local businesses',
      'Each lesson by email as it comes out',
    ],
    when: 'The Reel Kit download is instant. The video lessons come out week by week after the Website course.',
  },
  automation: {
    n: '03',
    short: 'AI automation',
    title: 'AI automation',
    pitch: 'Build the systems small businesses pay for every month: WhatsApp replies, lead follow-ups and review requests, step by step in n8n.',
    get: ['WhatsApp and lead bots', 'n8n workflows, step by step', 'How to price and sell a monthly retainer', 'Each lesson by email as it comes out'],
    when: 'Lessons come out after the AI video course. You get each one by email the day it is out.',
  },
}

const FAQS = [
  ['What do the first 50 get?', 'The first 50 buyers, of any course, get the Webbes Academy community free. The Website course is also ₹99 instead of ₹199 while those 50 seats last. The counter on this page counts real paid orders only.'],
  ['What happens after the 50?', 'The Website course goes back to ₹199 and the community is ₹199/month. Course prices stay the same.'],
  ['How do I get the course?', 'Right after you pay, the next page shows your access, and we email the same link to you. Bookmark that page: it is your way back in.'],
  ['Do I need to know coding?', 'No. Every lesson starts from zero and shows the full screen. The Reel Kit has a no-code player that works in a phone browser.'],
  ['Refunds?', 'These are digital courses, so there are no refunds once you have access. If something does not open, email hello@webbes.in and we fix it the same day.'],
]

function useTestKey() {
  const [test, setTest] = useState('')
  const [src, setSrc] = useState('')
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search)
      setTest(p.get('test') || '')
      setSrc(p.get('utm_source') ? `${p.get('utm_source')}/${p.get('utm_campaign') || ''}` : p.get('src') || '')
    } catch {}
  }, [])
  return { test, src }
}

function BuyForm({ course, open, sdkMode, price }: { course: CourseView['id']; open: boolean; sdkMode: 'production' | 'sandbox'; price: number }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '' })
  const [state, setState] = useState<'idle' | 'paying' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const { test, src } = useTestKey()

  const canPay = open || Boolean(test)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function pay(e: React.FormEvent) {
    e.preventDefault()
    setState('paying')
    setMsg('')
    try {
      const r = await fetch('/api/academy/kit/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, course, test, src }),
      })
      const order = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(order.error || 'Could not start checkout')
      const qs = `order_id=${encodeURIComponent(order.orderId)}${test ? `&test=${encodeURIComponent(test)}` : ''}`
      trackPixelEvent('InitiateCheckout', { content_name: `Webbes Academy ${course}`, content_type: 'product', content_ids: [course], value: (order.amountPaise ?? price * 100) / 100, currency: 'INR' })
      if (order.mock) {
        window.location.href = `/academy/kit/thanks?${qs}`
        return
      }
      const { load } = await import('@cashfreepayments/cashfree-js')
      const cashfree = await load({ mode: order.sdkMode || sdkMode })
      const result = await cashfree.checkout({ paymentSessionId: order.paymentSessionId, redirectTarget: '_modal' })
      if (result?.error) {
        setState('error')
        setMsg('Payment did not go through. Nothing was charged. Please try again.')
        return
      }
      if (result?.redirect) return
      window.location.href = `/academy/kit/thanks?${qs}`
    } catch (err) {
      setState('error')
      setMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  const input = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-[16px] text-[#0a0a0a] placeholder:text-black/35 outline-none focus:border-black transition-colors'

  if (!canPay) {
    return (
      <div className="rounded-2xl border border-black/10 bg-[#fafafa] p-5 text-center">
        <p className="text-[17px] font-bold" style={{ fontFamily: SYNE }}>Checkout opens Sun 13 Dec, 7 PM IST</p>
        <p className="mt-1.5 text-[14px] text-black/60">Follow @webbes.academy. We post the moment it opens.</p>
        <a href={IG} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-full bg-[#0a0a0a] px-5 py-2.5 text-[14px] font-bold text-white">Follow @webbes.academy</a>
      </div>
    )
  }

  return (
    <form onSubmit={pay} noValidate className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)]">
      {test && <p className="mb-3 rounded-lg bg-[#FFF1E6] px-3 py-2 text-[13px] font-semibold text-[#9a3412]">TEST MODE · no real money moves</p>}
      <div className="grid gap-3">
        <input className={input} value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your name" aria-label="Your name" required />
        <input className={input} value={form.email} onChange={set('email')} type="email" inputMode="email" autoComplete="email" placeholder="Email (your access comes here)" aria-label="Email" required />
        <input className={input} value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="WhatsApp number" aria-label="WhatsApp number" required />
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set('company')} name="company" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button type="submit" disabled={state === 'paying'} className="mt-1 w-full rounded-xl bg-[#0a0a0a] px-6 py-4 text-[16px] font-bold text-white transition-transform hover:-translate-y-px disabled:opacity-60">
          {state === 'paying' ? 'Opening secure payment…' : `Pay ₹${price.toLocaleString('en-IN')} · get access now`}
        </button>
        {state === 'error' && <p className="text-[14px] font-medium text-[#c2410c]" role="alert">{msg}</p>}
        <p className="text-[12px] leading-relaxed text-black/45">UPI, cards and net banking, secured by Cashfree. Your access shows on the next page and comes by email.</p>
      </div>
    </form>
  )
}

function SeatsBar({ left, total }: { left: number; total: number }) {
  const pct = Math.round(((total - left) / total) * 100)
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-bold">
          {left > 0 ? (
            <>
              <span style={{ color: OR }}>{left}</span> of {total} founding seats left
            </>
          ) : (
            <>All {total} founding seats are taken</>
          )}
        </p>
        <p className="text-[12px] text-black/45">Counts real paid orders</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: OR }} />
      </div>
    </div>
  )
}

export default function KitClient({
  open,
  sdkMode,
  courses,
  seatsLeft,
  seatsTotal,
  community,
}: {
  open: boolean
  sdkMode: 'production' | 'sandbox'
  courses: CourseView[]
  seatsLeft: number
  seatsTotal: number
  community: number
}) {
  const founding = seatsLeft > 0
  return (
    <main className="bg-white text-[#0a0a0a] overflow-x-hidden">
      <section className="relative px-4 pt-24 pb-10 sm:px-5 sm:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.045) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <a href="/academy" className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/academy/logo.svg" width={26} height={26} alt="" aria-hidden="true" />
            <span className="text-[13px] font-semibold text-black/70">Webbes Academy · Batch 1</span>
          </a>
          <h1 className="m-0 max-w-3xl" style={{ fontFamily: SYNE, fontSize: 'clamp(2rem, 4.6vw, 3.4rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.04 }}>
            Three courses. <span style={{ color: OR }}>Pick one, or start with websites.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-black/60">
            {founding
              ? `Founding offer for the first ${seatsTotal} buyers: the Website course is ₹99 instead of ₹199, and every one of the first ${seatsTotal} (any course) gets the Academy community free. After that the community is ₹${community}/month.`
              : `The founding seats are gone. The community is ₹${community}/month.`}
          </p>
          <nav className="mt-6 flex flex-wrap gap-2" aria-label="Courses">
            {courses.map((c) => (
              <a key={c.id} href={`#${c.anchor}`} className="rounded-full border border-black/15 bg-white px-4 py-2 text-[14px] font-semibold hover:border-black">
                {COPY[c.id].short} · ₹{c.now.toLocaleString('en-IN')}
              </a>
            ))}
          </nav>
          <div className="mt-6 max-w-xl">
            <SeatsBar left={seatsLeft} total={seatsTotal} />
          </div>
        </div>
      </section>

      {courses.map((c, i) => {
        const t = COPY[c.id]
        const cut = c.now < c.price
        return (
          <section key={c.id} id={c.anchor} className={`scroll-mt-20 px-4 py-12 sm:px-5 ${i % 2 ? 'bg-[#fafafa]' : ''}`}>
            <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p className="text-[13px] font-bold tracking-widest text-black/40">COURSE {t.n}</p>
                <h2 className="m-0 mt-2" style={{ fontFamily: SYNE, fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.08 }}>
                  {t.title}
                </h2>
                <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-black/60">{t.pitch}</p>
                <ul className="mt-5 grid gap-2.5">
                  {t.get.map((g) => (
                    <li key={g} className="flex gap-3 text-[15px] leading-relaxed">
                      <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full" style={{ background: OR }} aria-hidden="true" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[14px] text-black/55">{t.when}</p>
              </div>
              <div>
                <div className="mb-4 flex flex-wrap items-end gap-3">
                  <span style={{ fontFamily: SYNE, fontSize: 44, fontWeight: 800, lineHeight: 1 }}>₹{c.now.toLocaleString('en-IN')}</span>
                  {cut && <span className="pb-1 text-[18px] text-black/40 line-through">₹{c.price.toLocaleString('en-IN')}</span>}
                  {cut && <span className="mb-1 rounded-full px-3 py-1 text-[12px] font-bold text-white" style={{ background: OR }}>FIRST {seatsTotal} ONLY</span>}
                </div>
                <p className="mb-4 text-[13px] text-black/50">
                  One-time payment.{founding ? ` Community free while ${seatsLeft} founding seat${seatsLeft === 1 ? '' : 's'} last.` : ` Community ₹${community}/month.`}
                </p>
                <BuyForm course={c.id} open={open} sdkMode={sdkMode} price={c.now} />
              </div>
            </div>
          </section>
        )
      })}

      <section className="px-4 py-14 sm:px-5">
        <div className="mx-auto max-w-3xl">
          <h2 className="m-0" style={{ fontFamily: SYNE, fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)', fontWeight: 700, letterSpacing: '-1px' }}>Questions</h2>
          <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-semibold">
                  {q}
                  <span className="text-2xl leading-none text-black/40 group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 pr-8 text-[15px] leading-relaxed text-black/60">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-[13px] text-black/45">
            Questions? <a className="underline" href="mailto:hello@webbes.in">hello@webbes.in</a> · <a className="underline" href="/terms">Terms</a> · <a className="underline" href="/refund-policy">Refunds</a>
          </p>
        </div>
      </section>
    </main>
  )
}
