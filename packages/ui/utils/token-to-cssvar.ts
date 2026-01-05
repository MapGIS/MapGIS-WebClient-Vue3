import type { GlobalToken } from 'ant-design-vue/es/theme'

function toKebabCase(camel: string): string {
  return camel.replace(/((?<=[a-z\d])[A-Z]|(?<=[A-Z\d])[A-Z](?=[a-z]))/g, '-$1').toLowerCase()
}

function formatKey(key: string, prefixCls: string) {
  return `${prefixCls}${toKebabCase(key)}`
}
const prefixCls = '--mapgis-'

const dynamicStyleMark = `${prefixCls}${Date.now()}-${Math.random()}`

function canUseDom() {
  return !!(typeof window !== 'undefined' && window.document && window.document.createElement)
}

function contains(root: Node | null | undefined, n?: Node) {
  if (!root) return false

  // Use native if support
  if (root.contains) return root.contains(n as any)

  // `document.contains` not support with IE11
  let node: any = n
  while (node) {
    if (node === root) return true

    node = node.parentNode
  }

  return false
}

const APPEND_ORDER = 'data-vc-order'
const MARK_KEY = 'vc-util-key'

const containerCache = new Map<ContainerType, Node & ParentNode>()

type ContainerType = Element | ShadowRoot
type Prepend = boolean | 'queue'
type AppendType = 'prependQueue' | 'append' | 'prepend'

interface Options {
  attachTo?: ContainerType
  csp?: { nonce?: string }
  prepend?: Prepend
  mark?: string
}

function getMark({ mark }: Options = {}) {
  if (mark) return mark.startsWith('data-') ? mark : `data-${mark}`

  return MARK_KEY
}

function getContainer(option: Options) {
  if (option.attachTo) return option.attachTo

  const head = document.querySelector('head')
  return head || document.body
}

function getOrder(prepend?: Prepend): AppendType {
  if (prepend === 'queue') return 'prependQueue'

  return prepend ? 'prepend' : 'append'
}

/**
 * Find style which inject by rc-util
 */
function findStyles(container: ContainerType) {
  return Array.from((containerCache.get(container) || container).children).filter(
    node => node.tagName === 'STYLE'
  ) as HTMLStyleElement[]
}

function injectCSS(css: string, option: Options = {}) {
  if (!canUseDom()) return null

  const { csp, prepend } = option

  const styleNode = document.createElement('style')
  styleNode.setAttribute(APPEND_ORDER, getOrder(prepend))

  if (csp?.nonce) styleNode.nonce = csp?.nonce

  styleNode.innerHTML = css

  const container = getContainer(option)
  const { firstChild } = container

  if (prepend) {
    // If is queue `prepend`, it will prepend first style and then append rest style
    if (prepend === 'queue') {
      const existStyle = findStyles(container).filter(node =>
        ['prepend', 'prependQueue'].includes((node as any).getAttribute(APPEND_ORDER))
      )
      if (existStyle.length) {
        container.insertBefore(styleNode, existStyle[existStyle.length - 1].nextSibling)

        return styleNode
      }
    }

    // Use `insertBefore` as `prepend`
    container.insertBefore(styleNode, firstChild)
  } else {
    container.appendChild(styleNode)
  }

  return styleNode
}

function findExistNode(key: string, option: Options = {}) {
  const container = getContainer(option)

  return findStyles(container).find(node => node.getAttribute(getMark(option)) === key)
}

/**
 * qiankun will inject `appendChild` to insert into other
 */
function syncRealContainer(container: ContainerType, option: Options) {
  const cachedRealContainer = containerCache.get(container)

  // Find real container when not cached or cached container removed
  if (!cachedRealContainer || !contains(document, cachedRealContainer)) {
    const placeholderStyle = injectCSS('', option)
    const { parentNode } = placeholderStyle as any
    containerCache.set(container, parentNode)
    container.removeChild(placeholderStyle as any)
  }
}

function updateCSS(css: string, key: string, option: Options = {}) {
  const container = getContainer(option)

  // Sync real parent
  syncRealContainer(container, option)

  const existNode = findExistNode(key, option)

  if (existNode) {
    if (option.csp?.nonce && existNode.nonce !== option.csp?.nonce) existNode.nonce = option.csp?.nonce

    if (existNode.innerHTML !== css) existNode.innerHTML = css

    return existNode
  }

  const newNode: any = injectCSS(css, option)
  newNode.setAttribute(getMark(option), key)
  return newNode
}

export function registerTokenToCSSVar(token: GlobalToken, targetElement: HTMLElement | null = null) {
  const variables: Record<string, any> = {}
  if (!token) return

  for (const key in token) {
    const val = token[key as keyof GlobalToken]
    variables[formatKey(key, prefixCls)] = val
  }
  const cssList = Object.keys(variables).map(key => `${key}: ${variables[key]};`)
  if (canUseDom()) {
    if (targetElement) {
      // 为指定元素生成唯一标识，以便应用CSS变量
      const elementId =
        targetElement.getAttribute('data-mapgis-theme-id') ||
        `${dynamicStyleMark}-${Math.floor(Math.random() * 1000000)}`
      targetElement.setAttribute('data-mapgis-theme-id', elementId)

      // 使用该唯一标识创建CSS规则，应用到元素及其子元素
      const cssWithSelector = `[data-mapgis-theme-id="${elementId}"] {${cssList.join('\n')}}`
      // 使用 updateCSS 函数更新样式，为指定元素创建主题
      const container =
        (targetElement.getRootNode() as HTMLElement)?.tagName === 'HTML'
          ? document.head
          : (targetElement.getRootNode() as HTMLElement) || document.head
      updateCSS(cssWithSelector, `${elementId}-theme`, { attachTo: container })
    } else {
      // 应用到 root
      updateCSS(`:root {${cssList.join('\n')}}`, `${dynamicStyleMark}-dynamic-theme`)
    }
  }
}
