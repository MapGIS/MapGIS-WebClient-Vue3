import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneRotate from '../scene-rotate.vue'

describe('scene-rotate.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneRotate)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-rotate')
  })
})
