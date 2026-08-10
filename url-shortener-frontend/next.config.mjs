/** @type {import('next').NextConfig} */

// Where the Express API actually lives. Used only as the proxy destination —
// the browser never talks to this origin directly any more.
const API_ORIGIN = (
  process.env.API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5001'
).replace(/\/$/, '');

const nextConfig = {
  // The browser calls /api/... on this same origin and Next forwards it to the
  // API. Two things fall out of that:
  //   1. Set-Cookie comes back on *this* domain, so the auth cookie is
  //      first-party and src/proxy.js can actually read it.
  //   2. Requests are same-origin, so CORS never enters the picture.
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_ORIGIN}/api/:path*`
      }
    ];
  }
};

export default nextConfig;
