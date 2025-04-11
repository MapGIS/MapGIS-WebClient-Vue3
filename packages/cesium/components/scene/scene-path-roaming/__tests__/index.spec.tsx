import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ScenePathRoaming from '../scene-path-roaming.vue'

describe('scene-path-roaming.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ScenePathRoaming)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-path-roaming')
  })
})
