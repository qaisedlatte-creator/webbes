'use client'
// 8 Dec 2026 (Friday): DEMO for Imperial Trading (Dubai). Staff pay dashboard: base + incentives - deductions = net,
// month history, and the monthly WhatsApp run (every 5th). Fake staff only; "Send test now" sends to the Webbes test number.
import { useEffect, useMemo, useState } from 'react'

type Line = { id: string; label: string; amount: number }
type Staff = { id: string; name: string; role: string; wa: string; base: number; inc: Line[]; ded: Line[] }
type Month = { key: string; label: string; staff: Staff[]; sentAt?: string }

const uid = () => Math.random().toString(36).slice(2, 9)
const aed = (n: number) => 'AED ' + Math.round(n).toLocaleString('en-AE')
const net = (s: Staff) => s.base + s.inc.reduce((a, l) => a + l.amount, 0) - s.ded.reduce((a, l) => a + l.amount, 0)

const SEED: [string, string, string, number, [string, number][], [string, number][]][] = [
  ['Rahul Menon', 'Sales Executive', '+971 50 xxx 1042', 4500, [['Sales target hit (112%)', 900], ['New corporate client', 500]], []],
  ['Fatima Al Zaabi', 'Senior Sales Executive', '+971 55 xxx 2210', 6500, [['Sales target hit (125%)', 1600]], []],
  ['Arjun Nair', 'Ticketing Agent', '+971 52 xxx 7781', 3800, [['Group booking bonus', 350]], [['Wrong date issued, client refund', 400]]],
  ['Sara Thomas', 'Accounts Assistant', '+971 50 xxx 6630', 4200, [], []],
  ['Mohammed Rafi', 'Visa Officer', '+971 56 xxx 9014', 4000, [['48 visas processed', 480]], []],
  ['Priya Sharma', 'Customer Service', '+971 54 xxx 3307', 3500, [['5-star reviews (12)', 240]], [['Late arrival (3 days)', 150]]],
  ['Ahmed Khalid', 'Operations Supervisor', '+971 50 xxx 5528', 7200, [['Team target bonus', 1000]], []],
  ['Nisha Varghese', 'Ticketing Agent', '+971 55 xxx 4419', 3800, [['Group booking bonus', 350]], []],
  ['Imran Qureshi', 'Driver / Courier', '+971 52 xxx 8873', 2800, [['Overtime 14 h', 420]], [['Traffic fine', 300]]],
  ['Leena Joseph', 'HR & Admin', '+971 56 xxx 1195', 5000, [], []],
]

function seedMonth(key: string, label: string, factor: number): Month {
  return {
    key, label,
    staff: SEED.map(([name, role, wa, base, inc, ded], i) => ({
      id: 's' + i, name, role, wa, base,
      inc: inc.map(([l, a]) => ({ id: uid(), label: l, amount: Math.round(a * factor) })),
      ded: factor === 1 ? ded.map(([l, a]) => ({ id: uid(), label: l, amount: a })) : [],
    })),
    sentAt: factor === 1 ? undefined : `5 ${label.split(' ')[0]} 2026, 09:00`,
  }
}
const START: Month[] = [seedMonth('2026-10', 'Oct 2026', 0.8), seedMonth('2026-11', 'Nov 2026', 0.9), seedMonth('2026-12', 'Dec 2026', 1)]
const KEY = 'webbes-demo-staffpay-v1'

function message(s: Staff, month: string) {
  const L = [`Hi ${s.name.split(' ')[0]}, your salary for ${month} 👇`, '', `Basic salary: ${aed(s.base)}`]
  s.inc.forEach(l => L.push(`+ ${l.label}: ${aed(l.amount)}`))
  s.ded.forEach(l => L.push(`- ${l.label}: ${aed(l.amount)}`))
  L.push('', `*Net pay: ${aed(net(s))}*`, 'Credited to your bank on the 5th. Questions? Reply here and HR will help.', '— Imperial Trading HR')
  return L.join('\n')
}

