'use client'

import { useEffect, useState } from 'react'
import { trackPixelEvent } from '@/lib/meta-pixel-client'

const OR = '#FF6A00'
const SYNE = "'Syne', sans-serif"
const IG = 'https://instagram.com/webbes.academy'

const INSIDE = [
  ['The skill', 'A Claude skill (plus a copy-paste prompt for free ChatGPT or Gemini). Type a business, get 3 hooks, 5 automations that business would really pay for, the card text, the voiceover, the caption and the comment keyword.'],
  ['The template', 'The white numbered reel with the phone mockup, as code you own. Change one file (reel.json) and it renders your reel, with your logo and colour.'],
  ['The no-code player', 'No laptop? Open one file in your phone browser, paste the reel text, press play and screen-record. Same look, no install.'],
  ['13 ready niches', 'Dental, gym, bakery, salon, real estate, travel, restaurant, skin clinic, coaching, interior, car wash, wedding planner, physio. Each with the script and the caption.'],
  ['The guide', 'A short PDF: make your first reel in 30 minutes, then post it with a comment keyword so it brings DMs, not just views.'],
]

const STEPS = [
  ['1', 'Type the business', '"Dental clinic in Kochi." The skill writes the whole reel.'],
  ['2', 'Drop it in the template', 'Paste the text. Your logo, your colour.'],
  ['3', 'Post with a keyword', '"Comment AGENT." The caption is already written.'],
]

const FAQS = [
  ['Do I need to know coding?', 'No. The no-code player works in a phone browser. The Remotion template is there if you have a laptop and want the exact animation; the guide walks you through it step by step.'],
  ['Which AI do I need?', 'Any. The skill works best in Claude, and the prompt pack works in free ChatGPT, Gemini or Claude.'],
  ['Is music or a voice included?', 'No. Add a track from Instagram’s own music library when you post, and record the voiceover in your own voice (the script is written for you).'],
  ['Can I make reels for my clients?', 'Yes. Use it for your own business and for your clients. You can’t resell or share the kit itself.'],
  ['How do I get it?', 'Right after you pay, the download button appears on the next page. The link works for 7 days, so download it to your phone or laptop.'],
  ['Refunds?', 'It’s a digital download, so there are no refunds once it’s downloaded. If the download doesn’t work, email hello@webbes.in and we’ll fix it the same day.'],
]

function BuyForm({ open, sdkMode, price }: { open: boolean; sdkMode: 'production' | 'sandbox'; price: number }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '' })
  const [state, setState] = useState<'idle' | 'paying' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [test, setTest] = useState('')

  useEffect(() => {
    try {
      setTest(new URLSearchParams(window.location.search).get('test') || '')
    } catch {}
  }, [])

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
        body: JSON.stringify({ ...form, test }),
      })
      const order = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(order.error || 'Could not start checkout')
      const qs = `order_id=${encodeURIComponent(order.orderId)}${test ? `&test=${encodeURIComponent(test)}` : ''}`
      trackPixelEvent('InitiateCheckout', { content_name: 'Webbes Reel Kit', content_type: 'product', content_ids: ['reel-kit'], value: price, currency: 'INR' })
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
      <div className="rounded-2xl border border-black/10 bg-white p-6 text-center">
        <p className="text-lg font-bold" style={{ fontFamily: SYNE }}>Checkout opens soon</p>
        <p className="mt-2 text-[15px] text-black/60">Follow @webbes.academy. We&rsquo;ll post the moment it&rsquo;s open, at the founding price.</p>
        <a href={IG} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-full bg-[#0a0a0a] px-6 py-3 text-[15px] font-bold text-white">Follow @webbes.academy</a>
      </div>
    )
  }

  return (
    <form onSubmit={pay} noValidate className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)]">
      {test && <p className="mb-3 rounded-lg bg-[#FFF1E6] px-3 py-2 text-[13px] font-semibold text-[#9a3412]">TEST MODE · no real money moves</p>}
      <div className="grid gap-3">
        <input className={input} value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your name" aria-label="Your name" required />
        <input className={input} value={form.email} onChange={set('email')} type="email" inputMode="email" autoComplete="email" placeholder="Email (for your receipt)" aria-label="Email" required />
        <input className={input} value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="WhatsApp number" aria-label="WhatsApp number" required />
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set('company')} name="company" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button type="submit" disabled={state === 'paying'} className="mt-1 w-full rounded-xl bg-[#0a0a0a] px-6 py-4 text-[16px] font-bold text-white transition-transform hover:-translate-y-px disabled:opacity-60">
          {state === 'paying' ? 'Opening secure payment…' : `Pay ₹${price} · get it instantly`}
        </button>
        {state === 'error' && <p className="text-[14px] font-medium text-[#c2410c]" role="alert">{msg}</p>}
        <p className="text-[12px] leading-relaxed text-black/45">UPI, cards and net banking, secured by Cashfree. The download appears on the next page.</p>
      </div>
    </form>
  )
}

