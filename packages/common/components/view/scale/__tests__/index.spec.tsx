import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Scale from '../scale.vue'

describe('scale.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Scale)

    expect(wrapper.classes()).toContain('mapgis-scale')
  })
})
