import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelTransform from '../model-transform.vue'

describe('model-transform.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelTransform)

    expect(wrapper.classes()).toContain('mapgis-3d-model-transform')
  })
})
