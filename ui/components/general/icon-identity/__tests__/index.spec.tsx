import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import IconIdentity from '../icon-identity.vue'

describe('icon-identity.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(IconIdentity)

    expect(wrapper.classes()).toContain('mapgis-ui-icon-identity')
  })
})
