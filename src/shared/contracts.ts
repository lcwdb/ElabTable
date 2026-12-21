// 定义统一的 API 返回结果类型，使用可辨识联合（discriminated union）区分成功与失败两种情况
// T 为泛型参数，表示成功时 data 字段的具体类型
export type ApiResult<T> =
  // 成功情况：ok 为 true，携带业务数据 data 和请求追踪 ID
  | { ok: true; data: T; requestId: string }
  // 失败情况：ok 为 false，携带错误信息（错误码 + 错误描述）和请求追踪 ID
  | {
      ok: false
      // 错误详情对象
      error: { code: string; message: string }
      // 请求追踪 ID，便于排查问题
      requestId: string
    }

// 应用信息类型：描述当前应用的基本元数据
export type AppInfo = {
  // 应用名称
  name: string
  // 应用版本号
  version: string
  // 运行平台（如 win32、darwin、linux 等）
  platform: string
  // 是否为打包后的生产版本
  packaged: boolean
}

// 桌面端 API 接口定义：约定渲染进程可调用的方法集合
export interface DesktopApi {
  // app 命名空间，聚合与应用自身相关的接口
  app: {
    // 获取应用信息，返回一个 Promise，解析结果为包裹了 AppInfo 的 ApiResult
    getInfo(): Promise<ApiResult<AppInfo>>
  }
}
