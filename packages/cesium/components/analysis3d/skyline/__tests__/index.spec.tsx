import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Skyline from '../skyline.vue'

describe('skyline.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Skyline)

    expect(wrapper.classes()).toContain('mapgis-3d-skyline')
  })
})
