const fs = require('fs')
const path = require('path')
const os = require('os')
const inquirer = require('inquirer')
const handlebars = require('handlebars')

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

    // 3. 生成命名变量
    const isUiComponent = answers.targetModule.toLowerCase() === 'ui'

    const templateData = {
      pascalCaseName: answers.componentName,
      camelCaseName: toCamelCase(answers.componentName),
      kebabCaseName: toKebabCase(answers.componentName),
      pascalCaseComponentIdentifier: isUiComponent ? 'Ui' : '',
      kebabCaseComponentIdentifier: isUiComponent ? 'ui-' : ''
    }

    console.log(templateData.pascalCaseComponentIdentifier)
    console.log(templateData.kebabCaseComponentIdentifier)
    // 4. 创建最终目录
    const finalComponentDir = path.join(targetDir, templateData.kebabCaseName)

    if (fs.existsSync(finalComponentDir)) {
      throw new Error(`组件目录已存在: ${path.relative(projectRoot, finalComponentDir)}`)
    }
    fs.mkdirSync(finalComponentDir, { recursive: true })

    const subDirs = ['__tests__', 'examples', 'stories', 'style']
    subDirs.forEach(dir => {
      fs.mkdirSync(`${finalComponentDir}/${dir}`, { recursive: true })
    })

    // 5. 文件模板配置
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

    // 6. 渲染模板
    templates.forEach(({ template, output }) => {
      const templatePath = path.join(__dirname, '../templates', template)
      const content = handlebars.compile(fs.readFileSync(templatePath, 'utf-8'))(templateData)
      fs.writeFileSync(path.join(finalComponentDir, output), content)
      console.log(`✔ 生成: ${output}`)
    })

    // 7. 输出结果
    const relativePath = path.relative(projectRoot, finalComponentDir)
    console.log(`组件生成成功！路径: ${relativePath}`)
  } catch (error) {
    console.error('❌ 生成失败:', error.message)
    process.exit(1)
  }
}

// 执行程序
generateComponent()
