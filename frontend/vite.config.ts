import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Stable same-origin asset names match the existing backend allowlist.
export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: 'app.js',
        inlineDynamicImports: true,
        assetFileNames: asset => asset.name?.endsWith('.css') ? 'style.css' : '[name][extname]',
      },
    },
  },
});
