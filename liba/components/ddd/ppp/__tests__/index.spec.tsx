import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Ppp from '../ppp.vue'

describe('ppp.vue', () => {
  it('render', () => {
    const wrapper = mount(Ppp)

    expect(wrapper.text()).toMatch('Ppp')
  })
})
