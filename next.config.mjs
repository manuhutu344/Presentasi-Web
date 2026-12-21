/** @type {import('next').NextConfig} */
const nextConfig = {
  // Logika halaman berjalan sekali saat tampil; mode ketat React menjalankannya dua kali di mode dev.
  reactStrictMode: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self)" },
        { key: "X-Content-Type-Options", value: "nosniff" }
      ]
    }];
  }
};
export default nextConfig;
