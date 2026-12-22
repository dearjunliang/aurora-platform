export type NotificationLevel = 'info' | 'success' | 'warning';

export interface Notification {
  id: string;
  title: string;
  content: string;
  level: NotificationLevel;
  read: boolean;
  createdAt: string;
}

export interface CreateNotificationRequest {
  title: string;
  content: string;
  level?: NotificationLevel;
}
