import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // useeri.com is canonical. The .africa domains served a duplicate copy of
  // the site, which split search ranking; send them here permanently.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?:www\\.)?useeri\\.africa" }],
        destination: "https://www.useeri.com/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "isccylmuhhibcvyqmntw.supabase.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
