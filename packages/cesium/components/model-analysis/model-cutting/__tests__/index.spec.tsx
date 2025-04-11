import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelCutting from '../model-cutting.vue'

describe('model-cutting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelCutting)

    expect(wrapper.classes()).toContain('mapgis-3d-model-cutting')
  })
})
