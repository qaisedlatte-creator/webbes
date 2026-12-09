'use client'

// 9 Dec 2026 (Friday): 'stage-curtain' custom design. The invite opens like a theatre stage:
// red velvet curtains part, gold dust falls, a bride stands in the spotlight, names in white script.
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type Phase = 'closed' | 'opening' | 'shown' | 'leaving'

interface Props {
  firstName: string
  secondName: string
  second?: [string, string] | null
  topLine: string
  dateDotted: string
  onComplete: () => void
}

function pr(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return Math.round((x - Math.floor(x)) * 1000) / 1000
}

const DUST = Array.from({ length: 46 }, (_, i) => ({
  left: Math.round(pr(i * 7 + 1) * 1000) / 10,
  size: pr(i * 7 + 2) * 3.2 + 1.2,
  dur: pr(i * 7 + 3) * 6 + 5,
  delay: -(pr(i * 7 + 4) * 10),
  drift: (pr(i * 7 + 5) - 0.5) * 60,
  glow: pr(i * 7 + 6) > 0.7,
}))

// Velvet: deep vertical folds with a soft sheen.
const VELVET =
  'repeating-linear-gradient(90deg, #3d040b 0px, #6e0b17 14px, #9b1424 24px, #6e0b17 34px, #3d040b 48px), linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 30%, rgba(0,0,0,0.45))'

function Bride() {
  return (
    <svg viewBox="0 0 200 320" style={{ width: '100%', height: '100%', overflow: 'visible' }} aria-hidden="true">
      <defs>
        <linearGradient id="gown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9e2dc" />
        </linearGradient>
        <linearGradient id="veil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.08" />
        </linearGradient>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>
      {/* skirt */}
      <path d="M78 118 C70 170 30 230 8 312 L192 312 C170 230 130 170 122 118 Z" fill="url(#gown)" />
      {/* skirt folds */}
      <path d="M100 124 C98 190 92 250 84 312 M88 122 C76 190 56 250 40 312 M112 122 C124 190 144 250 160 312" stroke="#d9cfc6" strokeWidth="1.2" fill="none" opacity="0.8" />
      {/* bodice */}
      <path d="M80 70 C78 92 76 106 78 120 L122 120 C124 106 122 92 120 70 C112 64 88 64 80 70 Z" fill="url(#gown)" />
      {/* shoulders and arms */}
      <path d="M80 70 C70 72 64 80 62 96 C61 108 64 120 68 128 L74 126 C71 114 71 102 76 90 Z" fill="#c99b86" />
      <path d="M120 70 C130 72 136 80 138 96 C139 108 136 120 132 128 L126 126 C129 114 129 102 124 90 Z" fill="#c99b86" />
      {/* neck + head (from behind), hair bun */}
      <rect x="94" y="46" width="12" height="20" rx="5" fill="#c99b86" />
      <ellipse cx="100" cy="36" rx="17" ry="19" fill="#2a1712" />
      <circle cx="100" cy="24" r="10" fill="#2a1712" />
      {/* veil */}
      <path d="M92 22 C60 60 40 160 30 300 L170 300 C160 160 140 60 108 22 Z" fill="url(#veil)" filter="url(#soft)" />
    </svg>
  )
}

