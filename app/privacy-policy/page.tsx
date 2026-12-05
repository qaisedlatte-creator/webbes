import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy — Webbes',
  description: 'Privacy policy for Webbes — how we collect, use, and protect your personal information on webbes.in.',
  robots: { index: true, follow: true },
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif" }} className="text-xl font-normal text-black mb-3">
        {title}
      </h2>
      <div className="text-[15px] leading-relaxed text-black/65 space-y-3">{children}</div>
    </div>
  )
}

export default function PrivacyPolicyPage() {
  return (
    <div style={{ background: '#ffffff' }}>
      <section className="px-6 pt-40 pb-16 md:pt-48 md:pb-20 text-center" style={{ background: '#f7f5f0' }}>
        <p className="text-xs uppercase tracking-[0.2em] text-black/40 font-semibold mb-3">Policies</p>
        <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif" }} className="text-3xl md:text-4xl font-normal text-black">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-black/40">Last updated: August 2026</p>
      </section>

      <section className="max-w-2xl mx-auto px-6 py-16 md:py-20">
        <Section title="Introduction">
          <p>
            This Privacy Policy describes how Webbes ("we," "us," "our") collects, uses, and protects your personal
            information when you use webbes.in ("Platform"). By using our Platform, you agree to this Privacy Policy
            and our Terms of Use.
          </p>
        </Section>

        <Section title="Information We Collect">
          <p>When you use our invitation builder and make a purchase, we collect:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Your name, email, and WhatsApp/phone number</li>
            <li>
              Wedding details you enter (names, date, venue) and any photos you upload for your invitation
            </li>
            <li>
              Payment is processed securely by our payment partner (Cashfree); we do not store your card, UPI, or
              bank details ourselves
            </li>
          </ul>
        </Section>

        <Section title="How We Use Your Information">
          <p>We use this information to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Build and deliver your personalized invitation</li>
            <li>Send your invitation link and payment confirmation via WhatsApp/email</li>
            <li>Respond to support requests</li>
            <li>Improve our product and prevent fraud</li>
          </ul>
        </Section>

        <Section title="Sharing Your Information">
          <p>
            We share payment details only with our payment processor (Cashfree) to complete your transaction, and
            only as required to comply with the law. We do not sell your personal information to third parties.
          </p>
        </Section>

        <Section title="Data Storage and Security">
          <p>
            Your data is stored securely and only for as long as needed to provide the service and meet legal
            requirements. We take reasonable measures to protect your information but cannot guarantee complete
            security of data transmitted over the internet.
          </p>
        </Section>

        <Section title="International Customers">
          <p>
            While Webbes is based in India, we welcome customers from outside India, including the GCC region,
            purchasing invitations for weddings held in India.
          </p>
        </Section>

        <Section title="WhatsApp Business Messaging">
          <p>
            Webbes builds and runs WhatsApp automations (for example AI replies, order and booking updates) for
            businesses, using Meta&apos;s official WhatsApp Business Platform. When you message a WhatsApp number that
            Webbes operates for itself or for a client business, we process:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Your WhatsApp number, profile name, and the messages, voice notes, and files you send</li>
            <li>Delivery and read status information provided by Meta</li>
          </ul>
          <p>
            We use this only to reply to you, deliver the service the business offers you, and keep a conversation
            history for that business. Messages pass through Meta&apos;s WhatsApp Business Platform, our automation
            servers (n8n, hosted by PikaPods in the EU), and AI providers that generate or transcribe replies (such as
            Google Gemini and Anthropic). We do not sell this data or use it for advertising. The client business you
            are talking to is responsible for its own use of your data; Webbes processes it on their behalf.
          </p>
          <p>
            To stop messages, reply STOP. To have your WhatsApp conversation data deleted, email us at the address
            below with your WhatsApp number and we will delete it within 30 days, except where the law requires us to
            keep it.
          </p>
        </Section>

        <Section title="Your Rights">
          <p>
            You can request access to, correction of, or deletion of your personal data by contacting us using the
            details below. We may retain certain information where required by law.
          </p>
        </Section>

        <Section title="Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. Continued use of the Platform after changes means
            you accept the updated policy.
          </p>
        </Section>

        <Section title="Contact Us">
          <p>
            For any privacy-related questions or requests, contact us at:{' '}
            <a href="mailto:webbes.in@gmail.com" className="link-accent">
              webbes.in@gmail.com
            </a>
            .
          </p>
        </Section>
      </section>
    </div>
  )
}
