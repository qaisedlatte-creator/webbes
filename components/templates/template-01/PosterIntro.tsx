'use client'
// 10 Dec 2026 (Friday): optional opening page = the couple's own printed poster (data.posterUrl).
// Shown full-screen first; tap -> fades away and the normal envelope/invite takes over.
import { useState } from 'react'

export default function PosterIntro({ src, names }: { src: string; names: string }) {
  const [phase, setPhase] = useState<'shown' | 'leaving' | 'gone'>('shown')
  if (phase === 'gone') return null
  return (
    <div
      onClick={() => { if (phase === 'shown') { setPhase('leaving'); setTimeout(() => setPhase('gone'), 700) } }}
      role="button" aria-label={`Open the invitation of ${names}`}
      className="fixed inset-0 z-[400] flex flex-col items-center justify-center cursor-pointer select-none"
      style={{ background: 'radial-gradient(120% 80% at 50% 30%, #1d2638 0%, #0b1120 70%)', opacity: phase === 'leaving' ? 0 : 1, transform: phase === 'leaving' ? 'scale(1.04)' : 'none', transition: 'opacity .7s ease, transform .7s ease' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={names} className="max-h-[82vh] max-w-[92vw] object-contain rounded-md"
        style={{ boxShadow: '0 30px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(201,162,74,.35)', animation: 'posterIn 1s ease both' }} />
      <div className="mt-6 text-[11px] tracking-[0.35em] uppercase" style={{ color: '#c9a24a', animation: 'posterPulse 1.8s ease-in-out infinite' }}>Tap to open</div>
      <style>{`@keyframes posterIn{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}@keyframes posterPulse{0%,100%{opacity:.45}50%{opacity:1}}`}</style>
    </div>
  )
}
