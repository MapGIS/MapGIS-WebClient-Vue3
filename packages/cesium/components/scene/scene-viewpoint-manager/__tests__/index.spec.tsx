import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneViewpointManager from '../scene-viewpoint-manager.vue'

describe('scene-viewpoint-manager.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneViewpointManager)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-viewpoint-manager')
  })
})
