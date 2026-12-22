export interface GlobalUser {
  name: string;
  roles: string[];
}

export type ThemeMode = 'light' | 'dark';

export interface GlobalState {
  user: GlobalUser;
  locale: 'zh-CN' | 'en-US';
  theme: ThemeMode;
  lastVisitedAt?: string;
}

export type GlobalStateChangeListener = (state: GlobalState, previous: GlobalState) => void;

export interface GlobalStateActions {
  getState: () => GlobalState;
  setGlobalState: (partial: Partial<GlobalState>) => void;
  subscribe: (listener: GlobalStateChangeListener) => () => void;
}
