import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelHeightLimited from '../model-height-limited.vue'

describe('model-height-limited.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelHeightLimited)

    expect(wrapper.classes()).toContain('mapgis-3d-model-height-limited')
  })
})
