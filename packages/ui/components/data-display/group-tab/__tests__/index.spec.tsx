import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import GroupTab from '../group-tab.vue'

describe('group-tab.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(GroupTab)

    expect(wrapper.classes()).toContain('mapgis-ui-group-tab')
  })
})
