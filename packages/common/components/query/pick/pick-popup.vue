<template>
  <div :class="[ns.b()]">
    <div v-show="!isShowList" ref="pickPopupContainerRef">
      <div :class="ns.e('header')">
        <a-flex justify="space-between" gap="small">
          <span :class="ns.em('header', 'title')" :title="popupFullTitle">{{ popupTitle }}</span>
          <a-flex gap="small">
            <mapgis-ui-icon-identity
              v-if="displayOption.showAttributeTable"
              title="打开属性表"
              :class="ns.em('header', 'attribute-table')"
              icon="mapgis-table"
              :width="16"
              :height="16"
              @click="openAtrributeTable(displayOption.layer)"
            />
            <mapgis-ui-icon-identity
              title="关闭"
              :class="ns.em('header', 'close')"
              icon="mapgis-close"
              :width="16"
              :height="16"
              @click="handlePopupClose"
            />
          </a-flex>
        </a-flex>
      </div>
      <template v-if="!isShowImageLayerPopup">
        <a-list :class="ns.e('content')" item-layout="horizontal" :data-source="attributes" size="small">
          <template #renderItem="{ item }">
            <a-list-item :class="ns.em('content', 'item')">
              <div :style="{ width: `${nameWidth}px` }" :title="item.name">
                {{ item.name }}
              </div>
              <div :style="{ width: `${valueWidth}px` }" :title="item.value">
                {{ item.value }}
              </div>
            </a-list-item>
          </template>
        </a-list>
      </template>
      <template v-else>
        <a-list :class="ns.e('content')" item-layout="horizontal" :data-source="attributes.listData" size="small">
          <template #renderItem="{ item }">
            <a-list-item :class="ns.em('content', 'item')">
              <div :style="{ width: `${nameWidth}px` }" :title="item.name">
                {{ item.name }}
              </div>
              <div v-if="!item.type" :style="{ width: `${valueWidth}px` }" :title="item.value">
                {{ item.value }}
              </div>
              <div
                v-if="item.type === 'color'"
                :style="{ width: `${valueWidth}px`, height: '27px' }"
                :title="item.value"
              >
                <mapgis-ui-color-picker :color="item.value" size="small" :disableAlpha="true" :showBorder="false" />
              </div>
            </a-list-item>
          </template>
        </a-list>
        <a-table
          :dataSource="attributes.tableData.dataSource"
          :columns="attributes.tableData.columns"
          :pagination="false"
          size="small"
        />
      </template>
      <div :class="ns.e('footer')">
        <a-flex justify="space-between" gap="middle">
          <a-flex gap="middle">
            <template v-if="!showSingleFeature">
              <a-flex gap="middle">
                <mapgis-ui-icon-identity
                  title="上一条"
                  :class="ns.em('footer', 'icon')"
                  icon="mapgis-left"
                  :width="16"
                  :height="16"
                  @click="goToPrevFeature"
                />
                <mapgis-ui-icon-identity
                  title="下一条"
                  :class="ns.em('footer', 'icon')"
                  icon="mapgis-right"
                  :width="16"
                  :height="16"
                  @click="goToNextFeature"
                />
              </a-flex>
            </template>
            <mapgis-ui-icon-identity
              v-if="displayOption.showZoomIn"
              title="缩放至"
              :class="ns.em('footer', 'icon')"
              icon="mapgis-zoomin"
              :width="16"
              :height="16"
              @click="zoomIn(displayOption.graphic)"
            />
          </a-flex>
          <div
            v-if="!showSingleFeature"
            :class="ns.em('footer', 'total')"
            title="显示列表"
            @click="handleShowDisplayListChange"
          >
            <a-space>
              <mapgis-ui-icon-identity icon="mapgis-unorderedlist" :width="16" :height="16" />
              <span>{{ showCountInfo }}</span>
            </a-space>
          </div>
        </a-flex>
      </div>
    </div>
    <div v-show="isShowList" :style="showListStyle">
      <a-flex justify="space-between" gap="small">
        <a-flex gap="middle">
          <mapgis-ui-icon-identity
            title="返回"
            :class="ns.em('footer', 'icon')"
            icon="mapgis-left"
            :width="16"
            :height="16"
            @click="handleShowDisplayListChange"
          />
          <span>
            <b>{{ `要素（${displayOptions.length}）` }}</b>
          </span>
        </a-flex>
        <mapgis-ui-icon-identity
          v-if="showOpenAllAttributeTable"
          title="打开属性表"
          :class="ns.em('footer', 'icon')"
          icon="mapgis-table"
          :width="16"
          :height="16"
          @click="openAllAtrributeTable()"
        />
      </a-flex>
      <a-tree
        :class="ns.e('tree-content')"
        :tree-data="featureTreeData"
        :selectedKeys="selectFeatureKey"
        defaultExpandAll
        @select="handleFeatureSelect"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch, reactive, ref } from 'vue'
import type { PropType } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import type { DisplayOption } from './types'

const props = defineProps({
  displayOptions: {
    type: Array as PropType<DisplayOption[]>
  },
  nameWidth: {
    type: Number
  },
  valueWidth: {
    type: Number
  },
  featureTreeData: {
    type: Array
  },
  openAtrributeTable: {
    type: Function
  },
  openAllAtrributeTable: {
    type: Function
  },
  zoomIn: {
    type: Function
  },
  highlightStyleFeature: {
    type: Function
  },
  pickPopupClose: {
    type: Function
  },
  closePopup: {
    type: Function
  }
})

const ns = useNamespace('pick-popup')

// 气泡框展示列表信息索引下标
const displayIndex = ref(0)

// 气泡框展示列表信息列表显示
const isShowList = ref(false)

