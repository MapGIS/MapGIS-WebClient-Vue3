import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Profile from '../profile.vue'

describe('profile.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Profile)

    expect(wrapper.classes()).toContain('mapgis-3d-profile')
  })
})
