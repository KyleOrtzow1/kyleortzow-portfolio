import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kyleortzow.com',
  devToolbar: { enabled: false },
  // Keeps the old addresses working: projects/mtgtag.html, projects/index.html.
  build: { format: 'preserve' },
});
