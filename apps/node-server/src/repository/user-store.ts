import type { CreateUserRequest, PageQuery, PageResult, User, UserStatus } from '@aurora/shared';

export interface UserWithPassword {
  user: User;
  passwordHash: string;
}

export interface SessionRecord {
  user: User;
  expiresAt: Date;
}

export interface CreateUserRecord extends CreateUserRequest {
  passwordHash: string;
}

export class DuplicateUserError extends Error {
  constructor(message = '登录名或邮箱已存在') {
    super(message);
    this.name = 'DuplicateUserError';
  }
}

export interface UserStore {
  pageUsers: (query: PageQuery) => Promise<PageResult<User>>;
  findByUsername: (username: string) => Promise<UserWithPassword | null>;
  findByEmail: (email: string) => Promise<User | null>;
  findById: (id: number) => Promise<User | null>;
  createUser: (input: CreateUserRecord) => Promise<User>;
  updateUserStatus: (id: number, status: UserStatus) => Promise<User | null>;
  updateUserRole: (id: number, role: string) => Promise<User | null>;
  countUsersByRole: (roleCode: string) => Promise<number>;
  deleteUser: (id: number) => Promise<boolean>;
  createSession: (userId: number, tokenHash: string, expiresAt: Date) => Promise<void>;
  findSession: (tokenHash: string) => Promise<SessionRecord | null>;
  deleteSession: (tokenHash: string) => Promise<void>;
  initialize?: () => Promise<void>;
}
