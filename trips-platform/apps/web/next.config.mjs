/** @type {import('next').NextConfig} */
const nextConfig = {
  // The shared package ships TypeScript source, so Next must compile it.
  transpilePackages: ["@trips/shared"],
};

export default nextConfig;
