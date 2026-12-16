import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The studio's own server keeps the stories, the film engine (/kit) and the fonts (/ui/fonts).
// While developing, this page comes from Vite and everything else is passed on to that server.
const STUDIO = 'http://127.0.0.1:4600';
const passedOn = ['/api', '/kit', '/projects', '/ui', '/tools', '/library'];

export default defineConfig({
  // the finished page is served at "/" with its files at "/assets"
  base: '/',
  plugins: [react()],
  build: {
    // The stylesheet is shipped as it is written. Vite's minifier moved ".clock"'s "font-variant-numeric" in front of
    // its "font" shorthand, which undoes it: the clock's digits lost their even width and the time jittered as it ran.
    cssMinify: false,
  },
  server: {
    host: '127.0.0.1',
    port: 4630,
    strictPort: true,
    proxy: Object.fromEntries(passedOn.map(path => [path, STUDIO])),
  },
});
