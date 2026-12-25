import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  experimental: {
    // Room for three uploaded images of 500 KB on the Tampilan page.
    serverActions: { bodySizeLimit: "2mb" },
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default createNextIntlPlugin()(nextConfig);
