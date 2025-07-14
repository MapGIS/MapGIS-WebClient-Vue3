import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Provide from '../examples/provide.vue'
import Continue from '../examples/continue.vue'
import basicCode from '../examples/basic.vue?raw'
import provideCode from '../examples/provide.vue?raw'
import continueCode from '../examples/continue.vue?raw'

const meta: Meta = {
  title: '视图/BasicMeasure 量算',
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

export const Providestroy: Story = {
  name: '提供view和engine',
  args: {},
  parameters: {
    docs: {
      source: {
        code: provideCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Provide },
    setup() {
      return { args }
    },
    template: `
    <Provide v-bind="args"></Provide>
    `
  })
}

export const ContinueStory: Story = {
  name: '连续量算',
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
