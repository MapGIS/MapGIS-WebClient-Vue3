import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Toolbar from './toolbar.vue'
import ToolbarTitle from './toolbar-title.vue'
import ToolbarSpace from './toolbar-space.vue'
import toolbarCommand from './toolbar-command.vue'
import toolbarCommandGroup from './toolbar-command-group.vue'

export default withInstall(Toolbar, { ToolbarTitle, ToolbarSpace, toolbarCommand, toolbarCommandGroup })

export * from './types'
export * from './use-toolbar'
export * from './use-toolbar-title'
export * from './use-toolbar-space'
export * from './use-toolbar-command'
export * from './use-toolbar-command-group'

export type {
  ToolbarInstance,
  ToolbarTitleInstance,
  ToolbarSpaceInstance,
  ToolbarCommandInstance,
  ToolbarCommandGroupInstance
} from './instance'
