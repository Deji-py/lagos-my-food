// User types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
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
