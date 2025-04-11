import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneProjector from '../scene-projector.vue'

describe('scene-projector.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneProjector)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-projector')
  })
})
