import type { UserResponseRole } from './userResponseRole';

export interface UserResponse {
  displayName: string;
  email: string;
  id: string;
  role: UserResponseRole;
}
