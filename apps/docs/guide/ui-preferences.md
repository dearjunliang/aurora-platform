# 界面主题与滚动

Aurora 的 Shell、Core 和共享组件共用一套日间 / 夜间设计令牌。主题切换不改变路由、不重建微应用，也不产生额外网络请求。

## 主题行为

- 首次访问读取 `prefers-color-scheme`。
- 用户切换后，在 `localStorage` 的 `aurora-theme` 中保存 `light` 或 `dark`。
- Shell 顶栏提供切换按钮，并带有动态 `aria-label` 和 `aria-pressed`。
- Shell 通过 Qiankun props 中的 `GlobalStateActions` 把主题同步给 Core。
- Core 独立运行时创建本地状态实例，也提供自己的切换按钮。
- 集成模式只显示 Shell 的主题入口，避免同一页面出现两个重复控件。

主题字段是全局状态契约的一部分：

```ts
type ThemeMode = 'light' | 'dark';

interface GlobalState {
  user: GlobalUser;
  locale: 'zh-CN' | 'en-US';
  theme: ThemeMode;
  lastVisitedAt?: string;
}
```

## 设计令牌

公共令牌位于 `packages/ui/src/theme.css`，随 `@aurora/ui/style.css` 一起构建。应用不应再各自复制一套浅色变量。

| 变量                                                          | 用途                               |
| ------------------------------------------------------------- | ---------------------------------- |
| `--au-canvas`                                                 | 应用画布背景                       |
| `--au-surface` / `--au-surface-muted`                         | 卡片、面板与次级表面               |
| `--au-ink` / `--au-muted`                                     | 主要与次要文字                     |
| `--au-accent` / `--au-accent-strong`                          | 强调、链接和交互状态               |
| `--au-on-accent`                                              | 强调背景上的文字，暗色模式下会反转 |
| `--au-line`                                                   | 分隔线和控件边框                   |
| `--au-success` / `--au-warning` / `--au-danger` / `--au-info` | 状态语义色                         |

暗色同时应用 `:root[data-theme='dark']` 和 `:root.dark`：前者是 Aurora 的显式状态，后者用于 Element Plus 与 VitePress。不要只修改 `:root.dark` 而遗漏 `data-theme`。

## 滚动边界

### Shell / 集成模式

```text
.app-shell                 固定 100dvh，overflow: hidden
└── .workspace             flex 列布局，min-height: 0
    ├── .topbar            固定高度，不滚动
    └── .workspace__main   flex: 1，overflow-y: auto
```

窗口和 `.app-shell` 不滚动。Shell 页面、架构页以及 Qiankun 子应用统一由 `.workspace__main` 承担纵向滚动。`overscroll-behavior: contain` 防止滚动链传递到外层，`scrollbar-gutter: stable` 减少滚动条出现时的布局位移。

### Core 独立模式

```text
body.core-standalone       固定 100dvh，overflow: hidden
└── .core-app.is-standalone
    ├── header + tabs      不滚动
    └── .core-app__main    flex: 1，overflow-y: auto
```

Core 在 Qiankun 集成模式下不启用自己的纵向滚动容器，由 Shell 主内容区滚动，避免双滚动。`core-standalone` body 类在卸载时清理。

## 新增页面规则

1. 不要给页面根节点设置 `height: 100vh`，使用父容器提供的可用高度。
2. 不要在 Shell 页面或集成中的 Core 上再次设置 `overflow-y: auto`，除非明确需要局部嵌套滚动。
3. 需要固定表头时，只给表格内部容器设置滚动，不改变页面主滚动边界。
4. 新增颜色时优先使用语义令牌；强调背景上的文字使用 `--au-on-accent`。
5. 主题图标和装饰图形仍需提供文字或可访问名称，不能只依赖颜色。

## 验证

- 切换 Shell 主题，Core 集成页面和 Element Plus 控件应同时变化。
- 刷新后保持用户选择；Core 独立模式也使用同一本地偏好。
- 在低高度视口中，滚动 `.workspace__main` 时 `window.scrollY` 始终为 0。
- Core 独立模式滚动 `.core-app__main`，body 不滚动。
- 桌面与 390px 窄屏均不应出现页面级横向溢出。
