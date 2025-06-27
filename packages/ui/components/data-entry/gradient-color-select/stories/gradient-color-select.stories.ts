import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'

const meta: Meta = {
  title: '数据录入/GradientColorSelect 渐变颜色选择器',
  tags: ['autodocs'],
  argTypes: {}
}
export default meta

type Story = StoryObj<typeof meta> & { argTypes?: ArgTypes }

export const BasicStory: Story = {
  name: '基本用法',
  args: {},
  parameters: {
    docs: {
      source: {
        code: basicCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Basic },
    setup() {
      return { args }
    },
    template: `
    <Basic v-bind="args"></Basic>
    `
  })
}
