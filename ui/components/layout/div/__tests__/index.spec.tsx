import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Div from '../div.vue'

describe('div.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Div)

    expect(wrapper.classes()).toContain('mapgis-ui-div')
  })
})
