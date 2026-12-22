import type { LoginRequest, User } from '@aurora/shared';
import { defineStore } from 'pinia';
import { computed, onScopeDispose, ref } from 'vue';
import { getCurrentSession, login as loginRequest, logout as logoutRequest } from '@/api/auth';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const sessionExpiresAt = ref('');
  const initialized = ref(false);
  const busy = ref(false);
  const isAuthenticated = computed(() => user.value !== null);

  function clearSession(): void {
    user.value = null;
    sessionExpiresAt.value = '';
    initialized.value = true;
  }

  async function restore(): Promise<void> {
    if (initialized.value) return;
    busy.value = true;
    try {
      const session = await getCurrentSession();
      user.value = session.user;
      sessionExpiresAt.value = session.expiresAt;
    } catch {
      clearSession();
    } finally {
      initialized.value = true;
      busy.value = false;
    }
  }

  async function login(credentials: LoginRequest): Promise<void> {
    busy.value = true;
    try {
      const session = await loginRequest(credentials);
      user.value = session.user;
      sessionExpiresAt.value = session.expiresAt;
      initialized.value = true;
    } finally {
      busy.value = false;
    }
  }

  async function logout(): Promise<void> {
    busy.value = true;
    try {
      await logoutRequest();
    } finally {
      clearSession();
      busy.value = false;
    }
  }

  const unauthorized = () => clearSession();
  window.addEventListener('aurora:unauthorized', unauthorized);
  onScopeDispose(() => window.removeEventListener('aurora:unauthorized', unauthorized));

  return {
    user,
    sessionExpiresAt,
    initialized,
    busy,
    isAuthenticated,
    restore,
    login,
    logout,
    clearSession,
  };
});
