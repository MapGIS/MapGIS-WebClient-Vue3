import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Uuu from '../uuu.vue'

describe('uuu.vue', () => {
  it('render', () => {
    const wrapper = mount(Uuu)

    expect(wrapper.text()).toMatch('Uuu')
  })
})
