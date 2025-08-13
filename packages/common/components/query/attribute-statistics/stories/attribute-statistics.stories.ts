import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Layer from '../examples/layer.vue'
import Statistics from '../examples/statistics.vue'
import basicCode from '../examples/basic.vue?raw'
import layerCode from '../examples/layer.vue?raw'
import StatisticsCode from '../examples/statistics.vue?raw'

const meta: Meta = {
  title: '查询/AttributeStatistics 属性统计',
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

export const LayerStory: Story = {
  name: '传入图层ID',
  args: {},
  parameters: {
    docs: {
      source: {
        code: layerCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Layer },
    setup() {
      return { args }
    },
    template: `
    <Layer v-bind="args"></Layer>
    `
  })
}

export const StatisticsStory: Story = {
  name: '传入图层ID及初始化统计参数',
  args: {},
  parameters: {
    docs: {
      source: {
        code: StatisticsCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Statistics },
    setup() {
      return { args }
    },
    template: `
    <Statistics v-bind="args"></Statistics>
    `
  })
}
