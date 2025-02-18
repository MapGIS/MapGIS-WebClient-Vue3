import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import { Bbb } from '@mapgis/webclient-vue-ui'

import '@mapgis/webclient-vue-ui/dist/theme/bbb.css'

type Story = StoryObj<typeof Bbb> & { argTypes?: ArgTypes }

const meta: Meta<typeof Bbb> = {
  title: '组件/Bbb',
  component: Bbb,
  tags: ['autodocs'],
  argTypes: {}
}

export const BasicBbb: Story = {
  args: {},
  render: args => ({
    components: { Bbb },
    setup() {
      return { args }
    },
    template: `
    <bbb v-bind="args"></bbb>
    `
  })
}

export default meta
