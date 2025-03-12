import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Ppp from '../ppp.vue'

describe('ppp.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Ppp)

    expect(wrapper.classes()).toContain('mapgis-ppp')
  })
})
