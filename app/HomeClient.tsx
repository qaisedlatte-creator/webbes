'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import ClientMarquee from '@/components/ClientMarquee'
import HeroCinematic from '@/components/HeroCinematic'
import { DEMOS, demoWaLink } from '@/components/DemoPicker'
import { TEMPLATE_VARIANTS } from '@/lib/templates/posterVariants'
import { BASE_PRICE_INR, LIST_PRICE_INR, formatINR } from '@/lib/templates/pricing'

const VP = { once: true, margin: '-60px' } as const

// ─── Shared label / heading ────────────────────────────────────────────────
function Label({ text, dark = false }: { text: string; dark?: boolean }) {
  const c = dark ? 'rgba(255,255,255,0.32)' : 'rgba(10,10,10,0.32)'
  return (
    <motion.p
      initial={{ opacity: 0, x: -8 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={VP}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={{ fontFamily: "'Syne', sans-serif", fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: c, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}
    >
      <span style={{ width: 18, height: 1, background: c, flexShrink: 0, display: 'inline-block' }} />
      {text}
    </motion.p>
  )
}

function Heading({ children, dark = false, delay = 0 }: { children: React.ReactNode; dark?: boolean; delay?: number }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.6, ease: 'easeOut', delay }}
      style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', fontWeight: 700, color: dark ? '#ffffff' : '#0a0a0a', letterSpacing: '-1px', lineHeight: 1.1, margin: 0 }}
    >
      {children}
    </motion.h2>
  )
}

// ─── Data ───────────────────────────────────────────────────────────────────
const AI_FEATURES = [
  { title: 'Instant WhatsApp replies', desc: '24/7, even at 3am — no more losing leads to slow response times.' },
  { title: 'Lead qualification', desc: 'Only the leads worth calling land in your hands.' },
  { title: 'Booking, built in', desc: 'Customers book directly in the chat — no back-and-forth.' },
] as const

const PORTFOLIO_SITES = [
  { name: 'Pearl Imperial International', tag: 'B2B trade, Dubai', url: 'https://pearlimperialintl.com', img: '/work-pearl.jpg' },
  { name: 'Al Hilal Print & Advertising', tag: 'Print & signage, Sharjah', url: 'https://alhilalprint.com', img: '/work-alhilal.jpg' },
  { name: 'Aspen Aerotech', tag: 'Aircraft parts, Toronto', url: 'https://aspenaerotech.com', img: '/work-aspen.jpg' },
  { name: 'Hotel Grand Blue Star', tag: 'Hotel, Mangaluru', url: 'https://hotelgrandbluestar.com', img: '/work-gbs.jpg' },
  { name: 'Hearthy India', tag: 'Dry fruits & gifts, Kochi', url: 'https://hearthy.in', img: '/work-hearthy.jpg' },
  { name: 'Wedding invite websites', tag: 'Invite + live RSVP dashboard', url: '/wedding-invitations', img: '/work-wedding.jpg' },
] as const

const FAQS = [
  { q: 'What does Webbes actually build?', a: 'AI automation for WhatsApp and business workflows is our primary focus, alongside digital wedding invitation websites and full custom websites/e-commerce stores.' },
  { q: 'Can AI automation replace my staff?', a: "No — it replaces the delay, not the person. It handles instant first replies and routine questions 24/7; your team steps in for anything that needs real judgment or a relationship." },
  { q: 'How much does an AI automation cost?', a: 'It depends on scope — a simple FAQ-and-booking agent costs less than a full lead-qualification system. Message us on WhatsApp for a straight number after a quick call.' },
  { q: 'Do you work with clients outside India?', a: 'Yes. We actively serve clients across India and the GCC (UAE, Saudi Arabia, Qatar, Bahrain, Kuwait, Oman).' },
  { q: 'What makes Webbes different?', a: 'Every project is handled directly by Qais — no middlemen, no outsourcing. AI-first approach, direct communication, fast delivery. You own everything we build.' },
] as const

