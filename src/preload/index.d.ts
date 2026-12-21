// 导入桌面端 API 接口类型（仅类型导入，不产生运行时开销）
import type { DesktopApi } from '../shared/contracts'

// 扩展全局类型声明，让 TypeScript 识别渲染进程中 window.api 的存在
declare global {
  interface Window {
    // 由 preload 脚本通过 contextBridge 挂载到 window 上的 API 对象
    // 类型与主进程约定的 DesktopApi 保持一致，确保调用时有完整的类型提示
    api: DesktopApi
  }
}
