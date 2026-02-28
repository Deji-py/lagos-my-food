// User types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  phone_number?: string;
  is_phone_verified?: boolean;
}

// Auth session types
export interface AuthSession {
  user: User;
  access: string;
  refresh: string;
}

// Auth response types
export interface LoginResponse {
  refresh: string;
  access: string;
  user: User;
}

export interface RegisterResponse {
  refresh: string;
  access: string;
  user: User;
}

export interface RefreshTokenResponse {
  access: string;
  refresh: string;
}

// Auth state types
export interface AuthState {
  session: AuthSession | null;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
  onboardingComplete: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  phoneNumber: string | null;
  selectedDepotId: string | null;
}

// Auth request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
}

export interface RefreshTokenRequest {
  refresh: string;
}

// Email OTP verification types
export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

export interface VerifyEmailResponse {
  message: string;
  email_verified: boolean;
}

export interface ResendOTPRequest {
  email: string;
}

export interface ResendOTPResponse {
  message: string;
}

// Profile types
export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone_number: string;
  role: string;
  is_email_verified: boolean;
  is_phone_verified: boolean;
  is_fully_verified: boolean;
  assigned_depot: string | null;
  created_at: string;
  last_login: string | null;
}

export interface ProfileResponse {
  status: boolean;
  message: string;
  data: UserProfile;
}
