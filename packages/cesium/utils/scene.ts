import { inject } from 'vue'

export const useScene = () => {
  const viewer = inject('viewer', null)
  const sceneView = inject('sceneView', null)

  return { viewer, sceneView }
}
