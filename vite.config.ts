import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { assetsDir } from './site.config.ts';

export default defineConfig({
  plugins: [reactRouter()],
  // cssCodeSplit: one stylesheet for the whole site, linked from every page.
  build: { cssCodeSplit: false, assetsDir },
});
