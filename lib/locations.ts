import type { Faq } from '@/components/SeoFaq'

export type Location = {
  slug: string
  place: string
  title: string
  description: string
  h1: string
  lead: string
  areaServed: { type: 'City' | 'State' | 'Country'; name: string }[]
  sections: { h: string; p: string[] }[]
  faqs: Faq[]
}

const common = {
  build: {
    h: 'What we build',
    p: [
      'Business websites that load fast on a phone, show up on Google and turn a visitor into a WhatsApp message or a booked call. Online stores on Shopify or a custom build when the catalogue needs it. And the automation behind it: a WhatsApp AI agent that answers the questions you answer fifty times a day, an AI receptionist that books appointments, and lead alerts that reach you before the customer goes to the next shop.',
    ],
  },
  how: {
    h: 'How a project runs',
    p: [
      'It starts with a free 10-minute call. We look at your current site or Instagram, ask what a good month looks like for you, and tell you straight what would move the needle. You get a written quote with line items and a validity date. Once you say yes, you see a working preview early, give feedback on the real thing rather than a mock-up, and we launch with Google Search Console, Google Business Profile links and analytics set up.',
    ],
  },
}

export const LOCATIONS: Location[] = [
  {
    slug: 'web-design-kochi',
    place: 'Kochi',
    title: 'Web Design Company in Kochi | Websites + WhatsApp Automation | Webbes',
    description:
      'Webbes is a web design company in Kochi building fast, mobile-first business websites, online stores and WhatsApp AI automation for shops, clinics and service businesses in Ernakulam.',
    h1: 'Web design company in Kochi',
    lead: 'Webbes builds websites and WhatsApp automation for Kochi businesses that want more enquiries, not just a nicer homepage. We are based on Shanmugham Road, Ernakulam, and most of our clients are a short drive away.',
    areaServed: [{ type: 'City', name: 'Kochi' }, { type: 'City', name: 'Ernakulam' }],
    sections: [
      {
        h: 'Why Kochi businesses come to us',
        p: [
          'Most enquiries in Kochi start on WhatsApp or Instagram, not on a contact form. So we design every site around that: a clear WhatsApp button, a page per service so Google can match real searches like "dental clinic Kakkanad" or "interior designer Edappally", and a Google Business Profile that points to the right page.',
          'We have built for a health food brand with its own stores (Hearthy India), an activewear online store (Prism India), a hotel (Hotel Grand Blue Star) and an aerospace firm (Aspen Aerotech). Different industries, same goal: when someone searches, they find you, and when they message, they get an answer.',
        ],
      },
      common.build,
      common.how,
    ],
    faqs: [
      { q: 'How much does a website cost in Kochi?', a: 'It depends on the number of pages, whether you need online payments or a store, and who writes the content. Webbes gives a fixed written quote with line items after a free 10-minute call, so you know the full cost before anything starts.' },
      { q: 'How long does it take to build a business website?', a: 'A simple business website usually takes one to three weeks. The biggest factor is how quickly photos, prices and service details come in. Online stores and automation take longer because products and replies need to be set up and tested.' },
      { q: 'Can you make my business show up on Google in Kochi?', a: 'Yes. Every site we build has its own title and description per page, a sitemap submitted to Google Search Console, LocalBusiness structured data and a page for each service you want to rank for. We also link your Google Business Profile to the right pages, which matters most for "near me" searches.' },
      { q: 'Do you meet in person in Kochi?', a: 'Most projects run on WhatsApp and short Google Meet calls, which keeps things quick. If you are in Ernakulam and prefer to meet, we can arrange it.' },
      { q: 'Can my website reply to WhatsApp messages automatically?', a: 'Yes. We set up a WhatsApp AI agent that answers common questions about prices, timings and availability in seconds, collects the customer name and need, and hands the chat to you when a human is needed.' },
    ],
  },
  {
    slug: 'web-design-kerala',
    place: 'Kerala',
    title: 'Web Design in Kerala | Business Websites + AI Automation | Webbes',
    description:
      'Website design and development for businesses across Kerala: Kochi, Thrissur, Kozhikode, Thiruvananthapuram and Kottayam. Mobile-first sites, online stores and WhatsApp AI automation from Webbes.',
    h1: 'Web design in Kerala',
    lead: 'From Thiruvananthapuram to Kozhikode, Webbes builds websites and WhatsApp automation for Kerala businesses. Everything runs on WhatsApp and Google Meet, so where you are in the state makes no difference to speed.',
    areaServed: [{ type: 'State', name: 'Kerala' }],
    sections: [
      {
        h: 'Built for how Kerala customers buy',
        p: [
          'A customer in Thrissur looking for a wedding photographer, or in Kozhikode looking for a study abroad consultant, will check Google, then Instagram, then send a WhatsApp message. If any of those three is missing or slow, they move on. Our sites connect all three: Google finds the page, the page shows proof, and one tap opens WhatsApp with the enquiry already typed.',
          'Many Kerala businesses also serve customers in the Gulf. We build sites that work for both, with prices or enquiry options for India and the GCC where it makes sense.',
        ],
      },
      common.build,
      common.how,
    ],
    faqs: [
      { q: 'Do you build websites for businesses outside Kochi?', a: 'Yes. Webbes works with businesses across Kerala, including Thrissur, Kozhikode, Kottayam, Kannur and Thiruvananthapuram. Projects run on WhatsApp and short video calls, so location does not slow anything down.' },
      { q: 'Can the website be in Malayalam?', a: 'Yes. We can build the site in English, Malayalam or both, with the right language tags so Google shows the correct version.' },
      { q: 'What is the best type of website for a small business in Kerala?', a: 'For most small businesses, a fast five to eight page site with a page per service, real photos, Google reviews and a WhatsApp button beats a large site. Add an online store only if customers already ask to buy online.' },
      { q: 'Do you offer WhatsApp automation for Kerala businesses?', a: 'Yes. A WhatsApp AI agent can answer enquiries in English or Malayalam, share prices and brochures, book appointments and alert you when a serious lead comes in.' },
      { q: 'How do I start?', a: 'Book a free 10-minute call at webbes.in/book or send an enquiry at webbes.in/contact. You get a written quote after the call.' },
    ],
  },
  {
    slug: 'web-design-uae',
    place: 'UAE',
    title: 'Web Design for UAE Businesses | Dubai, Sharjah, Abu Dhabi | Webbes',
    description:
      'Webbes designs websites and WhatsApp AI automation for businesses in Dubai, Sharjah, Ajman and Abu Dhabi. SEO set up for UAE search, fast mobile pages, and a team that answers on WhatsApp.',
    h1: 'Web design for businesses in the UAE',
    lead: 'Webbes builds websites, Google visibility and WhatsApp automation for businesses in Dubai, Sharjah, Ajman and Abu Dhabi. Our team works from Kochi, in a time zone 90 minutes ahead of the UAE, and replies on WhatsApp.',
    areaServed: [
      { type: 'Country', name: 'United Arab Emirates' },
      { type: 'City', name: 'Dubai' },
      { type: 'City', name: 'Sharjah' },
      { type: 'City', name: 'Abu Dhabi' },
    ],
    sections: [
      {
        h: 'A UAE example: Al Hilal Printing & Advertising',
        p: [
          'Al Hilal Printing & Advertising (alhilalprint.com) needed a site that matched its move from printing into full advertising work. We rebuilt it with a new logo, a page per service, and structured data for UAE search, so Google and AI assistants can read what the company does and where it serves.',
          'We also built the site for Pearl Imperial International, a B2B trading company in Dubai. That is the pattern we follow for UAE clients: one page per service you want to rank for, LocalBusiness data with your emirate, fast pages on mobile data, and WhatsApp as the main way to enquire.',
        ],
      },
      common.build,
      common.how,
    ],
    faqs: [
      { q: 'Can a Kerala agency build a website for a business in Dubai?', a: 'Yes. Webbes already builds for UAE businesses such as Al Hilal Printing & Advertising. Work runs on WhatsApp and Google Meet, and Kochi is only 90 minutes ahead of UAE time, so replies come during your working day.' },
      { q: 'Do you price in AED?', a: 'Yes. Quotes for UAE clients can be in AED or INR, with line items and a validity date, sent as a private link you can open on your phone.' },
      { q: 'Will my website rank on Google in the UAE?', a: 'We set up each page with UAE-focused titles and descriptions, LocalBusiness structured data with your emirate, a sitemap in Google Search Console and links from your Google Business Profile. Ranking also depends on reviews and competition, and we tell you honestly where you stand.' },
      { q: 'Can you add Arabic to the website?', a: 'Yes, we can build English and Arabic versions with right-to-left layout and the correct language tags.' },
      { q: 'Can you automate WhatsApp replies for a UAE business?', a: 'Yes. A WhatsApp AI agent can reply to enquiries instantly, share prices and catalogues, qualify leads and pass serious ones to your sales team.' },
    ],
  },
]

export function getLocation(slug: string) {
  return LOCATIONS.find(l => l.slug === slug)
}
