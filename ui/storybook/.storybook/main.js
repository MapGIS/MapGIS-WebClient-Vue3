import vue from '@vitejs/plugin-vue'

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
  stories: [
    '../../components**/*.stories.mdx',
    '../../components/**/*.stories.@(js|jsx|ts|tsx)',
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'
  ],
  addons: [
    '@storybook/addon-onboarding',
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@chromatic-com/storybook',
    '@storybook/addon-interactions'
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {}
  },
  staticDirs: ['../../examples/public', '../public'],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite')

    return mergeConfig(config, {
      plugins: [vue()],
      build: {
        chunkSizeWarningLimit: 4096,
        rollupOptions: {
          output: {
            manualChunks: {
              vue: ['vue'],
              antd: ['ant-design-vue']
            }
          }
        }
      }
    })
  }
}
export default config
