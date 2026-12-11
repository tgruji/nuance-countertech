import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves the site from /nuance-countertech/; local dev stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/nuance-countertech/' : '/',
  plugins: [react(), tailwindcss()],
}));
