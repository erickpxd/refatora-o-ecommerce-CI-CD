/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '/api',
  },
  async rewrites() {
    const api = process.env.QATU_INTERNAL_API_URL;
    return api ? { fallback: [{ source: '/api/:path*', destination: `${api.replace(/\/$/, '')}/:path*` }] } : [];
  },
}
module.exports = nextConfig
