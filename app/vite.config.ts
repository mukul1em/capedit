import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* COOP/COEP headers enable SharedArrayBuffer, which the multi-threaded
 * build of ffmpeg.wasm needs. The single-threaded build also works without
 * these headers, but is 2–3x slower; we keep them on for both dev and
 * preview so renders feel snappy. */
const crossOriginHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { headers: crossOriginHeaders },
  preview: { headers: crossOriginHeaders },
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
  },
})
