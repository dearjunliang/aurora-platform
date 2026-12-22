import type { GlobalStateActions } from '@aurora/shared';
import type { InjectionKey } from 'vue';

export const coreActionsKey: InjectionKey<GlobalStateActions> = Symbol('aurora-core-actions');
