import Link from 'next/link'

const SERVICES_LINKS = [
  { label: 'AI Automation', href: '/ai-automation' },
  { label: 'Wedding Invitations', href: '/wedding-invitations' },
  { label: 'Websites', href: '/portfolio' },
  { label: 'Webbes Academy', href: '/academy' },
  { label: 'All Services', href: '/services' },
]

const COMPANY_LINKS = [
  { label: 'Case Studies', href: '/work' },
  { label: 'FAQ', href: '/ai-automation#faq' },
  { label: 'Meet the Team', href: '/team' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
]

const LEGAL_LINKS = [
  { label: 'Terms of Use', href: '/terms' },
  { label: 'Refund & Cancellation Policy', href: '/refund-policy' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
]

export default function Footer() {
  return (
    <footer style={{ background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-5 gap-12">
        {/* Brand */}
        <div className="md:col-span-1">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-[15px] tracking-tight text-white mb-4"
            aria-label="Webbes — Home"
          >
            <svg className="w-[26px] h-[26px]" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <g stroke="currentColor" strokeWidth="16" fill="none">
                <rect x="24" y="24" width="152" height="152" rx="32" />
                <line x1="100" y1="176" x2="100" y2="60" />
                <line x1="100" y1="120" x2="176" y2="120" />
              </g>
              <circle cx="62" cy="60" r="14" fill="currentColor" />
            </svg>
            webbes
          </Link>
          <p className="text-white/35 text-[13px] leading-relaxed">
            Web design &amp; AI automation agency in Kochi, India. Serving businesses across India and the GCC.
          </p>
        </div>

        {/* Services */}
        <div>
          <h5 className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-5 font-semibold">Services</h5>
          {SERVICES_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Company */}
        <div>
          <h5 className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-5 font-semibold">Company</h5>
          {COMPANY_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Connect */}
        <div>
          <h5 className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-5 font-semibold">Connect</h5>
          <a href="https://instagram.com/webbes.in" target="_blank" rel="noopener noreferrer"
            className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150">
            Instagram
          </a>
          <Link href="/contact"
            className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150">
            Send an enquiry
          </Link>
          <Link href="/book"
            className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150">
            Book a 10-min call
          </Link>
          <a href="https://wa.me/918075959157" target="_blank" rel="noopener noreferrer"
            className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150">
            WhatsApp
          </a>
        </div>

        {/* Legal */}
        <div>
          <h5 className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-5 font-semibold">Legal</h5>
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block text-white/40 text-[13px] mb-2.5 hover:text-white transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-white/20">
            &#169; 2026 Webbes. All rights reserved. | Web Design Agency, Kochi, India
          </p>
          <p className="text-[11px] text-white/20">Crafted with care in India</p>
        </div>
      </div>
    </footer>
  )
}
