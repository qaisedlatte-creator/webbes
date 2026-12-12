import type { Metadata } from 'next'
import { LEARN_COURSES, LEARN_FILES, LEARN_FILES_DIR, validLearnKey } from '@/lib/academy/learn'
import LearnClient from './LearnClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Webbes Academy · Your course',
  robots: { index: false, follow: false },
}

const SYNE = "'Syne', sans-serif"

export default async function LearnPage({ params, searchParams }: { params: Promise<{ course: string }>; searchParams: Promise<{ k?: string }> }) {
  const { course } = await params
  const { k } = await searchParams
  const data = LEARN_COURSES[course]
  if (!data || !validLearnKey(course, k)) {
    return (
      <main className="min-h-screen bg-[#fafafa] px-6 py-24 text-center text-[#0a0a0a]">
        <h1 className="text-[32px] font-bold" style={{ fontFamily: SYNE }}>This course link isn’t valid</h1>
        <p className="mt-3 text-black/60">Open the link from your payment page or email, or get the course below.</p>
        <a href="/academy/kit" className="mt-8 inline-flex rounded-xl bg-[#0a0a0a] px-6 py-3.5 font-bold text-white">See the courses</a>
        <p className="mt-6 text-[14px] text-black/50">Already paid? Email hello@webbes.in with your order number.</p>
      </main>
    )
  }
  const f = LEARN_FILES[course]
  return <LearnClient course={data} files={{ notes: `${LEARN_FILES_DIR}/${f.notes}`, slides: `${LEARN_FILES_DIR}/${f.slides}` }} />
}
