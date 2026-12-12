// 12 Dec 2026 (Qais): moving strip of real client logos at the bottom of the home hero.
// Logos are white transparent marks in /public/clients (made from each client's own logo file).
const CLIENTS = [
  { name: 'Al Hilal Printing & Advertising', src: '/clients/al-hilal.png', h: 52 },
  { name: 'Aspen Aerotech', src: '/clients/aspen-aerotech.png', h: 34 },
  { name: 'Hearthy', src: '/clients/hearthy.png', h: 46 },
  { name: 'Pearl Imperial International', src: '/clients/pearl-imperial.png', h: 50 },
]

export default function ClientMarquee() {
  const row = [...CLIENTS, ...CLIENTS, ...CLIENTS]
  return (
    <div className="cm-wrap" aria-label="Businesses we have worked with">
      <p className="cm-label">Businesses we've worked with</p>
      <div className="cm-mask">
        <div className="cm-track">
          {[0, 1].map((k) => (
            <div className="cm-set" key={k} aria-hidden={k === 1}>
              {row.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${k}-${i}`} src={c.src} alt={k === 0 && i < CLIENTS.length ? c.name : ''} style={{ height: c.h }} loading="lazy" />
              ))}
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .cm-wrap{position:absolute;left:0;right:0;bottom:clamp(20px,4vh,44px);z-index:1}
        .cm-label{margin:0 0 18px;text-align:center;font-family:var(--font-dm-sans),sans-serif;font-size:.72rem;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.35)}
        .cm-mask{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
        .cm-track{display:flex;width:max-content;animation:cm-scroll 38s linear infinite}
        .cm-wrap:hover .cm-track{animation-play-state:paused}
        .cm-set{display:flex;align-items:center;gap:clamp(48px,7vw,96px);padding-right:clamp(48px,7vw,96px)}
        .cm-set img{width:auto;opacity:.5;transition:opacity .25s;flex-shrink:0}
        .cm-set img:hover{opacity:1}
        @keyframes cm-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media (max-width:640px){.cm-set img{transform:scale(.78)}.cm-label{font-size:.62rem;margin-bottom:12px}}
        @media (max-height:640px){.cm-wrap{display:none}}
        @media (prefers-reduced-motion:reduce){.cm-track{animation:none}}
      `}</style>
    </div>
  )
}
