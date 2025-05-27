import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BasicMeasure from '../basic-measure.vue'

describe('basic-measure.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(BasicMeasure)

    expect(wrapper.classes()).toContain('mapgis-basic-measure')
  })
})
