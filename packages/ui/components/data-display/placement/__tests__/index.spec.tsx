import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Placement from '../placement.vue'

describe('placement.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Placement)

    expect(wrapper.classes()).toContain('mapgis-ui-placement')
  })
})
