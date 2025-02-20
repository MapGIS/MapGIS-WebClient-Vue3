import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Aaa from '../aaa.vue'

describe('aaa.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Aaa)

    expect(wrapper.classes()).toContain('mapgis-aaa')
  })
})
