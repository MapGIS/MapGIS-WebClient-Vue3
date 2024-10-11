import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readdirSync, readdir } from 'fs'
import { delay, defer, filter, map } from 'lodash-es'
import shell from 'shelljs'
import { default as hooks } from '../hooksPlugin'

import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

const TRY_MOVE_STYLES_DELAY = 800 as const

function getDirectoriesSync(basePath: string) {
  const entries = readdirSync(basePath, { withFileTypes: true })

  return map(
    filter(entries, entry => entry.isDirectory()),
    entry => entry.name
  )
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
    })
  ],
  build: {
    outDir: 'dist/es',
    cssCodeSplit: true,
    lib: {
      entry: resolve(__dirname, '../index.ts'),
      name: 'mapgis-components-vue3',
      fileName: 'index',
      formats: ['es']
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        assetFileNames: assetInfo => {
          if (assetInfo.name === 'style.css') return 'index.css'
          if (assetInfo.type === 'asset' && /\.(css)$/i.test(assetInfo.name as string)) {
            return 'theme/[name].[ext]'
          }
          return assetInfo.name as string
        },
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
          if (id.includes('/liba/utils') || id.includes('plugin-vue:export-helper')) {
            return 'utils'
          }
          for (const dirName of getDirectoriesSync('../components')) {
            if (id.includes(`/liba/components/${dirName}`)) {
              return dirName
            }
          }
        }
      }
    }
  }
})
