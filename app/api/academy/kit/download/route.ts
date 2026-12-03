import { NextRequest, NextResponse } from 'next/server'
import { KIT, verifyDownload } from '@/lib/academy/kit'

// Streams the kit zip. The file sits in Vercel Blob under an unguessable path (KIT_BLOB_URL, server-only env)
// and is never linked directly: only a valid, unexpired signed link (made after Cashfree says PAID) gets it.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams
  if (!verifyDownload(p.get('o'), p.get('e'), p.get('s'))) {
    return new NextResponse('This download link is invalid or has expired. Open your thank-you page again, or email hello@webbes.in with your order number.', { status: 403 })
  }
  const src = process.env.KIT_BLOB_URL
  if (!src) return new NextResponse('Download is not ready yet. Please email hello@webbes.in.', { status: 503 })
  try {
    const r = await fetch(src, { cache: 'no-store' })
    if (!r.ok || !r.body) return new NextResponse('File not found. Please email hello@webbes.in.', { status: 404 })
    return new NextResponse(r.body, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${KIT.fileName}"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
        ...(r.headers.get('content-length') ? { 'Content-Length': r.headers.get('content-length') as string } : {}),
      },
    })
  } catch (err) {
    console.error('[academy/kit/download] fetch failed', err)
    return new NextResponse('Download failed. Please try again or email hello@webbes.in.', { status: 502 })
  }
}
