import type { ProfileResponseRole } from './profileResponseRole';

export interface ProfileResponse {
  displayName: string;
  email: string;
  id: string;
  /** @nullable */
  phone: string | null;
  role: ProfileResponseRole;
}
