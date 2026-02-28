// Subscription Plan
export interface SubscriptionPlan {
  id: string;
  name: string;
  duration_type: "monthly" | "yearly";
  price: string;
  discount_percentage: string;
}

// Plans Response
export interface SubscriptionPlansResponse {
  status: boolean;
  message: string;
  data: SubscriptionPlan[];
}

// Subscribe Request
export interface SubscribeRequest {
  plan_id: string;
}

// Subscribe Response
export interface SubscribeResponse {
  status: boolean;
  message: string;
  data: {
    plan: string;
    amount: number;
    payment_url: string;
    reference: string;
  };
}

// Active Subscription
export interface ActiveSubscription {
  id: string;
  plan_name: string;
  plan_price: string;
  discount_percentage: string;
  start_date: string;
  end_date: string;
  status: string;
  is_currently_active: boolean;
  days_remaining: number;
}

// Active Subscription Response
export interface ActiveSubscriptionResponse {
  status: boolean;
  message: string;
  data: ActiveSubscription;
}
