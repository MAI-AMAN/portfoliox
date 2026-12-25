import type { NextConfig } from "next"

const config: NextConfig = {
  // GitHub profile pictures are the only outside images.
  images: { remotePatterns: [new URL("https://avatars.githubusercontent.com/**")] },
  // The resume reader is served from this file, so a small server build has to carry it.
  outputFileTracingIncludes: { "/deck-reader.mjs": ["./node_modules/pdfjs-dist/build/pdf.worker.min.mjs"] },
}

export default config
