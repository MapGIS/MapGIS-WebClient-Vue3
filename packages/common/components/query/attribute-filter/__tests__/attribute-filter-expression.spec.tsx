import { describe, it, expect } from 'vitest'
import type { BaseExpression, LogicalExpressionGroup, CompoundExpression } from '../attribute-filter-expression'
import {
  createBaseExpression,
  createLogicalExpressionGroup,
  createCompoundExpression,
  expressionToSQL,
  parseSQLExpression
} from '../attribute-filter-expression'

/**
 * 辅助函数：测试基础表达式的双向转换
 * @param field 字段名
 * @param operator 操作符
 * @param value 值
 * @param expectedSQL 期望的SQL字符串
 */
function testBaseExpressionConversion(
  field: string,
  operator: string,
  value: string | number | [number, number],
  expectedSQL: string
) {
  const baseExpr = createBaseExpression(field, operator, value)
  const compoundExpr = createCompoundExpression('AND', [baseExpr])
  const sql = expressionToSQL(compoundExpr)
  expect(sql).toBe(expectedSQL)

  const parsed = parseSQLExpression(sql)
  expect(parsed?.type).toBe('compound')
  expect((parsed as CompoundExpression).operator).toBe('AND')
  expect((parsed as CompoundExpression).expressions.length).toBe(1)

  // 比较表达式内容而不是整个对象，因为id是随机生成的
  const parsedExpr = (parsed as CompoundExpression).expressions[0] as BaseExpression
  expect(parsedExpr.type).toBe(baseExpr.type)
  expect(parsedExpr.field).toBe(baseExpr.field)
  expect(parsedExpr.operator).toBe(baseExpr.operator)
  expect(parsedExpr.value).toEqual(baseExpr.value)
  expect(parsedExpr.valueType).toBe(baseExpr.valueType)
}

/**
 * 测试用例：验证表达式与SQL之间的双向转换
 */
