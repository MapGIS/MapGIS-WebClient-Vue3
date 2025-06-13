import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LayerStyle from '../layer-style.vue'

describe('layer-style.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LayerStyle)

    expect(wrapper.classes()).toContain('mapgis-layer-style')
  })
})
