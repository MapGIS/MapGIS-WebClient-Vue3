import { uuid } from '@mapgis/webclient-vue3-ui-utils'

/**
 * 属性过滤表达式类型定义
 */

// 基础表达式类型
export interface BaseExpression {
  id: string
  type: 'base'
  field?: string
  operator?: string
  value?: string | number | [number, number] // 对于BETWEEN操作符，使用元组表示范围
  valueType?: 'literal' | 'field' // 区分值是字面量还是字段引用
}

// 逻辑表达式组类型
export interface LogicalExpressionGroup {
  id: string
  type: 'group'
  operator: 'AND' | 'OR'
  expressions?: (BaseExpression | LogicalExpressionGroup)[]
  activeId?: string
}

// 复合表达式类型
export interface CompoundExpression {
  type: 'compound'
  operator: 'AND' | 'OR'
  expressions?: (BaseExpression | LogicalExpressionGroup)[]
  activeId?: string
}

/**
 * 创建基础表达式
 * @param field 字段名
 * @param operator 操作符
 * @param value 值
 * @param valueType 值类型，'literal'表示字面值，'field'表示字段引用
 * @returns 基础表达式对象
 */
export function createBaseExpression(
  field?: string,
  operator?: string,
  value?: string | number | [number, number],
  valueType: 'literal' | 'field' = 'literal'
): BaseExpression {
  return {
    id: uuid(),
    type: 'base',
    field: field ?? undefined,
    operator: operator ?? undefined,
    value: value ?? null,
    valueType: valueType ?? 'literal'
  }
}

/**
 * 创建逻辑表达式组
 * @param operator 逻辑操作符 AND 或 OR
 * @param expressions 表达式数组
 * @returns 逻辑表达式组对象
 */
export function createLogicalExpressionGroup(
  operator: 'AND' | 'OR',
  expressions: (BaseExpression | LogicalExpressionGroup)[]
): LogicalExpressionGroup {
  return {
    id: uuid(),
    type: 'group',
    operator,
    expressions,
    activeId: ''
  }
}

/**
 * 创建复合表达式
 * @param operator 逻辑操作符 AND 或 OR
 * @param expressions 表达式数组
 * @returns 复合表达式对象
 */
export function createCompoundExpression(
  operator: 'AND' | 'OR',
  expressions: (BaseExpression | LogicalExpressionGroup)[]
): CompoundExpression {
  return {
    type: 'compound',
    operator,
    expressions
  }
}

/**
 * 将基础表达式转换为SQL字符串
 * @param expression 基础表达式对象
 * @returns SQL字符串
 */
export function baseExpressionToSQL(expression: BaseExpression): string {
  const { field, operator, value, valueType } = expression

  // 处理空字段名
  if (field === null || field === '') {
    return ''
  }

  switch (operator) {
    case 'IS NULL':
    case 'IS NOT NULL':
      return `${field} ${operator}`
    case 'BETWEEN AND':
      if (Array.isArray(value) && value.length === 2 && value[0] !== null && value[1] !== null) {
        // BETWEEN 操作符不支持字段引用
        return `${field} BETWEEN ${value[0]} AND ${value[1]}`
      }
      break
    case 'NOT BETWEEN AND':
      if (Array.isArray(value) && value.length === 2 && value[0] !== null && value[1] !== null) {
        // NOT BETWEEN 操作符不支持字段引用
        return `${field} NOT BETWEEN ${value[0]} AND ${value[1]}`
      }
      break
    case "LIKE 'x%'":
      if (value !== null) {
        // LIKE 操作符不支持字段引用，始终使用字面值
        return `${field} LIKE '${value}%'`
      }
      break
    case "LIKE '%x'":
      if (value !== null) {
        // LIKE 操作符不支持字段引用，始终使用字面值
        return `${field} LIKE '%${value}'`
      }
      break
    case "LIKE '%x%'":
      if (value !== null) {
        // LIKE 操作符不支持字段引用，始终使用字面值
        return `${field} LIKE '%${value}%'`
      }
      break
    case "NOT LIKE '%x%'":
      if (value !== null) {
        // LIKE 操作符不支持字段引用，始终使用字面值
        return `${field} NOT LIKE '%${value}%'`
      }
      break
    default:
      // 要处理 null 值
      if (value !== null && operator !== null && operator !== '') {
        if (valueType === 'field') {
          // 字段引用不加引号
          return `${field} ${operator} ${value}`
        } else {
          // 字面值需要判断是否为数值类型
          if (typeof value === 'number') {
            // 数值类型不加引号
            return `${field} ${operator} ${value}`
          } else {
            // 字符串类型加引号
            return `${field} ${operator} '${value}'`
          }
        }
      }
      break
  }

  return ''
}

