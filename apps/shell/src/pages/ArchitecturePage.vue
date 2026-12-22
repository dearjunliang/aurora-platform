<script setup lang="ts">
import { AuPageHeader, AuStatusBadge } from '@aurora/ui';

const layers = [
  {
    id: '01',
    name: '接入与编排',
    tech: 'Shell · Vue Router · Qiankun',
    detail:
      'Shell 统一认证、守卫与动态菜单，再识别 /core 激活规则，加载远程入口并管理挂载、卸载和异常状态。',
  },
  {
    id: '02',
    name: '业务自治',
    tech: 'Core · Pinia · Element Plus',
    detail:
      '子应用可独立启动，也可在主应用容器中运行；路由 base 自动切换，不再包含登录与用户管理。',
  },
  {
    id: '03',
    name: '共享能力',
    tech: 'UI · Shared · Turborepo',
    detail: '组件、API 类型和格式化函数通过 workspace 协议复用，构建遵循依赖拓扑。',
  },
  {
    id: '04',
    name: '领域服务',
    tech: 'Express · Drizzle · Zod',
    detail:
      'Node 统一承载登录会话、按钮级 RBAC、用户与通知；MySQL 保存用户、会话哈希与菜单/角色授权，Java 仅作遗留示例。',
  },
  {
    id: '05',
    name: '数据与治理',
    tech: 'MySQL · Drizzle · Zod',
    detail:
      'Node 数据库结构与菜单/角色种子随版本迁移，请求使用 Zod 校验，响应携带 traceId 便于排障。',
  },
];
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="SYSTEM MAP"
      title="从浏览器到数据库，一条可追踪的调用链。"
      description="每一层只承担明确职责。新增子应用或业务模块时，沿用既有边界，而不是复制工程配置。"
    />

    <section class="architecture-board">
      <div class="architecture-board__summary">
        <span class="section-label">REQUEST JOURNEY</span>
        <h2>主应用不接管业务，<br />只负责让业务安全发生。</h2>
        <p>
          路由命中后，Qiankun 拉取子应用入口；子应用通过同源 API 访问 Node
          服务。全局状态显式传递，避免跨应用共享可变单例。
        </p>
        <div class="architecture-board__legend">
          <AuStatusBadge status="info" label="构建时复用" />
          <AuStatusBadge status="success" label="运行时集成" />
        </div>
      </div>
      <div class="architecture-layers">
        <article v-for="layer in layers" :key="layer.id" class="architecture-layer">
          <span class="architecture-layer__id">{{ layer.id }}</span>
          <div>
            <h3>{{ layer.name }}</h3>
            <code>{{ layer.tech }}</code>
            <p>{{ layer.detail }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="contract-grid">
      <article>
        <span>01 / 生命周期</span>
        <h3>bootstrap → mount → unmount</h3>
        <p>
          子应用导出标准生命周期。卸载时销毁 Vue 实例并解除全局状态监听，防止重复订阅和内存泄漏。
        </p>
      </article>
      <article>
        <span>02 / 通信契约</span>
        <h3>props + globalActions</h3>
        <p>
          只传递当前用户/角色、主题、语言等必要状态。业务数据通过 API
          获取，不把大对象塞进微前端通信层。
        </p>
      </article>
      <article>
        <span>03 / 故障边界</span>
        <h3>loading + error + traceId</h3>
        <p>装载状态可见，加载异常提供修复方向；服务端错误响应携带追踪标识，方便串联日志。</p>
      </article>
    </section>
  </div>
</template>
