import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import { Aaa } from '@mapgis/components-liba'

import '@mapgis/components-liba/dist/theme/aaa.css'

type Story = StoryObj<typeof Aaa> & { argTypes?: ArgTypes }

const meta: Meta<typeof Aaa> = {
  title: '组件/Aaa',
  component: Aaa,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: { type: 'select' },
      options: ['primary', 'success', 'warning', 'danger', 'info', '']
    }
  }
}

export const BasicAaa: Story = {
  args: {
    type: 'primary'
  },
  render: args => ({
    components: { Aaa },
    setup() {
      return { args }
    },
    template: `
    <aaa v-bind="args"></aaa>
    `
  })
}

export default meta
