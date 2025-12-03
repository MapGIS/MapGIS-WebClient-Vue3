import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AttributeStatistics from '../attribute-statistics.vue'

describe('attribute-statistics.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(AttributeStatistics)

    expect(wrapper.classes()).toContain('mapgis-attribute-statistics')
  })
})
