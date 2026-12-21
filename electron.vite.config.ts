// 导入 path 模块的 resolve，用于解析绝对路径
import { resolve } from 'path'
// 导入 electron-vite 的配置定义函数
import { defineConfig } from 'electron-vite'
// 导入 Vue 官方 Vite 插件
import vue from '@vitejs/plugin-vue'

// electron-vite 配置：分别配置主进程、预加载脚本、渲染进程三部分
export default defineConfig({
  // 主进程配置（使用默认值）
  main: {},

  // 预加载脚本配置
  preload: {
    build: {
      // 不将依赖外部化，把依赖打包进产物
      externalizeDeps: false,
      // rolldown 构建选项（electron-vite 新版使用 rolldown）
      rolldownOptions: {
        output: {
          // 输出为 CommonJS 格式（preload 需要 CJS）
          format: 'cjs',
          // 入口文件名固定为 index.cjs
          entryFileNames: 'index.cjs',
          // 关闭代码分割，输出单文件
          codeSplitting: false
        }
      }
    }
  },

  // 渲染进程配置
  renderer: {
    resolve: {
      alias: {
        // 路径别名：@renderer 指向 src/renderer/src
        '@renderer': resolve('src/renderer/src')
      }
    },
    // 启用 Vue 插件
    plugins: [vue()]
  }
})
