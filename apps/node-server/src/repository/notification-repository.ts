import type { CreateNotificationRequest, Notification } from '@aurora/shared';
import { randomUUID } from 'node:crypto';

export class InMemoryNotificationRepository {
  private readonly items = new Map<string, Notification>();

  constructor() {
    this.seed('Node 服务已就绪', 'Express 通知服务已启动，可以接收新的领域通知。', 'success');
    this.seed('内存仓储示例', '服务重启后通知会重置；生产环境请替换为持久化仓储。', 'info');
  }

  private seed(title: string, content: string, level: Notification['level']): void {
    const now = new Date().toISOString();
    const id = randomUUID();
    this.items.set(id, { id, title, content, level, read: false, createdAt: now });
  }

  list(read?: boolean): Notification[] {
    return [...this.items.values()]
      .filter((item) => read === undefined || item.read === read)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  create(input: CreateNotificationRequest): Notification {
    const id = randomUUID();
    const notification: Notification = {
      id,
      title: input.title.trim(),
      content: input.content.trim(),
      level: input.level ?? 'info',
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.items.set(id, notification);
    return notification;
  }

  markRead(id: string): Notification | null {
    const current = this.items.get(id);
    if (!current) return null;
    const updated = { ...current, read: true };
    this.items.set(id, updated);
    return updated;
  }
}
