// Account Models
export interface AccountResponse {
  accountId: number;
  holderName: string;
  balance: number;
  status: 'ACTIVE' | 'LOCKED' | 'CLOSED';
  rewardPoints: number;
}

// Transfer Models
export interface TransferRequest {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  idempotencyKey: string;
}

export interface TransferResponse {
  transactionId: string;
  status: 'SUCCESS' | 'FAILED';
  amount: number;
  message: string;
}

// Transaction Log Models
export interface TransactionLog {
  id: number;
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  idempotencyKey: string;
  failureReason?: string;
  createdOn: string;
}

// Reward Models
export interface RewardResponse {
  rewardId: number;
  transactionId: number;
  accountId: number;
  pointsEarned: number;
  description: string;
  createdOn: string;
}

// Error Response
export interface ErrorResponse {
  errorCode: string;
  message: string;
  timestamp: string;
}

// Login Credentials
export interface LoginCredentials {
  username: string;
  password: string;
}

// Authentication Response
export interface AuthResponse {
  username: string;
  token: string;
  accountId: number;
}
