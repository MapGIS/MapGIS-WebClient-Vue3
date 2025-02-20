import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Lll from '../lll.vue'

describe('lll.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Lll)

    expect(wrapper.classes()).toContain('mapgis-lll')
  })
})
