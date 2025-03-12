import type { DefineComponent } from 'vue'

// Antd基础组件
import OverviewPreview from './AntdOverview.vue'

interface Module {
  default: DefineComponent
}

const modules = import.meta.glob<Module>('../../../components/**/examples/basic.vue', {
  eager: true
})

const componentList: { [key: string]: DefineComponent } = {}

for (const filePath in modules) {
  const pathSegments = filePath.split('/')
  const examplesIndex = pathSegments.indexOf('examples')

  if (examplesIndex === -1) continue

  const componentDirName = pathSegments[examplesIndex - 1]
  const componentName = componentDirName
    .replace(/(\d+)/g, '-$1')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('')

  componentList[`${componentName}Preview`] = modules[filePath].default
}

componentList['OverviewPreview'] = OverviewPreview as any

export default { ...componentList }
