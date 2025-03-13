/// <reference types="vite/client" />

interface ImportMetaEnv {
  SSR: boolean
  MODE: string
  BASE_URL: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
