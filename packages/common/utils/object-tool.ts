export function deepClone<T>(target: T, map = new WeakMap()): T {
  // 处理原始类型和函数
  if (typeof target !== 'object' || target === null) {
    return target
  }

  // 处理循环引用
  if (map.has(target)) {
    return map.get(target)
  }

  let clone: any

  // 特殊对象
  if (target instanceof Date) {
    clone = new Date(target)
  } else if (target instanceof RegExp) {
    clone = new RegExp(target.source, target.flags)
  } else if (target instanceof Map) {
    clone = new Map()
    map.set(target, clone)
    target.forEach((value, key) => {
      clone.set(deepClone(key, map), deepClone(value, map))
    })
  } else if (target instanceof Set) {
    clone = new Set()
    map.set(target, clone)
    target.forEach(value => {
      clone.add(deepClone(value, map))
    })
  } else if (Array.isArray(target)) {
    clone = []
    map.set(target, clone)
    target.forEach((item, index) => {
      clone[index] = deepClone(item, map)
    })
  } else {
    // 普通对象
    clone = Object.create(Object.getPrototypeOf(target))
    map.set(target, clone)
    for (const key in target) {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        clone[key] = deepClone((target as any)[key], map)
      }
    }
  }

  return clone
}