/**
 * 将逻辑表达式组转换为SQL字符串
 * @param expression 逻辑表达式组对象
 * @returns SQL字符串
 */
export function logicalExpressionGroupToSQL(expression: LogicalExpressionGroup): string {
  const { operator, expressions } = expression

  // 处理表达式数组为空的情况
  if (!expressions || expressions.length === 0) {
    return ''
  }

  const innerSqlExpressions = expressions
    .map(expr => {
      if (expr.type === 'base') {
        return baseExpressionToSQL(expr)
      } else {
        // 递归处理嵌套的逻辑表达式组
        return `(${logicalExpressionGroupToSQL(expr)})`
      }
    })
    .filter(sql => sql.length > 0) // 过滤掉空的SQL表达式

  // 如果没有有效的表达式，返回空字符串
  if (innerSqlExpressions.length === 0) {
    return ''
  }

  // 逻辑表达式组需要加括号
  return `(${innerSqlExpressions.join(` ${operator} `)})`
}

/**
 * 将表达式转换为SQL字符串
 * @param expression 复合表达式对象
 * @returns SQL字符串
 */
export function expressionToSQL(expression: CompoundExpression): string {
  const { operator, expressions } = expression

  // 处理表达式数组为空的情况
  if (!expressions || expressions.length === 0) {
    return ''
  }

  const sqlExpressions = expressions
    .map(op => {
      // 处理基础表达式
      if (op.type === 'base') {
        return baseExpressionToSQL(op)
      }
      // 处理逻辑表达式组
      else {
        return logicalExpressionGroupToSQL(op)
      }
    })
    .filter(sql => sql.length > 0) // 过滤掉空的SQL表达式

  return sqlExpressions.join(` ${operator} `)
}

/**
 * 解析SQL字符串为复合表达式对象
 * @param sql SQL字符串
 * @returns 复合表达式对象
 */
