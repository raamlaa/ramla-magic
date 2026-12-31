import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.licdn.com",
        pathname: "/dms/image/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "chatgpt.com",
        pathname: "/backend-api/**",
      },
    ],
  },
  // Performance optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  experimental: {
    optimizePackageImports: ["@once-ui-system/core", "react-icons"],
  },
  async redirects() {
    return [
      // The old rate card moved to /rates.
      { source: "/rate-card", destination: "/rates", permanent: true },
      // This project page was taken down.
      { source: "/work/ramla-cc", destination: "/work", permanent: false },
      // {
      //   source: '/',   // incoming path
      //   destination: '/about', // where to go
      //   permanent: false,      // 307/308?  false = 307 (good for dev)
      // },
    ];
  },
};

export default withMDX(nextConfig);