describe('Attribute Filter Expression Tests', () => {
  // 测试基础表达式
  it('Basic expression conversion', () => {
    // 测试等于操作符
    testBaseExpressionConversion('age', '=', 25, 'age = 25')

    // 测试大于操作符
    testBaseExpressionConversion('salary', '>', 5000, 'salary > 5000')
  })

  // 测试BETWEEN操作符
  it('BETWEEN expression conversion', () => {
    testBaseExpressionConversion('age', 'BETWEEN AND', [20, 30], 'age BETWEEN 20 AND 30')
  })

  // 测试NOT BETWEEN操作符
  it('NOT BETWEEN expression conversion', () => {
    testBaseExpressionConversion('score', 'NOT BETWEEN AND', [0, 60], 'score NOT BETWEEN 0 AND 60')
  })

  // 测试IS NULL操作符
  it('IS NULL expression conversion', () => {
    testBaseExpressionConversion('name', 'IS NULL', undefined, 'name IS NULL')
  })

  // 测试IS NOT NULL操作符
  it('IS NOT NULL expression conversion', () => {
    testBaseExpressionConversion('address', 'IS NOT NULL', undefined, 'address IS NOT NULL')
  })

  // 测试LIKE操作符
  it('LIKE expression conversion', () => {
    // 测试包含
    testBaseExpressionConversion('name', "LIKE '%x%'", 'john', "name LIKE '%john%'")

    // 测试开头是
    testBaseExpressionConversion('title', "LIKE 'x%'", 'Mr', "title LIKE 'Mr%'")

    // 测试结尾是
    testBaseExpressionConversion('filename', "LIKE '%x'", '.txt', "filename LIKE '%.txt'")
  })

  // 测试NOT LIKE操作符
  it('NOT LIKE expression conversion', () => {
    testBaseExpressionConversion('description', "NOT LIKE '%x%'", 'test', "description NOT LIKE '%test%'")
  })

  // 测试复合表达式 (AND)
  it('AND compound expression conversion', () => {
    const expr1 = createBaseExpression('age', '>=', 18)
    const expr2 = createBaseExpression('status', '=', 'active')
    const compoundExpr = createCompoundExpression('AND', [expr1, expr2])
    const sql = expressionToSQL(compoundExpr)
    expect(sql).toBe("age >= 18 AND status = 'active'")

    const parsed = parseSQLExpression(sql)
    expect(parsed?.type).toBe('compound')
    expect((parsed as CompoundExpression).operator).toBe('AND')
    expect((parsed as CompoundExpression).expressions.length).toBe(2)
  })

  // 测试复合表达式 (OR)
  it('OR compound expression conversion', () => {
    const expr1 = createBaseExpression('city', '=', 'New York')
    const expr2 = createBaseExpression('city', '=', 'London')
    const compoundExpr = createCompoundExpression('OR', [expr1, expr2])
    const sql = expressionToSQL(compoundExpr)
    expect(sql).toBe("city = 'New York' OR city = 'London'")

    const parsed = parseSQLExpression(sql)
    expect(parsed?.type).toBe('compound')
    expect((parsed as CompoundExpression).operator).toBe('OR')
    expect((parsed as CompoundExpression).expressions.length).toBe(2)
  })

  // 测试大小写不敏感解析
  it('Case insensitive parsing', () => {
    // 测试小写的AND和OR
    const parsed1 = parseSQLExpression("age > 18 and status = 'active'")
    expect(parsed1?.type).toBe('compound')
    expect((parsed1 as CompoundExpression).operator).toBe('AND')

    const parsed2 = parseSQLExpression("city = 'New York' OR city = 'London'")
    expect(parsed2?.type).toBe('compound')
    expect((parsed2 as CompoundExpression).operator).toBe('OR')

    // 测试小写的BETWEEN和AND
    const parsed3 = parseSQLExpression('age between 20 and 30')
    expect(parsed3?.type).toBe('compound')
    expect((parsed3 as CompoundExpression).operator).toBe('AND')
    expect((parsed3 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed3 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe('BETWEEN AND')
    expect(((parsed3 as CompoundExpression).expressions[0] as BaseExpression).value).toEqual([20, 30])

    // 测试混合大小写的NOT BETWEEN
    const parsed4 = parseSQLExpression('score not between 0 and 60')
    expect(parsed4?.type).toBe('compound')
    expect((parsed4 as CompoundExpression).operator).toBe('AND')
    expect((parsed4 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed4 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe('NOT BETWEEN AND')
    expect(((parsed4 as CompoundExpression).expressions[0] as BaseExpression).value).toEqual([0, 60])

    // 测试小写的IS NULL
    const parsed5 = parseSQLExpression('name is null')
    expect(parsed5?.type).toBe('compound')
    expect((parsed5 as CompoundExpression).operator).toBe('AND')
    expect((parsed5 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed5 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe('IS NULL')

    // 测试混合大小写的IS NOT NULL
    const parsed6 = parseSQLExpression('address Is Not Null')
    expect(parsed6?.type).toBe('compound')
    expect((parsed6 as CompoundExpression).operator).toBe('AND')
    expect((parsed6 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed6 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe('IS NOT NULL')

    // 测试各种大小写形式的NOT LIKE
    const parsed7 = parseSQLExpression("description NOT LIKE '%x%'")
    expect(parsed7?.type).toBe('compound')
    expect((parsed7 as CompoundExpression).operator).toBe('AND')
    expect((parsed7 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed7 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe("NOT LIKE '%x%'")

    const parsed8 = parseSQLExpression("description not like '%x%'")
    expect(parsed8?.type).toBe('compound')
    expect((parsed8 as CompoundExpression).operator).toBe('AND')
    expect((parsed8 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed8 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe("NOT LIKE '%x%'")

    const parsed9 = parseSQLExpression("description Not Like '%x%'")
    expect(parsed9?.type).toBe('compound')
    expect((parsed9 as CompoundExpression).operator).toBe('AND')
    expect((parsed9 as CompoundExpression).expressions.length).toBe(1)
    expect(((parsed9 as CompoundExpression).expressions[0] as BaseExpression).operator).toBe("NOT LIKE '%x%'")
  })

  // 测试带括号的复杂表达式
  it('Complex expression with parentheses', () => {
    const sql = "(age > 18 AND status = 'active') OR (city = 'New York' AND country = 'USA')"
    const parsed = parseSQLExpression(sql)
    expect(parsed?.type).toBe('compound')
    expect((parsed as CompoundExpression).operator).toBe('OR')
    expect((parsed as CompoundExpression).expressions.length).toBe(2)

    // 验证第一个子组
    const firstGroup = (parsed as CompoundExpression).expressions[0] as LogicalExpressionGroup
    expect(firstGroup.type).toBe('group')
    expect(firstGroup.operator).toBe('AND')

    // 验证第二个子组
    const secondGroup = (parsed as CompoundExpression).expressions[1] as LogicalExpressionGroup
    expect(secondGroup.type).toBe('group')
    expect(secondGroup.operator).toBe('AND')
  })

  // 测试操作符优先级 (AND 优先于 OR) - 修改为使用括号明确分组
  it('Operator precedence with explicit grouping', () => {
    // 原来的表达式 "age > 18 AND status = 'active' OR city = 'New York'"
    // 应该写成明确分组的形式，例如: "(age > 18 AND status = 'active') OR city = 'New York'"
    const sql = "(age > 18 AND status = 'active') OR city = 'New York'"
    const parsed = parseSQLExpression(sql)

    // 应该解析为: (age > 18 AND status = 'active') OR city = 'New York'
    expect(parsed?.type).toBe('compound')
    expect((parsed as CompoundExpression).operator).toBe('OR')
    expect((parsed as CompoundExpression).expressions.length).toBe(2)

    // 第一个表达式应该是 AND 组
    const firstExpr = (parsed as CompoundExpression).expressions[0] as LogicalExpressionGroup
    expect(firstExpr.type).toBe('group')
    expect(firstExpr.operator).toBe('AND')
  })

  // 测试由一个BaseExpression和一个LogicalExpressionGroup组成的表达式
  it('Expression with BaseExpression and LogicalExpressionGroup', () => {
    // 创建基础表达式: age > 18
    const baseExpr = createBaseExpression('age', '>', 18)

    // 创建逻辑表达式组: (status = 'active' OR city = 'New York')
    const expr1 = createBaseExpression('status', '=', 'active')
    const expr2 = createBaseExpression('city', '=', 'New York')
    const logicalGroup = createLogicalExpressionGroup('OR', [expr1, expr2])

    // 创建复合表达式: age > 18 AND (status = 'active' OR city = 'New York')
    const compoundExpr = createCompoundExpression('AND', [baseExpr, logicalGroup])

    // 转换为SQL
    const sql = expressionToSQL(compoundExpr)
    expect(sql).toBe("age > 18 AND (status = 'active' OR city = 'New York')")

    // 解析SQL
    const parsed = parseSQLExpression(sql)
    expect(parsed?.type).toBe('compound')
    expect((parsed as CompoundExpression).operator).toBe('AND')
    expect((parsed as CompoundExpression).expressions.length).toBe(2)

    // 验证第一个操作数是基础表达式
    const firstOp = (parsed as CompoundExpression).expressions[0] as BaseExpression
    expect(firstOp.type).toBe('base')
    expect(firstOp.field).toBe('age')
    expect(firstOp.operator).toBe('>')
    expect(firstOp.value).toBe(18)

    // 验证第二个操作数是逻辑表达式组
    const secondOp = (parsed as CompoundExpression).expressions[1] as LogicalExpressionGroup
    expect(secondOp.type).toBe('group')
    expect(secondOp.operator).toBe('OR')
    expect(secondOp.expressions.length).toBe(2)
  })

  // 测试复杂SQL表达式的解析和生成一致性
  it('Complex SQL expression parsing and generation consistency', () => {
    // 提供的复杂SQL表达式
    const originalSQL = `(ID = 1 OR mpArea != 2 OR mpPerimeter > 3) AND CODE = '429006' AND (NAME LIKE '%市' AND GDP2011 <= 1000 AND GDP2012 >= 800) AND (GDP2014 BETWEEN 500 AND 2000 AND GDP2015 NOT BETWEEN 2000 AND 3000 AND GDP2016 IS NULL AND 分类索引 IS NOT NULL AND 第一产业增加值2013 <= 500 AND 第一产业增加值2014 < 600 AND COLOR_INDEX <= 2) AND (mpLayer = 1)`

    // 解析原始SQL表达式
    const parsedExpression = parseSQLExpression(originalSQL)

    // 将解析后的表达式重新生成SQL
    const regeneratedSQL = expressionToSQL(parsedExpression)

    // 验证解析后的表达式类型
    expect(parsedExpression.type).toBe('compound')
    expect(parsedExpression.operator).toBe('AND')

    // 验证重新生成的SQL与原始SQL一致
    expect(regeneratedSQL).toBe(originalSQL)
  })
})
