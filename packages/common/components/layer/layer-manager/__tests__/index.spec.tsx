import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LayerManager from '../layer-manager.vue'

describe('layer-manager.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LayerManager)

    expect(wrapper.classes()).toContain('mapgis-layer-manager')
  })
})
