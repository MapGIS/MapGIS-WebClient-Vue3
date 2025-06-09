import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AttributeQuery from '../attribute-query.vue'

describe('attribute-query.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(AttributeQuery)

    expect(wrapper.classes()).toContain('mapgis-attribute-query')
  })
})
