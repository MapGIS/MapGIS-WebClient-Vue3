import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Vvv from '../vvv.vue'

describe('vvv.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Vvv)

    expect(wrapper.classes()).toContain('mapgis-vvv')
  })
})
