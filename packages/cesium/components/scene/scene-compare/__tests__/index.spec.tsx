import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneCompare from '../scene-compare.vue'

describe('scene-compare.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneCompare)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-compare')
  })
})
