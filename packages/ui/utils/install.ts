import type { App, Directive } from 'vue'
import type { SFCInstallWithContext, SFCWithInstall } from './typescript'

const generateEngineNames = (baseName: string, engine?: String) => {
  // 没有传入引擎名或为ui或为common时，则不生成引擎名
  if (!engine || engine === 'ui' || engine === 'common') return []

  // 规则1: 提取 Mapgis3d/Mapgis 前缀
  const prefixRegex = /^(Mapgis3d|Mapgis)(.*)/i
  const match = baseName.match(prefixRegex)

  let finalName = baseName

  if (match) {
    const [_, prefix, rest] = match
    // 规则2: 插入大驼峰引擎名
    const enginePart = engine.toLowerCase().replace(/(?:^|_|-)(\w)/g, (_, c) => c.toUpperCase())

    finalName = `${prefix}${enginePart}${rest}`
  } else {
    // 规则3: 无前缀时在开头追加引擎名
    const enginePart = engine.toLowerCase().replace(/(?:^|_|-)(\w)/g, (_, c) => c.toUpperCase())
    finalName = `${enginePart}${baseName}`
  }

  return [finalName]
}

export const withInstall = <T, E extends Record<string, any>>(main: T, engine?: String | E, extra?: E) => {
  let engineName: string | undefined

  if (engine !== undefined) {
    if (typeof engine === 'string') {
      engineName = engine
    } else {
      extra = engine as E
    }
  }

  ;(main as SFCWithInstall<T>).install = (app): void => {
    for (const comp of [main, ...Object.values(extra ?? {})]) {
      app.component(comp.name, comp)

      // 注册引擎相关名称
      const engineNames = generateEngineNames(comp.name, engineName)
      engineNames.forEach(engineName => {
        app.component(engineName, main)
      })
    }
  }

  if (extra) {
    for (const [key, comp] of Object.entries(extra)) {
      ;(main as any)[key] = comp
    }
  }
  return main as SFCWithInstall<T> & E
}

export const withInstallFunction = <T>(fn: T, name: string) => {
  ;(fn as SFCWithInstall<T>).install = (app: App) => {
    ;(fn as SFCInstallWithContext<T>)._context = app._context
    app.config.globalProperties[name] = fn
  }

  return fn as SFCInstallWithContext<T>
}

export const withInstallDirective = <T extends Directive>(directive: T, name: string) => {
  ;(directive as SFCWithInstall<T>).install = (app: App): void => {
    app.directive(name, directive)
  }

  return directive as SFCWithInstall<T>
}
