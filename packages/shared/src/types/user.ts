export type UserStatus = 'ENABLED' | 'DISABLED';
export type UserRole = string;

export interface User {
  id: number;
  username: string;
  displayName: string;
  email: string;
  department: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  displayName: string;
  email: string;
  department: string;
  password: string;
  role?: UserRole;
}
export interface UpdateUserStatusRequest {
  status: UserStatus;
}
