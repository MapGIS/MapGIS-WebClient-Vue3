const fs = require('fs')
const path = require('path')
const os = require('os')
const inquirer = require('inquirer')
const handlebars = require('handlebars')

// 支持的命令行参数
const CLI_OPTIONS = {
  '--name': 'componentName',
  '--module': 'targetModule',
  '--dir': 'targetModuleDir',
  '-n': 'componentName',
  '-m': 'targetModule',
  '-d': 'targetModuleDir'
}

// 解析命令行参数
function parseArgs() {
  const args = process.argv.slice(2)

  // 检查是否请求帮助
  if (args.includes('--help') || args.includes('-h')) {
    printHelp()
    process.exit(0)
  }

  const result = {}

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (CLI_OPTIONS[arg] && args[i + 1] && !args[i + 1].startsWith('-')) {
      result[CLI_OPTIONS[arg]] = args[i + 1]
      i++
    }
  }

  return result
}

// 打印帮助信息
function printHelp() {
  console.log(
    `
MapGIS 组件生成器

用法:
  pnpm cc [选项]

选项:
  -n, --name <name>     组件名称（PascalCase，必填）
  -m, --module <module> 目标模块（ui/common/mapboxgl/leaflet/cesium，必填）
  -d, --dir <dir>       组件目录（kebab-case，可选）

示例:
  pnpm cc -n Button -m ui
  pnpm cc -n WebMap -m mapboxgl -d map
  pnpm cc --name SceneControl --module cesium --dir scene/control

更多信息请参考 README.md
  `.trim()
  )
}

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

