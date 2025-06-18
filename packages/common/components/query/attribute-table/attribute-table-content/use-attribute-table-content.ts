import { computed, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableContentProps, AttributeTableContentEmits } from '../types'

export const useAttributeTableContent = (
  props: AttributeTableContentProps,
  emit: SetupContext<AttributeTableContentEmits>['emit']
) => {
  void props
  void emit

  const state = reactive({
    // 属性表展示的列
    columns: props.columns as any,
    // 属性表数据
    attributeTableData: [],
    // 属性表rowKey
    rowKey: props.rowKey,
    // 表格展示的列
    attributeTableColumns: [],
    // 勾选的项
    selectedRowKeys: []
  })

  watch(
    () => props.columns,
    columns => {
      state.columns = columns
    }
  )

  watch(
    () => props.attributeTableData as any,
    attributeTableData => {
      if (attributeTableData) {
        state.attributeTableData = attributeTableData.map(feature => {
          return { ...feature.attributes, featureId: feature.id }
        })
      } else {
        state.attributeTableData = []
      }
    }
  )

  watch(
    () => props.rowKey,
    rowKey => {
      state.rowKey = rowKey
    }
  )

  // 计算表格宽度，超出表格宽度才有滚动条
  const scrollX = computed(() => {
    let columsWidth = 0
    const normalColumnWidth = 180
    state.attributeTableColumns.forEach(column => {
      // 此处处理百分比宽度有问题
      if (['string', 'number'].includes(typeof column.width)) {
        columsWidth += Number.parseFloat(column.width)
      } else {
        columsWidth += normalColumnWidth
      }
    })
    return columsWidth
  })

  watch(() => state.columns, _attributeTableColumnsChange, { deep: true, immediate: true })

  /**
   * 属性表展示的列属性变化事件
   */
  function _attributeTableColumnsChange() {
    // 处理列的显示隐藏
    const showColumns = state.columns.filter(column => column.visible)
    // 处理列的左右固定
    const showLeftColumns = showColumns
      .filter(column => column.fixed === 'left')
      .sort((c1, c2) => c2.fixedIndex - c1.fixedIndex)
    const showRightColumns = showColumns
      .filter(column => column.fixed === 'right')
      .sort((c1, c2) => c1.fixedIndex - c2.fixedIndex)
    const showNormalColumns = showColumns.filter(column => !column.fixed)
    state.attributeTableColumns = [...showLeftColumns, ...showNormalColumns, ...showRightColumns]
  }

  /**
   * 勾选/取消勾线某一行或多行事件
   * @param selectedRowKeys 选中的rowKeys数组
   * @param selectedRows  选中的行
   */
  function handleOnSelectChange(selectedRowKeys, selectedRows) {
    const { attributeTableData } = props as any
    const currentSelectedRows = selectedRows.map(row =>
      attributeTableData.find(feature => feature.id === row.featureId)
    )
    state.selectedRowKeys = selectedRowKeys
    emit('select-rows-change', selectedRowKeys, currentSelectedRows)
  }

  /**
   * 表格行单击事件
   * @param row 当前单击的行信息
   */
  function handleRowOnClick(row) {
    const { attributeTableData } = props as any
    const currentClickRow = attributeTableData.find(feature => feature.id === row.featureId)
    emit('row-click', currentClickRow)
  }

  /**
   * 表格行双击事件
   * @param row 当前双击的行信息
   */
  function handleRowOnDbClick(row) {
    const { attributeTableData } = props as any
    const currentDbClickRow = attributeTableData.find(feature => feature.id === row.featureId)
    emit('row-dbclick', currentDbClickRow)
  }

  /**
   * 清除表格勾选的行
   */
  function clearSelectRowKeys() {
    state.selectedRowKeys = []
    emit('select-rows-change', [], [])
  }

  return { ...toRefs(state), scrollX, handleOnSelectChange, handleRowOnClick, handleRowOnDbClick, clearSelectRowKeys }
}
