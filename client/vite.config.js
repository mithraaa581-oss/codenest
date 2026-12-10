// Vite configuration.
// Vite is the build tool: in development it serves our files with instant reloads,
// and `npm run build` bundles everything into the `dist/` folder for production.
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the service worker (src/pwa/sw.js) that lets CodeNest be installed as an app.
// After Vite has bundled the site, this plugin writes dist/sw.js with:
//   • a new BUILD_ID, so every release replaces the old saved files
//   • the list of files to save for offline use: everything Vite built, plus the
//     manifest and icons from public/
function serviceWorker() {
  return {
    name: 'codenest-service-worker',
    apply: 'build', // only for `npm run build`, never in development
    generateBundle(_options, bundle) {
      // index.html is listed by hand: Vite may not have added it to `bundle` yet at this point.
      const built = Object.keys(bundle).filter((file) => !file.endsWith('.map') && file !== 'index.html');
      const fromPublic = ['index.html', 'manifest.webmanifest', 'favicon.svg', ...readdirSync('public/icons').map((f) => `icons/${f}`)];
      const source = readFileSync('src/pwa/sw.js', 'utf8')
        .replace('__BUILD_ID__', Date.now().toString(36))
        .replace('__PRECACHE__', JSON.stringify([...built, ...fromPublic]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // The React plugin lets Vite understand JSX syntax in .jsx files.
  plugins: [react(), serviceWorker()],

  // `base` is the folder the site is served from.
  // Locally that is "/", but GitHub Pages serves it from "/codenest/", so the deploy
  // workflow sets BASE_PATH=/codenest/ (see .github/workflows/deploy.yml).
  base: process.env.BASE_PATH || '/',

  server: {
    port: 5173,
  },
});