export default function KitClient({ open, sdkMode, price, later }: { open: boolean; sdkMode: 'production' | 'sandbox'; price: number; later: number }) {
  return (
    <main className="bg-white text-[#0a0a0a] overflow-x-hidden">
      <section className="relative px-4 pt-24 pb-14 sm:px-5 sm:pt-32">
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
        <div className="relative mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <a href="/academy" className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/academy/logo.svg" width={26} height={26} alt="" aria-hidden="true" />
              <span className="text-[13px] font-semibold text-black/70">Webbes Academy · Product #1</span>
            </a>
            <h1 className="m-0" style={{ fontFamily: SYNE, fontSize: 'clamp(2rem, 4.6vw, 3.4rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.04 }}>
              The Reel Kit. <span style={{ color: OR }}>Make the &ldquo;If I built a website today&rdquo; reel for any business.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-black/60">
              Type a business. Get the hook, 5 automations that business would pay for, the voiceover, the caption and the comment keyword. Then the template turns it into a white, numbered reel with your logo.
            </p>
            <div className="mt-7 flex items-end gap-3">
              <span style={{ fontFamily: SYNE, fontSize: 44, fontWeight: 800, lineHeight: 1 }}>₹{price}</span>
              <span className="pb-1 text-[18px] text-black/40 line-through">₹{later}</span>
              <span className="mb-1 rounded-full px-3 py-1 text-[12px] font-bold text-white" style={{ background: OR }}>FOUNDING PRICE</span>
            </div>
            <p className="mt-2 text-[13px] text-black/45">One-time payment. Founding price now, ₹{later} later.</p>
            <div className="mt-6 max-w-md" id="buy">
              <BuyForm open={open} sdkMode={sdkMode} price={price} />
            </div>
          </div>

          <div className="mx-auto w-full max-w-[340px]">
            <div className="rounded-[44px] bg-[#0d0d10] p-3 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/academy/kit/preview.jpg" alt="A frame from a reel made with the kit: If I built a dental clinic website today" className="block w-full rounded-[34px]" width={1080} height={1920} />
            </div>
            <p className="mt-3 text-center text-[12px] text-black/45">Made with the kit. The business is an example.</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-5">
        <div className="mx-auto max-w-6xl">
          <h2 className="m-0" style={{ fontFamily: SYNE, fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)', fontWeight: 700, letterSpacing: '-1px' }}>How it works</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([n, t, d]) => (
              <div key={n} className="rounded-2xl border border-black/10 p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-bold text-white" style={{ background: '#0a0a0a' }}>{n}</span>
                <p className="mt-4 text-[18px] font-bold">{t}</p>
                <p className="mt-1.5 text-[15px] text-black/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-5">
        <div className="mx-auto max-w-6xl">
          <h2 className="m-0" style={{ fontFamily: SYNE, fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)', fontWeight: 700, letterSpacing: '-1px' }}>What&rsquo;s in the zip</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {INSIDE.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-black/10 p-6">
                <p className="text-[18px] font-bold">{t}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-black/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
          <div className="mt-10 text-center">
            <a href="#buy" className="inline-flex rounded-full bg-[#0a0a0a] px-7 py-4 text-[16px] font-bold text-white">Get the kit · ₹{price}</a>
            <p className="mt-4 text-[13px] text-black/45">
              Questions? <a className="underline" href="mailto:hello@webbes.in">hello@webbes.in</a> · <a className="underline" href="/terms">Terms</a> · <a className="underline" href="/refund-policy">Refunds</a>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
