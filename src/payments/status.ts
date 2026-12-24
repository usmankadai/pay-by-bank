// The statuses that have a result to show the customer.
export type ResultStatus =
  | "paid"
  | "pending"
  | "checking"
  | "declined"
  | "cancelled"
  | "expired";

// "created" means the payment is saved, but the customer has not approved it yet.
export type PaymentStatus = "created" | ResultStatus;
