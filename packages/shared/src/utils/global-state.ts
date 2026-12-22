import type {
  GlobalState,
  GlobalStateActions,
  GlobalStateChangeListener,
} from '../types/global-state.js';

function snapshot(state: GlobalState): GlobalState {
  return {
    ...state,
    user: { ...state.user, roles: [...state.user.roles] },
  };
}

export function createGlobalStateActions(initialState: GlobalState): GlobalStateActions {
  let state = snapshot(initialState);
  const listeners = new Set<GlobalStateChangeListener>();

  return {
    getState: () => snapshot(state),
    setGlobalState(partial) {
      const previous = snapshot(state);
      state = snapshot({ ...state, ...partial });
      const current = snapshot(state);
      listeners.forEach((listener) => listener(snapshot(current), snapshot(previous)));
    },
    subscribe(listener) {
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },
  };
}
