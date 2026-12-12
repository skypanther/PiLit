import { defineConfig, mergeConfig } from 'vitest/config'

import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'happy-dom',
      restoreMocks: true,
      include: ['src/**/__tests__/*.spec.ts'],
    },
  }),
)
