import type { ApiResponse } from '@aurora/shared';
import axios, { AxiosError, type AxiosResponse } from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/node/v1',
  withCredentials: true,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    if (typeof response.data?.code === 'number' && response.data.code !== 0) {
      return Promise.reject(new Error(response.data.message || '服务端处理失败'));
    }
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      window.dispatchEvent(new Event('aurora:unauthorized'));
    }
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? '请求超时，请稍后重试'
        : '无法连接服务端，请确认 Node 服务已启动');
    return Promise.reject(new Error(message));
  },
);

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '操作失败，请稍后重试';
}
