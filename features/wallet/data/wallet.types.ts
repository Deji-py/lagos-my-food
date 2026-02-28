// Wallet types
export interface Wallet {
  id: string;
  user_email: string;
  user_full_name: string;
  balance: string;
  total_deposited: string;
  total_spent: string;
  created_at: string;
  updated_at: string;
}

// Transaction types
export interface Transaction {
  id: string;
  user_email: string;
  transaction_type: string;
  transaction_type_display: string;
  status: string;
  status_display: string;
  amount: string;
  previous_balance: string;
  new_balance: string;
  reference_id: string;
  description: string;
  related_order_id: string | null;
  created_at: string;
}

// Payment request/response types
export interface PayWithWalletRequest {
  order_id: string;
}

export interface PayWithWalletResponse {
  message: string;
  order_id: string;
  amount_paid: number;
  transaction_id: string;
  new_balance: number;
}

export type WalletDetail = {
  id: string;
  user_email: string;
  user_full_name: string;
  balance: string;
  total_deposited: string;
  total_spent: string;
  created_at: string;
  updated_at: string;
};

// Wallet details response
export interface WalletDetailsResponse {
  data: WalletDetail;
  message: string;
  status: boolean;
}

// Wallet transactions response
export type WalletTransactionsResponse = Transaction[];

// Wallet funding initialization request
export interface InitializeWalletFundingRequest {
  amount: number;
  callback_url: string;
}

// Wallet funding initialization response
export interface InitializeWalletFundingResponse {
  status: boolean;
  message: string;
  data: {
    transaction_id: string;
    reference: string;
    authorization_url: string;
    access_code: string;
    amount: number;
  };
}

// Wallet funding verification request
export interface VerifyWalletFundingRequest {
  reference: string;
}

// Wallet funding verification response
export interface VerifyWalletFundingResponse {
  status: boolean;
  message: string;
  data: {
    reference: string;
    amount: number;
    new_balance: number;
  };
}

// Virtual Account types
export interface VirtualAccount {
  id: string;
  user_email: string;
  account_number: string;
  account_name: string;
  bank_name: string;
  bank_code: string;
  is_active: boolean;
  created_at: string;
}

export type VirtualAccountDetail = {
  id: string;
  user_email: string;
  account_number: string;
  account_name: string;
  bank_name: string;
  bank_code: string;
  is_active: boolean;
  created_at: string;
};

export interface VirtualAccountResponse {
  data: VirtualAccountDetail;
  message: string;
  status: boolean;
}

// Phone verification types
export interface RequestPhoneOTPRequest {
  phone_number: string;
}

export interface RequestPhoneOTPResponse {
  message: string;
  phone_number: string;
}

export interface VerifyPhoneOTPRequest {
  phone_number: string;
  otp: string;
}

export interface VerifyPhoneOTPResponse {
  message: string;
  phone_verified: boolean;
}
