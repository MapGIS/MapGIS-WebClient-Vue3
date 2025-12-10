import { ref, computed, watch, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ClassificationSettingProps, ClassificationSettingEmits } from './types'
import { uniqueId, cloneDeep, isEqual } from 'lodash-es'

export const useClassificationSetting = (
  props: ClassificationSettingProps,
  emit: SetupContext<ClassificationSettingEmits>['emit']
) => {
  const tableData = ref([])
  const cacheItems = ref([])

  const tableColumns = computed(() => {
    const columns = [
      {
        title: props.configLabel,
        dataIndex: 'config',
        align: 'center',
        width: props.configColumnWidth
      }
    ]

    // 如果只有配置不会增加其他列
    if (onlyHasConfig.value) {
    } else {
      // 显示值就显示值列
      if (props.showValue) {
        columns.push({
          title: props.valueLabel,
          dataIndex: 'value',
          align: 'center',
          width: null
        })
      }
      // 是范围值并且允许调整分类数就显示操作列或者是唯一值并且允许调整分类数也显示操作列
      if (
        (!props.uniqueValue && props.rangeItemCountEditable) ||
        (props.uniqueValue && props.uniqueItemCountEditable)
      ) {
        columns.push({
          title: '操作',
          dataIndex: 'operation',
          align: 'center',
          width: '60px'
        })
      }
    }

    return columns
  })

  const onlyHasConfig = computed(() => {
    return props.items && props.items.length > 0 && !props.items[0].config
  })

  watch(
    tableData,
    () => {
      const newItems = tableData.value.map(item => {
        if (onlyHasConfig.value) {
          return item.config
        } else {
          if (props.uniqueValue) {
            return {
              unique: item.unique,
              config: item.config
            }
          } else {
            return {
              min: item.min,
              max: item.max,
              config: item.config
            }
          }
        }
      })

      emit('update:items', newItems)
      emit('change', newItems)
    },
    {
      deep: true
    }
  )

  watch(
    () => props.items,
    () => {
      // 比较传入的items和缓存的是否相同，如果不相同才重新初始化
      if (!isEqual(props.items, cacheItems.value)) {
        initTableData()
      }
    }
  )

  onMounted(() => {
    initTableData()
  })

  /**
   * 修改选中行的最大值，后面一行的最小值同步变化
   */
  function changeMax(record, index) {
    if (index == tableData.value.length - 1) {
      tableData.value[index].max = record.max
      return
    }
    if (record.max > tableData.value[index + 1].max) {
      record.max = tableData.value[index + 1].max
    }
    if (index < tableData.value.length - 1) {
      tableData.value[index + 1].min = record.max
    }
  }

  /**
   * 获取每行的可输入最大值（就是后一行的最大值）
   */
  function getMax(index) {
    return index < tableData.value.length - 1
      ? tableData.value[index + 1].max
      : tableData.value[tableData.value.length - 1].max
  }

  /**
   * 初始化列表数据
   */
  function initTableData() {
    if (!props.items || props.items.length === 0) {
      return
    }
    tableData.value = props.items.map(item => {
      let key = uniqueId()

      if (item.config) {
        if (item.unique) {
          key = `${item.unique}`
        } else {
          key = `${item.min}-${item.max}}`
        }
      }
      return {
        key,
        ...item
      }
    })
    if (onlyHasConfig.value) {
      tableData.value = []
      props.items.forEach(item => {
        tableData.value.push({
          key: uniqueId(),
          config: item
        })
      })
    }

    // 每次初始化表格数据后都缓存一份原始的items
    cacheItems.value = cloneDeep(props.items)
  }

  /**
   * 删除
   */
  function remove(index) {
    if (props.uniqueValue) {
      _removeUniqueItem(index)
    } else {
      _removeRangeItem(index)
    }
  }

  /**
   * 添加，向下插入一行
   */
  function add(index) {
    if (props.uniqueValue) {
      _addUniqueItem(index)
    } else {
      _addRangeItem(index)
    }
  }

  /**
   * 删除，直接删除该分类
   */
  function _removeUniqueItem(index) {
    const length = tableData.value.length

    // 当为最小分类数，不允许移除
    if (length === props.minUniqueItemCount) {
      return
    }

    tableData.value.splice(index, 1)
  }

  /**
   * 删除，删除后，前一行和后一行要衔接上
   */
  function _removeRangeItem(index) {
    const length = tableData.value.length

    // 当为最小分类数，不允许移除
    if (length === props.minRangeItemCount) {
      return
    }

    // 传入的只有配置，没有范围和唯一值时
    if (onlyHasConfig.value) {
      tableData.value.splice(index, 1)
      return
    }

    if (index === 0) {
      tableData.value[index + 1].min = tableData.value[index].min
    } else if (index < length - 1) {
      tableData.value[index + 1].min = tableData.value[index].min
      tableData.value[index - 1].max = tableData.value[index + 1].min
    } else {
      tableData.value[index - 1].max = tableData.value[index].max
    }
    tableData.value.splice(index, 1)
  }
  /**
   * 添加，向下插入一行，同上一行值一样
   */
  function _addUniqueItem(index) {
    const { unique, config } = tableData.value[index]

    const node = {
      key: uniqueId(),
      config,
      unique
    }
    tableData.value.splice(index + 1, 0, node)
  }

  /**
   * 添加，向下插入一行，把该行的最大最小值的间隔一分为二
   */
  function _addRangeItem(index) {
    const { min, max, config } = tableData.value[index]
    const num = Math.ceil((max + min) / 2)
    // 如果最大值和最小值一样，则不添加
    if (num === max) {
      return
    }

    tableData.value[index].max = num
    const node = {
      key: `${num}-${max}}`,
      config,
      min: num,
      max
    }
    tableData.value.splice(index + 1, 0, node)
  }

  return { tableColumns, tableData, changeMax, getMax, remove, add }
}
