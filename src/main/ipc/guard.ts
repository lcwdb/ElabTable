// 导入 electron 类型：BrowserWindow（主窗口）和 IpcMainInvokeEvent（IPC 调用事件，仅类型导入）
import type { BrowserWindow, IpcMainInvokeEvent } from 'electron'
// 导入 path 的 resolve，用于拼接/解析绝对路径
import { resolve } from 'node:path'
// 导入 fileURLToPath，用于把 file:// URL 转成本地文件路径
import { fileURLToPath } from 'node:url'
// 导入 @electron-toolkit/utils 的 is，用于判断开发/生产环境
import { is } from '@electron-toolkit/utils'

// 主进程构建后位于 out/main，页面入口位于 out/renderer
// 计算渲染进程入口 index.html 的绝对路径
export const entryFile = resolve(__dirname, '../renderer/index.html')
// 开发环境下读取 Vite 启动的渲染进程地址；生产环境为 undefined
export const devUrl = is.dev ? process.env.ELECTRON_RENDERER_URL : undefined

// 校验给定 URL 是否可信（开发环境匹配 devUrl 源，生产环境匹配本地 index.html）
export function isTrustedEntry(url: string): boolean {
  try {
    // 将字符串解析为 URL 对象，便于取 protocol/origin 等
    const page = new URL(url)
    if (devUrl) {
      // 开发时端口可能变化，使用本次启动的实际地址
      return (
        // 开发环境只允许 http/https 协议
        (page.protocol === 'http:' || page.protocol === 'https:') &&
        // 且 origin（协议+主机+端口）必须与 devUrl 一致
        page.origin === new URL(devUrl).origin
      )
    }

    // 本地文件必须是应用自己的 index.html
    return (
      // 必须是 file: 协议
      page.protocol === 'file:' &&
      // 不能带 host（如 file://host/... 视为不可信）
      !page.host &&
      // 将 file URL 转为本地路径，并与入口文件路径比对
      resolve(fileURLToPath(page)) === entryFile
    )
  } catch {
    // URL 解析失败等异常一律视为不可信
    return false
  }
}

// 断言 IPC 调用方可信：来自主窗口、主页面、且地址可信
export function assertTrustedCaller(
  event: IpcMainInvokeEvent,
  mainWindow: BrowserWindow | null
): void {
  // 主窗口不存在或已销毁，直接抛错拒绝
  if (!mainWindow || mainWindow.isDestroyed()) throw new Error('主窗口不可用')

  // 获取主窗口的 webContents
  const contents = mainWindow.webContents
  // 发送方必须就是主窗口的 webContents，防止其他窗口调用
  if (event.sender.id !== contents.id) throw new Error('请求来自其他窗口')

  // 获取发起调用的 frame
  const frame = event.senderFrame
  // frame 必须存在，且是主页面（mainFrame），排除 iframe 等子页面
  if (!frame || frame !== contents.mainFrame) throw new Error('请求未来自主页面')
  // 校验该 frame 的 URL 是否可信
  if (!isTrustedEntry(frame.url)) throw new Error('页面地址不可信')
}