// ─── Page ───────────────────────────────────────────────────────────────────
export default function HomeClient() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const weddingVariants = TEMPLATE_VARIANTS.filter((v) => v.kind === 'poster').slice(0, 3)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
      {/* HERO — AI automation pain point, opens the page */}
      <HeroCinematic text="You message a business on WhatsApp. Nobody replies for six hours." speed={22} footer={<ClientMarquee />}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <p style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '1rem', color: 'rgba(255,255,255,0.55)', maxWidth: 560, lineHeight: 1.6, textAlign: 'center' }}>
            I build the AI agent that replies instantly instead. Webbes — AI automation, wedding invitations, and websites. Kochi, India.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href={demoWaLink(DEMOS[0].keyword)} target="_blank" rel="noopener noreferrer" className="glass-btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#0a0a0a', background: '#1FB259', border: '1.5px solid #1FB259', borderRadius: 100, padding: '13px 30px', textDecoration: 'none' }}>
              Try the live demo →
            </a>
          </div>
        </div>
      </HeroCinematic>

      {/* ── AI AUTOMATION — primary focus, most real estate ─────────────────── */}
      <section id="ai-demo" style={{ background: '#0a0a0a', padding: 'clamp(72px,9vw,120px) clamp(20px,5vw,64px)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Label text="AI Automation" dark />
          <Heading dark delay={0.05}>The agent that never lets<br />a lead go quiet.</Heading>
          <motion.p initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.45, delay: 0.1 }}
            style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.4)', maxWidth: 460, lineHeight: 1.7, marginTop: 16, marginBottom: 40 }}>
            Our 3 best demos. Tap one, WhatsApp opens with the real agent. Just hit send and talk to it like a customer.
          </motion.p>

          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] items-start">
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.6, delay: 0.1 }}>
              <div style={{ display: 'grid', gap: 12 }}>
                {DEMOS.map((d) => (
                  <a key={d.keyword} href={demoWaLink(d.keyword)} target="_blank" rel="noopener noreferrer" className="wa-demo"
                    style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', textDecoration: 'none', color: '#fff' }}>
                    <span aria-hidden="true" style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 12, background: '#1FB259', display: 'grid', placeItems: 'center' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="#0a0a0a"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.1.1.7-.1 1.3z"/></svg>
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1rem' }}>{d.title}</span>
                      <span style={{ display: 'block', fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5, marginTop: 3 }}>{d.desc}</span>
                    </span>
                    <span aria-hidden="true" style={{ color: '#1FB259', fontWeight: 700, fontSize: '1.15rem' }}>→</span>
                  </a>
                ))}
                <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)', margin: '4px 2px 0', lineHeight: 1.5 }}>Your own agent runs on your business number, trained on your prices. No keyword needed there.</p>
                <style>{`.wa-demo{transition:border-color .2s,background .2s}.wa-demo:hover{border-color:#1FB259 !important;background:rgba(31,178,89,0.08) !important}`}</style>
              </div>
            </motion.div>

            <div>
              {AI_FEATURES.map((f, i) => (
                <motion.div key={f.title} initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }} viewport={VP} transition={{ duration: 0.45, delay: i * 0.08 }}
                  style={{ padding: '22px 0', borderTop: '1px solid rgba(255,255,255,0.08)', ...(i === AI_FEATURES.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.08)' } : {}) }}>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1.02rem', color: '#fff', marginBottom: 6 }}>{f.title}</p>
                  <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.42)', lineHeight: 1.6 }}>{f.desc}</p>
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.35, delay: 0.3 }} style={{ marginTop: 28 }}>
                <Link href="/ai-automation" className="glass-btn btn-ghost-dark" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#fff', background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 100, padding: '13px 28px', textDecoration: 'none' }}>
                  See pricing & how it works →
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WEDDING INVITATIONS — secondary, links to /templates ────────────── */}
      <section style={{ background: 'linear-gradient(160deg, #3A0D0A 0%, #5C1610 60%, #7A2413 100%)', padding: 'clamp(72px,9vw,120px) clamp(20px,5vw,64px)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Label text="Wedding Invitations" dark />
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.6, delay: 0.05 }}
            style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.9rem, 4vw, 2.8rem)', fontWeight: 700, color: '#FFF6EA', letterSpacing: '-1px' }}>
            Printed cards get thrown away.<br />This gets shared on WhatsApp.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.45, delay: 0.1 }}
            style={{ fontSize: '0.92rem', color: 'rgba(255,246,234,0.65)', maxWidth: 460, lineHeight: 1.7, marginTop: 16, marginBottom: 40 }}>
            Animated wedding invitation websites for Islamic, Hindu, and Christian weddings — starting at {formatINR(BASE_PRICE_INR)}{' '}
            <span style={{ textDecoration: 'line-through', opacity: 0.6 }}>{formatINR(LIST_PRICE_INR)}</span>.
          </motion.p>

          <div className="grid gap-5 sm:grid-cols-3 mb-10">
            {weddingVariants.map((v, i) => (
              <motion.a
                key={v.id}
                href="https://webbes.in/templates"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group block rounded-2xl overflow-hidden"
                style={{ border: '1px solid rgba(255,255,255,0.15)' }}
              >
                <div className="relative overflow-hidden" style={{ aspectRatio: '9 / 16' }}>
                  <Image src={v.thumbnail} alt={v.label} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
              </motion.a>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/wedding-invitations" className="glass-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#3A0D0A', background: '#FFF6EA', borderRadius: 100, padding: '13px 30px', textDecoration: 'none' }}>
              Explore wedding invitations →
            </Link>
            <a href="https://webbes.in/templates" className="glass-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '0.85rem', color: '#FFF6EA', border: '1.5px solid rgba(255,246,234,0.3)', borderRadius: 100, padding: '13px 28px', textDecoration: 'none' }}>
              Browse templates
            </a>
          </div>
        </div>
      </section>

      {/* ── WEBSITES — smallest, portfolio strip ─────────────────────────────── */}
      <section style={{ background: '#fff', padding: 'clamp(56px,7vw,90px) clamp(20px,5vw,64px)', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 28 }}>
            <div>
              <Label text="Websites" />
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)', fontWeight: 700, color: '#0a0a0a', letterSpacing: '-0.5px' }}>
                Full websites & e-commerce, when you need one.
              </h2>
            </div>
            <Link href="/portfolio" className="text-sm font-semibold link-accent-plain" style={{ fontFamily: "'Syne', sans-serif" }}>
              See all sites →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PORTFOLIO_SITES.map((s, i) => (
              <motion.a
                key={s.name}
                href={s.url}
                {...(s.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="group block rounded-2xl overflow-hidden border border-black/10 bg-white"
              >
                <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 9', background: '#0c0f0d' }}>
                  <Image src={s.img} alt={`${s.name} website by Webbes`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <div style={{ padding: '12px 14px 14px' }}>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: '0.9rem', fontWeight: 700, color: '#0a0a0a' }}>{s.name}</p>
                  <p style={{ fontSize: '0.78rem', color: 'rgba(10,10,10,0.5)', marginTop: 2 }}>{s.tag}</p>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ background: '#ffffff', padding: 'clamp(72px,9vw,120px) clamp(20px,5vw,64px)', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Label text="FAQ" />
          <Heading delay={0.05}>Common questions.</Heading>
          <div style={{ maxWidth: 760, marginTop: 48 }}>
            {FAQS.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={VP} transition={{ duration: 0.4, ease: 'easeOut', delay: i * 0.06 }}
                style={{ borderTop: '1px solid rgba(0,0,0,0.08)', ...(i === FAQS.length - 1 ? { borderBottom: '1px solid rgba(0,0,0,0.08)' } : {}) }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0', background: 'none', border: 'none', textAlign: 'left', color: '#0a0a0a', fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '0.93rem', gap: 16, lineHeight: 1.4, cursor: 'pointer' }}>
                  {f.q}
                  <span style={{ fontSize: '1.2rem', fontWeight: 300, color: 'rgba(10,10,10,0.32)', flexShrink: 0, transition: 'transform 0.25s', transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
                </button>
                <div style={{ maxHeight: openFaq === i ? '400px' : 0, overflow: 'hidden', opacity: openFaq === i ? 1 : 0, transition: 'max-height 0.4s ease, opacity 0.3s ease' }}>
                  <p style={{ paddingBottom: 20, fontSize: '0.88rem', lineHeight: 1.72, color: 'rgba(10,10,10,0.48)' }}>{f.a}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ background: '#0a0a0a', padding: 'clamp(80px,11vw,140px) clamp(20px,5vw,64px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <Label text="Get In Touch" dark />
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(2.4rem, 5.5vw, 4rem)', fontWeight: 700, color: '#ffffff', letterSpacing: '-1.5px', lineHeight: 1.0, marginBottom: 18, marginTop: 0 }}>
            Ready to build?
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.38)', lineHeight: 1.72, marginBottom: 32 }}>
            Tell us about your project and we&apos;ll get back within 24 hours. No sales pitch — just straight talk.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/contact" className="glass-btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0a0a0a', background: '#1FB259', border: '1.5px solid #1FB259', borderRadius: 100, padding: '13px 32px', textDecoration: 'none' }}>
              Start a Project →
            </Link>
            <a href="https://wa.me/918075959157" target="_blank" rel="noopener noreferrer" className="glass-btn btn-ghost-dark"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '1.5px solid rgba(255,255,255,0.15)', color: '#ffffff', padding: '13px 28px', fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: '0.88rem', background: 'rgba(255,255,255,0.07)', borderRadius: 100, textDecoration: 'none' }}>
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
