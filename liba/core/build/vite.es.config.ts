import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readdirSync } from 'fs'
import { filter, map } from 'lodash-es'

import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

function getDirectoriesSync(basePath: string) {
  const entries = readdirSync(basePath, { withFileTypes: true })

  return map(
    filter(entries, entry => entry.isDirectory()),
    entry => entry.name
  )
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: '../tsconfig.json',
      outDir: 'dist/types'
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
