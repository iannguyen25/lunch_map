/** @type {import("next").NextConfig} */
module.exports = {
  allowedDevOrigins: ["172.16.252.225"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};
