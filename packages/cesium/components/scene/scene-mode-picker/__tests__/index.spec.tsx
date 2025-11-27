import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneModePicker from '../scene-mode-picker.vue'

describe('scene-mode-picker.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneModePicker)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-mode-picker')
  })
})
