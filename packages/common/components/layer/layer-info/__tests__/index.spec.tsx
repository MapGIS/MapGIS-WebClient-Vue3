import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LayerInfo from '../layer-info.vue'

describe('layer-info.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LayerInfo)

    expect(wrapper.classes()).toContain('mapgis-layer-info')
  })
})
