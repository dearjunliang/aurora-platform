import type { ApiResponse, Notification } from '@aurora/shared';
import { http } from './http';

export async function getNotifications(): Promise<Notification[]> {
  const response = await http.get<ApiResponse<Notification[]>>('/notifications');
  return response.data.data;
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const response = await http.patch<ApiResponse<Notification>>(`/notifications/${id}/read`);
  return response.data.data;
}
