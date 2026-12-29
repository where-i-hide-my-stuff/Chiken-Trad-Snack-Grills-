import react from '@vitejs/plugin-react';
import { defineConfig, Plugin } from 'vite';

// The full version gets its headers and page tags from the server. The test version on Cloudflare gets them here.
// noindex keeps it out of Google
const headers = `/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
`;
const cloudflare: Plugin = {
  name: 'cloudflare',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: '_headers', source: headers });
  },
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { name: 'description', content: 'فروج عالفحم وبروستد، مشاوي، شاورما، برغر وسندويش. معركة والعباسية.' },
    },
  ],
};

// Cloudflare sets this when it builds from GitHub. There is no server there, so it always gets the test version
const onCloudflare = Boolean(process.env.WORKERS_CI);

export default defineConfig(({ mode, command }) => {
  const isStatic = mode === 'static' || (command === 'build' && onCloudflare);
  return {
    mode: isStatic ? 'static' : mode,
    plugins: [react(), isStatic && cloudflare],
    server: { proxy: { '/api': 'http://localhost:3000' } },
  };
});
