import { describe, expect, it, vi } from 'vitest';
import { createGlobalStateActions, type GlobalState } from '../src';

const initialState = {
  user: { name: '研发成员', roles: ['developer'] },
  locale: 'zh-CN',
  theme: 'light',
} satisfies GlobalState;

describe('global state actions', () => {
  it('notifies subscribers and supports individual disposal', () => {
    const actions = createGlobalStateActions(initialState);
    const listener = vi.fn();
    const unsubscribe = actions.subscribe(listener);

    actions.setGlobalState({ locale: 'en-US' });
    expect(actions.getState().locale).toBe('en-US');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][1].locale).toBe('zh-CN');

    unsubscribe();
    unsubscribe();
    actions.setGlobalState({ locale: 'zh-CN' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('protects the internal state from outside mutation', () => {
    const actions = createGlobalStateActions(initialState);
    const state = actions.getState();
    state.user.roles.push('mutated');
    expect(actions.getState().user.roles).toEqual(['developer']);
  });
});
