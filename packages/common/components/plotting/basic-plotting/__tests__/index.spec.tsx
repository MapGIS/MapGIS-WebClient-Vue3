import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BasicPlotting from '../basic-plotting.vue'

describe('basic-plotting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(BasicPlotting)

    expect(wrapper.classes()).toContain('mapgis-basic-plotting')
  })
})
