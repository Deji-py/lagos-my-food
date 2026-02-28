export interface InitializeOrderPaymentResponse {
  status: boolean;
  message: string;
  data: {
    transaction_id: string;
    reference: string;
    authorization_url: string;
    access_code: string;
    amount: number;
    order_id: string;
  };
}

// Payment Transaction Types
export interface PaymentTransaction {
  id: string;
  reference: string;
  amount: string;
  status: string;
  status_display: string;
  payment_type: string;
  payment_type_display: string;
  payment_source: string;
  payment_source_display: string;
  verified: boolean;
  order_id: string;
  order_total: number;
  created_at: string;
  paid_at: string | null;
  user_email?: string;
  currency?: string;
  channel?: string;
  authorization_url?: string;
  access_code?: string;
  verified_at?: string;
  updated_at?: string;
  order_details?: {
    order_id: string;
    total_price: number;
    status: string;
    is_paid: boolean;
    ordered_date: string;
    depot: any;
  };
  metadata?: Record<string, any>;
}

export interface PaymentTransactionsResponse {
  data?: PaymentTransaction[];
  message?: string;
  status?: boolean;
  results?: PaymentTransaction[];
}

export interface PaymentTransactionDetailResponse {
  id: string;
  user_email: string;
  reference: string;
  email: string;
  amount: string;
  status: string;
  status_display: string;
  payment_type: string;
  payment_type_display: string;
  payment_source: string;
  payment_source_display: string;
  verified: boolean;
  currency: string;
  channel: string;
  authorization_url?: string;
  access_code?: string;
  order_details: {
    order_id: string;
    total_price: number;
    status: string;
    is_paid: boolean;
    ordered_date: string;
    depot: any;
  };
  metadata: Record<string, any>;
  created_at: string;
  verified_at: string;
  paid_at: string | null;
  updated_at: string;
}

export interface VerifyOrderPaymentResponse {
  status: boolean;
  message: string;
  data: {
    transaction_id: string;
    reference: string;
    amount: number;
    status: string;
    order_id: string;
    order_status: string;
    is_paid: boolean;
  };
}
