'use client'
// 13 Dec 2026 (Friday): DEMO payment page for the DNSTURF WhatsApp demo (n8n Q5KA3). No real money moves.
// Link: /demo/turf-pay?b=DNS2-4821&n=Rahul&s=4:00 PM - 5:00 PM&d=Today&a=500&t=1200
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'

const G = '#1FB259'
const rs = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

function Pay() {
  const q = useSearchParams()
  const booking = (q.get('b') || 'DNS2-0000').slice(0, 20)
  const name = (q.get('n') || 'Guest').slice(0, 40)
  const slot = (q.get('s') || '4:00 PM - 5:00 PM').slice(0, 40)
  const day = (q.get('d') || 'Today').slice(0, 30)
  const adv = Math.max(0, Math.min(100000, Number(q.get('a')) || 500))
  const total = Math.max(adv, Math.min(100000, Number(q.get('t')) || 1200))
  const [method, setMethod] = useState('gpay')
  const [stage, setStage] = useState<'pay' | 'wait' | 'done'>('pay')

  const pay = () => { setStage('wait'); setTimeout(() => setStage('done'), 1800) }

  return (
    <main className="min-h-[100dvh] bg-[#07090a] text-white flex justify-center px-4 py-6" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="w-full max-w-[420px]">
        <div className="text-center text-[11px] tracking-wide text-white/50 mb-4 rounded-full border border-white/10 py-1.5">
          DEMO payment page · no real money is taken
        </div>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: G }}>⚽</div>
          <div>
            <div className="text-lg font-semibold leading-tight">DNS2 Turf</div>
            <div className="text-xs text-white/55">5s &amp; 7s football · Kochi</div>
          </div>
        </div>

        {stage !== 'done' ? (
          <>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 mb-4">
              <div className="text-xs text-white/50 mb-1">Booking {booking}</div>
              <div className="text-[15px] font-medium">{day}, {slot}</div>
              <div className="text-sm text-white/60">{name}</div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="text-white/55">Slot price</div><div className="text-right">{rs(total)}</div>
                <div className="text-white/55">Pay at turf</div><div className="text-right">{rs(total - adv)}</div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 flex items-end justify-between">
                <div className="text-sm text-white/70">Advance now</div>
                <div className="text-3xl font-semibold" style={{ color: G }}>{rs(adv)}</div>
              </div>
            </div>

            <div className="text-xs text-white/50 mb-2">Pay with</div>
            <div className="grid gap-2 mb-5">
              {[['gpay', 'Google Pay'], ['phonepe', 'PhonePe'], ['paytm', 'Paytm'], ['upi', 'Any UPI app'], ['card', 'Debit / credit card']].map(([id, label]) => (
                <button key={id} onClick={() => setMethod(id)}
                  className="h-14 rounded-xl border px-4 flex items-center justify-between text-[15px] transition"
                  style={{ borderColor: method === id ? G : 'rgba(255,255,255,0.1)', background: method === id ? 'rgba(31,178,89,0.08)' : 'rgba(255,255,255,0.02)' }}>
                  <span>{label}</span>
                  <span className="h-5 w-5 rounded-full border-2" style={{ borderColor: method === id ? G : 'rgba(255,255,255,0.3)', background: method === id ? G : 'transparent' }} />
                </button>
              ))}
            </div>

            <button onClick={pay} disabled={stage === 'wait'}
              className="w-full h-14 rounded-2xl text-[16px] font-semibold text-black disabled:opacity-70" style={{ background: G }}>
              {stage === 'wait' ? 'Processing…' : `Pay ${rs(adv)} advance`}
            </button>
            <p className="text-center text-xs text-white/40 mt-3">Secure payment · the slot is held for 15 minutes</p>
          </>
        ) : (
          <div className="rounded-2xl border p-6 text-center" style={{ borderColor: G, background: 'rgba(31,178,89,0.07)' }}>
            <div className="mx-auto h-16 w-16 rounded-full flex items-center justify-center text-3xl text-black mb-4" style={{ background: G }}>✓</div>
            <div className="text-xl font-semibold mb-1">Advance paid</div>
            <div className="text-sm text-white/70 mb-4">{rs(adv)} received · Booking <b>{booking}</b> is confirmed</div>
            <div className="text-[15px]">{day}, {slot}</div>
            <div className="text-sm text-white/60 mb-4">Pay {rs(total - adv)} at the turf</div>
            <div className="text-xs text-white/45">The confirmation is on your WhatsApp. See you on the pitch ⚽</div>
          </div>
        )}

        <div className="text-center text-[11px] text-white/35 mt-8">WhatsApp booking assistant by Webbes · webbes.in</div>
      </div>
    </main>
  )
}

export default function Page() {
  return <Suspense fallback={null}><Pay /></Suspense>
}
