'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { label: 'AI Automation', href: '/ai-automation' },
  { label: 'Wedding Invitations', href: '/wedding-invitations' },
  { label: 'Websites', href: '/portfolio' },
  { label: 'Academy', href: '/academy' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
] as const

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [pastHeroScroll, setPastHero] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  // White pages (Academy) have no dark hero, so the nav starts in its light style.
  const lightPage = !!pathname && ['/academy', '/book', '/web-design-'].some(p => pathname.startsWith(p))
  const pastHero = pastHeroScroll || lightPage

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      setPastHero(window.scrollY > window.innerHeight - 80)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main navigation"
        className={cn(
          'fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-16 transition-all duration-500',
          pastHero
            ? 'shadow-[0_1px_0_rgba(0,0,0,0.06)]'
            : '',
        )}
        style={
          pastHero
            ? { background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', borderBottom: '1px solid rgba(0,0,0,0.06)' }
            : scrolled
              ? { background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.09)' }
              : { background: 'transparent' }
        }
      >
        {/* Logo */}
        <Link
          href="/"
          className={cn(
            'flex items-center gap-2 font-bold text-[15px] tracking-tight transition-colors duration-500',
            pastHero ? 'text-[#0a0a0a]' : 'text-white'
          )}
          aria-label="Webbes — Home"
        >
          <svg className="w-[26px] h-[26px]" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="16" fill="none" strokeLinejoin="miter">
              <rect x="24" y="24" width="152" height="152" />
              <line x1="100" y1="176" x2="100" y2="60" />
              <line x1="100" y1="120" x2="176" y2="120" />
            </g>
            <circle cx="62" cy="60" r="14" fill="currentColor" />
          </svg>
          webbes
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8" role="list">
          {NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className={cn(
                  'text-[13px] transition-colors duration-150',
                  pastHero
                    ? 'text-[#0a0a0a]/50 hover:text-[#0a0a0a]'
                    : 'text-white/60 hover:text-white'
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-4">
          <a
            href="https://instagram.com/webbes.in"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Webbes on Instagram"
            className={cn(
              'transition-colors',
              pastHero ? 'text-[#0a0a0a]/30 hover:text-[#0a0a0a]' : 'text-white/40 hover:text-white'
            )}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <Link
            href={lightPage ? '/academy#waitlist' : '/contact'}
            className={cn(
              'text-[12px] font-semibold px-4 py-2 rounded-full transition-colors duration-150',
              lightPage ? 'text-white bg-[#0a0a0a] hover:bg-[#262626]' : 'text-ink bg-accent hover:bg-accent-hover active:bg-accent-press'
            )}
          >
            {lightPage ? 'Join waitlist' : 'Get Started'}
          </Link>
        </div>

        {/* Hamburger */}
        <button
          className="md:hidden flex flex-col justify-center gap-[5px] w-8 h-8 p-1"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobileMenu"
        >
          <span className={cn('block h-[1.5px] w-5 transition-all duration-200 origin-center', pastHero ? 'bg-[#0a0a0a]' : 'bg-white', mobileOpen && 'rotate-45 translate-y-[6.5px]')} />
          <span className={cn('block h-[1.5px] w-5 transition-all duration-200', pastHero ? 'bg-[#0a0a0a]' : 'bg-white', mobileOpen && 'opacity-0')} />
          <span className={cn('block h-[1.5px] w-5 transition-all duration-200 origin-center', pastHero ? 'bg-[#0a0a0a]' : 'bg-white', mobileOpen && '-rotate-45 -translate-y-[6.5px]')} />
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobileMenu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          'fixed inset-0 z-40 bg-white flex flex-col pt-24 px-8 gap-6 transition-opacity duration-200',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      >
        {NAV_LINKS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="text-3xl font-semibold text-[#0a0a0a] tracking-tight hover:text-[#0a0a0a]/40 transition-colors"
            style={{ fontFamily: "'Syne', sans-serif" }}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/contact"
          className="mt-4 inline-flex justify-center text-[13px] font-semibold bg-accent text-ink px-6 py-3 rounded-full w-fit hover:bg-accent-hover active:bg-accent-press transition-colors"
          onClick={() => setMobileOpen(false)}
        >
          Get Started
        </Link>
      </div>
    </>
  )
}
