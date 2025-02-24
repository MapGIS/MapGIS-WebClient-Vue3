import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import RowFlex from '../row-flex.vue'

describe('row-flex.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(RowFlex)

    expect(wrapper.classes()).toContain('mapgis-ui-row-flex')
  })
})
