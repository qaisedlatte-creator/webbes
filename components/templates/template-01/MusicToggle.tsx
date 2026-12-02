'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ColorPreset } from '@/lib/templates/types'
import { withAlpha } from '@/lib/templates/color'

export default function MusicToggle({ src, theme }: { src: string; theme: ColorPreset }) {
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 400)
    return () => clearTimeout(t)
  }, [])

  // iOS Safari: touchstart is NOT a user activation, so play() was rejected and the once-listener was used up.
  // Listen on real activation events (pointerup / touchend / click, capture phase so nothing can stop them),
  // keep listening until play() actually succeeds, then remove them.
  const playingRef = useRef(false)
  const btnRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    const events = ['pointerup', 'touchend', 'click', 'keydown'] as const
    const remove = () => events.forEach((e) => window.removeEventListener(e, start, true))
    function start(ev: Event) {
      if (btnRef.current && ev.target instanceof Node && btnRef.current.contains(ev.target)) return // the button handles its own tap
      const audio = audioRef.current
      if (!audio || playingRef.current) return remove()
      const p = audio.play()
      if (p && typeof p.then === 'function') {
        p.then(() => { playingRef.current = true; setPlaying(true); remove() }).catch(() => {})
      }
    }
    events.forEach((e) => window.addEventListener(e, start, true))
    return remove
  }, [src])

  const toggle = (ev: React.MouseEvent) => {
    ev.stopPropagation()
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      playingRef.current = true // user chose pause: don't auto-restart on the next tap
      setPlaying(false)
    } else {
      audio.play().then(() => { playingRef.current = true; setPlaying(true) }).catch(() => setPlaying(false))
    }
  }

  return (
    <>
      <audio key={src} ref={audioRef} src={src} loop preload="auto" playsInline />

      <AnimatePresence>
        {visible && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 16 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            ref={btnRef}
            onClick={toggle}
            aria-label={playing ? 'Pause music' : 'Play music'}
            style={{
              position: 'fixed',
              bottom: '1.5rem',
              right: '1.5rem',
              zIndex: 210,
              width: 48,
              height: 48,
              borderRadius: '50%',
              border: `1px solid ${withAlpha(theme.gold, 0.45)}`,
              background: `linear-gradient(145deg, ${withAlpha(theme.accentDarkest, 0.82)} 0%, ${withAlpha(theme.accentDeep, 0.78)} 100%)`,
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: `0 4px 20px ${withAlpha(theme.accentDarkest, 0.35)}, 0 0 0 1px ${withAlpha(theme.gold, 0.15)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <AnimatePresence mode="wait">
              {playing ? (
                <motion.div
                  key="playing"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}
                >
                  {[0, 1, 2].map((bar) => (
                    <motion.span
                      key={bar}
                      style={{
                        display: 'block',
                        width: 3,
                        borderRadius: 2,
                        background: `linear-gradient(to top, ${withAlpha(theme.gold, 0.6)}, ${theme.goldBright})`,
                      }}
                      animate={{ height: ['6px', '14px', '6px'] }}
                      transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut', delay: bar * 0.15 }}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="paused"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 2.5L13 8L4 13.5V2.5Z"
                      fill="url(#gold-play)"
                      stroke={withAlpha(theme.gold, 0.5)}
                      strokeWidth="0.5"
                    />
                    <defs>
                      <linearGradient id="gold-play" x1="4" y1="2.5" x2="13" y2="13.5" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor={theme.goldBright} />
                        <stop offset="100%" stopColor={theme.gold} />
                      </linearGradient>
                    </defs>
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
