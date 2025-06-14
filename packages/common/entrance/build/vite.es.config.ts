import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readdirSync, readdir, lstatSync } from 'fs'
import { delay, defer } from 'lodash-es'
import shell from 'shelljs'
import { default as hooks } from '../hooksPlugin'

import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { visualizer } from 'rollup-plugin-visualizer'

const TRY_MOVE_STYLES_DELAY = 800 as const

function getDirectoryNames(directory) {
  const directoryNames: string[] = []

  function getDirectories(directory) {
    const filesAndDirectories = readdirSync(directory, { withFileTypes: true })
    filesAndDirectories.forEach(item => {
      const fullPath = resolve(directory, item.name)
      const stat = lstatSync(fullPath)
      if (stat.isDirectory()) {
        directoryNames.push(item.name)
        getDirectories(fullPath)
      }
    })
  }

  getDirectories(directory)
  return directoryNames
}

function moveStyles() {
  readdir('./dist/es/theme', err => {
    if (err) return delay(moveStyles, TRY_MOVE_STYLES_DELAY)
    defer(() => shell.mv('./dist/es/theme', './dist'))
  })
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: '../tsconfig.json',
      outDir: 'dist/types'
    }),
    hooks({
      rmFiles: ['./dist/es', './dist/theme', './dist/types'],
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
    outDir: 'dist/es',
    cssCodeSplit: true,
    lib: {
      entry: resolve(__dirname, '../index.ts'),
      name: 'MapGISCommonComponents',
      fileName: 'index',
      formats: ['es']
    },
    rollupOptions: {
      external: [
        'vue',
        'ant-design-vue',
        'vuedraggable',
        '@ant-design/icons-vue',
        '@mapgis/webclient-common',
        '@mapgis/webclient-vue3-ui-components'
      ],
      output: {
        assetFileNames: assetInfo => {
          if (assetInfo.name === 'style.css') return 'index.css'
          if (assetInfo.type === 'asset' && /\.(css)$/i.test(assetInfo.name as string)) {
            return 'theme/[name].[ext]'
          }
          return assetInfo.name as string
        },
        manualChunks(id) {
          if (id.includes('jspdf')) {
            return 'jspdf'
          }
          if (id.includes('canvg')) {
            return 'canvg'
          }
          if (id.includes('html2canvas')) {
            return 'html2canvas'
          }
          if (id.includes('node_modules')) {
            return 'vendor'
          }
          if (id.includes('/ui/utils') || id.includes('/commom/utils') || id.includes('plugin-vue:export-helper')) {
            return 'utils'
          }
          for (const dirName of getDirectoryNames('../components')) {
            if (id.includes(`${dirName}.vue`)) {
              return dirName
            }
          }
        }
      }
    }
  },
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
  }
})
