import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Zoom from '../zoom.vue'

describe('zoom.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Zoom)

    expect(wrapper.classes()).toContain('mapgis-zoom')
  })
})
