import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CollapseButton from '../collapse-button.vue'

describe('collapse-button.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(CollapseButton)

    expect(wrapper.classes()).toContain('mapgis-ui-collapse-button')
  })
})
