# 杏仁-知识引擎前端

一个基于 React + Vite 的文档解析和知识库管理前端原型。

## 目录结构

```text
src/
  App.js              路由配置
  index.js            React 入口
  component/          通用 UI 组件
  pages/              业务页面和布局
  store/              前端状态和本地持久化
  utils/              工具函数
```

## 常用命令

```powershell
npm.cmd run dev
npm.cmd run build
```

## 后端代理

开发环境通过 Vite 代理转发接口请求：

```text
/api/dashboard       -> http://127.0.0.1:8001/dashboard
/api/dashboard/trend -> http://127.0.0.1:8001/dashboard/trend
```

后端地址在 `.env.development` 的 `VITE_PROXY_TARGET` 中配置。
