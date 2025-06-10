import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFile } from 'fs'
import { delay, defer } from 'lodash-es'
import { compression } from 'vite-plugin-compression2'
import shell from 'shelljs'
import { default as hooks } from '../hooksPlugin'

import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'

const TRY_MOVE_STYLES_DELAY = 800 as const

function moveStyles() {
  readFile('./dist/umd/index.css.gz', err => {
    if (err) return delay(moveStyles, TRY_MOVE_STYLES_DELAY)
    defer(() => shell.cp('./dist/umd/index.css', './dist/index.css'))
  })
}

export default defineConfig({
  plugins: [
    vue(),
    compression({
      include: /.(cjs|css)$/i,
      skipIfLargerOrEqual: false
    }),
    hooks({
      rmFiles: ['./dist/umd', './dist/index.css'],
      afterBuild: moveStyles
    }),
    visualizer({
      open: false,
      filename: 'stats.html',
      gzipSize: true,
      brotliSize: true
    })
  ],
  build: {
    outDir: 'dist/umd',
    lib: {
      entry: resolve(__dirname, '../index.ts'),
      name: 'MapGISMapboxGLComponents',
      fileName: 'index',
      formats: ['umd']
    },
    rollupOptions: {
      external: [
        'vue',
        'ant-design-vue',
        '@ant-design/icons-vue',
        'echarts',
        '@mapgis/webclient-common',
        '@mapgis/mapbox-gl',
        '@mapgis/webclient-mapboxgl-plugin',
        '@mapgis/webclient-vue3-ui-components',
        '@mapgis/webclient-vue3-common-components'
      ],
      output: {
        exports: 'named',
        globals: {
          vue: 'Vue',
          'ant-design-vue': 'antd',
          echarts: 'echarts'
        },
        assetFileNames: assetInfo => {
          if (assetInfo.name === 'style.css') return 'index.css'
          return assetInfo.name as string
        }
      }
    }
  },
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
  }
})
