'use client'

// Thank-you page + bookmarkable access page for Webbes Academy courses (the Reel Kit ships in AI video). Cashfree's modal (or its redirect fallback) lands here with ?order_id=...
// We ask the server whether Cashfree says PAID; if so, the signed download link appears straight away.

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

const SYNE = "var(--font-inter), 'Helvetica Neue', Arial, sans-serif"

function ThanksInner() {
  const params = useSearchParams()
  const orderId = params.get('order_id') || ''
  const test = params.get('test') || ''
  const [state, setState] = useState<'checking' | 'paid' | 'pending' | 'error'>('checking')
  const [link, setLink] = useState('')
  const [info, setInfo] = useState<{ courseName: string; courseUrl: string | null; founding: boolean; communityUrl: string | null; course: string }>({ courseName: '', courseUrl: null, founding: false, communityUrl: null, course: '' })
  const [tries, setTries] = useState(0)

  useEffect(() => {
    if (!orderId) {
      setState('error')
      return
    }
    let stop = false
    ;(async () => {
      try {
        const r = await fetch('/api/academy/kit/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, test }),
        })
        const j = await r.json().catch(() => ({}))
        if (stop) return
        if (j.paid) {
          setLink(j.download || '')
          setInfo({ courseName: j.courseName || '', courseUrl: j.courseUrl || null, founding: Boolean(j.founding), communityUrl: j.communityUrl || null, course: j.course || '' })
          setState('paid')
        } else if (tries < 10) {
          setState('pending')
          setTimeout(() => setTries((t) => t + 1), 3000) // UPI can take a few seconds to confirm
        } else {
          setState('pending')
        }
      } catch {
        if (!stop) setState('error')
      }
    })()
    return () => {
      stop = true
    }
  }, [orderId, test, tries])

  return (
    <main className="min-h-[80vh] bg-white px-4 pt-28 pb-16 text-[#0a0a0a]">
      <div className="mx-auto max-w-lg text-center">
        {test && <p className="mb-4 inline-block rounded-lg bg-[#FFF1E6] px-3 py-1.5 text-[13px] font-semibold text-[#9a3412]">TEST MODE · no real money moved</p>}
        {state === 'paid' ? (
          <>
            <h1 className="m-0" style={{ fontFamily: SYNE, fontSize: 34, fontWeight: 500, letterSpacing: '-0.02em' }}>You&rsquo;re in.</h1>
            <p className="mt-3 text-[16px] text-black/60">{info.courseName}. We also emailed this page to you. Bookmark it: it is your access.</p>
            <div className="mt-7 grid gap-3 text-left">
              {link && (
                <a href={link} className="rounded-xl bg-[#0a0a0a] px-6 py-4 text-center text-[17px] font-bold text-white">Download the Reel Kit</a>
              )}
              {info.courseUrl ? (
                <a href={info.courseUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-black/15 px-6 py-4 text-center text-[16px] font-bold">Open the course</a>
              ) : (
                <p className="rounded-xl border border-black/10 bg-[#fafafa] px-5 py-4 text-[15px] text-black/70">
                  {info.course === 'website' ? 'Lesson 1 opens Sun 13 Dec, 7 PM IST.' : 'Lessons come out week by week.'} The course link will appear on this page and come to your email the moment it opens.
                </p>
              )}
              {info.founding && (
                info.communityUrl ? (
                  <a href={info.communityUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-black/15 px-6 py-4 text-center text-[16px] font-bold">Join the Academy community (free, founding seat)</a>
                ) : (
                  <p className="rounded-xl border border-black/10 bg-[#fafafa] px-5 py-4 text-[15px] text-black/70">You have a founding seat: the Academy community is free for you. The invite comes to your email when the community opens.</p>
                )
              )}
            </div>
            <p className="mt-5 text-[13px] leading-relaxed text-black/45">
              {link ? 'The Reel Kit link works for 7 days; open this page again for a fresh one. ' : ''}Order: {orderId}
              <br />Trouble? Email <a className="underline" href="mailto:hello@webbes.in">hello@webbes.in</a> with your order number.
            </p>
          </>
        ) : state === 'checking' || (state === 'pending' && tries < 10) ? (
          <>
            <h1 className="m-0" style={{ fontFamily: SYNE, fontSize: 28, fontWeight: 500 }}>Confirming your payment…</h1>
            <p className="mt-3 text-[15px] text-black/60">This usually takes a few seconds. Don&rsquo;t close this page.</p>
          </>
        ) : state === 'pending' ? (
          <>
            <h1 className="m-0" style={{ fontFamily: SYNE, fontSize: 28, fontWeight: 500 }}>We couldn&rsquo;t confirm the payment yet.</h1>
            <p className="mt-3 text-[15px] text-black/60">If money left your account, it will show here once the bank confirms. Refresh in a minute, or email hello@webbes.in with order {orderId}.</p>
            <button onClick={() => setTries(0)} className="mt-6 rounded-xl border border-black/15 px-6 py-3 text-[15px] font-semibold">Check again</button>
          </>
        ) : (
          <>
            <h1 className="m-0" style={{ fontFamily: SYNE, fontSize: 28, fontWeight: 500 }}>Order not found</h1>
            <p className="mt-3 text-[15px] text-black/60">Open the link from your payment again, or email hello@webbes.in.</p>
            <a href="/academy/kit" className="mt-6 inline-flex rounded-xl border border-black/15 px-6 py-3 text-[15px] font-semibold">Back to the courses</a>
          </>
        )}
      </div>
    </main>
  )
}

export default function KitThanks() {
  return (
    <Suspense fallback={null}>
      <ThanksInner />
    </Suspense>
  )
}
