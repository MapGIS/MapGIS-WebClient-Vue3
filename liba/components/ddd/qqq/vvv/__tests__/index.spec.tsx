import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Vvv from '../vvv.vue'

describe('vvv.vue', () => {
  it('render', () => {
    const wrapper = mount(Vvv)

    expect(wrapper.text()).toMatch('Vvv')
  })
})
