// shims-vue.d.ts
declare module '*.vue?raw' {
  const content: string
  export default content
}
