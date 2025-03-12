import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Uuu from '../uuu.vue'

describe('uuu.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Uuu)

    expect(wrapper.classes()).toContain('mapgis-uuu')
  })
})
