import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Bbb from '../bbb.vue'

describe('bbb.vue', () => {
  it('render', () => {
    const wrapper = mount(Bbb)

    expect(wrapper.text()).toMatch('Bbb')
  })
})
