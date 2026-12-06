import type { Role } from '../users/user.entity';

export const ROLES_KEY = 'roles';

export interface AuthUser {
  id: number;
  role: Role;
}

// Forma mínima de la petición HTTP, con el usuario que añade el guard
export interface AuthRequest {
  headers: Record<string, string | string[] | undefined>;
  user?: AuthUser;
}