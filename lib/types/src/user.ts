export type UserRole = "user" | "admin" | "superadmin";
export type UserStatus = "active" | "suspended" | "banned" | "pending";
export type KycStatus = "none" | "pending" | "approved" | "rejected";

export interface UserPublic {
  id: number;
  email: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  role: UserRole;
  status: UserStatus;
  kycStatus: KycStatus;
  kycLevel: number;
  createdAt: string;
}

export interface UserSession {
  id: number;
  email: string;
  role: UserRole;
  twoFaEnabled: boolean;
}

export interface AuthState {
  user: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
