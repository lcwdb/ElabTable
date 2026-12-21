// 导入 Node 内置的 randomUUID，用于生成请求追踪 ID
import { randomUUID } from 'node:crypto'
// 导入 electron 的 app（读取应用信息）、ipcMain（注册 IPC 处理器）以及 BrowserWindow 类型
import { app, ipcMain, type BrowserWindow } from 'electron'
// 导入类型：ApiResult 统一返回结构，AppInfo 应用信息结构
import type { ApiResult, AppInfo } from '../../shared/contracts'
// 导入 IPC 通道名常量
import { IPC } from '../../shared/ipc-channels'
// 导入可信调用方校验函数
import { assertTrustedCaller } from './guard'

// 注册所有 IPC 处理器；getMainWindow 为获取主窗口的函数（延迟获取，避免启动时序问题）
export function registerIpc(getMainWindow: () => BrowserWindow | null): void {
  // 启动时注册一次，每次收到请求时执行下面的回调
  ipcMain.handle(IPC.appGetInfo, (event): ApiResult<AppInfo> => {
    // 为本次请求生成唯一追踪 ID
    const requestId = randomUUID()

    // 第一层校验：确认调用来源可信（主窗口、主页面、地址可信）
    try {
      assertTrustedCaller(event, getMainWindow())
    } catch {
      // 校验失败，返回统一的 FORBIDDEN 错误结构
      return {
        ok: false,
        error: { code: 'FORBIDDEN', message: '请求来源未通过校验' },
        requestId
      }
    }

    // 第二层：读取并返回应用信息
    try {
      return {
        ok: true,
        data: {
          // 应用名称
          name: app.getName(),
          // 应用版本号
          version: app.getVersion(),
          // 运行平台（win32 / darwin / linux 等）
          platform: process.platform,
          // 是否为打包后的生产版本
          packaged: app.isPackaged
        },
        requestId
      }
    } catch {
      // 读取失败，返回 APP_INFO_FAILED 错误结构
      return {
        ok: false,
        error: { code: 'APP_INFO_FAILED', message: '读取应用信息失败' },
        requestId
      }
    }
  })
}
