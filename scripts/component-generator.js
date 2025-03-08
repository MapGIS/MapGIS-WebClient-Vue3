const fs = require('fs')
const path = require('path')
const os = require('os')
const inquirer = require('inquirer')
const handlebars = require('handlebars')

const PLACEHOLDER_MARKER = '🛑🛑🛑'
const INDEX_PLACEHOLDER_TEXTS = {
  EXPORT: `${PLACEHOLDER_MARKER} AUTO_EXPORT_PLACEHOLDER`
}
const COMPONENTS_PLACEHOLDER_TEXTS = {
  IMPORT: `${PLACEHOLDER_MARKER} AUTO_IMPORT_PLACEHOLDER`,
  COMPONENTS: `${PLACEHOLDER_MARKER} AUTO_COMPONENTS_PLACEHOLDER`,
  EXPORT: `${PLACEHOLDER_MARKER} AUTO_EXPORT_PLACEHOLDER`
}

// 2. 正则表达式生成器（匹配任意结尾）
const createPlaceholderRegex = text => {
  // 示例匹配：// 🛑🛑🛑 AUTO_XXX_PLACEHOLDER...（任意后续内容）
  return new RegExp(`\/\/\\s*${escapeRegExp(text)}.*`, 'i')
}

// 辅助函数：转义正则特殊字符
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const toCamelCase = str =>
  str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => (index === 0 ? word.toLowerCase() : word.toUpperCase()))
    .replace(/-/g, '')

const toKebabCase = str =>
  str
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()

async function generateComponent() {
  try {
    // 1. 获取用户输入
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'componentName',
        message: '组件名称（PascalCase）:',
        validate: input => /^[A-Z][A-Za-z0-9]*$/.test(input)
      },
      {
        type: 'input',
        name: 'targetModule',
        message: '组件模块（如ui等模块）:',
        default: 'ui',
        validate: input => !!input.trim()
      },
      {
        type: 'input',
        name: 'targetModuleDir',
        message: '组件目录（相对组件模块components目录，默认为空）:',
        default: ''
      }
    ])

    // 2. 路径处理
    const projectRoot = process.cwd()
    const targetDir = path.resolve(projectRoot, answers.targetModule + '/components/' + answers.targetModuleDir.trim())
    const indexFilePath = path.resolve(projectRoot, answers.targetModule + '/components/index.ts')
    const componentsFilePath = path.resolve(projectRoot, answers.targetModule + '/components/components.ts')

    // 3. 验证占位符
    verifyIndexPlaceholders(indexFilePath)
    verifyComponentsPlaceholders(componentsFilePath)

    // 4. 生成命名变量
    const isUiComponent = answers.targetModule.toLowerCase() === 'ui'

    const templateData = {
      pascalCaseName: answers.componentName,
      camelCaseName: toCamelCase(answers.componentName),
      kebabCaseName: toKebabCase(answers.componentName),
      pascalCaseComponentIdentifier: isUiComponent ? 'Ui' : '',
      kebabCaseComponentIdentifier: isUiComponent ? 'ui-' : ''
    }

    // 5. 创建最终目录
    const finalComponentDir = path.join(targetDir, templateData.kebabCaseName)

    if (fs.existsSync(finalComponentDir)) {
      throw new Error(`组件目录已存在: ${path.relative(projectRoot, finalComponentDir)}`)
    }
    fs.mkdirSync(finalComponentDir, { recursive: true })

    const subDirs = ['__tests__', 'examples', 'stories', 'style']
    subDirs.forEach(dir => {
      fs.mkdirSync(`${finalComponentDir}/${dir}`, { recursive: true })
    })

    // 6. 文件模板配置
    const templates = [
      { template: '__tests__/index.spec.tsx.hbs', output: '__tests__/index.spec.tsx' },
      { template: 'examples/basic.vue.hbs', output: 'examples/basic.vue' },
      { template: 'stories/component.stories.ts.hbs', output: `stories/${templateData.kebabCaseName}.stories.ts` },
      { template: 'style/index.less.hbs', output: 'style/index.less' },
      { template: 'component.vue.hbs', output: `${templateData.kebabCaseName}.vue` },
      { template: 'index.ts.hbs', output: 'index.ts' },
      { template: 'instance.ts.hbs', output: 'instance.ts' },
      { template: 'types.ts.hbs', output: 'types.ts' },
      { template: 'use-component.ts.hbs', output: `use-${templateData.kebabCaseName}.ts` }
    ]

    // 7. 渲染模板
    templates.forEach(({ template, output }) => {
      const templatePath = path.join(__dirname, '../templates', template)
      const content = handlebars.compile(fs.readFileSync(templatePath, 'utf-8'))(templateData)
      fs.writeFileSync(path.join(finalComponentDir, output), content)
      console.log(`✔ 生成: ${output}`)
    })

    // 8. 输出结果
    const relativePath = path.relative(projectRoot, finalComponentDir)
    console.log(`组件生成成功！路径: ${relativePath}`)

    // 9. 更新组件导出和注册文件
    updateComponentExportFile(indexFilePath, `./${answers.targetModuleDir.trim()}/${templateData.kebabCaseName}`)
    updateComponentRegistryFile(
      componentsFilePath,
      answers.componentName,
      `./${answers.targetModuleDir.trim()}/${templateData.kebabCaseName}`
    )
  } catch (error) {
    console.error('❌ 生成失败:', error.message)
    process.exit(1)
  }
}

