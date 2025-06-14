import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AttributeTable from '../attribute-table.vue'

describe('attribute-table.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(AttributeTable)

    expect(wrapper.classes()).toContain('mapgis-attribute-table')
  })
})
