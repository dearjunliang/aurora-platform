import type { App, Plugin } from 'vue';
import './theme.css';
import AuEmptyState from './components/AuEmptyState.vue';
import AuMetricCard from './components/AuMetricCard.vue';
import AuPageHeader from './components/AuPageHeader.vue';
import AuStatusBadge from './components/AuStatusBadge.vue';

const components = [AuEmptyState, AuMetricCard, AuPageHeader, AuStatusBadge];

export const AuroraUi: Plugin = {
  install(app: App) {
    components.forEach((component) => {
      if (component.name) app.component(component.name, component);
    });
  },
};

export { AuEmptyState, AuMetricCard, AuPageHeader, AuStatusBadge };
export type {
  BadgeStatus,
  EmptyStateProps,
  MetricCardProps,
  MetricTrend,
  PageHeaderProps,
  StatusBadgeProps,
} from './types';
