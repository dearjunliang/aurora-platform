import type { User } from './user.js';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthSessionResponse {
  user: User;
  expiresAt: string;
}
