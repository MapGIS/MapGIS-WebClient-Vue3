import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import Id from '../examples/id.vue'
import idCode from '../examples/id.vue?raw'
import Theme from '../examples/theme.vue'
import themeCode from '../examples/theme.vue?raw'
import Feature from '../examples/feature.vue'
import featureCode from '../examples/feature.vue?raw'
import GeoJSON from '../examples/geojson.vue'
import geojsonCode from '../examples/geojson.vue?raw'

const meta: Meta = {
  title: '图层/LayerStyle 图层样式',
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

export const IdStory: Story = {
  name: '传入图层ID',
  args: {},
  parameters: {
    docs: {
      source: {
        code: idCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Id },
    setup() {
      return { args }
    },
    template: `
    <Id v-bind="args"></Id>
    `
  })
}

export const ThemeStory: Story = {
  name: '专题图',
  args: {},
  parameters: {
    docs: {
      source: {
        code: themeCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Theme },
    setup() {
      return { args }
    },
    template: `
    <Theme v-bind="args"></Theme>
    `
  })
}

export const FeatureStory: Story = {
  name: '要素服务',
  args: {},
  parameters: {
    docs: {
      source: {
        code: featureCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Feature },
    setup() {
      return { args }
    },
    template: `
    <Feature v-bind="args"></Feature>
    `
  })
}

export const GeoJSONStory: Story = {
  name: 'GeoJSON',
  args: {},
  parameters: {
    docs: {
      source: {
        code: geojsonCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { GeoJSON },
    setup() {
      return { args }
    },
    template: `
    <GeoJSON v-bind="args"></GeoJSON>
    `
  })
}
