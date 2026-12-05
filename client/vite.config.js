// Vite configuration.
// Vite is the build tool: in development it serves our files with instant reloads,
// and `npm run build` bundles everything into the `dist/` folder for production.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // The React plugin lets Vite understand JSX syntax in .jsx files.
  plugins: [react()],

  // `base` is the folder the site is served from.
  // Locally that is "/", but GitHub Pages serves it from "/codenest/", so the deploy
  // workflow sets BASE_PATH=/codenest/ (see .github/workflows/deploy.yml).
  base: process.env.BASE_PATH || '/',

  server: {
    port: 5173,
  },
});