export default function StaffPay() {
  const [months, setMonths] = useState<Month[]>(START)
  const [mk, setMk] = useState('2026-12')
  const [open, setOpen] = useState<string | null>(null)
  const [status, setStatus] = useState<Record<string, 'wait' | 'sending' | 'sent' | 'failed'>>({})
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setMonths(JSON.parse(s)) } catch {} }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(months)) } catch {} }, [months])

  const m = months.find(x => x.key === mk) || months[months.length - 1]
  const totals = useMemo(() => ({
    base: m.staff.reduce((a, s) => a + s.base, 0),
    inc: m.staff.reduce((a, s) => a + s.inc.reduce((b, l) => b + l.amount, 0), 0),
    ded: m.staff.reduce((a, s) => a + s.ded.reduce((b, l) => b + l.amount, 0), 0),
    net: m.staff.reduce((a, s) => a + net(s), 0),
  }), [m])

  const upd = (sid: string, f: (s: Staff) => Staff) =>
    setMonths(ms => ms.map(x => x.key !== m.key ? x : { ...x, staff: x.staff.map(s => s.id === sid ? f(s) : s) }))

  async function sendAll() {
    if (busy) return
    setBusy(true); setNote('')
    const st: typeof status = {}; m.staff.forEach(s => (st[s.id] = 'wait')); setStatus({ ...st })
    let ok = 0
    for (const s of m.staff) {
      st[s.id] = 'sending'; setStatus({ ...st })
      try {
        const r = await fetch('/api/demo/salary-send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: s.name, text: message(s, m.label) }) })
        const j = await r.json()
        st[s.id] = j.ok ? 'sent' : 'failed'; if (j.ok) ok++; else setNote(j.error || 'failed')
      } catch { st[s.id] = 'failed' }
      setStatus({ ...st })
      await new Promise(r => setTimeout(r, 1500))
    }
    setBusy(false)
    if (ok) setMonths(ms => ms.map(x => x.key === m.key ? { ...x, sentAt: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' (test)' } : x))
  }

  const reset = () => { localStorage.removeItem(KEY); setMonths(START); setStatus({}) }

  return (
    <div className="min-h-screen bg-[#07090c] text-[#e8edf2]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)', backgroundSize: '44px 44px' }}>
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 md:pt-28">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#3ddc84]/30 bg-[#3ddc84]/10 px-3 py-1 text-xs text-[#3ddc84]">LIVE DEMO · fake staff data · messages go to the Webbes test number only</div>
        <h1 className="text-3xl font-semibold md:text-4xl">Staff Pay Dashboard</h1>
        <p className="mt-1 text-[#8f99a6]">Imperial Trading · every staff member gets their own salary + incentive message on WhatsApp on the 5th.</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {months.map(x => (
            <button key={x.key} onClick={() => { setMk(x.key); setStatus({}) }} className={`rounded-lg border px-3 py-1.5 text-sm ${x.key === m.key ? 'border-[#3ddc84] bg-[#3ddc84]/15 text-[#3ddc84]' : 'border-white/10 bg-white/[.04] text-[#c5ccd4]'}`}>{x.label}{x.sentAt ? ' ✓' : ''}</button>
          ))}
          <span className="ml-auto rounded-lg border border-white/10 bg-white/[.04] px-3 py-1.5 text-xs text-[#8f99a6]">⏰ Auto-run: 5th of every month, 09:00 Dubai · next 5 Jan 2027</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[['Basic salaries', totals.base, ''], ['Incentives', totals.inc, 'text-[#3ddc84]'], ['Deductions', totals.ded, 'text-[#ff6b6b]'], ['Net payroll', totals.net, 'text-white']].map(([l, v, c]) => (
            <div key={l as string} className="rounded-xl border border-white/10 bg-white/[.045] p-4 backdrop-blur">
              <div className="text-xs text-[#8f99a6]">{l}</div><div className={`mt-1 text-xl font-semibold ${c}`}>{aed(v as number)}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-white/[.035]">
          <div className="hidden grid-cols-[1.6fr_1fr_.9fr_.9fr_.9fr_1fr_.7fr] gap-2 border-b border-white/10 px-4 py-2 text-xs uppercase tracking-wide text-[#8f99a6] md:grid">
            <div>Staff</div><div>WhatsApp</div><div>Basic</div><div>Incentives</div><div>Deductions</div><div>Net pay</div><div>Status</div>
          </div>
          {m.staff.map(s => {
            const inc = s.inc.reduce((a, l) => a + l.amount, 0), ded = s.ded.reduce((a, l) => a + l.amount, 0), st = status[s.id]
            return (
              <div key={s.id} className="border-b border-white/5 last:border-0">
                <button onClick={() => setOpen(open === s.id ? null : s.id)} className="grid w-full grid-cols-2 gap-2 px-4 py-3 text-left text-sm hover:bg-white/[.03] md:grid-cols-[1.6fr_1fr_.9fr_.9fr_.9fr_1fr_.7fr]">
                  <div><div className="font-medium">{s.name}</div><div className="text-xs text-[#8f99a6]">{s.role}</div></div>
                  <div className="text-right text-xs text-[#8f99a6] md:text-left md:text-sm">{s.wa}</div>
                  <div className="hidden md:block">{aed(s.base)}</div>
                  <div className="hidden text-[#3ddc84] md:block">{inc ? '+' + aed(inc) : '–'}</div>
                  <div className="hidden text-[#ff6b6b] md:block">{ded ? '−' + aed(ded) : '–'}</div>
                  <div className="font-semibold">{aed(net(s))}</div>
                  <div className="text-right text-xs md:text-left">{st === 'sent' ? <span className="text-[#3ddc84]">✓ Sent</span> : st === 'failed' ? <span className="text-[#ff6b6b]">✗ Failed</span> : st === 'sending' ? <span className="text-[#f5c451]">Sending…</span> : st === 'wait' ? <span className="text-[#8f99a6]">Queued</span> : <span className="text-[#8f99a6]">{m.sentAt ? 'Sent' : 'Ready'}</span>}</div>
                </button>
                {open === s.id && (
                  <div className="grid gap-4 bg-black/30 px-4 py-4 md:grid-cols-2">
                    <div className="space-y-3 text-sm">
                      <label className="block text-xs text-[#8f99a6]">Basic salary (AED)
                        <input type="number" value={s.base} onChange={e => upd(s.id, x => ({ ...x, base: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-2 py-1.5 text-white" />
                      </label>
                      {(['inc', 'ded'] as const).map(k => (
                        <div key={k}>
                          <div className={`mb-1 text-xs ${k === 'inc' ? 'text-[#3ddc84]' : 'text-[#ff6b6b]'}`}>{k === 'inc' ? 'Incentives' : 'Deductions (with reason)'}</div>
                          {s[k].map(l => (
                            <div key={l.id} className="mb-1 flex gap-2">
                              <input value={l.label} onChange={e => upd(s.id, x => ({ ...x, [k]: x[k].map(y => y.id === l.id ? { ...y, label: e.target.value } : y) }))} className="flex-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white" />
                              <input type="number" value={l.amount} onChange={e => upd(s.id, x => ({ ...x, [k]: x[k].map(y => y.id === l.id ? { ...y, amount: Number(e.target.value) || 0 } : y) }))} className="w-24 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white" />
                              <button onClick={() => upd(s.id, x => ({ ...x, [k]: x[k].filter(y => y.id !== l.id) }))} className="px-1 text-[#8f99a6]">✕</button>
                            </div>
                          ))}
                          <button onClick={() => upd(s.id, x => ({ ...x, [k]: [...x[k], { id: uid(), label: k === 'inc' ? 'Incentive' : 'Client issue: ', amount: 100 }] }))} className="text-xs text-[#6ea8ff]">+ add {k === 'inc' ? 'incentive' : 'deduction'}</button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="mb-1 text-xs text-[#8f99a6]">WhatsApp message {s.name.split(' ')[0]} gets on the 5th</div>
                      <pre className="whitespace-pre-wrap rounded-lg rounded-tl-none bg-[#005c4b] p-3 font-sans text-[13px] leading-relaxed text-white">{message(s, m.label)}</pre>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button disabled={busy} onClick={sendAll} className="rounded-lg bg-[#3ddc84] px-4 py-2.5 font-semibold text-black disabled:opacity-50">{busy ? 'Sending one by one…' : `Send test now (${m.staff.length} messages)`}</button>
          <button onClick={reset} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-[#8f99a6]">Reset demo</button>
          {note && <span className="text-sm text-[#ff6b6b]">{note}</span>}
        </div>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#8f99a6]">
          How the real system works: HR enters salaries, incentives and deductions here (or they are pulled from your payroll sheet). On the 5th at 09:00 the system sends every staff member their own breakdown, one by one, from your company WhatsApp number on Meta&apos;s official WhatsApp Business Platform (Cloud API) using an approved message template, and marks each one sent or failed. In this demo every message goes to the Webbes test number, never to the numbers shown.
        </p>
        <p className="mt-6 text-xs text-[#5c6773]">Built by Webbes · webbes.in</p>
      </div>
    </div>
  )
}
