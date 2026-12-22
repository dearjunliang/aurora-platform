import { defineConfig } from 'vitepress';

const guide = [
  { text: '快速开始', link: '/guide/getting-started' },
  { text: 'Monorepo 设计', link: '/guide/monorepo' },
  { text: '微前端设计', link: '/guide/micro-frontend' },
  { text: '服务端设计', link: '/guide/backend' },
  { text: 'Node / Express 服务', link: '/guide/node-server' },
  { text: '认证与访问控制', link: '/guide/access-control' },
  { text: '界面主题与滚动', link: '/guide/ui-preferences' },
  { text: '开发指南', link: '/guide/development' },
  { text: 'GitHub Flow 与提交规范', link: '/guide/git-workflow' },
  { text: '部署指南', link: '/guide/deployment' },
  { text: '故障排查', link: '/guide/troubleshooting' },
];

const components = [
  { text: '组件总览', link: '/components/' },
  { text: 'AuPageHeader', link: '/components/page-header' },
  { text: 'AuMetricCard', link: '/components/metric-card' },
  { text: 'AuStatusBadge', link: '/components/status-badge' },
  { text: 'AuEmptyState', link: '/components/empty-state' },
];

export default defineConfig({
  lang: 'zh-CN',
  title: 'Aurora 工程文档',
  description: 'Monorepo、Qiankun、Vue 3、Node / Express、微前端与共享组件的完整工程指南',
  srcExclude: ['**/AGENTS.md'],
  cleanUrls: true,
  lastUpdated: true,
  head: [
    [
      'link',
      {
        rel: 'icon',
        href: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2214%22 fill=%22%23315c52%22/%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%224%22 fill=%22white%22/%3E%3C/svg%3E',
      },
    ],
  ],
  markdown: { lineNumbers: true },
  themeConfig: {
    nav: [
      { text: '工程指南', link: '/guide/getting-started' },
      { text: '组件', link: '/components/' },
      { text: '参考', link: '/reference/directory' },
    ],
    sidebar: {
      '/guide/': [{ text: '工程指南', items: guide }],
      '/components/': [{ text: '共享组件', items: components }],
      '/reference/': [
        {
          text: '工程参考',
          items: [
            { text: '目录契约', link: '/reference/directory' },
            { text: '版本基线', link: '/reference/versions' },
            { text: 'REST API', link: '/reference/api' },
          ],
        },
      ],
    },
    search: { provider: 'local' },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最近更新' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '文档目录',
    darkModeSwitchLabel: '外观',
  },
});
