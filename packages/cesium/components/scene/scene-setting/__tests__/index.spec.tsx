import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneSetting from '../scene-setting.vue'

describe('scene-setting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneSetting)

    expect(wrapper.classes()).toContain('mapgis-scene-setting')
  })
})
