export type UserRole = 'admin' | 'survivor' | 'nikita';

export interface User {
  id: string;
  username: string;
  role: UserRole;
}
