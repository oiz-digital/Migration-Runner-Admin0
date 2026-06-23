export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
  SUPERADMIN: "superadmin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const PERMISSIONS = {
  // User management
  VIEW_USERS: "view_users",
  EDIT_USERS: "edit_users",
  SUSPEND_USERS: "suspend_users",
  DELETE_USERS: "delete_users",

  // KYC
  VIEW_KYC: "view_kyc",
  APPROVE_KYC: "approve_kyc",
  REJECT_KYC: "reject_kyc",

  // Financial
  VIEW_WALLETS: "view_wallets",
  PROCESS_WITHDRAWALS: "process_withdrawals",
  PROCESS_DEPOSITS: "process_deposits",

  // Markets
  VIEW_MARKETS: "view_markets",
  MANAGE_MARKETS: "manage_markets",

  // System
  VIEW_ANALYTICS: "view_analytics",
  MANAGE_SETTINGS: "manage_settings",
  MANAGE_CMS: "manage_cms",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  user: [],
  admin: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.EDIT_USERS,
    PERMISSIONS.SUSPEND_USERS,
    PERMISSIONS.VIEW_KYC,
    PERMISSIONS.APPROVE_KYC,
    PERMISSIONS.REJECT_KYC,
    PERMISSIONS.VIEW_WALLETS,
    PERMISSIONS.PROCESS_WITHDRAWALS,
    PERMISSIONS.PROCESS_DEPOSITS,
    PERMISSIONS.VIEW_MARKETS,
    PERMISSIONS.MANAGE_MARKETS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MANAGE_CMS,
  ],
  superadmin: Object.values(PERMISSIONS) as Permission[],
};
