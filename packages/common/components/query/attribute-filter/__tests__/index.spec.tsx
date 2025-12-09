import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AttributeFilter from '../attribute-filter.vue'

describe('attribute-filter.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(AttributeFilter)

    expect(wrapper.classes()).toContain('mapgis-attribute-filter')
  })
})
