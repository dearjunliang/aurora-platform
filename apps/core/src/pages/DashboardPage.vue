<script setup lang="ts">
import { ArrowRight, CircleCheck, Connection, Grid } from '@element-plus/icons-vue';
import { AuMetricCard, AuPageHeader, AuStatusBadge } from '@aurora/ui';
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="CORE / OVERVIEW"
      title="业务概览"
      description="核心子应用只负责业务功能。登录、用户、角色权限与导航由主应用统一管理，集成模式下按 Shell 授权后的菜单进入。"
    >
      <template #actions
        ><router-link class="core-primary" to="/settings"
          >运行设置<el-icon><ArrowRight /></el-icon></router-link
      ></template>
    </AuPageHeader>

    <div class="core-metrics">
      <AuMetricCard label="业务页面" value="02" delta="概览 / 运行设置" trend="up" hint="Core"
        ><template #icon
          ><el-icon><Grid /></el-icon></template
      ></AuMetricCard>
      <AuMetricCard
        label="应用模式"
        value="Dual"
        delta="独立 / 集成双模式"
        trend="up"
        hint="Qiankun"
        ><template #icon
          ><el-icon><Connection /></el-icon></template
      ></AuMetricCard>
      <AuMetricCard
        label="认证归属"
        value="SHELL"
        delta="菜单与权限由主应用下发"
        trend="neutral"
        hint="Node API"
        ><template #icon
          ><el-icon><CircleCheck /></el-icon></template
      ></AuMetricCard>
    </div>

    <section class="core-dashboard-grid">
      <article class="core-panel core-panel--activity">
        <div class="core-panel__title">
          <div>
            <span>WORKFLOW</span>
            <h2>业务子应用边界</h2>
          </div>
          <AuStatusBadge status="success" label="边界清晰" />
        </div>
        <ol class="request-journey">
          <li>
            <span>01</span>
            <div>
              <strong>Shell 完成登录与菜单授权</strong>
              <p>Node 返回当前角色的目录、页面路径和按钮权限集合。</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>主应用守卫决定可访问页面</strong>
              <p>未登录跳转登录页，无权限路径进入 403，不把认证逻辑放入子应用。</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>Core 只处理业务状态</strong>
              <p>按运行模式选择路由 base，保留主题同步和独立滚动边界。</p>
            </div>
          </li>
          <li>
            <span>04</span>
            <div>
              <strong>接口仍由 Node 统一提供</strong>
              <p>后续业务 API 继续遵循共享契约、Cookie 会话和按钮级权限校验。</p>
            </div>
          </li>
        </ol>
      </article>
      <aside class="core-panel core-panel--quick">
        <div class="core-panel__title">
          <div>
            <span>SHORTCUTS</span>
            <h2>继续工作</h2>
          </div>
        </div>
        <router-link to="/settings"
          ><span>运行参数</span><small>查看微前端与运行边界</small><b>↗</b></router-link
        >
        <router-link to="/dashboard"
          ><span>业务概览</span><small>当前模块定位与职责</small><b>↗</b></router-link
        >
        <a href="http://localhost:8081/api/node/v1/system/health" target="_blank" rel="noreferrer"
          ><span>Node 服务状态</span><small>Express / 健康检查</small><b>↗</b></a
        >
      </aside>
    </section>
  </div>
</template>
