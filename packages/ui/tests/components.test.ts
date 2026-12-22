import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import AuEmptyState from '../src/components/AuEmptyState.vue';
import AuPageHeader from '../src/components/AuPageHeader.vue';
import AuStatusBadge from '../src/components/AuStatusBadge.vue';

describe('@aurora/ui', () => {
  it('renders page header content and actions', () => {
    const wrapper = mount(AuPageHeader, {
      props: { title: '用户管理', eyebrow: 'CORE' },
      slots: { actions: '<button>新增用户</button>' },
    });
    expect(wrapper.text()).toContain('用户管理');
    expect(wrapper.text()).toContain('新增用户');
  });

  it('exposes status semantics through data attributes', () => {
    const wrapper = mount(AuStatusBadge, { props: { label: '运行中', status: 'success' } });
    expect(wrapper.attributes('data-status')).toBe('success');
  });

  it('emits an empty-state action', async () => {
    const wrapper = mount(AuEmptyState, { props: { title: '暂无数据', actionLabel: '重新加载' } });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('action')).toHaveLength(1);
  });
});
