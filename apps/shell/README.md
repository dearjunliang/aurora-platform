# @aurora/shell

Aurora 的 Qiankun 主应用，也是平台唯一的认证与系统管理入口。负责登录与会话、路由守卫、动态菜单、用户/角色/菜单管理、个人信息、通知、主题和微应用装载；Core 只承载业务页面。

## 启动

```bash
pnpm --filter @aurora/shell dev
# http://localhost:5173
```

默认从仓库根 `.env` 读取 `VITE_CORE_ENTRY`，未配置时连接 `//localhost:5174`。

## 代码职责

```text
src/
├── api/                    # Node API：认证、用户、RBAC/菜单、通知
├── components/             # 递归菜单项、通知抽屉
├── layouts/AppLayout.vue   # 动态侧栏、收缩、头部用户菜单、主题与内容滚动
├── micro/apps.ts           # loadMicroApp、全局状态与错误处理
├── pages/                  # 登录、总览、架构地图、用户/角色/菜单、个人信息、错误页与微应用容器
├── router/index.ts         # 公共登录页、受保护布局、按菜单路径放行
├── stores/                 # 认证、导航权限、微应用状态、主题偏好
└── styles/index.css        # 主应用布局与内容滚动边界
```

## 修改约束

1. 不在主应用中 import 子应用页面或私有模块，集成必须发生在运行时。
2. 新增子应用时，先分配唯一 `name`、路由前缀和端口，再配置 `loadMicroApp`。
3. 路由前缀保持独立；在容器 `onMounted` 后传真实元素，并在离开时卸载。
4. 全局状态只放跨应用必需的小对象；领域列表、表单状态留在子应用。
5. 不在共享全局状态中保存真实口令、原始会话令牌或长期凭据；登录态依赖 HttpOnly Cookie。
6. 受保护页面按 `/menus/navigation` 返回的页面路径放行，按钮使用 `navigation.can(permission)`；Node 仍须校验权限码。
7. 主题统一使用 `@aurora/ui` 的语义令牌；仅 `.workspace__main` 承担纵向滚动。

详见 `apps/docs/guide/access-control.md`、`apps/docs/guide/micro-frontend.md` 与 `apps/docs/guide/ui-preferences.md`。
