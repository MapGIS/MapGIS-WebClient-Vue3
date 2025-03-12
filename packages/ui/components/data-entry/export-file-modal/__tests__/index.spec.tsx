import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ExportFileModal from '../export-file-modal.vue'

describe('export-file-modal.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ExportFileModal)

    expect(wrapper.classes()).toContain('mapgis-ui-export-file-modal')
  })
})