function verifyIndexPlaceholders(indexFilePath) {
  const indexFileContent = fs.readFileSync(indexFilePath, 'utf-8')

  Object.keys(INDEX_PLACEHOLDER_TEXTS).forEach(key => {
    if (!createPlaceholderRegex(INDEX_PLACEHOLDER_TEXTS[key]).test(indexFileContent)) {
      throw new Error(
        `index.ts 缺少 ${INDEX_PLACEHOLDER_TEXTS[key]} 占位符\n` + `期望格式: // ${INDEX_PLACEHOLDER_TEXTS[key]}`
      )
    }
  })
}

function verifyComponentsPlaceholders(componentsFilePath) {
  const componentsFileContent = fs.readFileSync(componentsFilePath, 'utf-8')

  Object.keys(COMPONENTS_PLACEHOLDER_TEXTS).forEach(key => {
    if (!createPlaceholderRegex(COMPONENTS_PLACEHOLDER_TEXTS[key]).test(componentsFileContent)) {
      throw new Error(
        `components.ts 缺少 ${COMPONENTS_PLACEHOLDER_TEXTS[key]} 占位符\n` +
          `期望格式: // ${COMPONENTS_PLACEHOLDER_TEXTS[key]}`
      )
    }
  })
}

function formatLastComponentLine(line, lines, currentIndex) {
  const trimmed = line.trim()

  // 空行或注释行处理：向前查找最后一个有效行
  if (trimmed === '' || trimmed.startsWith('//')) {
    let lastValidIndex = currentIndex - 1
    while (lastValidIndex >= 0) {
      const prevLine = lines[lastValidIndex].trim()
      if (prevLine !== '' && !prevLine.startsWith('//')) {
        return {
          lineIndex: lastValidIndex,
          line: formatLineWithComma(lines[lastValidIndex])
        }
      }
      lastValidIndex--
    }
    return line
  }

  // 原有格式化逻辑
  return {
    lineIndex: currentIndex,
    line: formatLineWithComma(line)
  }
}

function formatLineWithComma(line) {
  const trimmed = line.trim()
  if (trimmed.endsWith(',')) return line
  if (trimmed === '' || trimmed.includes('const components: Plugin[] = [') || trimmed.includes('export {')) return line

  return `${line},`
}

function updateComponentExportFile(indexFilePath, componentRelativeDir) {
  //1. 需要插入的一处内容
  const insertions = {
    export: `export * from '${componentRelativeDir}'`
  }

  const INDEX_PLACEHOLDERS = [
    {
      regex: createPlaceholderRegex(INDEX_PLACEHOLDER_TEXTS.EXPORT),
      insertion: insertions.export
    }
  ]

  // 2. 读取index.ts文件
  let content = fs.readFileSync(indexFilePath, 'utf-8')

  // 3. 更新文件内容
  INDEX_PLACEHOLDERS.forEach(({ regex, insertion, format }) => {
    const lines = content.split('\r\n')

    for (let i = 0; i < lines.length; i++) {
      if (regex.test(lines[i])) {
        // 格式化前一行
        if (format && i > 0) {
          const lineFormated = format(lines[i - 1], lines, i - 1)
          lines[lineFormated.lineIndex] = lineFormated.line
        }
        // 插入新内容
        lines.splice(i, 0, insertion)
        content = lines.join('\r\n')
        break
      }
    }
  })

  // 4. 写回更新后的文件
  fs.writeFileSync(indexFilePath, content)
}

function updateComponentRegistryFile(componentsFilePath, componentName, componentRelativeDir) {
  //1. 需要插入的三处内容
  const insertions = {
    import: `import ${componentName} from '${componentRelativeDir}'`,
    component: `  ${componentName}`,
    export: `  ${componentName}`
  }

  const COMPONENTS_PLACEHOLDERS = [
    {
      regex: createPlaceholderRegex(COMPONENTS_PLACEHOLDER_TEXTS.IMPORT),
      insertion: insertions.import
    },
    {
      regex: createPlaceholderRegex(COMPONENTS_PLACEHOLDER_TEXTS.COMPONENTS),
      insertion: insertions.component,
      format: formatLastComponentLine
    },
    {
      regex: createPlaceholderRegex(COMPONENTS_PLACEHOLDER_TEXTS.EXPORT),
      insertion: insertions.export,
      format: formatLastComponentLine
    }
  ]

  // 2. 读取components.ts文件
  let content = fs.readFileSync(componentsFilePath, 'utf-8')

  // 3. 更新文件内容
  COMPONENTS_PLACEHOLDERS.forEach(({ regex, insertion, format }) => {
    const lines = content.split('\r\n')

    for (let i = 0; i < lines.length; i++) {
      if (regex.test(lines[i])) {
        // 格式化前一行
        if (format && i > 0) {
          const lineFormated = format(lines[i - 1], lines, i - 1)
          lines[lineFormated.lineIndex] = lineFormated.line
        }
        // 插入新内容
        lines.splice(i, 0, insertion)
        content = lines.join('\r\n')
        break
      }
    }
  })

  // 4. 写回更新后的文件
  fs.writeFileSync(componentsFilePath, content)
}

// 执行程序
generateComponent()
