import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ScreenShot from '../screen-shot.vue'

describe('screen-shot.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ScreenShot)

    expect(wrapper.classes()).toContain('mapgis-screen-shot')
  })
})
