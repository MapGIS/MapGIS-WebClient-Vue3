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
    '@storybook/addon-docs'
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {}
  },
  staticDirs: ['../../examples/public', '../public'],
  async viteFinal(config) {
    const path = await import('path')
    const { mergeConfig, normalizePath } = await import('vite')
    const { viteStaticCopy } = await import('vite-plugin-static-copy')

    return mergeConfig(config, {
      define: {
        CESIUM_BASE_URL: JSON.stringify('./cesiumStatic'),
        MAPGIS_BASE_URL: JSON.stringify('./')
      },
      plugins: [
        vue(),
        viteStaticCopy({
          targets: [
            {
              src: normalizePath(path.resolve(__dirname, '../../../../node_modules/@mapgis/cesium/Build/Cesium/*')),
              dest: 'cesiumStatic'
            },
            {
              src: normalizePath(
                path.resolve(
                  __dirname,
                  '../../../../node_modules/@mapgis/webclient-cesium-plugin/dist/webclient-cesium-plugin-resource/*'
                )
              ),
              dest: 'webclient-cesium-plugin-resource'
            },
            {
              src: normalizePath(
                path.resolve(
                  __dirname,
                  '../../../../node_modules/@mapgis/webclient-common/dist/webclient-common-resource/*'
                )
              ),
              dest: 'webclient-common-resource'
            }
          ]
        })
      ],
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
