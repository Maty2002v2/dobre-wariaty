import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    {
      name: 'early-appearance',
      transformIndexHtml() {
        const result = buildSync({
          entryPoints: [fileURLToPath(new URL('./src/theme/bootstrap.ts', import.meta.url))],
          bundle: true,
          write: false,
          format: 'iife',
          minify: true,
          target: 'es2022',
          platform: 'browser',
        });
        const script = result.outputFiles[0]?.text;
        if (!script) throw new Error('Appearance bootstrap was not generated');
        return [
          {
            tag: 'script',
            attrs: { 'data-appearance-bootstrap': '' },
            children: script,
            injectTo: 'head-prepend',
          },
        ];
      },
    },
  ],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787' } } },
});
