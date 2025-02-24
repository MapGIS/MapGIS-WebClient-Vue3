import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Iconfont from '../iconfont.vue'

describe('iconfont.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Iconfont)

    expect(wrapper.classes()).toContain('mapgis-ui-iconfont')
  })
})
