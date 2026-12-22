import { and, desc, eq, getTableColumns, gt, like, or, sql } from 'drizzle-orm';
import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2';
import type { Pool } from 'mysql2/promise';
import type { PageQuery, PageResult, User, UserStatus } from '@aurora/shared';
import { randomBytes, randomUUID } from 'node:crypto';
import { DEMO_ADMIN_PASSWORD, hashPassword } from '../auth/password.js';
import {
  DuplicateUserError,
  type CreateUserRecord,
  type SessionRecord,
  type UserStore,
  type UserWithPassword,
} from '../repository/user-store.js';
import { nodeAuthSessions, nodeUsers } from './schema.js';

type UserRow = typeof nodeUsers.$inferSelect;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    displayName: row.displayName,
    email: row.email,
    department: row.department,
    role: row.role,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class MysqlUserStore implements UserStore {
  private readonly db: MySql2Database;

  constructor(pool: Pool) {
    this.db = drizzle({ client: pool });
  }

  async initialize(): Promise<void> {
    const rows = await this.db.select({ count: sql<number>`count(*)` }).from(nodeUsers);
    if (Number(rows[0]?.count ?? 0) > 0) return;

    const demoUsers = [
      [
        'admin',
        '示例管理员',
        'admin@aurora.local',
        '平台研发部',
        'ADMIN',
        'ENABLED',
        DEMO_ADMIN_PASSWORD,
      ],
      ['chenyu', '陈屿', 'chenyu@aurora.local', '前端体验组', 'MEMBER', 'ENABLED'],
      ['linxia', '林夏', 'linxia@aurora.local', '服务端组', 'MEMBER', 'ENABLED'],
      ['zhouning', '周宁', 'zhouning@aurora.local', '质量保障组', 'MEMBER', 'DISABLED'],
    ] as const;
    for (const [username, displayName, email, department, role, status, password] of demoUsers) {
      await this.db.insert(nodeUsers).values({
        username,
        displayName,
        email,
        department,
        role,
        status,
        passwordHash: await hashPassword(password ?? randomBytes(24).toString('hex')),
      });
    }
  }

  async pageUsers(query: PageQuery): Promise<PageResult<User>> {
    const keyword = query.keyword?.trim();
    const conditions = [eq(nodeUsers.deleted, false)];
    if (keyword) {
      const pattern = `%${keyword}%`;
      const search = or(
        like(nodeUsers.username, pattern),
        like(nodeUsers.displayName, pattern),
        like(nodeUsers.email, pattern),
      );
      if (search) conditions.push(search);
    }
    const where = and(...conditions);
    const page = Math.max(1, query.page);
    const pageSize = Math.max(1, query.pageSize);
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(nodeUsers)
        .where(where)
        .orderBy(desc(nodeUsers.createdAt), desc(nodeUsers.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ count: sql<number>`count(*)` })
        .from(nodeUsers)
        .where(where),
    ]);
    return {
      list: rows.map(toUser),
      total: Number(countRows[0]?.count ?? 0),
      page,
      pageSize,
    };
  }

  private async findRecordByUsername(username: string): Promise<UserRow | null> {
    const rows = await this.db
      .select()
      .from(nodeUsers)
      .where(
        and(eq(nodeUsers.username, username.trim().toLowerCase()), eq(nodeUsers.deleted, false)),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  async findByUsername(username: string): Promise<UserWithPassword | null> {
    const row = await this.findRecordByUsername(username);
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(nodeUsers)
      .where(and(eq(nodeUsers.email, email.trim().toLowerCase()), eq(nodeUsers.deleted, false)))
      .limit(1);
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findById(id: number): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(nodeUsers)
      .where(and(eq(nodeUsers.id, id), eq(nodeUsers.deleted, false)))
      .limit(1);
    return rows[0] ? toUser(rows[0]) : null;
  }

  async createUser(input: CreateUserRecord): Promise<User> {
    try {
      await this.db.insert(nodeUsers).values({
        username: input.username.trim().toLowerCase(),
        displayName: input.displayName.trim(),
        email: input.email.trim().toLowerCase(),
        department: input.department.trim(),
        role: input.role ?? 'MEMBER',
        status: 'ENABLED',
        passwordHash: input.passwordHash,
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        throw new DuplicateUserError();
      }
      throw error;
    }
    const created = await this.findByUsername(input.username);
    if (!created) throw new Error('Created user could not be reloaded');
    return created.user;
  }

  async updateUserStatus(id: number, status: UserStatus): Promise<User | null> {
    const current = await this.db
      .select({ id: nodeUsers.id, version: nodeUsers.version })
      .from(nodeUsers)
      .where(and(eq(nodeUsers.id, id), eq(nodeUsers.deleted, false)))
      .limit(1);
    if (!current[0]) return null;
    const result = await this.db
      .update(nodeUsers)
      .set({ status, version: sql`${nodeUsers.version} + 1`, updatedAt: new Date() })
      .where(
        and(
          eq(nodeUsers.id, id),
          eq(nodeUsers.version, current[0].version),
          eq(nodeUsers.deleted, false),
        ),
      );
    const affectedRows = Number((result[0] as { affectedRows?: number }).affectedRows ?? 0);
    return affectedRows === 1 ? this.findById(id) : null;
  }

  async updateUserRole(id: number, role: string): Promise<User | null> {
    const current = await this.db
      .select({ id: nodeUsers.id, version: nodeUsers.version })
      .from(nodeUsers)
      .where(and(eq(nodeUsers.id, id), eq(nodeUsers.deleted, false)))
      .limit(1);
    if (!current[0]) return null;
    const result = await this.db
      .update(nodeUsers)
      .set({ role, version: sql`${nodeUsers.version} + 1`, updatedAt: new Date() })
      .where(
        and(
          eq(nodeUsers.id, id),
          eq(nodeUsers.version, current[0].version),
          eq(nodeUsers.deleted, false),
        ),
      );
    return Number((result[0] as { affectedRows?: number }).affectedRows ?? 0) === 1
      ? this.findById(id)
      : null;
  }

  async countUsersByRole(roleCode: string): Promise<number> {
    const rows = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(nodeUsers)
      .where(and(eq(nodeUsers.role, roleCode), eq(nodeUsers.deleted, false)));
    return Number(rows[0]?.count ?? 0);
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await this.db
      .update(nodeUsers)
      .set({ deleted: true, status: 'DISABLED', updatedAt: new Date() })
      .where(and(eq(nodeUsers.id, id), eq(nodeUsers.deleted, false)));
    return Number((result[0] as { affectedRows?: number }).affectedRows ?? 0) === 1;
  }

  async createSession(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.db.insert(nodeAuthSessions).values({
      id: randomUUID(),
      userId,
      tokenHash,
      expiresAt,
    });
  }

  async findSession(tokenHash: string): Promise<SessionRecord | null> {
    const rows = await this.db
      .select({
        expiresAt: nodeAuthSessions.expiresAt,
        ...getTableColumns(nodeUsers),
      })
      .from(nodeAuthSessions)
      .innerJoin(nodeUsers, eq(nodeAuthSessions.userId, nodeUsers.id))
      .where(
        and(
          eq(nodeAuthSessions.tokenHash, tokenHash),
          gt(nodeAuthSessions.expiresAt, new Date()),
          eq(nodeUsers.deleted, false),
          eq(nodeUsers.status, 'ENABLED'),
        ),
      )
      .limit(1);
    const row = rows[0];
    if (!row) {
      await this.deleteSession(tokenHash);
      return null;
    }
    return { user: toUser(row), expiresAt: row.expiresAt };
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.db.delete(nodeAuthSessions).where(eq(nodeAuthSessions.tokenHash, tokenHash));
  }
}
