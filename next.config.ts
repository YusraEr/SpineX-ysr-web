import type { NextConfig } from "next";

// GitHub Pages menyajikan situs proyek di /nama-repo. Workflow mengisi variabel ini.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
