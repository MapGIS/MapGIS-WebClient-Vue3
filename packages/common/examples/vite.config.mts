import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  base: './',
  define: {
    CESIUM_BASE_URL: JSON.stringify('./cesiumStatic'),
    MAPGIS_BASE_URL: JSON.stringify('./')
  },
  plugins: [
    vue(),
    vueJsx(),
    viteStaticCopy({
      targets: [
        {
          src: '../../../node_modules/@mapgis/cesium/Build/Cesium/*',
          dest: 'cesiumStatic'
        },
        {
          src: '../../../node_modules/@mapgis/webclient-cesium-plugin/dist/webclient-cesium-plugin-resource/*',
          dest: 'webclient-cesium-plugin-resource'
        },
        {
          src: '../../../node_modules/@mapgis/webclient-common/dist/webclient-common-resource/*',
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
