<script setup lang="ts">
import { ArrowRight, Bell, Connection, DataAnalysis, Monitor } from '@element-plus/icons-vue';
import { AuMetricCard, AuPageHeader, AuStatusBadge } from '@aurora/ui';
</script>

<template>
  <div class="overview-page">
    <AuPageHeader
      eyebrow="MICRO FRONTEND CONTROL PLANE"
      title="让每一次独立交付，仍在同一条轨道上。"
      description="Aurora 将 Vue 微前端、共享组件与 Node API 服务收拢进一个 monorepo；Shell 统一认证、动态菜单与按钮级权限，Core 专注业务交付。"
    >
      <template #actions>
        <router-link class="primary-action" to="/core">
          进入核心工作台<el-icon><ArrowRight /></el-icon>
        </router-link>
      </template>
    </AuPageHeader>

    <section class="hero-grid">
      <div class="orbit-panel">
        <div class="orbit-panel__head">
          <span>APPLICATION TOPOLOGY</span>
          <AuStatusBadge status="success" label="编排就绪" />
        </div>
        <div class="orbit-scene" aria-label="主应用、核心子应用和服务端连接示意图">
          <div class="orbit orbit--outer" />
          <div class="orbit orbit--inner" />
          <div class="orbit-node orbit-node--shell">
            <el-icon><Monitor /></el-icon><strong>Shell</strong><span>:5173</span>
          </div>
          <div class="orbit-node orbit-node--core">
            <el-icon><Connection /></el-icon><strong>Core</strong><span>:5174</span>
          </div>
          <div class="orbit-node orbit-node--api">
            <el-icon><DataAnalysis /></el-icon><strong>Java</strong><span>:8080</span>
          </div>
          <div class="orbit-node orbit-node--node">
            <el-icon><Bell /></el-icon><strong>Node</strong><span>:8081</span>
          </div>
          <div class="orbit-center"><span>A</span><small>pnpm workspace</small></div>
        </div>
        <div class="orbit-panel__foot">
          <span>同一仓库</span><span>独立构建</span><span>运行时组合</span>
        </div>
      </div>

      <div class="engineering-notes">
        <span class="section-label">ENGINEERING BASELINE / 01</span>
        <h2>边界清楚，协作才轻。</h2>
        <p>
          业务代码放在 <code>apps</code>，可复用能力沉淀到 <code>packages</code>。Turborepo
          依据依赖图安排构建，变更只影响相关工作区。
        </p>
        <dl>
          <div>
            <dt>主应用</dt>
            <dd>统一认证、动态菜单、角色权限与微应用编排</dd>
          </div>
          <div>
            <dt>核心子应用</dt>
            <dd>纯业务页面，支持独立与 Qiankun 双模式运行</dd>
          </div>
          <div>
            <dt>Java 服务（遗留示例）</dt>
            <dd>独立 Spring Boot 工程，不参与前端数据请求</dd>
          </div>
          <div>
            <dt>Node 服务</dt>
            <dd>Express 认证、按钮级 RBAC、用户/通知与 Drizzle 持久化</dd>
          </div>
        </dl>
        <router-link class="text-link" to="/architecture"
          >查看完整架构地图 <span>↗</span></router-link
        >
      </div>
    </section>

    <section class="metrics-grid" aria-label="工程指标">
      <AuMetricCard
        label="前端应用"
        value="02"
        delta="Qiankun 运行时组合"
        trend="up"
        hint="Shell + Core"
      />
      <AuMetricCard
        label="共享工作区"
        value="02"
        delta="UI 与领域类型复用"
        trend="up"
        hint="packages"
      />
      <AuMetricCard
        label="后端服务"
        value="02"
        delta="Java + Express 独立交付"
        trend="up"
        hint="8080 + 8081"
      />
      <AuMetricCard
        label="数据库迁移"
        value="Drizzle"
        delta="Node 结构与权限可追溯"
        trend="up"
        hint="MySQL · 遗留 Flyway 独立"
      />
    </section>
  </div>
</template>
