// 导入 electron 的 app（应用生命周期）和 BrowserWindow（窗口类）
import { app, BrowserWindow } from 'electron'
// 导入 path 的 join，用于拼接路径
import { join } from 'node:path'
// 导入 @electron-toolkit/utils：electronApp 设置 AppUserModelId，optimizer 优化快捷键行为
import { electronApp, optimizer } from '@electron-toolkit/utils'
// 导入应用图标资源，?asset 由 electron-vite 处理为资源路径
import icon from '../../resources/icon.png?asset'
// 导入 IPC 注册函数
import { registerIpc } from './ipc/register'
// 导入信任校验相关：开发地址、入口文件路径、URL 可信判断
import { devUrl, entryFile, isTrustedEntry } from './ipc/guard'

// 保存当前主窗口引用，关闭后清空
let mainWindow: BrowserWindow | null = null

// 创建主窗口并配置安全策略
function createWindow(): void {
  // 创建 BrowserWindow 实例
  const win = new BrowserWindow({
    // 窗口宽高
    width: 900,
    height: 670,
    // 初始不显示，等 ready-to-show 后再显示，避免白屏闪烁
    show: false,
    // 自动隐藏菜单栏
    autoHideMenuBar: true,
    // Linux 平台下设置窗口图标
    ...(process.platform === 'linux' ? { icon } : {}),
    // 渲染进程 webPreferences 安全配置
    webPreferences: {
      // 预加载脚本路径（构建后为 preload/index.cjs）
      preload: join(__dirname, '../preload/index.cjs'),
      // 开启上下文隔离，隔离预加载与页面环境
      contextIsolation: true,
      // 禁用 Node 集成，页面无法直接访问 Node API
      nodeIntegration: false,
      // 开启沙箱
      sandbox: true,
      // 启用 web 安全策略
      webSecurity: true
    }
  })

  // 记录当前主窗口引用
  mainWindow = win
  // 窗口关闭时清空引用（仅当仍是当前窗口时）
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null
  })
  // 页面首次可显示时显示窗口
  win.once('ready-to-show', () => win.show())

  // 禁止弹出新窗口，阻止页面跳转或重定向到其他来源
  const contents = win.webContents
  // 拒绝所有 window.open / target=_blank 新建窗口请求
  contents.setWindowOpenHandler(() => ({ action: 'deny' }))
  // 页面跳转前校验目标 URL，不可信则阻止
  contents.on('will-navigate', (event, url) => {
    if (!isTrustedEntry(url)) event.preventDefault()
  })
  // 页面重定向前校验目标 URL，不可信则阻止
  contents.on('will-redirect', (event, url) => {
    if (!isTrustedEntry(url)) event.preventDefault()
  })

  // 当前功能不需要摄像头、麦克风等权限
  // 权限检查一律拒绝
  contents.session.setPermissionCheckHandler(() => false)
  // 权限请求一律回调 false 拒绝
  contents.session.setPermissionRequestHandler((_contents, _permission, callback) => {
    callback(false)
  })

  // 开发环境加载 devUrl，生产环境加载本地入口文件
  if (devUrl) {
    void win.loadURL(devUrl)
  } else {
    void win.loadFile(entryFile)
  }
}

// 应用就绪后执行初始化
app.whenReady().then(() => {
  // 设置 AppUserModelId（Windows 任务栏分组用）
  electronApp.setAppUserModelId('com.electron')
  // 监听窗口创建事件，优化快捷键行为（如 F12 开发者工具）
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 只注册一次，每次收到请求时再读取当前窗口
  registerIpc(() => mainWindow)
  // 创建主窗口
  createWindow()

  // macOS 下点击 Dock 图标且无窗口时重新创建窗口
  app.on('activate', () => {
    if (!mainWindow) createWindow()
  })
})

// 所有窗口关闭后：非 macOS 平台退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
