# @aurora/shared

跨前端工作区共享的 TypeScript 领域契约、纯函数与微前端状态协议。

- `types/api.ts`：统一响应和分页模型，与 Java `ApiResponse`、Node `respond.ts` 对齐。
- `types/user.ts`：用户状态、入参和出参类型。
- `types/notification.ts`：Express 通知领域契约。
- `types/global-state.ts`：Qiankun 全局状态的最小契约，包含 `ThemeMode`。
- `utils/theme.ts`：主题校验、切换和统一存储键。
- `utils/`：无副作用格式化与分页工具，以及带独立退订能力的 `createGlobalStateActions`。

该包不 import Vue、Axios、Element Plus 或任何应用模块，确保可以在前端与 Node 工作区复用。修改 API 类型时，必须同步检查对应 Java record、TypeScript 路由和调用方；运行时协议以实际接口文档为准。
