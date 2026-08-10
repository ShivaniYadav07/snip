import { NextResponse } from 'next/server';
// Server-side only, so it needs the absolute API origin rather than the
// relative base the browser uses.
import { API_ORIGIN } from '@/lib/api';

const RESERVED = new Set([
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'manifest.json',
  'apple-touch-icon.png'
]);

export async function GET(request, { params }) {
  const { shortCode } = await params;

  if (RESERVED.has(shortCode)) {
    return new NextResponse('Not found', { status: 404 });
  }

  let upstream;

  try {
    upstream = await fetch(`${API_ORIGIN}/${encodeURIComponent(shortCode)}`, {
      redirect: 'manual',
      cache: 'no-store'
    });
  } catch {
    return NextResponse.redirect(new URL('/?error=offline', request.url));
  }

  const location = upstream.headers.get('location');

  if (location) {
    const destination = /^https?:\/\//i.test(location) ? location : `https://${location}`;
    return NextResponse.redirect(destination, 302);
  }

  const reason = upstream.status === 410 ? 'expired' : 'notfound';
  return NextResponse.redirect(
    new URL(`/?error=${reason}&code=${encodeURIComponent(shortCode)}`, request.url)
  );
}
