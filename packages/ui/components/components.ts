import type { App, Plugin } from 'vue'

import ThemeProvider from './theme-provider'

import Aaa from './aaa'
import Bbb from './bbb'
import Lll from './ccc/lll'
import Mmm from './ccc/mmm'
import Ddd from './ddd'
import Ppp from './ddd/ppp'
import Uuu from './ddd/qqq/uuu'
import Vvv from './ddd/qqq/vvv'

// general
import Iconfont from './general/iconfont'
import IconIdentity from './general/icon-identity'

// layout
import Div from './layout/div'
import RowFlex from './layout/row-flex'
import SettingFooter from './layout/setting-footer'

// data entry
import ClassificationSetting from './data-entry/classification-setting'
import ColorCheckbox from './data-entry/color-checkbox'
import ColorsSetting from './data-entry/colors-setting'
import ColorPicker from './data-entry/color-picker'
import ColorPickPanel from './data-entry/color-pick-panel'
import ExportFileModal from './data-entry/export-file-modal'
import ImgCheckbox from './data-entry/img-checkbox'
import InputNumberPanel from './data-entry/input-number-panel'
import SettingForm from './data-entry/setting-form'
import SwitchPanel from './data-entry/switch-panel'
import TabPanel from './data-entry/tab-panel'

// data display
import CollapseButton from './data-display/collapse-button'
import CommandCard from './data-display/command-card'
import GroupTab from './data-display/group-tab'
import Mask from './data-display/mask'
import Placement from './data-display/placement'
import Toolbar from './data-display/toolbar'
import Window from './data-display/window'

// 🛑🛑🛑 AUTO_IMPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [
  ThemeProvider,
  Aaa,
  Bbb,
  Lll,
  Mmm,
  Ddd,
  Ppp,
  Uuu,
  Vvv,
  // general
  Iconfont,
  IconIdentity,
  //layout
  Div,
  RowFlex,
  SettingFooter,
  // data entry
  ClassificationSetting,
  ColorCheckbox,
  ColorsSetting,
  ColorPicker,
  ColorPickPanel,
  ExportFileModal,
  ImgCheckbox,
  InputNumberPanel,
  SettingForm,
  SwitchPanel,
  TabPanel,
  // data display
  CollapseButton,
  CommandCard,
  GroupTab,
  Mask,
  Placement,
  Toolbar,
  Window
  // 🛑🛑🛑 AUTO_COMPONENTS_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
]

const install = (app: App, options = {}) => {
  if (app[INSTALLED_KEY]) return
  app[INSTALLED_KEY] = true

  components.forEach(component => {
    app.use(component, options)
  })
}

if (typeof window !== 'undefined' && (window as any).Vue) {
  ;(window as any).MapGISUIComponents = install
}

export {
  ThemeProvider,
  Aaa,
  Bbb,
  Lll,
  Mmm,
  Ddd,
  Ppp,
  Uuu,
  Vvv,
  // general
  Iconfont,
  IconIdentity,
  //layout
  Div,
  RowFlex,
  SettingFooter,
  // data entry
  ClassificationSetting,
  ColorCheckbox,
  ColorsSetting,
  ColorPicker,
  ColorPickPanel,
  ExportFileModal,
  ImgCheckbox,
  InputNumberPanel,
  SettingForm,
  SwitchPanel,
  TabPanel,
  // data display
  CollapseButton,
  CommandCard,
  GroupTab,
  Mask,
  Placement,
  Toolbar,
  Window
  // 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
  // prettier-ignore
}

export default {
  install
}
