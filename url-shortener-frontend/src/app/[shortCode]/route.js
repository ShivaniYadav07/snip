import { NextResponse } from 'next/server';
import { API_BASE } from '@/lib/api';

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
    upstream = await fetch(`${API_BASE}/${encodeURIComponent(shortCode)}`, {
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
