import { computed, reactive, toRefs, ref, watch, nextTick, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import { useView, useLayers } from '@mapgis/webclient-vue3-common-hooks'
import type { AddDataListProps, AddDataListEmits, DataItem } from './types'
import { LayerType } from '@mapgis/webclient-common'

export const useAddDataList = (props: AddDataListProps, emit: SetupContext<AddDataListEmits>['emit']) => {
  // 忽略未使用的变量警告
  void emit

  // 获取视图状态和图层操作方法
  const { viewState } = useView()
  const { addService, removeLayerById, isCustomLayer } = useLayers(viewState.view)

  // 缓存数据用于取消编辑时恢复
  const cacheData = ref<DataItem[]>([])

  // 状态数据
  const state = reactive({
    // 数据列表
    dataList: props.dataList,
    // 数据类型选项
    dataTypes: props.dataTypes,
    // 分页配置
    pagination: {
      current: 1,
      showSizeChanger: true,
      size: 'small' as const,
      showTotal: (total: number, range: [number, number]) => `${range[0]}-${range[1]} of ${total}`,
      pageSizeOptions: ['5', '10', '15', '20'],
      pageSize: 10
    },
    // 搜索关键字
    searchText: '',
    // 当前搜索的列名
    searchedColumn: '',
    // 当前选中的行keys
    selectedRowKeys: [] as (string | number)[],
    // 上一次选中的行keys
    preSelectedRowKeys: [] as (string | number)[],
    // 正在编辑的当前行的key，它的作用是保持只有当前选中行是开启编辑状态，其他行的编辑按钮不可用
    editingKey: '',
    // 当前编辑项
    currentItem: null as DataItem | null,
    // 定义中文本地化配置
    tableLocale: {
      filterTitle: '筛选',
      filterConfirm: '确定',
      filterReset: '重置',
      filterEmptyText: '无筛选项',
      filterSearchPlaceholder: '在筛选项中搜索',
      selectAll: '全选当页',
      selectInvert: '反选当页',
      selectionAll: '全选所有',
      sortTitle: '排序',
      expand: '展开行',
      collapse: '关闭行',
      triggerDesc: '点击降序',
      triggerAsc: '点击升序',
      cancelSort: '取消排序'
    }
  })

  /**
   * 表格列配置
   */
  const columns = computed(() => [
    {
      title: '名称',
      width: '30%',
      dataIndex: 'title',
      sorter: (a: DataItem, b: DataItem) => a.title.localeCompare(b.title),
      ellipsis: true,
      filters: [],
      customFilterDropdown: true,
      onFilter: (value: string | number | boolean, record: DataItem) =>
        record.title.toString().toLowerCase().includes(value.toString().toLowerCase())
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: '45%',
      sorter: (a: DataItem, b: DataItem) => typeDescription(a.type).localeCompare(typeDescription(b.type)),
      ellipsis: true,
      filterSearch: true,
      filters: state.dataTypes,
      onFilter: (value: string | number | boolean, record: DataItem) => record.type.indexOf(value.toString()) === 0
    },
    {
      title: '操作',
      width: '25%',
      dataIndex: 'operation'
    }
  ])

  // 在组件挂载后，等待DOM更新完成再执行
  onMounted(() => {
    _initSelectedRowKeys()
  })

  // 监听数据列表变化
  watch(
    () => props.dataList,
    () => {
      _initSelectedRowKeys()
    },
    {
      deep: true
    }
  )

  // 监听数据类型变化
  watch(
    () => props.dataTypes,
    () => {
      state.dataTypes = props.dataTypes
    },
    {
      deep: true
    }
  )

  /**
   * 表格行选择配置
   */
  const rowSelection = computed(() => {
    return {
      columnWidth: 20,
      selectedRowKeys: state.selectedRowKeys,
      onChange: onSelectChange
    }
  })

  /**
   * 初始化已选择的行
   */
  function _initSelectedRowKeys() {
    nextTick(() => {
      if (state.dataList && state.dataList.length > 0) {
        // 初始化选中可见的图层
        const defaultSelectedRowKeys = state.dataList.filter(item => item.visible).map(item => item.id)
        onSelectChange(defaultSelectedRowKeys)
      }
    })
  }

  /**
   * 处理表格行选中状态改变
   * @param selectedRowKeys 当前选中的行keys
   */
  function onSelectChange(selectedRowKeys: (string | number)[]) {
    state.selectedRowKeys = selectedRowKeys
    let newChecked: (string | number)[] = []
    let newUnChecked: (string | number)[] = []

    // 区分哪些是新选中的，哪些是新取消选中的
    if (state.preSelectedRowKeys.length === 0) {
      newChecked = state.selectedRowKeys
    } else if (state.selectedRowKeys.length === 0) {
      newUnChecked = state.preSelectedRowKeys
    } else {
      newChecked = state.selectedRowKeys.filter(key => !state.preSelectedRowKeys.includes(key))
      newUnChecked = state.preSelectedRowKeys.filter(key => !state.selectedRowKeys.includes(key))
    }

    // 根据选中状态添加或移除图层
    for (let i = 0; i < state.dataList.length; i++) {
      const dataItem = state.dataList[i]
      if (newChecked.some(item => item === dataItem.id)) {
        dataItem.visible = true
        addLayer(dataItem)
      }
      if (newUnChecked.some(item => item === dataItem.id)) {
        dataItem.visible = false
        removeLayer(dataItem)
      }
    }

    state.preSelectedRowKeys = [...state.selectedRowKeys]
  }

  /**
   * 处理表格分页、排序、筛选变化
   * @param pagination 分页信息
   */
  function onTableChange(pagination) {
    state.pagination = { ...pagination }
  }

  /**
   * 添加图层到地图视图
   * @param dataItem 数据项
   */
  function addLayer(dataItem: DataItem) {
    let { type } = dataItem
    if (['TIF', 'SHP', '6X'].includes(type)) {
      type = LayerType.IGSFeature
    }
    const isCustom = isCustomLayer(type)
    if (!isCustom) {
      addService({ ...dataItem })
    } else {
      // 自定义图层由组件外部自行处理
      emit('addCustomLayer', dataItem)
    }
  }

  /**
   * 从地图视图中移除图层
   * @param dataItem 数据项
   */
  function removeLayer(dataItem: DataItem) {
    let { type } = dataItem
    if (['TIF', 'SHP', '6X'].includes(type)) {
      type = LayerType.IGSFeature
    }
    const isCustom = isCustomLayer(type)
    if (!isCustom) {
      removeLayerById(dataItem.id)
    } else {
      // 自定义图层由组件外部自行处理
      emit('removeCustomLayer', dataItem)
    }
  }

  /**
   * 处理搜索操作
   * @param selectedKeys 选中的搜索关键词
   * @param confirm 确认搜索回调
   * @param dataIndex 搜索的列名
   */
  function onSearch(selectedKeys: (string | number)[], confirm: () => void, dataIndex: string) {
    confirm()
    state.searchText = selectedKeys[0]?.toString() || ''
    state.searchedColumn = dataIndex
  }

  /**
   * 重置搜索条件
   * @param clearFilters 清除过滤器回调
   */
  function onSearchReset(clearFilters: () => void) {
    clearFilters()
    state.searchText = ''
  }

  /**
   * 处理数据变更
   * @param value 新值
   * @param recordId 编辑项的id
   * @param column 变更的列名
   */
  function handleChangeData(value: string, recordId: string, column: keyof DataItem) {
    const targetItem = state.dataList.find(item => item.id === recordId)
    if (targetItem) {
      // 类型安全处理
      targetItem[column] = value as never
    }
  }

  /**
   * 删除数据项
   * @param dataItem 要删除的数据项
   */
  function onDeleteData(dataItem: DataItem) {
    const isSelected = state.selectedRowKeys.includes(dataItem.id)
    if (isSelected) {
      // 需要从文档中移除
      removeLayer(dataItem)
    }

    state.editingKey = ''
    const index = state.dataList.findIndex(item => item.id === dataItem.id)

    if (index >= 0) {
      state.dataList.splice(index, 1)
    }
  }

  /**
   * 获取类型描述文本
   * @param text 类型标识
   * @returns 类型描述
   */
  function typeDescription(text: string): string {
    const type = state.dataTypes.find(item => item.value === text)
    return type ? type.text : ''
  }

  /**
   * 验证保存前的数据有效性
   * @returns 是否验证通过
   */
  function checkSave(): boolean {
    // TODO: 添加保存前的验证逻辑
    return true
  }

  /**
   * 保存编辑的数据
   * @param recordId 编辑项的id
   */
  function handleSaveData(recordId: string) {
    const isValid = checkSave()
    if (!isValid) return

    state.editingKey = ''

    const targetItem = state.dataList.find(item => item.id === recordId)
    if (targetItem) {
      targetItem.editable = false
      // 如果需要更新图层，可以在这里处理
      if (state.currentItem && state.currentItem.id !== targetItem.id && targetItem.visible) {
        removeLayer(state.currentItem)
        addLayer(targetItem)
      }
    }

    // 更新缓存数据
    cacheData.value = JSON.parse(JSON.stringify(state.dataList))
  }

  /**
   * 取消编辑并恢复原数据
   * @param recordId 编辑项的id
   */
  function handleCancelEdit(recordId: string) {
    // 清空正在编辑的值，表明没有行正在参与编辑，使所有行的编辑状态恢复正常
    state.editingKey = ''

    // 恢复数据
    const cachedItem = cacheData.value.find(item => item.id === recordId)
    const currentItem = state.dataList.find(item => item.id === recordId)

    if (cachedItem && currentItem) {
      currentItem.editable = false
      currentItem.title = cachedItem.title
      currentItem.url = cachedItem.url
      // 可以根据需要恢复其他字段
    }
  }

  /**
   * 开始编辑数据项
   * @param recordId 编辑项的id
   */
  function handleEditData(recordId: string) {
    // 保存当前数据状态用于取消时恢复
    cacheData.value = JSON.parse(JSON.stringify(state.dataList))

    // 设置当前编辑项
    const targetItem = state.dataList.find(item => item.id === recordId)
    if (targetItem) {
      targetItem.editable = true
      if (targetItem.visible) {
        // 已选中的数据才需要保存
        state.currentItem = JSON.parse(JSON.stringify(targetItem))
      }
    }

    state.editingKey = recordId
  }

  function getDataList() {
    return state.dataList
  }

  return {
    ...toRefs(state),
    columns,
    rowSelection,
    onTableChange,
    onSearch,
    onSearchReset,
    handleChangeData,
    onDeleteData,
    typeDescription,
    handleSaveData,
    handleCancelEdit,
    handleEditData,
    getDataList
  }
}
