# Monorepo 设计

## 核心决策

Aurora 使用 **pnpm workspace** 解决本地包解析和依赖提升，使用 **Turborepo** 解决任务拓扑和缓存。两者职责不重叠：pnpm 不负责跨包任务调度，Turbo 不替代包管理器。

```text
                  ┌──────────────────────────┐
                  │        Turborepo         │
                  │ 依赖拓扑 / 缓存 / 并发任务 │
                  └────────────┬─────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
   apps/shell              apps/core              apps/docs
        │                      │                      │
        └──────────┬───────────┴───────────┬──────────┘
                   │                       │
              packages/ui             packages/shared
```

Java 与 Node 服务都位于 `apps`。Node 服务直接纳入 pnpm / Turbo 的构建、类型检查和测试拓扑；Java 保留 Maven Wrapper 工具链，由根脚本组合调用。两条后端工具链各自遵循生态习惯，不强行混用构建器。

## 依赖方向

允许：

- `apps/*` 依赖 `packages/*`。
- `packages/ui` 依赖 Vue 等通用技术库。
- `packages/shared` 保持框架无关。
- 主应用通过 Qiankun 在运行时组合子应用。

禁止：

- `packages/*` 依赖 `apps/*`。
- Shell import Core 的源码、路由或状态仓库。
- 子应用之间通过相对路径跨包读取文件。
- 为省事复制 `package.json`、tsconfig 或组件到多个应用。

## workspace 与 catalog

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'

catalog:
  vue: 3.5.48
  vite: 8.4.4
```

共享技术栈使用 `catalog:`，避免 Shell、Core、Docs 意外运行不同 Vue 副本。应用私有依赖直接声明精确版本。`workspace:*` 保证本地开发始终使用当前工作区源码，而不是 registry 上的旧包。

## 依赖构建脚本许可

pnpm 12 使用 `allowBuilds` 精细控制依赖安装脚本。本工程只允许 VitePress 传递依赖中的 `esbuild`：

```yaml
allowBuilds:
  esbuild: true
```

不要使用“允许全部脚本”绕过检查。新增其他构建依赖前先确认来源和必要性，再单独加入许可。

## Turbo 任务拓扑

```json
{
  "build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**", ".vitepress/dist/**"]
  }
}
```

`^build` 表示“先构建依赖包，再构建当前包”。例如构建 Core 时，顺序是 Shared / UI → Core。`dev` 同样先构建依赖包，因此首次启动不会因 `dist` 缺失而报模块找不到。

## 为什么共享包需要构建

UI 和 Shared 的运行时 `exports` 指向 `dist`，使本地开发与最终构建使用同一套解析方式，也能尽早发现模块和 CSS 产物问题。UI 是私有内部包，类型入口直接指向 `src/index.ts`，由消费方的 `vue-tsc` 检查 SFC 类型，减少重复的声明生成；如果未来对外发布，再增加独立的 d.ts 构建流程。Shared 的相对导入使用显式 `.js` 后缀，以同时满足浏览器 Bundler 与 NodeNext；TypeScript 会在源码解析时映射到对应 `.ts` 文件。代价是修改公共包后需要重新构建；长期开发可另开监听任务，或按需执行：

```bash
pnpm --filter @aurora/shared build
pnpm --filter @aurora/ui build
```

## TypeScript 6 与后续升级

当前 Vue/Volar 和 typescript-eslint 的 peer 范围尚未覆盖 TypeScript 7，因此主编译器使用最新稳定 6.0.2，而不是忽略兼容警告强行升级。路径别名采用相对当前 tsconfig 的写法，不依赖 `baseUrl`：

```json
{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}
```

该写法在当前 TS 6 可正常工作，也为 TS 7 移除 `baseUrl` 后的升级做好准备。若未来升级时出现 `TS5102`，不要照搬旧教程重新添加 `baseUrl`。