export function parseSQLExpression(sql: string | null | undefined): CompoundExpression {
  if (!sql || !sql.trim()) return createCompoundExpression('AND', [])

  // 移除最外层括号（如果有的话）
  const trimmedSQL = sql.trim()
  if (trimmedSQL.startsWith('(') && trimmedSQL.endsWith(')')) {
    // 确保是最外层的括号
    let parenCount = 0
    let isOutermost = true

    for (let i = 0; i < trimmedSQL.length; i++) {
      if (trimmedSQL[i] === '(') {
        parenCount++
      } else if (trimmedSQL[i] === ')') {
        parenCount--
        // 如果在最后一个字符前括号就匹配完了，说明不是最外层括号
        if (parenCount === 0 && i < trimmedSQL.length - 1) {
          isOutermost = false
          break
        }
      }
    }

    if (isOutermost) {
      return parseSQLExpression(trimmedSQL.slice(1, -1))
    }
  }

  // 查找顶层的 AND 或 OR 操作符 (大小写不敏感)
  let parenCount = 0
  const andPositions: number[] = []
  const orPositions: number[] = []

  // 辅助函数：检查指定位置是否匹配操作符（大小写不敏感）
  const checkOperator = (str: string, pos: number, operator: string): boolean => {
    if (pos < 0 || pos + operator.length > str.length) return false
    const substr = str.substring(pos, pos + operator.length).toUpperCase()
    return substr === operator.toUpperCase()
  }

  // 检查是否是单词边界
  const isWordBoundary = (str: string, pos: number): boolean => {
    if (pos < 0) return true
    if (pos >= str.length) return true
    const char = str[pos]
    return /\s/.test(char) || char === '(' || char === ')'
  }

  // 先检查是否是BETWEEN AND表达式，如果是则直接解析
  const baseExpression = parseBaseExpression(trimmedSQL)
  if (baseExpression && (baseExpression.operator === 'BETWEEN AND' || baseExpression.operator === 'NOT BETWEEN AND')) {
    // 单个基础表达式也包装成复合表达式
    return createCompoundExpression('AND', [baseExpression])
  }

  for (let i = 0; i < trimmedSQL.length; i++) {
    const char = trimmedSQL[i]

    if (char === '(') {
      parenCount++
    } else if (char === ')') {
      parenCount--
    } else if (parenCount === 0) {
      // 只有在最外层时才检查操作符
      // 确保操作符前后都是单词边界
      if (
        checkOperator(trimmedSQL, i, 'AND') &&
        isWordBoundary(trimmedSQL, i - 1) &&
        isWordBoundary(trimmedSQL, i + 3)
      ) {
        // 特殊处理：检查是否在BETWEEN ... AND ...表达式中
        // 查找前面是否有BETWEEN或NOT BETWEEN关键字
        const beforeText = trimmedSQL.substring(0, i).toUpperCase()
        const betweenMatch = beforeText.match(/\bBETWEEN\s+[^AND]+$/)
        const notBetweenMatch = beforeText.match(/\bNOT\s+BETWEEN\s+[^AND]+$/)

        // 如果不在BETWEEN表达式中，则认为是逻辑操作符
        if (!betweenMatch && !notBetweenMatch) {
          andPositions.push(i)
        }
      } else if (
        checkOperator(trimmedSQL, i, 'OR') &&
        isWordBoundary(trimmedSQL, i - 1) &&
        isWordBoundary(trimmedSQL, i + 2)
      ) {
        orPositions.push(i)
      }
    }
  }

  // 根据题目描述，在同一层级的逻辑运算符是一样的，所以我们只需要检查是否存在即可
  // 优先处理 OR（AND 优先级高于 OR）
  if (orPositions.length > 0) {
    const expressions: (BaseExpression | LogicalExpressionGroup)[] = []
    let lastIndex = 0

    // 按照位置顺序处理 OR 操作符
    for (const pos of orPositions.sort((a, b) => a - b)) {
      const exprStr = trimmedSQL.slice(lastIndex, pos).trim()
      const expr = parseSQLExpressionAsOperation(exprStr)
      if (expr) expressions.push(expr)
      lastIndex = pos + 2 // OR的长度
    }

    // 添加最后一个表达式
    const lastExprStr = trimmedSQL.slice(lastIndex).trim()
    const lastExpr = parseSQLExpressionAsOperation(lastExprStr)
    if (lastExpr) expressions.push(lastExpr)

    return createCompoundExpression('OR', expressions)
  }

  // 处理 AND
  if (andPositions.length > 0) {
    const expressions: (BaseExpression | LogicalExpressionGroup)[] = []
    let lastIndex = 0

    // 按照位置顺序处理 AND 操作符
    for (const pos of andPositions.sort((a, b) => a - b)) {
      const exprStr = trimmedSQL.slice(lastIndex, pos).trim()
      const expr = parseSQLExpressionAsOperation(exprStr)
      if (expr) expressions.push(expr)
      lastIndex = pos + 3 // AND的长度
    }

    // 添加最后一个表达式
    const lastExprStr = trimmedSQL.slice(lastIndex).trim()
    const lastExpr = parseSQLExpressionAsOperation(lastExprStr)
    if (lastExpr) expressions.push(lastExpr)

    return createCompoundExpression('AND', expressions)
  }

  // 如果没有逻辑操作符，则尝试解析基础表达式
  if (baseExpression) {
    return createCompoundExpression('AND', [baseExpression])
  }

  return createCompoundExpression('AND', [])
}

/**
 * 解析SQL字符串为操作（基础表达式或逻辑表达式组）
 * @param sql SQL字符串
 * @returns 操作对象（基础表达式或逻辑表达式组）
 */
