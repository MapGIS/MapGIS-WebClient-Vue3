import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelStretch from '../model-stretch.vue'

describe('model-stretch.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelStretch)

    expect(wrapper.classes()).toContain('mapgis-3d-model-stretch')
  })
})
