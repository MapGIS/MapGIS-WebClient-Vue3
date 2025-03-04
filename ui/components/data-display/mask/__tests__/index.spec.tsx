import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Mask from '../mask.vue'

describe('mask.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Mask)

    expect(wrapper.classes()).toContain('mapgis-ui-mask')
  })
})
