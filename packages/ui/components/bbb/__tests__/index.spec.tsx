import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Bbb from '../bbb.vue'

describe('bbb.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Bbb)

    expect(wrapper.classes()).toContain('mapgis-bbb')
  })
})
