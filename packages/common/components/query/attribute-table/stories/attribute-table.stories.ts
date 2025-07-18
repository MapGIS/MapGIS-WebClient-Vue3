import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import List from '../examples/list.vue'
import listCode from '../examples/list.vue?raw'
import Event from '../examples/event.vue'
import eventCode from '../examples/event.vue?raw'

const meta: Meta = {
  title: '查询/AttributeTable 属性表',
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

export const ListStory: Story = {
  name: '图层列表',
  args: {},
  parameters: {
    docs: {
      source: {
        code: listCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { List },
    setup() {
      return { args }
    },
    template: `
    <List v-bind="args"></List>
    `
  })
}

export const EventStory: Story = {
  name: '事件响应',
  args: {},
  parameters: {
    docs: {
      source: {
        code: eventCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Event },
    setup() {
      return { args }
    },
    template: `
    <Event v-bind="args"></Event>
    `
  })
}
