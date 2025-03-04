import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CommandCard from '../command-card.vue'

describe('command-card.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(CommandCard)

    expect(wrapper.classes()).toContain('mapgis-ui-command-card')
  })
})
