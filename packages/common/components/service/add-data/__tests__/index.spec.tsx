import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AddData from '../add-data.vue'

describe('add-data.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(AddData)

    expect(wrapper.classes()).toContain('mapgis-add-data')
  })
})
