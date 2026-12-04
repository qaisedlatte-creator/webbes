// Server-only helpers: Telegram alert to Qais (@webbes_jarvis_qa_bot) and email from hello@webbes.in.
// All secrets come from env vars (set in Vercel), never from the repo:
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SMTP_HOST, SMTP_USER, SMTP_PASS
import nodemailer from 'nodemailer'

export function esc(s: unknown) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Sends an HTML-formatted Telegram message. Never throws; returns false on failure. */
export async function sendTelegram(html: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chat = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chat) {
    console.warn('[notify] Telegram env missing')
    return false
  }
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: html, parse_mode: 'HTML', disable_web_page_preview: true }),
    })
    if (!r.ok) console.error('[notify] Telegram failed', r.status, await r.text())
    return r.ok
  } catch (e) {
    console.error('[notify] Telegram error', e)
    return false
  }
}

let transport: nodemailer.Transporter | null = null
function mailer() {
  if (transport) return transport
  const pass = process.env.SMTP_PASS?.trim()
  if (!pass) return null
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || 'smtpout.secureserver.net',
    port: 465,
    secure: true,
    auth: { user: process.env.SMTP_USER?.trim() || 'hello@webbes.in', pass },
  })
  return transport
}

/** Sends an email from hello@webbes.in. Never throws; returns false on failure. */
export async function sendMail(opts: { to: string; subject: string; text: string; html: string; replyTo?: string; attachments?: { filename: string; content: string; contentType: string }[] }) {
  const t = mailer()
  if (!t) {
    console.warn('[notify] SMTP env missing')
    return false
  }
  try {
    await t.sendMail({
      from: `"Webbes" <${process.env.SMTP_USER?.trim() || 'hello@webbes.in'}>`,
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
      replyTo: opts.replyTo || 'hello@webbes.in',
      attachments: opts.attachments,
    })
    return true
  } catch (e) {
    console.error('[notify] mail error', e)
    return false
  }
}

/** Simple branded email shell (white, green accent, sharp-corner logo). */
export function emailShell(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f7f6;font-family:Arial,Helvetica,sans-serif;color:#0a0a0a">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f6;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #1FB259">
<tr><td style="padding:28px 28px 8px"><img src="https://www.webbes.in/logo-sharp.png" width="44" height="44" alt="Webbes" style="display:block;border-radius:0"></td></tr>
<tr><td style="padding:8px 28px 4px"><h1 style="font-size:22px;margin:0 0 12px">${title}</h1></td></tr>
<tr><td style="padding:0 28px 24px;font-size:15px;line-height:1.6">${bodyHtml}</td></tr>
<tr><td style="padding:16px 28px 24px;border-top:1px solid #eee;font-size:12px;color:#666">Webbes, web design and AI automation, Kochi, Kerala.<br>
<a href="https://www.webbes.in" style="color:#137A3E">webbes.in</a> &middot; WhatsApp <a href="https://wa.me/918075959157" style="color:#137A3E">+91 80759 59157</a></td></tr>
</table></td></tr></table></body></html>`
}

export function istString(d: Date) {
  return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
}
