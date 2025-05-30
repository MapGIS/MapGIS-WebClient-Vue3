import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Screenshot from '../screenshot.vue'

describe('screenshot.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Screenshot)

    expect(wrapper.classes()).toContain('mapgis-screenshot')
  })
})
