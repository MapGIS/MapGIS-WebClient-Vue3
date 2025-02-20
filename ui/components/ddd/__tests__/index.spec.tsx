import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Ddd from '../ddd.vue'

describe('ddd.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Ddd)

    expect(wrapper.classes()).toContain('mapgis-ddd')
  })
})
