'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { TRACKS, FOR_WHO, STEPS, PROOF, FAQS, STAGE_OPTIONS } from './content'

const OR = '#FF6A00'
const NAVY = '#1E2A33'
const SYNE = "var(--font-inter), 'Helvetica Neue', Arial, sans-serif"
const VP = { once: true, margin: '-60px' } as const
const IG = 'https://instagram.com/webbes.academy'

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 mb-5 text-[0.66rem] font-bold uppercase tracking-[0.22em]" style={{ fontFamily: SYNE, color: OR }}>
      <span className="inline-block w-[18px] h-px" style={{ background: OR }} />
      {children}
    </p>
  )
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="m-0 text-[#0a0a0a]"
      style={{ fontFamily: SYNE, fontSize: 'clamp(1.9rem, 4.4vw, 3rem)', fontWeight: 700, letterSpacing: '-1px', lineHeight: 1.1 }}
    >
      {children}
    </motion.h2>
  )
}

function Logo({ size = 40 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/academy/logo.svg" width={size} height={size} alt="" aria-hidden="true" style={{ width: size, height: size }} />
}

function WaitlistForm() {
  const [form, setForm] = useState({ name: '', whatsapp: '', email: '', stage: '', company: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [source, setSource] = useState('')

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search)
      setSource(p.get('src') || p.get('utm_source') || (document.referrer.includes('instagram') ? 'instagram' : ''))
    } catch {}
  }, [])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    setMsg('')
    try {
      const r = await fetch('/api/academy/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) {
        setState('error')
        setMsg(j.error || 'Something went wrong. Please try again.')
        return
      }
      setState('done')
    } catch {
      setState('error')
      setMsg('No connection. Please try again.')
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-7 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full" style={{ background: '#FFF1E6' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={OR} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </div>
        <p className="text-xl font-bold text-[#0a0a0a]" style={{ fontFamily: SYNE }}>You&rsquo;re on the list.</p>
        <p className="mt-2 text-[15px] text-black/60">We&rsquo;ll message you on WhatsApp before the doors open, with the founding price.</p>
        <a href={IG} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-[14px] font-semibold text-[#0a0a0a] hover:border-black/40">
          Follow @webbes.academy
        </a>
      </div>
    )
  }

  const input = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-[16px] text-[#0a0a0a] placeholder:text-black/35 outline-none focus:border-black transition-colors'

  return (
    <form onSubmit={submit} className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)]" noValidate>
      <div className="grid gap-3">
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold text-black/70">Your name</span>
          <input className={input} value={form.name} onChange={set('name')} autoComplete="name" required placeholder="First name is fine" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold text-black/70">WhatsApp number</span>
          <input className={input} value={form.whatsapp} onChange={set('whatsapp')} type="tel" inputMode="tel" autoComplete="tel" required placeholder="+91 98765 43210" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold text-black/70">Email</span>
          <input className={input} value={form.email} onChange={set('email')} type="email" inputMode="email" autoComplete="email" required placeholder="you@gmail.com" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold text-black/70">Where are you starting?</span>
          <select className={input + ' appearance-none'} value={form.stage} onChange={set('stage')} required>
            <option value="" disabled>Pick one</option>
            {STAGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set('company')} name="company" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button
          type="submit"
          disabled={state === 'sending'}
          className="mt-2 w-full rounded-xl bg-[#0a0a0a] px-6 py-4 text-[15px] font-bold text-white transition-transform hover:-translate-y-px disabled:opacity-60"
        >
          {state === 'sending' ? 'Saving…' : 'Join the waitlist'}
        </button>
        {state === 'error' && <p className="text-[14px] font-medium text-[#c2410c]" role="alert">{msg}</p>}
        <p className="text-[12px] leading-relaxed text-black/45">Free to join. We only use your number and email for Webbes Academy updates. No spam.</p>
      </div>
    </form>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-black/10 border-y border-black/10">
      {FAQS.map((f, i) => (
        <div key={f.q}>
          <button
            className="flex w-full items-center justify-between gap-6 py-5 text-left"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="text-[17px] font-semibold text-[#0a0a0a]">{f.q}</span>
            <span className="text-2xl leading-none text-black/40" aria-hidden="true">{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <p className="-mt-1 pb-5 pr-8 text-[15px] leading-relaxed text-black/60">{f.a}</p>}
        </div>
      ))}
    </div>
  )
}

