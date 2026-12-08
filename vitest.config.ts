import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

process.env.WRANGLER_SEND_METRICS = 'false';
process.env.WRANGLER_LOG_PATH = './backend/.wrangler/logs';

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [vue()],
        test: {
          name: 'frontend',
          environment: 'jsdom',
          include: ['frontend/src/**/*.test.ts'],
          setupFiles: ['frontend/src/test-setup.ts'],
          clearMocks: true,
        },
      },
      {
        test: {
          name: 'backend',
          environment: 'node',
          include: ['backend/tests/**/*.test.ts'],
          testTimeout: 15000,
          hookTimeout: 30000,
        },
      },
    ],
  },
});
