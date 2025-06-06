import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Continue from '../examples/continue.vue'
import basicCode from '../examples/basic.vue?raw'
import continueCode from '../examples/continue.vue?raw'

const meta: Meta = {
  title: '场景/SceneMeasure 场景量算',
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

export const ContinueStory: Story = {
  name: '连续量算+实时量算+显示多个量算结果',
  args: {},
  parameters: {
    docs: {
      source: {
        code: continueCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Continue },
    setup() {
      return { args }
    },
    template: `
    <Continue v-bind="args"></Continue>
    `
  })
}
