'use client'
// Interactive course player (13 Dec 2026): slide deck with arrows/keys/swipe, the lesson in text,
// a worksheet whose answers save on this device, "mark done", progress bar and next-lesson flow.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CourseData, Lesson, Module, Slide } from '@/lib/academy/learn'

const SYNE = "'Syne', sans-serif"
const GREEN = '#1FB259'

type Flat = { m: Module; l: Lesson; i: number }

function useStore<T>(key: string, init: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(init)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) setV(JSON.parse(raw))
    } catch {}
  }, [key])
  const set = useCallback((nv: T) => {
    setV(nv)
    try { localStorage.setItem(key, JSON.stringify(nv)) } catch {}
  }, [key])
  return [v, set]
}

function SlideView({ s, m, l, idx, total }: { s: Slide; m: Module; l: Lesson; idx: number; total: number }) {
  let body: React.ReactNode = null
  switch (s.k) {
    case 'title':
      body = (<div><p className="text-[13px] font-bold uppercase tracking-[0.12em]" style={{ color: GREEN }}>Module {m.n} · {m.title}</p>
        <h2 className="mt-3 text-[clamp(26px,5vw,48px)] font-bold leading-[1.05]" style={{ fontFamily: SYNE }}>{l.title}</h2>
        <p className="mt-3 text-white/60">Lesson {l.id} · about {l.mins} min</p></div>)
      break
    case 'agenda':
      body = (<div><h3 className="text-[clamp(20px,3.5vw,32px)] font-bold" style={{ fontFamily: SYNE }}>In this lesson</h3>
        <div className="mt-5 grid gap-3">{(s.items || []).map((t, j) => (
          <div key={j} className="rounded-xl bg-white/[0.06] px-4 py-3"><span className="mr-3 text-[12px] font-bold" style={{ color: GREEN }}>UNLOCK {j + 1}</span>{t}</div>))}</div></div>)
      break
    case 'big':
      body = (<div><h3 className="text-[clamp(24px,4.5vw,44px)] font-bold leading-tight" style={{ fontFamily: SYNE }}>{s.t}</h3>{s.s && <p className="mt-3 text-white/60">{s.s}</p>}</div>)
      break
    case 'list':
    case 'steps':
      body = (<div><h3 className="text-[clamp(20px,3.5vw,32px)] font-bold" style={{ fontFamily: SYNE }}>{s.h}</h3>
        <ol className="mt-5 grid gap-2.5">{(s.items || []).map((t, j) => (
          <li key={j} className="flex items-start gap-3"><span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold text-black" style={{ background: GREEN }}>{s.k === 'steps' ? j + 1 : '•'}</span><span className="text-[clamp(15px,2.2vw,19px)]">{t}</span></li>))}</ol></div>)
      break
    case 'stat':
      body = (<div><div className="text-[clamp(40px,9vw,88px)] font-bold leading-none" style={{ fontFamily: SYNE, color: GREEN }}>{s.n}</div><p className="mt-3 text-[clamp(15px,2.4vw,20px)] text-white/75">{s.t}</p></div>)
      break
    case 'compare':
      body = (<div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4"><p className="text-[12px] font-bold tracking-[0.1em] text-red-300">DON’T</p>{(s.bad || []).map((t, j) => <p key={j} className="mt-2">✕ {t}</p>)}</div>
        <div className="rounded-2xl border p-4" style={{ borderColor: GREEN + '66', background: GREEN + '1a' }}><p className="text-[12px] font-bold tracking-[0.1em]" style={{ color: GREEN }}>DO</p>{(s.good || []).map((t, j) => <p key={j} className="mt-2">✓ {t}</p>)}</div></div>)
      break
    case 'callout':
      body = <blockquote className="border-l-4 pl-5 text-[clamp(20px,3.6vw,34px)] font-semibold leading-snug" style={{ borderColor: GREEN }}>{s.t}</blockquote>
      break
    case 'action':
      body = (<div><p className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: GREEN }}>Your action</p><h3 className="mt-3 text-[clamp(22px,4vw,40px)] font-bold leading-tight" style={{ fontFamily: SYNE }}>{s.t}</h3><p className="mt-3 text-white/55">Fill in the worksheet below as you do it.</p></div>)
      break
    default:
      body = <p>{s.t}</p>
  }
  return (
    <div className="flex aspect-[16/10] w-full flex-col justify-between rounded-2xl bg-[#111] p-[clamp(18px,4vw,44px)] text-white sm:aspect-[16/9]">
      <div className="flex justify-between text-[11px] font-semibold tracking-[0.1em] text-white/40"><span>WEBBES ACADEMY</span><span>{idx + 1} / {total}</span></div>
      <div className="my-auto">{body}</div>
      <div />
    </div>
  )
}

export default function LearnClient({ course, files }: { course: CourseData; files: { notes: string; slides: string } }) {
  const flat: Flat[] = useMemo(() => course.modules.flatMap((m) => m.lessons.map((l) => ({ m, l, i: 0 }))).map((x, i) => ({ ...x, i })), [course])
  const [done, setDone] = useStore<Record<string, boolean>>(`wa-done-${course.id}`, {})
  const [answers, setAnswers] = useStore<Record<string, string>>(`wa-ans-${course.id}`, {})
  const [cur, setCur] = useStore<number>(`wa-cur-${course.id}`, 0)
  const [slide, setSlide] = useState(0)
  const [menu, setMenu] = useState(false)
  const [tab, setTab] = useState<'lesson' | 'worksheet'>('lesson')
  const touch = useRef<number | null>(null)
  const pos = Math.min(Math.max(cur, 0), flat.length - 1)
  const { m, l } = flat[pos]
  const doneCount = flat.filter((x) => done[x.l.id]).length
  const pct = Math.round((doneCount / flat.length) * 100)

  const go = (i: number) => { setCur(Math.min(Math.max(i, 0), flat.length - 1)); setSlide(0); setTab('lesson'); setMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const next = useCallback(() => setSlide((s) => Math.min(s + 1, l.slides.length - 1)), [l])
  const prev = useCallback(() => setSlide((s) => Math.max(s - 1, 0)), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') return
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  const wsFilled = l.worksheet.items.filter((_, j) => (answers[`${l.id}:${j}`] || '').trim()).length
  const markDone = () => { setDone({ ...done, [l.id]: !done[l.id] }) }

  const Sidebar = (
    <nav className="grid gap-5">
      {course.modules.map((mod) => (
        <div key={mod.n}>
          <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-black/45">Module {mod.n} · {mod.title}</p>
          <div className="mt-2 grid gap-1">
            {mod.lessons.map((les) => {
              const i = flat.findIndex((x) => x.l.id === les.id && x.m.n === mod.n)
              const active = i === pos
              return (
                <button key={les.id} onClick={() => go(i)} className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[14px] transition-colors ${active ? 'bg-[#0a0a0a] text-white' : 'hover:bg-black/5'}`}>
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] ${done[les.id] ? 'border-transparent text-white' : active ? 'border-white/40' : 'border-black/25'}`} style={done[les.id] ? { background: GREEN } : undefined}>{done[les.id] ? '✓' : ''}</span>
                  <span><span className={active ? 'text-white/60' : 'text-black/40'}>{les.id}</span> {les.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#0a0a0a]">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <button onClick={() => setMenu(!menu)} className="rounded-lg border border-black/15 px-3 py-1.5 text-[14px] font-semibold lg:hidden">{menu ? 'Close' : 'Lessons'}</button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold" style={{ fontFamily: SYNE }}>{course.name}</p>
            <div className="mt-1.5 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: GREEN }} /></div><span className="text-[12px] font-semibold text-black/55">{doneCount}/{flat.length} done</span></div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-[280px_1fr]">
        <aside className={`${menu ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
            {Sidebar}
            <div className="mt-6 grid gap-2 border-t border-black/10 pt-4 text-[13px]">
              <a href={files.notes} className="underline" download>Download all lesson notes (PDF)</a>
              <a href={files.slides} className="underline" download>Download slides + worksheets (PDF)</a>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <p className="text-[13px] font-semibold text-black/50">Module {m.n}: {m.title} · Lesson {l.id} · {l.mins} min</p>
          <h1 className="mt-1 text-[clamp(24px,4vw,36px)] font-bold leading-tight" style={{ fontFamily: SYNE }}>{l.title}</h1>

          <div className="mt-5 select-none" onTouchStart={(e) => { touch.current = e.touches[0].clientX }} onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (dx < -40) next(); if (dx > 40) prev(); touch.current = null }}>
            <SlideView s={l.slides[slide]} m={m} l={l} idx={slide} total={l.slides.length} />
            <div className="mt-3 flex items-center justify-between gap-3">
              <button onClick={prev} disabled={slide === 0} className="rounded-xl border border-black/15 px-4 py-2.5 text-[14px] font-semibold disabled:opacity-30">← Back</button>
              <div className="flex gap-1.5">{l.slides.map((_, j) => <button key={j} aria-label={`Slide ${j + 1}`} onClick={() => setSlide(j)} className="h-2 rounded-full transition-all" style={{ width: j === slide ? 22 : 8, background: j === slide ? GREEN : '#0002' }} />)}</div>
              <button onClick={next} disabled={slide === l.slides.length - 1} className="rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-[14px] font-semibold text-white disabled:opacity-30">Next →</button>
            </div>
          </div>

          <div className="mt-8 flex gap-2 border-b border-black/10">
            {(['lesson', 'worksheet'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-3 py-2 text-[15px] font-semibold ${tab === t ? 'border-[#0a0a0a]' : 'border-transparent text-black/45'}`}>{t === 'lesson' ? 'Read the lesson' : `Worksheet (${wsFilled}/${l.worksheet.items.length})`}</button>
            ))}
          </div>

          {tab === 'lesson' ? (
            <article className="mt-5 grid gap-4 text-[17px] leading-relaxed text-black/80">
              {l.script.map((p, j) => <p key={j} className={j === l.script.length - 1 ? 'rounded-xl border-l-4 bg-white p-4 font-medium text-black' : ''} style={j === l.script.length - 1 ? { borderColor: GREEN } : undefined}>{p}</p>)}
              <button onClick={() => setTab('worksheet')} className="mt-2 justify-self-start rounded-xl border border-black/15 px-5 py-3 text-[15px] font-semibold">Open the worksheet →</button>
            </article>
          ) : (
            <div className="mt-5">
              <p className="text-[15px] text-black/60"><b className="text-black">{l.worksheet.title}.</b> Your answers save on this device as you type.</p>
              <div className="mt-4 grid gap-3">
                {l.worksheet.items.map((it, j) => {
                  const key = `${l.id}:${j}`
                  return (
                    <label key={key} className="grid gap-1.5 rounded-xl border border-black/10 bg-white p-3">
                      <span className="text-[14px] font-semibold">{it}</span>
                      <textarea rows={2} value={answers[key] || ''} onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })} placeholder={it.includes('✓') ? 'Type “done” or a note' : 'Your answer'} className="w-full resize-y rounded-lg border border-black/10 px-3 py-2 text-[16px] outline-none focus:border-black" />
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_40px_-25px_rgba(0,0,0,0.3)]">
            <button onClick={markDone} className="rounded-xl px-5 py-3 text-[15px] font-bold text-white" style={{ background: done[l.id] ? '#0a0a0a' : GREEN }}>{done[l.id] ? '✓ Done (undo)' : 'Mark lesson done'}</button>
            {pos < flat.length - 1 ? (
              <button onClick={() => { if (!done[l.id]) setDone({ ...done, [l.id]: true }); go(pos + 1) }} className="rounded-xl border border-black/15 px-5 py-3 text-[15px] font-semibold">Next lesson: {flat[pos + 1].l.title} →</button>
            ) : (
              <p className="text-[15px] font-semibold">That’s the last lesson. Post your best work in the community 🎉</p>
            )}
          </div>
          <p className="mt-6 text-[13px] text-black/45">Stuck? Message us on WhatsApp or email hello@webbes.in. Progress and answers are saved in this browser only.</p>
        </main>
      </div>
    </div>
  )
}
