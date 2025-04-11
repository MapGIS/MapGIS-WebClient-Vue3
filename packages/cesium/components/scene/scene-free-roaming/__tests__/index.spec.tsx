import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneFreeRoaming from '../scene-free-roaming.vue'

describe('scene-free-roaming.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneFreeRoaming)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-free-roaming')
  })
})
