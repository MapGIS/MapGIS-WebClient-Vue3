<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('slider')]">
      <a-date-picker
        :value="currentDate"
        :class="ns.em('slider', 'date_picker')"
        :disabled-date="disabledDate"
        :allowClear="false"
        :bordered="false"
        :format="timeFormat"
        placeholder="请选择时间节点"
        @change="onDatePickerChange"
      >
        <template #suffixIcon> </template>
      </a-date-picker>
      <span>{{ formatTimestampToDate(minSlider) }}</span>
      <a-slider
        ref="sliderRef"
        :min="minSlider"
        :max="maxSlider"
        :tip-formatter="formatTimestampToDate"
        :value="currentSlider"
        :class="ns.em('slider', 'progress')"
        @change="onSliderChange"
      >
      </a-slider>
      <span>{{ formatTimestampToDate(maxSlider) }}</span>
      <mapgis-ui-icon-identity
        :class="ns.em('slider', 'icon')"
        :icon="isPause ? 'mapgis-play-circle-fill' : 'mapgis-zanting'"
        :width="22"
        :height="22"
        @click="handlePlayPauseClick"
      >
      </mapgis-ui-icon-identity>
      <span :class="ns.em('slider', 'play_text')"> {{ isPause ? '播放' : '暂停' }}</span>
      <a-tooltip placement="topRight" trigger="click" :arrow="false">
        <template #title>
          <div :class="ns.em('slider', 'speed')">
            <a-select :value="speed" @change="handleSpeedChange">
              <a-select-option :value="0.5">0.5X</a-select-option>
              <a-select-option :value="1">1X</a-select-option>
              <a-select-option :value="2">2X</a-select-option>
              <a-select-option :value="4">4X</a-select-option>
              <a-select-option :value="8">8X</a-select-option>
            </a-select>
          </div>
        </template>
        <span :class="ns.em('slider', 'speed_text')">倍速</span>
      </a-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import dayjs from 'dayjs'

defineOptions({
  name: 'Mapgis3dCityGrowPanel'
})

const ns = useNamespace('3d-city-grow-popup')

// 定义 props
const props = defineProps({
  // 当前日期
  currentDate: {
    type: [Object, String],
    required: true
  },
  // 最小进度条值
  minSlider: {
    type: Number,
    required: true
  },
  // 最大进度条值
  maxSlider: {
    type: Number,
    required: true
  },
  // 当前进度条值
  currentSlider: {
    type: Number,
    required: true
  },
  // 是否暂停
  isPause: {
    type: Boolean,
    required: true
  },
  // 播放速度
  speed: {
    type: Number,
    required: true
  },
  // 时间格式
  timeFormat: {
    type: String,
    default: 'YYYY.MM.DD'
  }
})

// 定义 emits
const emit = defineEmits(['onTimeSliderLoad', 'datePickerChange', 'sliderChange', 'playPauseClick', 'speedChange'])

/**
 * 将时间戳转换为 YYYY.MM.DD 格式
 * @param timestamp 时间戳
 * @returns 格式化后的时间字符串
 */
function formatTimestampToDate(timestamp: number): string {
  if (!timestamp) return ''
  return dayjs(timestamp).format(props.timeFormat)
}

/**
 * 将 Date 对象转换为当天的开始时间戳（00:00:00）
 * @param date Date 对象
 * @returns 当天开始的时间戳
 */
function getDateStartTimestamp(date: Date): number {
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  return startOfDay.getTime()
}

/**
 * 禁用不在范围内的日期
 * @param current 当前选择的日期
 * @returns 是否禁用该日期
 */
function disabledDate(current: Date): boolean {
  // 确保有有效的 minSlider 和 maxSlider 值
  if (!props.minSlider || !props.maxSlider) {
    // 如果没有范围则禁用所有日期
    return true
  }

  // 只允许选择 minSlider 到 maxSlider 范围内的日期
  const currentDateStart = getDateStartTimestamp(current)

  return currentDateStart < props.minSlider || currentDateStart > props.maxSlider
}

/**
 * 日期选择器改变
 */
function onDatePickerChange(date, dateString) {
  emit('datePickerChange', date, dateString)
}

/**
 * 进度条改变
 */
function onSliderChange(value) {
  emit('sliderChange', value)
}

/**
 * 点击播放暂停按钮
 */
function handlePlayPauseClick() {
  emit('playPauseClick')
}

/**
 * 播放速度改变
 */
function handleSpeedChange(value) {
  emit('speedChange', value)
}
</script>

<style lang="less" scoped>
.mapgis-3d-city-grow-popup {
  width: 100%;
  &__slider {
    display: flex;
    align-items: center;
    font-size: 13px;
    &--date_picker {
      width: 90px;
      padding: 0;
    }
    &--progress {
      flex: 1;
      margin: 0 8px;
    }
    &--icon {
      margin-left: 16px;
      cursor: pointer;
      &:hover {
        color: var(--mapgis-color-primary);
      }
    }
    &--speed {
      :deep(.ant-select) {
        width: 100px;
      }
    }
    &--play_text {
      margin-left: 6px;
      margin-right: 16px;
    }
    &--speed_text {
      cursor: pointer;
    }
    :deep(.ant-picker .ant-picker-input > input) {
      font-size: 15px;
    }
  }
}
</style>
