'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Webbes demo-agent WhatsApp number (all demos live on it as keyword modes).
const DEMO_WA = '918075089157'

// Max 3. Keyword is sent as the first WhatsApp message; the agent switches to that business.
export const DEMOS = [
  {
    keyword: 'ALHIND',
    title: 'Travel agency',
    desc: 'Flights, visas and Umrah enquiries. Pick English, Malayalam, Manglish or Hindi.',
  },
  {
    keyword: 'RIDEZ',
    title: 'Car & bike dealer',
    desc: 'Used cars and bikes: budget and model, then books a test ride or showroom visit.',
  },
  {
    keyword: 'RUHH',
    title: 'Wedding photography',
    desc: 'Packages with real prices, events to cover, and holds the wedding date.',
  },
] as const

export const demoWaLink = (keyword: string) => `https://wa.me/${DEMO_WA}?text=${encodeURIComponent(keyword)}`

type Props = {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export default function DemoPickerButton({ children, className, style }: Props) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusables = () =>
      Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab') return
      const els = focusables()
      if (!els.length) return
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, close])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={className}
        style={{ cursor: 'pointer', ...style }}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {mounted &&
        open &&
        createPortal(
          <div
            onClick={close}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10000,
              background: 'rgba(10,10,10,0.6)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              padding: 16,
            }}
            className="sm:!items-center"
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-picker-title"
              aria-describedby="demo-picker-desc"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 420,
                maxHeight: 'calc(100dvh - 32px)',
                overflowY: 'auto',
                background: '#fff',
                color: '#0A0A0A',
                borderRadius: 20,
                padding: '22px 18px 18px',
                boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
                fontFamily: 'var(--font-dm-sans), sans-serif',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <h2
                    id="demo-picker-title"
                    style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '1.2rem', fontWeight: 500, margin: 0, letterSpacing: '-0.3px' }}
                  >
                    Pick a demo
                  </h2>
                  <p id="demo-picker-desc" style={{ fontSize: '0.86rem', color: 'rgba(10,10,10,0.6)', margin: '6px 0 0', lineHeight: 1.5 }}>
                    Opens WhatsApp with a real AI agent. Just hit send.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  style={{
                    flexShrink: 0,
                    width: 44,
                    height: 44,
                    marginTop: -8,
                    marginRight: -6,
                    borderRadius: 999,
                    border: 'none',
                    background: 'transparent',
                    color: '#0A0A0A',
                    fontSize: 24,
                    lineHeight: 1,
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 10 }}>
                {DEMOS.map((d) => (
                  <li key={d.keyword}>
                    <a
                      href={demoWaLink(d.keyword)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="demo-pick"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        minHeight: 64,
                        padding: '12px 14px',
                        borderRadius: 14,
                        border: '1.5px solid rgba(10,10,10,0.12)',
                        textDecoration: 'none',
                        color: '#0A0A0A',
                      }}
                    >
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontWeight: 500, fontSize: '0.98rem' }}>{d.title}</span>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(10,10,10,0.6)', lineHeight: 1.45, marginTop: 2 }}>{d.desc}</span>
                      </span>
                      <span aria-hidden="true" style={{ color: '#137A3E', fontWeight: 700, fontSize: '1.1rem' }}>→</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p style={{ fontSize: '0.74rem', color: 'rgba(10,10,10,0.5)', margin: '14px 2px 0', lineHeight: 1.5 }}>
                Your own agent runs on your business number, trained on your prices.
              </p>
              <style>{`.demo-pick:hover{border-color:#1FB259 !important;background:rgba(31,178,89,0.06)}.demo-pick:focus-visible{outline:2px solid #137A3E;outline-offset:2px}`}</style>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
