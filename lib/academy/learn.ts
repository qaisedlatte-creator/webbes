// Webbes Academy course player access (13 Dec 2026).
// Each course has one private link: /academy/learn/<course>?k=<key>. The key is an HMAC of the course id,
// so it can't be guessed, and it is what the thanks page / delivery email hand to buyers (ACADEMY_*_COURSE_URL).
import crypto from 'node:crypto'
import website from './courses/website.json'
import aiVideo from './courses/ai-video.json'
import automation from './courses/automation.json'

export type Slide = { k: string; t?: string; s?: string; h?: string; n?: string | number; items?: string[]; bad?: string[]; good?: string[] }
export type Lesson = { id: string; title: string; mins: number; script: string[]; slides: Slide[]; worksheet: { title: string; items: string[] } }
export type Module = { n: number; title: string; sub: string; lessons: Lesson[] }
export type CourseData = { id: string; name: string; promise: string; modules: Module[] }

export const LEARN_COURSES: Record<string, CourseData> = {
  website: website as CourseData,
  'ai-video': aiVideo as CourseData,
  automation: automation as CourseData,
}

// PDF copies of each course (lesson notes + slides & worksheets), in a private folder under /public.
export const LEARN_FILES: Record<string, { notes: string; slides: string }> = {
  website: { notes: 'Webbes-Academy-Websites-Lesson-Notes.pdf', slides: 'Webbes-Academy-Websites-Slides-and-Worksheets.pdf' },
  'ai-video': { notes: 'Webbes-Academy-AI-Video-Lesson-Notes.pdf', slides: 'Webbes-Academy-AI-Video-Slides-and-Worksheets.pdf' },
  automation: { notes: 'Webbes-Academy-AI-Automation-Lesson-Notes.pdf', slides: 'Webbes-Academy-AI-Automation-Slides-and-Worksheets.pdf' },
}
export const LEARN_FILES_DIR = '/academy/files/f7q2m9x4k8'

export function learnKey(course: string): string | null {
  const secret = process.env.ACADEMY_LEARN_SECRET
  if (!secret) return null
  return crypto.createHmac('sha256', secret).update('learn:' + course).digest('hex').slice(0, 24)
}

export function validLearnKey(course: string, k: string | undefined): boolean {
  const want = learnKey(course)
  if (!want || !k || k.length !== want.length) return false
  return crypto.timingSafeEqual(Buffer.from(want), Buffer.from(k))
}

export function learnUrl(course: string): string | null {
  const k = learnKey(course)
  return k ? `https://www.webbes.in/academy/learn/${course}?k=${k}` : null
}