export default function AcademyClient() {
  return (
    <main className="bg-white text-[#0a0a0a] overflow-x-hidden">
      {/* HERO */}
      <section className="relative px-5 pt-28 pb-16 sm:pt-36 sm:pb-24">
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
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-4">
              <Logo size={26} />
              <span className="text-[13px] font-semibold text-black/70">Webbes Academy · Batch 1 opens Sun 13 Dec, 7 PM IST</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="m-0"
              style={{ fontFamily: SYNE, fontSize: 'clamp(2.05rem, 4.6vw, 3.6rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.02 }}
            >
              Learn to build websites, AI video and automation. <span style={{ color: OR }}>Then get your first paying client.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12 }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-black/60">
              Taught by Webbes, a web design and AI automation studio in Kochi that builds for paying clients in India, the UAE and Canada. You learn the exact process, not theory.
            </motion.p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#waitlist" className="rounded-full bg-[#0a0a0a] px-6 py-3.5 text-[15px] font-bold text-white hover:-translate-y-px transition-transform">Join the waitlist</a>
              <a href={IG} target="_blank" rel="noopener noreferrer" className="rounded-full border border-black/15 px-6 py-3.5 text-[15px] font-semibold text-[#0a0a0a] hover:border-black/40">@webbes.academy</a>
            </div>
            <p className="mt-4 text-[13px] text-black/45">Doors open Sun 13 Dec, 7 PM IST. The waitlist gets the link at 6 PM, with the founding price.</p>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="relative">
            <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)]">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.18em] text-black/40" style={{ fontFamily: SYNE }}>The path</span>
                <Logo size={30} />
              </div>
              {TRACKS.map((t, i) => (
                <div key={t.n} className="flex items-start gap-4 border-t border-black/8 py-4 first:border-t-0 first:pt-0">
                  <span className="mt-0.5 text-[13px] font-bold" style={{ fontFamily: SYNE, color: OR }}>{t.n}</span>
                  <div>
                    <p className="text-[16px] font-bold">{t.title}</p>
                    <p className="text-[13px] text-black/50">{['Course 1', 'Course 2', 'Course 3'][i]}</p>
                  </div>
                </div>
              ))}
              <div className="mt-2 rounded-2xl px-4 py-3.5" style={{ background: '#FFF4EC' }}>
                <p className="text-[14px] font-semibold" style={{ color: NAVY }}>+ Monthly community</p>
                <p className="text-[13px] text-black/55">Share work, get feedback, post wins.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TRACKS */}
      <section className="px-5 py-20 sm:py-28 border-t border-black/8">
        <div className="mx-auto max-w-6xl">
          <Label>What you&rsquo;ll learn</Label>
          <H2>Three skills businesses already pay for.</H2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TRACKS.map((t, i) => (
              <motion.div
                key={t.n}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex flex-col rounded-2xl border border-black/10 p-6 sm:p-7"
              >
                <span className="text-[2.4rem] font-extrabold leading-none" style={{ fontFamily: SYNE, color: OR }}>{t.n}</span>
                <h3 className="mt-5 text-[20px] font-bold leading-snug" style={{ fontFamily: SYNE }}>{t.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-black/60">{t.desc}</p>
                <ul className="mt-5 grid gap-2.5">
                  {t.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[14px] text-black/75">
                      <span className="mt-[7px] inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: OR }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WHO */}
      <section className="px-5 py-20 sm:py-28" style={{ background: '#FAFAF8' }}>
        <div className="mx-auto max-w-6xl">
          <Label>Who it&rsquo;s for</Label>
          <H2>You have a laptop. You want it to pay you.</H2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {FOR_WHO.map((w) => (
              <div key={w.title} className="rounded-2xl border border-black/10 bg-white p-6">
                <p className="text-[17px] font-bold">{w.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-black/60">{w.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[14px] text-black/50">Not for you if you want money without the work. This is a skill, and skills take practice.</p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Label>How it works</Label>
          <H2>From waitlist to your first offer.</H2>
          <ol className="mt-12 grid gap-0 md:grid-cols-5 md:gap-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 pb-8 md:block md:pb-0">
                <div className="flex flex-col items-center md:flex-row md:items-center">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white" style={{ background: i === 0 ? OR : '#0a0a0a', fontFamily: SYNE }}>{i + 1}</span>
                  {i < STEPS.length - 1 && <span className="mt-2 w-px flex-1 bg-black/15 md:ml-3 md:mt-0 md:h-px md:w-auto md:flex-1" />}
                </div>
                <div className="md:mt-5">
                  <p className="text-[16px] font-bold">{s.title}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-black/60">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROOF */}
      <section className="px-5 py-20 sm:py-28 border-t border-black/8">
        <div className="mx-auto max-w-6xl">
          <Label>Proof, not promises</Label>
          <H2>Real sites we built for paying clients.</H2>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-black/60">This is the work you learn from. Open them on your phone and judge for yourself.</p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PROOF.map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)]">
                <div className="border-b border-black/8 bg-[#f4f4f2] px-3 py-2 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-black/15" /><span className="h-2 w-2 rounded-full bg-black/15" /><span className="h-2 w-2 rounded-full bg-black/15" />
                  <span className="ml-2 truncate text-[11px] text-black/45">{p.label}</span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={p.img} alt={`${p.name} website built by Webbes`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="p-5">
                  <p className="text-[17px] font-bold">{p.name}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-black/60">{p.what}</p>
                  <p className="mt-3 text-[13px] font-semibold" style={{ color: OR }}>Visit {p.label} &rarr;</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* WAITLIST */}
      <section id="waitlist" className="scroll-mt-20 px-5 py-20 sm:py-28" style={{ background: '#FAFAF8' }}>
        <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2">
          <div>
            <Label>Batch 1 waitlist</Label>
            <H2>Get in before the doors open.</H2>
            <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-black/60">
              Doors open Sunday 13 Dec at 7 PM IST. The waitlist gets the link an hour early, at 6 PM, and the founding price before anyone else. The monthly community will be &#8377;199/month; the founding batch pays less.
            </p>
            <ul className="mt-7 grid gap-3">
              {['The link at 6 PM, an hour early', 'Founding batch price', 'The free one-page quote template'].map((x) => (
                <li key={x} className="flex items-center gap-3 text-[15px] font-medium">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={OR} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <WaitlistForm />
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <Label>FAQ</Label>
          <H2>Questions people ask.</H2>
          <div className="mt-10"><Faq /></div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="px-5 pb-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl border border-black/10 p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="flex items-center gap-4">
            <Logo size={48} />
            <div>
              <p className="text-[20px] font-bold" style={{ fontFamily: SYNE }}>Webbes Academy</p>
              <p className="text-[14px] text-black/55">Free lessons every week on Instagram.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={IG} target="_blank" rel="noopener noreferrer" className="rounded-full border border-black/15 px-5 py-3 text-[14px] font-semibold hover:border-black/40">Follow @webbes.academy</a>
            <a href="#waitlist" className="rounded-full bg-[#0a0a0a] px-5 py-3 text-[14px] font-bold text-white">Join the waitlist</a>
          </div>
        </div>
      </section>
    </main>
  )
}
