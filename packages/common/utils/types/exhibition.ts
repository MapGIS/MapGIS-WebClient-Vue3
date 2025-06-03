export interface IExhibition {
  // 唯一标识
  id?: string
  // 名称
  name: string
  // 描述
  description?: string
  // 其他属性
  [key: string]: any
}

export interface IAttributeTableOption {
  // 唯一标识
  id?: string
  // 名称
  name: string
  // 图层类型
  type: string
  // 图层服务地址
  url: string
  // 其他属性
  [key: string]: any
  queryOption: {
    // 图层id
    layerId?: string
    // 图层gdbp地址
    gdbp?: string
    // 查询成功回调函数，若使用Promise方式则不必填写
    success?: Function
    // 查询失败回调函数，若使用Promise方式则不必填写
    failure?: Function
    // 要素查询几何条件
    geometry?: any
    // 要素查询where条件
    where?: string
    // 输出属性字段，可为*表示所有，多个用英文逗号分隔
    outFields?: string
    // 过滤id，多个用英文逗号分隔(参数优先级很高，可能导致其它筛选条件失效)
    objectIds?: string
    // 仅igs2.0支持，几何缓冲的距离，geometry为point、line时有效（若数据源为大数据PG数据，且geometryType为line或者point时为必填数据）
    distance?: number
    // 返回要素几何信息中坐标xy的精度
    geometryPrecision?: number
    // 仅1.0支持,rule={"CompareRectOnly":false,"MustInside":false,"Intersect":true},查询规则参数，JSON格式，CompareRectOnly为是否仅仅比较查询对象的外包络矩形框，MustInside为查询对象是否必须完全包含在输入的空间范围内，Intersect为是否与查询对象相交
    rule?: object
    // 仅1.0支持,是否升序排列,格式:true/false
    isAsc?: boolean
    // 仅igs2.0支持，几何条件的空间判定规则，Intersects(相交)、EnvelopeIntersects(外包矩形相交)、Contains(包含)、Disjoint(相离)
    spatialRel?: any
    // 排序字段,格式: fieldName [ASC|DESC]
    orderByFields?: string
    // igs2.0 分组统计的字段信息,格式为field1,field2;igs1.0 进行分组的字段以计算统计信息，示例：[{"LayerIndex": 0,"GroupFieldName": "NAME"}]
    groupByFieldsForStatistics?: string | Array<object>
    // 分页参数：结果返回条数，默认20
    resultRecordCount?: number
    // 分页参数：跳过条数
    resultOffset?: number
    // 计算一个或多个基于字段的统计信息结构,统计类型包括:FUNCTION_MAX/FUNCTION_MIN/FUNCTION_SUM/FUNCTION_AVG/FUNCTION_COUNT/FUNCTION_MAX_OID，示例："[{"statisticType": "FUNCTION_SUM","onStatisticField": "field1","outStatisticFieldName":"fieldName1"}]"
    outStatistics?: Array<any>
    // 是否返回几何，默认为true
    returnGeometry?: boolean
    // 是否返回属性，默认为true
    returnAttribute?: boolean
    // 是否返回图形参数信息，默认为false
    returnStyle?: boolean
    // 仅igs2.0支持，是否只返回id，默认为false
    returnIdsOnly?: boolean
    // 仅igs2.0支持，是否只返回条数，默认为false
    returnCountOnly?: boolean
    // 仅igs2.0支持，是否只返回范围，默认为false
    returnExtentOnly?: boolean
    // 是否返回Z轴，默认为false
    returnZ?: boolean
    // 输入几何空间参照系，支持MapGIS参照系名称、EPSG格式参考系、WKT格式参考系，具体请参考IGS的API文档
    inSrs?: string
    // 输出几何空间参照系，支持MapGIS参照系名称、EPSG格式参考系，WKT格式参考系，具体请参考IGS的API文档
    outSrs?: string
    // 其他属性
    [key: string]: any
  }
}

export interface IAttributeTableExhibition extends IExhibition {
  // 选项
  option: IAttributeTableOption
}

export interface IAttributeTableListExhibition extends IExhibition {
  // 激活的展示项id
  activeOptionId?: string
  // 选项
  options: IAttributeTableOption[]
}
