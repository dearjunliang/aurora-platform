---
layout: home
title: Aurora 工程文档
titleTemplate: 现代微前端 Monorepo
hero:
  name: Aurora Platform
  text: 把独立交付，留在同一条工程轨道上。
  tagline: pnpm + Turborepo · Qiankun + Vue 3 + Vite · Spring Boot + Express · MySQL
  actions:
    - theme: brand
      text: 启动工程
      link: /guide/getting-started
    - theme: alt
      text: 查看架构
      link: /guide/monorepo
    - theme: alt
      text: 组件 API
      link: /components/
features:
  - title: 应用自治，不是配置复制
    details: 主应用和子应用分别拥有构建、路由与依赖；公共组件和协议通过 workspace 显式复用。
  - title: 真实接口，不是静态截图
    details: Shell 统一登录与按钮级 RBAC，Node / Express + Drizzle + MySQL 提供认证、菜单/角色、用户与通知 API，Zod 校验和结构化日志贯穿请求。
  - title: 文档就是工程的一部分
    details: 架构决策、开发步骤、部署约束和组件 API 都随源码版本化，可搜索、可本地运行。
---
