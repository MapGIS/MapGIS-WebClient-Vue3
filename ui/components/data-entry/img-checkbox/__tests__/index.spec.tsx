import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ImgCheckbox from '../img-checkbox.vue'

describe('img-checkbox.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ImgCheckbox)

    expect(wrapper.classes()).toContain('mapgis-ui-img-checkbox')
  })
})
