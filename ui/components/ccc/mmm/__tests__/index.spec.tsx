import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Mmm from '../mmm.vue'

describe('mmm.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Mmm)

    expect(wrapper.classes()).toContain('mapgis-mmm')
  })
})
