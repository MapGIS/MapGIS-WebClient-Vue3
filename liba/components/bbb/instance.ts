import type Bbb from './bbb.vue'
import type BbbXxx from './bbb-xxx.vue'

export type BbbInstance = InstanceType<typeof Bbb>
export type BbbXxxInstance = InstanceType<typeof BbbXxx>
