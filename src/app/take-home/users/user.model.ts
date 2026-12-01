export type UserRole = 'Admin' | 'Editor' | 'Viewer';

export interface User {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface UserDraft {
  name: string;
  email: string;
  role: UserRole;
}
