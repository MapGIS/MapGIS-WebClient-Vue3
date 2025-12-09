import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Fluid from '../fluid.vue'

describe('fluid.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Fluid)

    expect(wrapper.classes()).toContain('mapgis-3d-fluid')
  })
})