// 气泡框ref对象
const pickPopupContainerRef = ref(null)

// 要素列表展示页面css样式
const showListStyle = reactive({ width: '0', height: '0', overflow: 'hidden' })

// 气泡框展示信息
const displayOption = computed(() => {
  return props.displayOptions[displayIndex.value]
})

// 是否展示影像图层气泡框判断
const isShowImageLayerPopup = computed(() => {
  // 影像图层的展示信息中无graphic对象
  return !displayOption.value.graphic
})

// 气泡框属性
const attributes = computed(() => {
  const { graphic, attributes } = displayOption.value
  // 区分影像图层的属性展示
  if (graphic) {
    return Object.entries(graphic.attributes).map(([key, value]) => ({
      name: key,
      value: value
    }))
  } else {
    const data: any = {
      listData: [
        {
          name: '图像坐标',
          value: `${attributes.imageCoordinates.x}，${attributes.imageCoordinates.y}`
        },
        {
          name: '图形坐标',
          value: `${attributes.graphicCoordinates.x}，${attributes.graphicCoordinates.y}`
        },
        {
          name: 'RGB值',
          type: 'color',
          value: `rgb(${attributes.color.red}, ${attributes.color.green}, ${attributes.color.blue})`
        }
      ],

      tableData: {
        columns: [
          {
            title: '波段',
            dataIndex: 'band',
            key: 'band'
          },
          {
            title: '像元值',
            dataIndex: 'pixel',
            key: 'pixel'
          }
        ],
        dataSource: attributes.bounds.map((item, index) => {
          return {
            band: `波段${index + 1}`,
            pixel: item
          }
        })
      }
    }
    return data
  }
})

// 气泡框标题
const popupTitle = computed(() => {
  const { layer } = displayOption.value
  return layer.title
})

// 气泡框完整标题
const popupFullTitle = computed(() => {
  const { layer } = displayOption.value
  if (layer.layer) {
    return `${layer.layer.title} / ${layer.title}`
  }
  return layer.title
})

// 气泡框显示数量信息
const showCountInfo = computed(() => {
  return `第${displayIndex.value + 1}条，共${props.displayOptions.length}条`
})

// 是否展示单个要素
const showSingleFeature = computed(() => {
  return props.displayOptions.length === 1
})

// 是否显示打开全部属性表按钮
const showOpenAllAttributeTable = computed(() => {
  return props.displayOptions.some(item => item.showAttributeTable)
})

// 树节点选中信息
const selectFeatureKey = computed(() => {
  const { key } = displayOption.value
  return [key]
})

// 监听displayIndex变化，高亮要素
watch(
  () => displayIndex,
  val => {
    const displayOption = props.displayOptions[val.value]
    // 高亮要素
    props.highlightStyleFeature(displayOption)
  },
  { deep: true, immediate: true }
)

/**
 * 跳转到下一个要素
 */
function goToNextFeature() {
  const nextIndex = displayIndex.value + 1
  // 如果下一个索引超出范围，则从第一个索引开始循环
  if (nextIndex === props.displayOptions.length) {
    displayIndex.value = 0
  } else {
    displayIndex.value++
  }
}

/**
 * 跳转到上一个要素
 */
function goToPrevFeature() {
  const prevIndex = displayIndex.value - 1
  // 如果地一个索引超出范围，则从最后一个索引开始循环
  if (prevIndex < 0) {
    displayIndex.value = props.displayOptions.length - 1
  } else {
    displayIndex.value--
  }
}

/**
 * 显示要素列表变化事件
 */
function handleShowDisplayListChange() {
  isShowList.value = !isShowList.value
  if (isShowList.value) {
    const { width, height } = pickPopupContainerRef.value.getBoundingClientRect()
    showListStyle.width = width + 'px'
    showListStyle.height = height + 'px'
  }
}

/**
 * 要素属性列表选中变化事件
 */
function handleFeatureSelect(_val, event) {
  const { id, isLeaf } = event.node.dataRef
  // 只有要素子节点被选中才切换要素
  if (isLeaf) {
    isShowList.value = !isShowList.value
    // 切换展示的要素信息
    const index = props.displayOptions.findIndex(item => item.id === id)
    displayIndex.value = index
  }
}

// 气泡框关闭事件
function handlePopupClose() {
  // 关闭气泡框
  props.closePopup()
  // 清除拾取效果
  props.pickPopupClose()
}
</script>

<style scoped lang="less">
.mapgis-pick-popup {
  padding: 8px;
  font-size: 14px;
  color: var(--mapgis-color-text);
  background: var(--mapgis-color-bg-container);
  border-radius: 4px;
  position: relative;
  &__header {
    width: 100%;
    &--close {
      top: 4px;
      right: 4px;
      font-size: 16px;
      z-index: 1;
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
    &--attribute-table {
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
  }

  &__content {
    max-height: 200px;
    overflow: auto;
    margin: 8px 0 4px 0;
    &--item {
      display: block;
      padding: 0;
      margin: 0;
      font-size: 13px;
      height: 27px;
      line-height: 27px;
      white-space: nowrap;
      div {
        display: inline-block;
        padding: 0 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
  &__footer {
    &--icon {
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
    &--total {
      display: felx;
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
  }

  :deep(&__tree-content.ant-tree) {
    background: transparent;
    max-height: calc(100% - 24px);
    overflow: auto;
    margin-top: 8px;
  }

  :deep(.ant-table) {
    margin: 0;
    background: transparent;
    .ant-table-tbody > tr > td {
      padding: 3px 4px;
    }
    .ant-table-thead > tr > th {
      padding: 6px 4px;
    }
  }
}
</style>
