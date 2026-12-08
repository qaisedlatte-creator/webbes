'use client'
// 8 Dec 2026 (Friday): DEMO for Imperial Trading (Dubai). Morning broadcast panel: one message (text + image) to 60 marketing
// groups + 7 internal accounts groups, paced one by one, live sent/failed per group. This page SIMULATES the run with
// fake group names; the real run (5 test groups on a linked WhatsApp number) is shown in the demo video.
import { useEffect, useRef, useState } from 'react'

type G = { id: string; name: string; kind: 'Marketing' | 'Accounts'; status: 'idle' | 'queued' | 'sending' | 'sent' | 'failed'; at?: string }
const CITIES = ['Dubai', 'Sharjah', 'Abu Dhabi', 'Ajman', 'Kochi', 'Calicut', 'Trivandrum', 'Mumbai', 'Delhi', 'Riyadh', 'Doha', 'Muscat']
const TOPICS = ['Travel Deals', 'Agents Network', 'Umrah Packages', 'Visa Updates', 'Holiday Offers']
const make = (): G[] => [
  ...Array.from({ length: 60 }, (_, i) => ({ id: 'm' + i, name: `${CITIES[i % CITIES.length]} ${TOPICS[i % TOPICS.length]} ${Math.floor(i / 12) + 1}`, kind: 'Marketing' as const, status: 'idle' as const })),
  ...['Accounts – Daily Sales', 'Accounts – Payments In', 'Accounts – Refunds', 'Accounts – Supplier Dues', 'Accounts – Cash Desk', 'Accounts – Visa Fees', 'Management Alerts'].map((n, i) => ({ id: 'a' + i, name: n, kind: 'Accounts' as const, status: 'idle' as const })),
]
const MSG = `✈️ Good morning from Imperial Trading!\n\nToday's fares from Dubai:\n• Kochi from AED 520\n• Mumbai from AED 410\n• Jeddah (Umrah) from AED 690\n\nBook now: reply here or call 04 xxx xxxx`

export default function GroupBroadcast() {
  const [groups, setGroups] = useState<G[]>(make)
  const [running, setRunning] = useState(false)
  const [text, setText] = useState(MSG)
  const [time, setTime] = useState('08:00')
  const stop = useRef(false)
  useEffect(() => () => { stop.current = true }, [])

  const sent = groups.filter(g => g.status === 'sent').length, failed = groups.filter(g => g.status === 'failed').length
  const pending = groups.filter(g => g.status === 'queued' || g.status === 'sending').length

  async function run() {
    if (running) return
    setRunning(true); stop.current = false
    let gs = groups.map(g => ({ ...g, status: 'queued' as const, at: undefined })) as G[]; setGroups(gs)
    for (let i = 0; i < gs.length && !stop.current; i++) {
      gs = gs.map((g, j) => j === i ? { ...g, status: 'sending' } : g); setGroups(gs)
      await new Promise(r => setTimeout(r, 260))
      const fail = i === 23 || i === 51   // a removed / admin-only group: logged and retried by the real system
      gs = gs.map((g, j) => j === i ? { ...g, status: fail ? 'failed' : 'sent', at: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) } : g); setGroups(gs)
    }
    setRunning(false)
  }

  const dot = (s: G['status']) => s === 'sent' ? 'bg-[#3ddc84]' : s === 'failed' ? 'bg-[#ff6b6b]' : s === 'sending' ? 'bg-[#f5c451] animate-pulse' : s === 'queued' ? 'bg-white/30' : 'bg-white/10'

  return (
    <div className="min-h-screen bg-[#07090c] text-[#e8edf2]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)', backgroundSize: '44px 44px' }}>
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 md:pt-28">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#3ddc84]/30 bg-[#3ddc84]/10 px-3 py-1 text-xs text-[#3ddc84]">DEMO · simulated run with sample group names (the real test run is in the video)</div>
        <h1 className="text-3xl font-semibold md:text-4xl">Morning Group Broadcast</h1>
        <p className="mt-1 text-[#8f99a6]">Imperial Trading · one message to 60 marketing groups + 7 accounts groups, every morning, with a live sent / failed report.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/[.045] p-4">
              <div className="mb-2 text-xs text-[#8f99a6]">Today&apos;s message (text + image)</div>
              <div className="mb-2 flex h-32 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f3d2e] to-[#0b1a2b] text-sm text-[#8fd9b6]">🖼️ offer-poster.jpg</div>
              <textarea value={text} onChange={e => setText(e.target.value)} rows={8} className="w-full rounded-lg border border-white/10 bg-black/30 p-2 text-sm text-white" />
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[.045] p-4 text-sm">
              <span className="text-[#8f99a6]">Sends every day at</span>
              <input type="time" value={time} onChange={e => setTime(e.target.value)} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white" />
              <span className="text-[#8f99a6]">Dubai time · 20–40 s gap between groups</span>
            </div>
            <button disabled={running} onClick={run} className="w-full rounded-lg bg-[#3ddc84] px-4 py-3 font-semibold text-black disabled:opacity-50">{running ? 'Sending one group at a time…' : 'Run now (demo)'}</button>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[.035] p-4">
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[#3ddc84]/10 p-2"><div className="text-2xl font-semibold text-[#3ddc84]">{sent}</div><div className="text-xs text-[#8f99a6]">sent</div></div>
              <div className="rounded-lg bg-[#ff6b6b]/10 p-2"><div className="text-2xl font-semibold text-[#ff6b6b]">{failed}</div><div className="text-xs text-[#8f99a6]">failed (retried)</div></div>
              <div className="rounded-lg bg-white/5 p-2"><div className="text-2xl font-semibold">{pending}</div><div className="text-xs text-[#8f99a6]">waiting</div></div>
            </div>
            <div className="grid max-h-[520px] grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
              {groups.map(g => (
                <div key={g.id} className="flex items-center gap-2 rounded-md bg-white/[.03] px-2 py-1.5 text-xs">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${dot(g.status)}`} />
                  <span className="flex-1 truncate">{g.name}</span>
                  <span className={`shrink-0 ${g.kind === 'Accounts' ? 'text-[#6ea8ff]' : 'text-[#8f99a6]'}`}>{g.status === 'sent' || g.status === 'failed' ? g.at : g.kind}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-xs leading-relaxed text-[#8f99a6]">
          How the real system works: a dedicated company WhatsApp number is linked to our sender (like WhatsApp Web). Every morning it posts the day&apos;s message to each group one by one with a natural 20–40 second gap, logs sent / failed per group, retries failures once, and sends a summary to management. Posting into normal WhatsApp groups is not possible on Meta&apos;s official API, so this part runs on a linked device: we use a dedicated number, human pacing and a backup number to keep the risk of a ban low.
        </p>
        <p className="mt-6 text-xs text-[#5c6773]">Built by Webbes · webbes.in</p>
      </div>
    </div>
  )
}
