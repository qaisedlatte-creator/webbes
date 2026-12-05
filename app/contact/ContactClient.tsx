'use client'

import { motion } from 'framer-motion'
import HeroCinematic from '@/components/HeroCinematic'
import LeadForm from '@/components/LeadForm'

const VP = { once: true, margin: '-60px' } as const

export default function ContactClient() {
  return (
    <>
      <HeroCinematic text="Let's build something real." speed={18} />

      <section style={{ background: '#ffffff', padding: 'clamp(72px,9vw,120px) clamp(20px,5vw,64px)' }}>
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 80,
            alignItems: 'start',
          }}
        >
          {/* Left — contact info */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ width: 28, height: 1, background: '#0a0a0a', display: 'inline-block' }} />
              <span style={{ fontSize: '0.68rem', letterSpacing: '0.22em', textTransform: 'uppercase' as const, fontWeight: 600, color: 'rgba(10,10,10,0.45)' }}>
                Get In Touch
              </span>
            </div>

            <h2
              style={{
                fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif",
                fontSize: 'clamp(2rem, 4.5vw, 3rem)',
                fontWeight: 700,
                color: '#0a0a0a',
                letterSpacing: '-1px',
                lineHeight: 1.1,
                marginBottom: 20,
              }}
            >
              Tell us what<br />you&apos;re building.
            </h2>

            <p
              style={{
                fontSize: '0.95rem',
                color: 'rgba(10,10,10,0.5)',
                lineHeight: 1.72,
                marginBottom: 48,
                maxWidth: 380,
              }}
            >
              Fill this in and you get a confirmation email straight away. We reply on WhatsApp within a few hours with what it would take to build it right.
            </p>

            {/* Contact details */}
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 24 }}>
              {[
                {
                  label: 'Book',
                  value: 'Free 10-minute call',
                  href: '/book',
                },
                {
                  label: 'WhatsApp',
                  value: '+91 80759 59157',
                  href: 'https://wa.me/918075959157',
                },
                {
                  label: 'Instagram',
                  value: '@webbes.in',
                  href: 'https://instagram.com/webbes.in',
                },
                {
                  label: 'Location',
                  value: 'Kochi, Kerala, India',
                  href: null,
                },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', gap: 24, alignItems: 'baseline' }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase' as const,
                      fontWeight: 600,
                      color: 'rgba(10,10,10,0.3)',
                      minWidth: 80,
                      flexShrink: 0,
                    }}
                  >
                    {item.label}
                  </span>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      style={{
                        fontSize: '0.95rem',
                        color: '#0a0a0a',
                        fontWeight: 500,
                        transition: 'opacity 0.2s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '0.5')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span style={{ fontSize: '0.95rem', color: '#0a0a0a', fontWeight: 500 }}>
                      {item.value}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — form */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          >
            <LeadForm source="contact" />
          </motion.div>
        </div>
      </section>
    </>
  )
}
