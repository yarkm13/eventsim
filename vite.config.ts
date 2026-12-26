import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub project pages live under /<repo>/, custom domains under /.
// CI passes BASE_PATH from actions/configure-pages; local dev uses "/".
const raw = process.env.BASE_PATH ?? '/';
const base = `/${raw.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

export default defineConfig({
  base,
  plugins: [react()],
});
