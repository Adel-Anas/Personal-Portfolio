/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Ship the (small) stylesheet inside the HTML: removes the one
    // render-blocking request in front of the first paint.
    inlineCss: true,
  },
  images: {
    // 90 is used for project screenshots, where UI text must stay crisp.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
