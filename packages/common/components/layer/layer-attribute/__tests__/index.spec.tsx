import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LayerAttribute from '../layer-attribute.vue'

describe('layer-attribute.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LayerAttribute)

    expect(wrapper.classes()).toContain('mapgis-layer-attribute')
  })
})
