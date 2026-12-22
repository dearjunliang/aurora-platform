# @aurora/core

Aurora 核心业务子应用，只承载业务页面。相同源码支持两种运行方式：独立访问 `5174`，或由主应用通过 Qiankun 挂载到 `/core`。登录、用户、角色权限、菜单、个人信息与通知全部属于 Shell。

## 启动

```bash
pnpm --filter @aurora/core dev
# http://localhost:5174 -> /dashboard
```

## 目录

```text
src/
├── layouts/CoreLayout.vue  # 业务页签与独立主题控件，无登录/退出
├── micro/lifecycle.ts      # 创建、挂载、销毁、主题与状态订阅
├── micro/context.ts        # Core 全局状态的 provide / inject 契约
├── pages/                  # 业务概览、运行设置
├── router/index.ts         # 只注册业务页面，按运行模式注入 history base
├── main.ts                 # 原生 ESM 生命周期导出 + 独立运行兜底
└── styles/index.css        # 子应用局部样式
```

## 生命周期约定

- `bootstrap`：只做一次性轻量初始化。
- `mount`：新建 Vue / Router / Pinia 实例并挂载到 Qiankun 提供的容器。
- `unmount`：取消全局状态订阅、卸载 Vue、释放引用。
- 独立模式：检测 `__POWERED_BY_QIANKUN__` 为假，直接挂载到 `#core-app`，提供本地主题切换，并由 `.core-app__main` 滚动；不提供登录页或认证守卫。
- 集成模式：复用 Shell 的主题状态与访问控制，不重复创建纵向滚动容器。

## 主题与滚动

主题通过 `coreActionsKey` 注入，独立与集成模式使用相同的 `GlobalStateActions`。暗色同时设置 `data-theme` 和 Element Plus 的 `dark` 类。详见 `apps/docs/guide/ui-preferences.md`。

## 业务接口与权限

`VITE_API_BASE_URL` 默认为 `/api/node/v1`。开发服务器将业务请求通过 `/api/node` 代理到 `VITE_NODE_API_PROXY_TARGET`（默认 `http://127.0.0.1:8081`）。Core 不调用 `/users`、`/roles`、`/menus` 平台管理接口；集成模式的登录页、会话恢复、菜单与路由由 Shell 统一处理。

新增业务页面时必须补 Core 路由、Core 业务页签（如需要），并在 Node 菜单种子/菜单管理配置对应 `/core/...` 路径与角色授权；Shell 守卫按页面路径放行。新增请求时优先在 `packages/shared` 定义契约类型，并保持与 Node Zod 输入模型同步。
