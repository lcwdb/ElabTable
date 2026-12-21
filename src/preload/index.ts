// 从 electron 导入 contextBridge（安全暴露 API 到渲染进程）和 ipcRenderer（渲染进程发起 IPC 调用）
import { contextBridge, ipcRenderer } from 'electron'
// 导入 IPC 通道名常量
import { IPC } from '../shared/ipc-channels'
// 导入桌面端 API 接口类型（仅类型导入，不产生运行时开销）
import type { DesktopApi } from '../shared/contracts'

// 构造暴露给渲染进程的 API 对象，严格遵循 DesktopApi 接口约定
const api: DesktopApi = {
  app: {
    // 调用主进程的 app:get-info 通道，返回 Promise<ApiResult<AppInfo>>
    // ipcRenderer.invoke 会等待主进程 handler 的返回值
    getInfo: () => ipcRenderer.invoke(IPC.appGetInfo)
  }
}

// 通过 contextBridge 将 api 对象挂载到渲染进程的 window.api 上
// 这样渲染进程可安全调用主进程能力，同时保持上下文隔离
contextBridge.exposeInMainWorld('api', api)
