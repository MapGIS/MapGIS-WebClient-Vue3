import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelSection from '../model-section.vue'

describe('model-section.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelSection)

    expect(wrapper.classes()).toContain('mapgis-3d-model-section')
  })
})