export default function CurtainReveal({ firstName, secondName, second, topLine, dateDotted, onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('closed')

  useEffect(() => {
    if (phase !== 'opening') return
    const t = setTimeout(() => setPhase('shown'), 2900)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'leaving') return
    const t = setTimeout(onComplete, 900)
    return () => clearTimeout(t)
  }, [phase, onComplete])

  const open = phase !== 'closed'
  const names = `${firstName} & ${secondName}`

  return (
        <motion.div
          key="curtain"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === 'leaving' ? 0 : 1 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          onClick={() => phase === 'closed' && setPhase('opening')}
          style={{
            position: 'fixed', inset: 0, zIndex: 60, overflow: 'hidden', cursor: phase === 'closed' ? 'pointer' : 'default',
            background: 'radial-gradient(120% 80% at 50% 10%, #3a050c 0%, #1c0206 55%, #0a0103 100%)',
            pointerEvents: phase === 'leaving' ? 'none' : 'auto',
          }}
        >
          {/* spotlight cone + pool on the stage */}
          <motion.div
            initial={{ opacity: 0.25 }}
            animate={{ opacity: open ? 1 : 0.25 }}
            transition={{ duration: 2.4, ease: 'easeOut' }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <div style={{ position: 'absolute', left: '50%', top: '-10%', width: '90vw', maxWidth: 560, height: '95%', transform: 'translateX(-50%)', background: 'linear-gradient(180deg, rgba(255,236,200,0.22), rgba(255,236,200,0.05) 70%, rgba(255,236,200,0))', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', filter: 'blur(6px)' }} />
            <div style={{ position: 'absolute', left: '50%', bottom: '9%', width: '80vw', maxWidth: 520, height: 70, transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,232,190,0.55), rgba(255,232,190,0))' }} />
          </motion.div>

          {/* stage floor */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '13%', background: 'linear-gradient(180deg, #2a0a0a, #0d0203)', borderTop: '1px solid rgba(201,162,74,0.35)' }} />

          {/* bride on the stage */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: '10%', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: open ? 1 : 0, y: open ? 0 : 14 }}
              transition={{ duration: 2.2, delay: open ? 0.9 : 0, ease: 'easeOut' }}
              style={{ width: 'min(38vw, 190px)', height: 'min(46vh, 300px)', filter: 'drop-shadow(0 0 18px rgba(255,240,220,0.35))' }}
            >
              <Bride />
            </motion.div>
          </div>

          {/* names */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 1.8, delay: open ? 1.6 : 0 }}
            style={{ position: 'absolute', left: 0, right: 0, top: '11%', textAlign: 'center', color: '#fff', padding: '0 20px', pointerEvents: 'none' }}
          >
            <div style={{ fontFamily: 'var(--invite-heading)', fontSize: 'clamp(0.72rem, 2.8vw, 0.95rem)', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,240,222,0.82)' }}>{topLine}</div>
            <div style={{ fontFamily: 'var(--invite-script)', fontSize: second ? 'clamp(2rem, 9vw, 3.4rem)' : 'clamp(2.6rem, 12vw, 4.6rem)', lineHeight: 1.15, marginTop: 14, textShadow: '0 0 22px rgba(255,220,180,0.45)' }}>{names}</div>
            {second && (
              <div style={{ fontFamily: 'var(--invite-script)', fontSize: 'clamp(2rem, 9vw, 3.4rem)', lineHeight: 1.15, textShadow: '0 0 22px rgba(255,220,180,0.45)' }}>{`${second[0]} & ${second[1]}`}</div>
            )}
            {dateDotted && <div style={{ fontFamily: 'var(--invite-heading)', marginTop: 14, letterSpacing: '0.3em', fontSize: 'clamp(0.8rem, 3vw, 1rem)', color: '#e7c77a' }}>{dateDotted}</div>}
          </motion.div>

          {/* curtains */}
          <motion.div
            initial={false}
            animate={{ x: open ? '-96%' : '0%', scaleX: open ? 0.55 : 1 }}
            transition={{ duration: 2.8, ease: [0.65, 0, 0.25, 1] }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '51%', background: VELVET, transformOrigin: 'left center', boxShadow: 'inset -18px 0 30px rgba(0,0,0,0.55), 8px 0 24px rgba(0,0,0,0.6)', zIndex: 3 }}
          />
          <motion.div
            initial={false}
            animate={{ x: open ? '96%' : '0%', scaleX: open ? 0.55 : 1 }}
            transition={{ duration: 2.8, ease: [0.65, 0, 0.25, 1] }}
            style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '51%', background: VELVET, transformOrigin: 'right center', boxShadow: 'inset 18px 0 30px rgba(0,0,0,0.55), -8px 0 24px rgba(0,0,0,0.6)', zIndex: 3 }}
          />

          {/* valance with gold trim */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '9%', minHeight: 52, background: VELVET, zIndex: 4, borderBottom: '3px solid #c9a24a', boxShadow: '0 10px 26px rgba(0,0,0,0.6)', borderBottomLeftRadius: '50% 22%', borderBottomRightRadius: '50% 22%' }} />

          {/* gold dust */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
            {DUST.map((p, i) => (
              <motion.span
                key={i}
                initial={{ y: '-6vh', x: 0, opacity: 0 }}
                animate={{ y: '106vh', x: p.drift, opacity: [0, 1, 1, 0] }}
                transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
                style={{ position: 'absolute', left: `${p.left}%`, top: 0, width: p.size, height: p.size, borderRadius: '50%', background: p.glow ? '#fff4cf' : '#d8b25a', boxShadow: p.glow ? '0 0 8px 2px rgba(255,220,140,0.8)' : '0 0 4px rgba(216,178,90,0.7)' }}
              />
            ))}
          </div>

          {/* prompts */}
          <AnimatePresence>
            {phase === 'closed' && (
              <motion.div
                key="tap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                style={{ position: 'absolute', left: 0, right: 0, top: '44%', zIndex: 6, textAlign: 'center', color: '#f6e7cf', pointerEvents: 'none' }}
              >
                <div style={{ fontFamily: 'var(--invite-heading)', letterSpacing: '0.28em', fontSize: 'clamp(0.7rem, 2.6vw, 0.9rem)', textTransform: 'uppercase', opacity: 0.85 }}>You are invited</div>
                <motion.div
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  style={{ marginTop: 16, display: 'inline-block', padding: '10px 26px', border: '1px solid #c9a24a', borderRadius: 999, fontFamily: 'var(--invite-heading)', letterSpacing: '0.2em', fontSize: 'clamp(0.72rem, 2.8vw, 0.92rem)', color: '#f3d99a', background: 'rgba(20,2,5,0.55)' }}
                >
                  TAP TO OPEN
                </motion.div>
              </motion.div>
            )}
            {phase === 'shown' && (
              <motion.div key="enterwrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', left: 0, right: 0, bottom: '3%', zIndex: 7, display: 'flex', justifyContent: 'center' }}>
              <motion.button
                key="enter"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                onClick={(e) => { e.stopPropagation(); setPhase('leaving') }}
                style={{ padding: '11px 28px', borderRadius: 999, border: '1px solid #c9a24a', background: 'rgba(20,2,5,0.75)', color: '#f3d99a', fontFamily: 'var(--invite-heading)', letterSpacing: '0.18em', fontSize: 'clamp(0.72rem, 2.8vw, 0.9rem)', cursor: 'pointer' }}
              >
                OPEN INVITATION
              </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
  )
}
