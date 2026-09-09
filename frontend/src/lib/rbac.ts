export type UserRole = 'ADMIN' | 'MANAGER' | 'SALES_REP'

export const USER_ROLES: UserRole[] = ['ADMIN', 'MANAGER', 'SALES_REP']

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  ADMIN: [
    'customers:read', 'customers:write', 'customers:delete',
    'leads:read', 'leads:write', 'leads:delete',
    'deals:read', 'deals:write', 'deals:delete',
    'tasks:read', 'tasks:write', 'tasks:delete',
    'users:read', 'users:write', 'users:delete',
    'reports:read', 'settings:read', 'settings:write', 'automation:write'
  ],
  MANAGER: [
    'customers:read', 'customers:write', 'leads:read', 'leads:write',
    'deals:read', 'deals:write', 'tasks:read', 'tasks:write',
    'reports:read', 'settings:read', 'automation:read'
  ],
  SALES_REP: [
    'customers:read', 'customers:write', 'leads:read', 'leads:write',
    'deals:read', 'tasks:read', 'tasks:write'
  ],
}

export const hasRoleAccess = (userRole: UserRole | undefined, allowedRoles: UserRole[]) => {
  if (!userRole) return false
  return allowedRoles.includes(userRole)
}

export const hasPermission = (userRole: UserRole | undefined, permission: string) => {
  if (!userRole) return false
  return ROLE_PERMISSIONS[userRole]?.includes(permission) ?? false
}
