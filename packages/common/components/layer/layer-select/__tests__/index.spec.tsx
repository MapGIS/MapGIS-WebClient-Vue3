import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LayerSelect from '../layer-select.vue'

describe('layer-select.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LayerSelect)

    expect(wrapper.classes()).toContain('mapgis-layer-select')
  })
})
