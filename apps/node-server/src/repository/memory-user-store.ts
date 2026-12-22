import type { PageQuery, PageResult, User, UserRole, UserStatus } from '@aurora/shared';
import { randomBytes } from 'node:crypto';
import { DEMO_ADMIN_PASSWORD, hashPasswordSync } from '../auth/password.js';
import {
  DuplicateUserError,
  type CreateUserRecord,
  type SessionRecord,
  type UserStore,
  type UserWithPassword,
} from './user-store.js';

type StoredUser = User & {
  passwordHash: string;
  version: number;
  deleted: boolean;
};

function toUser(record: StoredUser): User {
  return {
    id: record.id,
    username: record.username,
    displayName: record.displayName,
    email: record.email,
    department: record.department,
    role: record.role,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export class MemoryUserStore implements UserStore {
  private readonly users = new Map<number, StoredUser>();
  private readonly sessions = new Map<string, { userId: number; expiresAt: Date }>();

  constructor() {
    this.seed(
      1,
      'admin',
      '示例管理员',
      'admin@aurora.local',
      '平台研发部',
      'ADMIN',
      'ENABLED',
      DEMO_ADMIN_PASSWORD,
    );
    this.seed(2, 'chenyu', '陈屿', 'chenyu@aurora.local', '前端体验组', 'MEMBER', 'ENABLED');
    this.seed(3, 'linxia', '林夏', 'linxia@aurora.local', '服务端组', 'MEMBER', 'ENABLED');
    this.seed(4, 'zhouning', '周宁', 'zhouning@aurora.local', '质量保障组', 'MEMBER', 'DISABLED');
  }

  private seed(
    id: number,
    username: string,
    displayName: string,
    email: string,
    department: string,
    role: UserRole,
    status: UserStatus,
    password = randomBytes(24).toString('hex'),
  ): void {
    const now = new Date().toISOString();
    this.users.set(id, {
      id,
      username,
      displayName,
      email,
      department,
      role,
      status,
      passwordHash: hashPasswordSync(password),
      version: 0,
      deleted: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  async pageUsers(query: PageQuery): Promise<PageResult<User>> {
    const keyword = query.keyword?.trim().toLowerCase();
    const filtered = [...this.users.values()]
      .filter((user) => !user.deleted)
      .filter(
        (user) =>
          !keyword ||
          [user.username, user.displayName, user.email].some((value) =>
            value.toLowerCase().includes(keyword),
          ),
      )
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right.id - left.id);
    const page = Math.max(1, query.page);
    const pageSize = Math.max(1, query.pageSize);
    const start = (page - 1) * pageSize;
    return {
      list: filtered.slice(start, start + pageSize).map(toUser),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  async findByUsername(username: string): Promise<UserWithPassword | null> {
    const record = [...this.users.values()].find(
      (user) => !user.deleted && user.username.toLowerCase() === username.trim().toLowerCase(),
    );
    return record ? { user: toUser(record), passwordHash: record.passwordHash } : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = [...this.users.values()].find(
      (user) => !user.deleted && user.email.toLowerCase() === email.trim().toLowerCase(),
    );
    return record ? toUser(record) : null;
  }

  async findById(id: number): Promise<User | null> {
    const record = this.users.get(id);
    return record && !record.deleted ? toUser(record) : null;
  }

  async createUser(input: CreateUserRecord): Promise<User> {
    if ((await this.findByUsername(input.username)) || (await this.findByEmail(input.email))) {
      throw new DuplicateUserError();
    }
    const id = Math.max(0, ...this.users.keys()) + 1;
    const now = new Date().toISOString();
    const record: StoredUser = {
      id,
      username: input.username.trim().toLowerCase(),
      displayName: input.displayName.trim(),
      email: input.email.trim().toLowerCase(),
      department: input.department.trim(),
      role: input.role ?? 'MEMBER',
      status: 'ENABLED',
      passwordHash: input.passwordHash,
      version: 0,
      deleted: false,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, record);
    return toUser(record);
  }

  async updateUserStatus(id: number, status: UserStatus): Promise<User | null> {
    const current = this.users.get(id);
    if (!current || current.deleted) return null;
    const updated = {
      ...current,
      status,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return toUser(updated);
  }

  async updateUserRole(id: number, role: string): Promise<User | null> {
    const current = this.users.get(id);
    if (!current || current.deleted) return null;
    const updated = {
      ...current,
      role,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return toUser(updated);
  }

  async countUsersByRole(roleCode: string): Promise<number> {
    return [...this.users.values()].filter((user) => !user.deleted && user.role === roleCode)
      .length;
  }

  async deleteUser(id: number): Promise<boolean> {
    const current = this.users.get(id);
    if (!current || current.deleted) return false;
    this.users.set(id, {
      ...current,
      deleted: true,
      status: 'DISABLED',
      updatedAt: new Date().toISOString(),
    });
    return true;
  }

  async createSession(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    this.sessions.set(tokenHash, { userId, expiresAt });
  }

  async findSession(tokenHash: string): Promise<SessionRecord | null> {
    const session = this.sessions.get(tokenHash);
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      this.sessions.delete(tokenHash);
      return null;
    }
    const user = await this.findById(session.userId);
    if (!user || user.status !== 'ENABLED') return null;
    return { user, expiresAt: session.expiresAt };
  }

  async deleteSession(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }
}
