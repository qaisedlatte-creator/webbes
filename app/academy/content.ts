// Webbes Academy page copy. Keep it honest: no age, no invented numbers,
// no testimonials we don't have. Proof = real client sites Webbes built.

export const TRACKS = [
  {
    n: '01',
    title: 'Websites that don’t look like AI slop',
    desc: 'Plan, design and ship a business website that looks hand-made. Layout, type, photos, speed and the small details clients notice.',
    points: ['A real site from blank page to live', 'Copy that sells, not filler', 'Hand-over clients can actually use'],
  },
  {
    n: '02',
    title: 'AI video',
    desc: 'Make reels and ads for businesses with AI tools: scripts, voice, edit and captions, so you can sell content as well as sites.',
    points: ['Hooks that stop the scroll', 'Voice, captions and edit', 'Ad cuts for local businesses'],
  },
  {
    n: '03',
    title: 'AI automation',
    desc: 'Build the systems small businesses pay for every month: WhatsApp replies, lead follow-ups and review requests.',
    points: ['WhatsApp and lead bots', 'n8n workflows, step by step', 'How to price a monthly retainer'],
  },
] as const

export const FOR_WHO = [
  { title: 'Starting from zero', desc: 'You have a laptop and time, and no clue where the first client comes from.' },
  { title: 'Learning, but no clients yet', desc: 'You’ve watched the tutorials. Now you need the part that gets someone to pay.' },
  { title: 'Freelancing for too little', desc: 'You already build sites but quote low and get pushed around on scope.' },
  { title: 'Business owners', desc: 'You want to understand what to build, what to automate and what it should cost.' },
] as const

export const STEPS = [
  { title: 'Join the waitlist', desc: 'Two minutes. Name, WhatsApp, email and where you’re starting.' },
  { title: 'Get the free stuff first', desc: 'Comment QUOTE on any @webbes.academy reel for the one-page quote template we use with clients.' },
  { title: 'Doors open to the list first', desc: 'Batch 1 opens Sun 13 Dec, 7 PM IST. The waitlist gets the link at 6 PM: Websites ₹99 for the first 50, and the community free for the first 50 buyers.' },
  { title: 'Build, then sell', desc: 'Course by course: websites, then AI video, then automation. Each one ends with a real offer you can sell.' },
  { title: 'Stay in the room', desc: 'A monthly community for members to share work, get feedback and post wins.' },
] as const

export const PROOF = [
  {
    name: 'Hearthy',
    what: 'Online store for a Kochi dry fruits, spices and tea shop with four stores.',
    url: 'https://hearthy.in',
    label: 'hearthy.in',
    img: '/academy/hearthy.webp',
  },
  {
    name: 'Pearl Imperial International',
    what: 'Company site for a B2B food commodity trader: import, export and distribution.',
    url: 'https://www.pearlimperialintl.com',
    label: 'pearlimperialintl.com',
    img: '/academy/pearl.webp',
  },
  {
    name: 'Aspen Aerotech',
    what: 'Site for an aircraft parts supplier in Toronto, Canada.',
    url: 'https://aspenaerotech.com',
    label: 'aspenaerotech.com',
    img: '/academy/aspen.webp',
  },
] as const

export const FAQS = [
  {
    q: 'What is Webbes Academy?',
    a: 'The training side of Webbes, a web design and AI automation studio in Kochi. We teach the exact way we build websites, AI videos and automations for paying clients, and how to land your own first client.',
  },
  {
    q: 'Do I need to know coding?',
    a: 'No. Course 1 starts from a blank page. If you can use a laptop and follow along, you can start.',
  },
  {
    q: 'When does it open, and what does it cost?',
    a: 'Batch 1 opens Sunday 13 Dec 2026 at 7 PM IST, and the waitlist gets the link an hour early, at 6 PM. Websites ₹199 (₹99 for the first 50 buyers), AI video ₹399, AI automation ₹1,999. The first 50 buyers of any course get the Academy community free; after that it is ₹199/month. Join the waitlist to get the link first.',
  },
  {
    q: 'Will I definitely get a paying client?',
    a: 'Nobody can promise that, and you should be careful of anyone who does. What we give you is the same process we use: a real offer, how to find people who need it, a one-page quote and how to ask for payment up front.',
  },
  {
    q: 'What do I need?',
    a: 'A laptop, an internet connection and a few hours a week. Most of the tools we use have free plans to start.',
  },
] as const

export const STAGE_OPTIONS = [
  { value: 'zero', label: 'Starting from zero' },
  { value: 'learning', label: 'Learning, no clients yet' },
  { value: 'freelancing', label: 'Already freelancing' },
  { value: 'business', label: 'I run a business' },
] as const
