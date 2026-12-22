# 微前端设计

## 1. 组合方式

Aurora 采用 **构建时复用公共能力、运行时组合业务应用**。UI 和 Shared 是 npm workspace 包；Core 是独立 Web 应用，Shell 通过 Qiankun 拉取其 HTML / JS / CSS。

```text
浏览器访问 /core/dashboard
        │
        ▼
Shell Vue Router：匹配 /core/:pathMatch(.*)*
        │
        ▼
MicroAppPage onMounted：loadMicroApp('aurora-core')
        │
        ▼
Core Vue Router：base=/core，内部匹配 /dashboard
        │
        ▼
Core 业务页面（平台认证与菜单由 Shell 负责）
        │
        ▼
业务 Axios /api/node/v1/... → Vite proxy → Node / Express
```

## 2. 装载契约

`apps/shell/src/micro/apps.ts` 与 `MicroAppPage.vue` 共同完成手动装载：

- `name: aurora-core`：与 Core 导出的应用标识一致。
- `entry`：开发环境是独立 Vite 地址；生产环境可换成子应用域名或 `/core-assets/`。
- `container`：在 `onMounted` 后传入真实 `HTMLElement`，符合 Qiankun 3 类型与运行时要求。
- Shell 的 `/core/:pathMatch(.*)*` 路由决定何时展示容器。
- `props.actions`：显式传递全局状态操作对象。

主应用注册 `beforeLoad`、`afterMount`、`afterUnmount` 等钩子，把装载过程反映到 UI，而不是让空白区域无提示等待。`mountPromise.catch` 统一呈现加载或挂载异常；页面卸载时调用返回句柄的 `unmount()`。

## 3. 生命周期

```ts
export async function bootstrap() {}
export async function mount(props: CoreMicroProps) {
  createCoreApp(props);
}
export async function unmount() {
  destroyCoreApp();
}
export async function update() {}

const lifecycles = { bootstrap, mount, unmount, update };

if (window.__POWERED_BY_QIANKUN__) {
  Reflect.set(window, 'aurora-core', lifecycles);
} else {
  createCoreApp({});
}
```

Qiankun 3 直接读取入口模块的命名导出，因此不需要依赖旧 `window.proxy` 协议的 Vite 适配插件。Vite 的 HTML 入口生产构建可能移除这些导出，所以同时用 `Reflect.set(window, 'aurora-core', lifecycles)` 注册 Qiankun 3 支持的按应用名兜底；开发与生产复用同一个 `lifecycles` 对象。

每次 `mount` 创建新的 Vue、Router、Pinia 实例。每次 `unmount` 取消订阅并卸载实例。不要在模块顶层创建唯一 Vue 实例，否则二次挂载容易复用已销毁状态。

## 4. 路由 Base

| 模式    | history base | 浏览器地址        | 子应用内部路径 |
| ------- | ------------ | ----------------- | -------------- |
| 独立    | `/`          | `/dashboard`      | `/dashboard`   |
| Qiankun | `/core`      | `/core/dashboard` | `/dashboard`   |

Shell 用通配路由装载整个 `/core/*`，Core 再解析自己的业务子路由。新增 Core 页面时还需要在 Node 菜单中添加对应 `/core/...` 的 MENU 节点并给角色授权，Shell 守卫会按该路径放行；Core 不再包含登录页、用户管理或认证守卫。

## 5. 全局状态

Qiankun 3 已移除 `initGlobalState`，因此工程在 `@aurora/shared` 中实现显式的 `createGlobalStateActions`。它只保存当前用户/角色、主题、语言和最后访问时间等最小状态，通过 Qiankun props 传给 Core；`subscribe` 返回当前监听专属的退订函数。规则：

1. 全局状态用于跨应用公共上下文，不代替业务 API。
2. 传递可序列化数据；复杂类实例和大型列表留在各自 store。
3. 不保存真实密码、私钥或长期访问令牌。
4. 子应用卸载时释放监听，避免重复执行。
5. 状态字段变更视为跨团队契约变更，需同步 `GlobalState` 类型和文档。

## 6. 样式与脚本沙箱

Shell 使用 `sandbox: { styleIsolation: true }`。共享组件仍通过 CSS 变量获得主题，应用私有类名分别使用 `app-` / `core-` / `au-` 前缀。

沙箱降低冲突概率，但不能替代工程纪律：

- 不依赖不可控的全局 DOM ID。
- 定时器、事件监听和第三方实例必须在卸载时清理。
- 第三方库若强依赖全局单例，需要单独评估多实例兼容性。
- Core 的 Vite 服务必须允许跨域入口访问，本工程已配置开发 CORS。

## 7. 新增子应用检查单

1. 在 `apps/<name>` 建立独立 Vite + Vue 应用。
2. 分配唯一端口、应用名和路由前缀。
3. 直接从入口模块导出 ESM 生命周期，并实现独立运行兜底。
4. 在 Shell 配置路由、真实 `container`、`entry` 和 `props`。
5. 配置开发代理与生产公开路径。
6. 验证独立进入、集成进入、内部跳转、离开后返回和刷新。
7. 验证加载失败、慢网络、API 失败和移动端布局。
