// 6 Dec 2026: the Operating Plan v2 cover logo (rounded outline icon + spaced W E B B E S wordmark). Qais: "the perfect logo".
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 228 228" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="24" fill="none">
        <rect x="18" y="18" width="192" height="192" rx="32" />
        <line x1="121" y1="210" x2="121" y2="68" />
        <path d="M121 130 H184 a26 26 0 0 1 26 26" />
      </g>
      <circle cx="70" cy="66" r="19" fill="currentColor" />
    </svg>
  )
}

export default function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <LogoMark className={cn('w-[28px] h-[28px]', markClassName)} />
      <span className="text-[13px] font-medium tracking-[0.36em] leading-none" style={{ fontFamily: 'var(--font-inter), Helvetica, Arial, sans-serif' }}>WEBBES</span>
    </span>
  )
}
