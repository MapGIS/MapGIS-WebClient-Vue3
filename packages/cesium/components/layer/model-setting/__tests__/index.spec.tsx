import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelSetting from '../model-setting.vue'

describe('model-setting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelSetting)

    expect(wrapper.classes()).toContain('mapgis-3d-model-setting')
  })
})
