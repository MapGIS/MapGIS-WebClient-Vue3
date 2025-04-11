import { reactive, toRefs, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ParticleSystemProps, ParticleSystemEmits } from './types'

export const useParticleSystem = (props: ParticleSystemProps, emit: SetupContext<ParticleSystemEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  // 状态数据
  const state = reactive({
    particles: props.particles
  })

  onUnmounted(() => {
    clear()
  })

  function getParticles() {}

  function clear() {}

  return { ...toRefs(state), getParticles, clear }
}