function parseSQLExpressionAsOperation(sql: string): BaseExpression | LogicalExpressionGroup | null {
  if (!sql.trim()) return null

  // 移除最外层括号（如果有的话）
  const trimmedSQL = sql.trim()
  if (trimmedSQL.startsWith('(') && trimmedSQL.endsWith(')')) {
    // 确保是最外层的括号
    let parenCount = 0
    let isOutermost = true

    for (let i = 0; i < trimmedSQL.length; i++) {
      if (trimmedSQL[i] === '(') {
        parenCount++
      } else if (trimmedSQL[i] === ')') {
        parenCount--
        // 如果在最后一个字符前括号就匹配完了，说明不是最外层括号
        if (parenCount === 0 && i < trimmedSQL.length - 1) {
          isOutermost = false
          break
        }
      }
    }

    if (isOutermost) {
      // 括号内的表达式作为逻辑表达式组处理
      const innerExpr = parseSQLExpression(trimmedSQL.slice(1, -1))
      if (innerExpr) {
        return createLogicalExpressionGroup(innerExpr.operator, innerExpr.expressions || [])
      }
    }
  }

  // 尝试解析基础表达式
  return parseBaseExpression(trimmedSQL)
}

/**
 * 解析基础表达式
 * @param sql SQL字符串
 * @returns 基础表达式对象
 */
