import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Mmm from '../mmm.vue'

describe('mmm.vue', () => {
  it('render', () => {
    const wrapper = mount(Mmm)

    expect(wrapper.text()).toMatch('Mmm')
  })
})
