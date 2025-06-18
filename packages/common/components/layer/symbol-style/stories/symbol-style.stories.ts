import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import PictureMarker from '../examples/picture-marker.vue'
import pictureMarkerCode from '../examples/picture-marker.vue?raw'
import SimpleLine from '../examples/simple-line.vue'
import simpleLineCode from '../examples/simple-line.vue?raw'
import SimpleFill from '../examples/simple-fill.vue'
import simpleFillCode from '../examples/simple-fill.vue?raw'
import PictureFill from '../examples/picture-fill.vue'
import pictureFillCode from '../examples/picture-fill.vue?raw'
import Text from '../examples/text.vue'
import textCode from '../examples/text.vue?raw'
import MapGISText from '../examples/mapgis-text.vue'
import mapgisTextCode from '../examples/mapgis-text.vue?raw'

const meta: Meta = {
  title: '图层/SymbolStyle 符号样式',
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

export const PictureMarkerStory: Story = {
  name: '图片标记符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: pictureMarkerCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { PictureMarker },
    setup() {
      return { args }
    },
    template: `
    <PictureMarker v-bind="args"></PictureMarker>
    `
  })
}

export const SimpleLineStory: Story = {
  name: '简单线符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: simpleLineCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { SimpleLine },
    setup() {
      return { args }
    },
    template: `
    <SimpleLine v-bind="args"></SimpleLine>
    `
  })
}

export const SimpleFillStory: Story = {
  name: '简单填充符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: simpleFillCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { SimpleFill },
    setup() {
      return { args }
    },
    template: `
    <SimpleFill v-bind="args"></SimpleFill>
    `
  })
}

export const PictureFillStory: Story = {
  name: '图片填充符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: pictureFillCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { PictureFill },
    setup() {
      return { args }
    },
    template: `
    <PictureFill v-bind="args"></PictureFill>
    `
  })
}

export const TextStory: Story = {
  name: '文本符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: textCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Text },
    setup() {
      return { args }
    },
    template: `
    <Text v-bind="args"></Text>
    `
  })
}

export const MapGISTextStory: Story = {
  name: 'MapGIS文本符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: mapgisTextCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { MapGISText },
    setup() {
      return { args }
    },
    template: `
    <MapGISText v-bind="args"></MapGISText>
    `
  })
}
