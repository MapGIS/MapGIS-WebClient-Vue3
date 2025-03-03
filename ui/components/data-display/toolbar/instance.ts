import type Toolbar from './toolbar.vue'
import type ToolbarTitle from './toolbar-title.vue'
import type ToolbarSpace from './toolbar-space.vue'
import type ToolbarCommand from './toolbar-command.vue'
import type ToolbarCommandGroup from './toolbar-command-group.vue'

export type ToolbarInstance = InstanceType<typeof Toolbar>
export type ToolbarTitleInstance = InstanceType<typeof ToolbarTitle>
export type ToolbarSpaceInstance = InstanceType<typeof ToolbarSpace>
export type ToolbarCommandInstance = InstanceType<typeof ToolbarCommand>
export type ToolbarCommandGroupInstance = InstanceType<typeof ToolbarCommandGroup>
