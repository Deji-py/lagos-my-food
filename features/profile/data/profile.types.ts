// User Profile Update
export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
}

// Profile Update Response
export interface UpdateProfileResponse {
  status: boolean;
  message: string;
  data?: {
    id: string;
    email: string;
    phone_number: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
  };
}

// Change Password Request
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  new_password2: string;
}

// Change Password Response
export interface ChangePasswordResponse {
  status: boolean;
  message: string;
}