function parseBaseExpression(sql: string): BaseExpression | null {
  const trimmedSQL = sql.trim()

  // 处理 IS NOT NULL (大小写不敏感)
  const isNotNullMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(IS\s+NOT\s+NULL)$/i)
  if (isNotNullMatch) {
    const field = isNotNullMatch[1].trim()
    return createBaseExpression(field, 'IS NOT NULL')
  }

  // 处理 IS NULL (大小写不敏感)
  const isNullMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(IS\s+NULL)$/i)
  if (isNullMatch) {
    const field = isNullMatch[1].trim()
    return createBaseExpression(field, 'IS NULL')
  }

  // 处理 NOT BETWEEN AND (大小写不敏感)
  // 使用更精确的正则表达式来匹配 NOT BETWEEN ... AND ...
  // 限制字段名不能包含括号，避免匹配到复杂表达式
  // 确保AND后面没有其他操作符，避免匹配到复杂表达式的一部分
  const notBetweenMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(NOT\s+BETWEEN)\s+([^\s]+?)\s+(AND)\s+([^\s]+?)$/i)
  if (notBetweenMatch) {
    const field = notBetweenMatch[1].trim()
    const value1Str = notBetweenMatch[3].trim()
    const value2Str = notBetweenMatch[5].trim()
    const value1 = parseFloat(value1Str)
    const value2 = parseFloat(value2Str)
    if (!isNaN(value1) && !isNaN(value2)) {
      return createBaseExpression(field, 'NOT BETWEEN AND', [value1, value2] as [number, number])
    }
  }

  // 处理 BETWEEN AND (大小写不敏感)
  // 需要确保不是 NOT BETWEEN 的一部分
  // 限制字段名不能包含括号，避免匹配到复杂表达式
  // 确保AND后面没有其他操作符，避免匹配到复杂表达式的一部分
  const betweenMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(BETWEEN)\s+([^\s]+?)\s+(AND)\s+([^\s]+?)$/i)
  const notBetweenCheck = trimmedSQL.match(/^([^\(\)]+?)\s+(NOT\s+BETWEEN)\s+([^\s]+?)\s+(AND)\s+([^\s]+?)$/i)
  if (betweenMatch && !notBetweenCheck) {
    const field = betweenMatch[1].trim()
    const value1Str = betweenMatch[3].trim()
    const value2Str = betweenMatch[5].trim()
    const value1 = parseFloat(value1Str)
    const value2 = parseFloat(value2Str)
    if (!isNaN(value1) && !isNaN(value2)) {
      return createBaseExpression(field, 'BETWEEN AND', [value1, value2] as [number, number])
    }
  }

  // 处理小写 between ... and ... (大小写不敏感)
  const lowerBetweenMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(between)\s+([^\s]+?)\s+(and)\s+([^\s]+?)$/i)
  const lowerNotBetweenCheck = trimmedSQL.match(/^([^\(\)]+?)\s+(not\s+between)\s+([^\s]+?)\s+(and)\s+([^\s]+?)$/i)
  if (lowerBetweenMatch && !lowerNotBetweenCheck) {
    const field = lowerBetweenMatch[1].trim()
    const value1Str = lowerBetweenMatch[3].trim()
    const value2Str = lowerBetweenMatch[5].trim()
    const value1 = parseFloat(value1Str)
    const value2 = parseFloat(value2Str)
    if (!isNaN(value1) && !isNaN(value2)) {
      return createBaseExpression(field, 'BETWEEN AND', [value1, value2] as [number, number])
    }
  }

  // 处理混合大小写 not between ... and ... (大小写不敏感)
  const mixedNotBetweenMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(not\s+between)\s+([^\s]+?)\s+(and)\s+([^\s]+?)$/i)
  if (mixedNotBetweenMatch) {
    const field = mixedNotBetweenMatch[1].trim()
    const value1Str = mixedNotBetweenMatch[3].trim()
    const value2Str = mixedNotBetweenMatch[5].trim()
    const value1 = parseFloat(value1Str)
    const value2 = parseFloat(value2Str)
    if (!isNaN(value1) && !isNaN(value2)) {
      return createBaseExpression(field, 'NOT BETWEEN AND', [value1, value2] as [number, number])
    }
  }

  // 处理 NOT LIKE 操作符 (大小写不敏感)
  const notLikeMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(NOT\s+LIKE)\s+(.+)$/i)
  if (notLikeMatch) {
    const field = notLikeMatch[1].trim()
    const valuePart = notLikeMatch[3].trim()

    if (valuePart.startsWith("'%") && valuePart.endsWith("%'")) {
      // 不包含
      const value = valuePart.slice(2, -2) // 移除 '% 和 %'
      return createBaseExpression(field, "NOT LIKE '%x%'", value)
    }
  }

  // 处理 LIKE 操作符 (大小写不敏感)
  const likeMatch = trimmedSQL.match(/^([^\(\)]+?)\s+(LIKE)\s+(.+)$/i)
  // 确保不是 NOT LIKE
  const notLikeCheck = trimmedSQL.match(/^([^\(\)]+?)\s+(NOT\s+LIKE)\s+(.+)$/i)
  if (likeMatch && !notLikeCheck) {
    const field = likeMatch[1].trim()
    const valuePart = likeMatch[3].trim()

    if (valuePart.startsWith("'%") && valuePart.endsWith("%'")) {
      // 包含
      const value = valuePart.slice(2, -2) // 移除 '% 和 %'
      return createBaseExpression(field, "LIKE '%x%'", value)
    } else if (valuePart.startsWith("'") && valuePart.endsWith("%'")) {
      // 开头是
      const value = valuePart.slice(1, -2) // 移除 ' 和 %
      return createBaseExpression(field, "LIKE 'x%'", value)
    } else if (valuePart.startsWith("'%") && valuePart.endsWith("'")) {
      // 结尾是
      const value = valuePart.slice(2, -1) // 移除 '% 和 '
      return createBaseExpression(field, "LIKE '%x'", value)
    }
  }

  // 处理普通操作符 (=, <>, >, <, >=, <=, !=) (大小写不敏感)
  // 按长度排序操作符以确保正确匹配（例如先匹配<>而不是<）
  const operators = ['>=', '<=', '<>', '!=', '>', '<', '=']
  for (const op of operators) {
    // 使用正则表达式确保操作符不是其他单词的一部分
    const escapedOp = op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`^([^\\(\\)]+?)\\s+(${escapedOp})\\s+(.+)$`, 'i')
    const match = trimmedSQL.match(regex)

    if (match) {
      const field = match[1].trim()
      const rawValue = match[3].trim()

      // 判断是否带有引号，如果带有引号则为字面值，否则可能是字段引用
      const isQuoted =
        (rawValue.startsWith("'") && rawValue.endsWith("'")) || (rawValue.startsWith('"') && rawValue.endsWith('"'))

      // 移除引号（如果有的话）
      const valueWithoutQuotes = isQuoted ? rawValue.slice(1, -1) : rawValue

      // 确定值和值类型
      let finalValue
      const valueType: 'literal' | 'field' = 'literal'

      // 如果有引号，直接作为字符串处理
      if (isQuoted) {
        finalValue = valueWithoutQuotes
      } else {
        // 尝试转换为数字
        const numericValue = Number(valueWithoutQuotes)
        const isNumeric = !isNaN(numericValue)

        if (isNumeric) {
          // 数值类型
          finalValue = numericValue
        } else {
          // 非数值，作为字符串处理
          finalValue = valueWithoutQuotes
        }
      }

      // 统一不等于操作符为!=
      const normalizedOp = op === '<>' ? '!=' : op

      return createBaseExpression(field, normalizedOp, finalValue, valueType)
    }
  }

  return null
}
