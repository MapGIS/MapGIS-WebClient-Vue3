import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import FeatureQuery from '../feature-query.vue'

describe('feature-query.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(FeatureQuery)

    expect(wrapper.classes()).toContain('mapgis-feature-query')
  })
})