const toPascalCase = str => {
  return str
    .split(/(?=[A-Z])|[\s_-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('')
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
    // 1. 获取用户输入（支持命令行参数和非交互式模式）
    const cliArgs = parseArgs()
    let answers

    // 检查是否提供了所有必要参数
    const hasRequiredArgs = cliArgs.componentName && cliArgs.targetModule

    if (hasRequiredArgs) {
      // 非交互式模式：使用命令行参数
      answers = {
        componentName: cliArgs.componentName,
        targetModule: cliArgs.targetModule,
        targetModuleDir: cliArgs.targetModuleDir || ''
      }
      console.log('📦 使用命令行参数生成组件:')
      console.log(`   组件名称: ${answers.componentName}`)
      console.log(`   目标模块: ${answers.targetModule}`)
      console.log(`   组件目录: ${answers.targetModuleDir || '(根目录)'}`)
      console.log('')
    } else {
      // 交互式模式：使用 inquirer 提问
      answers = await inquirer.prompt([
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
          message: '组件目录（kebab-case，相对组件模块components目录，如果存在多级目录时，请以/分隔，默认为空）:',
          default: ''
        }
      ])
    }

    // 2. 路径处理
    const projectRoot = path.resolve(process.cwd(), 'packages')

    const targetDir = path.resolve(projectRoot, answers.targetModule + '/components/' + answers.targetModuleDir.trim())
    const targetZhDocDir = path.resolve(
      projectRoot,
      answers.targetModule + '/docs/api/components/' + answers.targetModuleDir.trim()
    )
    const indexFilePath = path.resolve(projectRoot, answers.targetModule + '/components/index.ts')
    const componentsFilePath = path.resolve(projectRoot, answers.targetModule + '/components/components.ts')
    const targetZhDocConfigFilePath = path.resolve(
      projectRoot,
      answers.targetModule + '/docs/.vitepress/components/zh.json'
    )

    // 3. 验证占位符
    verifyIndexPlaceholders(indexFilePath)
    verifyComponentsPlaceholders(componentsFilePath)

    // 4. 生成命名变量
    const isUiComponent = answers.targetModule.toLowerCase() === 'ui'
    const isCesiumComponent = answers.targetModule.toLowerCase() === 'cesium'
    const targetModuleDirWithSeparator = answers.targetModuleDir.trim() ? answers.targetModuleDir.trim() + '/' : ''

    const templateData = {
      pascalCaseName: answers.componentName,
      camelCaseName: toCamelCase(answers.componentName),
      kebabCaseName: toKebabCase(answers.componentName),
      pascalCaseComponentIdentifier: isUiComponent ? 'Ui' : isCesiumComponent ? '3d' : '',
      kebabCaseComponentIdentifier: isUiComponent ? 'ui-' : isCesiumComponent ? '3d-' : '',
      basicExampleRelativeDocPath: getBasicExampleRelativeDocPath(
        answers.targetModuleDir.trim(),
        targetModuleDirWithSeparator,
        toKebabCase(answers.componentName)
      ),
      targetModule: answers.targetModule
    }

    // 5. 创建最终目录
    const finalComponentDir = path.join(targetDir, templateData.kebabCaseName)
    const finalZhDocDir = targetZhDocDir
    const componentDocFilePath = `${finalZhDocDir}/${templateData.kebabCaseName}.md`

    if (fs.existsSync(finalComponentDir)) {
      throw new Error(`组件目录已存在: ${path.relative(projectRoot, finalComponentDir)}`)
    }
    fs.mkdirSync(finalComponentDir, { recursive: true })

    // 创建组件文档目录
    fs.mkdirSync(finalZhDocDir, { recursive: true })

    const subDirs = ['__tests__', 'examples', 'stories', 'style']
    subDirs.forEach(dir => {
      fs.mkdirSync(`${finalComponentDir}/${dir}`, { recursive: true })
    })

    // 6. 文件模板配置
    const templates = [
      { template: '__tests__/index.spec.tsx.hbs', output: '__tests__/index.spec.tsx' },
      { template: 'docs/components.md.hbs', output: `${componentDocFilePath}`, isAbsolute: true },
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
    templates.forEach(({ template, output, isAbsolute }) => {
      const templatePath = path.join(__dirname, '../templates', template)
      const content = handlebars.compile(fs.readFileSync(templatePath, 'utf-8'))(templateData)
      if (isAbsolute) {
        fs.writeFileSync(output, content)
      } else {
        fs.writeFileSync(path.join(finalComponentDir, output), content)
      }

      console.log(`✔ 生成: ${output}`)
    })

    // 8. 输出结果
    const relativePath = path.relative(projectRoot, finalComponentDir)
    console.log(`组件生成成功！路径: ${relativePath}`)

    // 9. 更新组件导出和注册文件
    updateComponentExportFile(indexFilePath, `./${targetModuleDirWithSeparator}${templateData.kebabCaseName}`)
    updateComponentRegistryFile(
      componentsFilePath,
      answers.componentName,
      `./${targetModuleDirWithSeparator}${templateData.kebabCaseName}`
    )

    // 10. 更新组件文档
    updateComponentsDocConfigFile(
      'zh',
      targetZhDocConfigFilePath,
      answers.componentName,
      templateData.kebabCaseName,
      answers.targetModuleDir.trim()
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

function getBasicExampleRelativeDocPath(targetModuleDir, targetModuleDirWithSeparator, kebabCaseName) {
  let parentDir = ''

  if (targetModuleDir !== '') {
    parentDir = new Array(targetModuleDir.split('/').length).fill('../').join('')
  }
  return `../../../${parentDir}components/${targetModuleDirWithSeparator}${kebabCaseName}/examples/basic.vue`
}

function getTargetComponentList(lang, curComponentList, paths, curPathIndex, joinPath) {
  const subComponentList = curComponentList.find(node => {
    return node.hasOwnProperty('items') && node.base === `/api/components/${joinPath}/`
  })

  if (subComponentList) {
    if (curPathIndex === paths.length - 1) {
      return subComponentList.items
    } else {
      return getTargetComponentList(
        lang,
        subComponentList.items,
        paths,
        curPathIndex + 1,
        `${joinPath}/${paths[curPathIndex + 1]}`
      )
    }
  } else {
    // 没找到，需要创建
    curComponentList.push({
      text: toPascalCase(paths[curPathIndex]),
      collapsed: false,
      base: `/api/components/${joinPath}/`,
      items: []
    })
    if (curPathIndex === paths.length - 1) {
      return curComponentList[curComponentList.length - 1].items
    } else {
      return getTargetComponentList(
        lang,
        curComponentList[curComponentList.length - 1].items,
        paths,
        curPathIndex + 1,
        `${joinPath}/${paths[curPathIndex + 1]}`
      )
    }
  }
}

function updateComponentsDocConfigFile(lang, targetZhDocConfigFilePath, componentName, kebabCaseName, targetModuleDir) {
  // 1. 读取文件内容
  const content = fs.readFileSync(targetZhDocConfigFilePath, 'utf-8')
  const components = JSON.parse(content)
  // 存放新增组件所处的组件列表，来源于components
  let targetComponentList

  // 2. 根据targetModuleDir查找新增组件应该处于的位置
  if (targetModuleDir === '') {
    targetComponentList = components
  } else {
    const paths = targetModuleDir.split('/')
    targetComponentList = getTargetComponentList(lang, components, paths, 0, paths[0])
  }

  // 3. 写入当前组件
  targetComponentList.push({
    text: componentName,
    link: kebabCaseName
  })

  // 4. 写回更新后的文件
  fs.writeFileSync(targetZhDocConfigFilePath, JSON.stringify(components, null, 2))
}

// 执行程序
generateComponent()
