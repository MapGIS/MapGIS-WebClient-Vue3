/**
 * @param {string} url
 * @returns {Boolean}
 */
export function validURL(url) {
  // 定义正则表达式
  const urlPattern = new RegExp(
    '^(https?://)' + // HTTP 或 HTTPS
      '(?:' + // 开始非捕获组
      '(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\\.)+[A-Z]{2,6}\\.?' + // 域名
      '|(?:\\d{1,3}\\.){3}\\d{1,3}' + // IP 地址
      '|localhost' + // 本地地址
      ')' + // 结束非捕获组
      '(?::\\d+)?' + // 可选端口
      '(?:/?|[/?]\\S+)$', // 可选路径
    'i' // 忽略大小写
  )
  // const reg = /^([hH][tT]{2}[pP]|[hH][tT]{2}[pP][sS]):\/\/[\S]+$/
  return urlPattern.test(url)
}
