import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { previewEndpoint } from './server/preview.ts';

export default defineConfig({
  plugins: [react(), previewEndpoint()],
  test: {
    include: ['tests/**/*.test.{ts,tsx,mjs}'],
  },
});
