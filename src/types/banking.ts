export type UserRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type AccountType = 'SAVINGS' | 'CHECKING' | 'CURRENT' | 'BUSINESS';
export type AccountStatus = 'ACTIVE' | 'FROZEN' | 'CLOSED';

export interface IBankAccount {
  _id: string;
  userId: string | IUser;
  accountNumber: string;
  accountType: AccountType;
  balance: number;
  currency: string;
  status: AccountStatus;
  dailyLimit: number;
  maxSingleLimit: number;
  minBalance: number;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER'
  | 'LOAN_DISBURSEMENT'
  | 'LOAN_REPAYMENT';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface ITransaction {
  _id: string;
  transactionType: TransactionType;
  fromAccount?: IBankAccount | string | null;
  toAccount?: IBankAccount | string | null;
  senderUserId?: IUser | string | null;
  receiverUserId?: IUser | string | null;
  amount: number;
  status: TransactionStatus;
  description?: string;
  reference: string;
  isFlagged: boolean;
  flagReason?: string;
  flaggedBy?: IUser | string | null;
  createdAt: string;
  updatedAt: string;
}

export type RequestType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'ACCOUNT_OPENING'
  | 'LOAN_APPLICATION'
  | 'CARD_REPLACEMENT'
  | 'SUPPORT_TICKET';

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface IRequest {
  _id: string;
  userId: IUser | string;
  accountId?: IBankAccount | string | null;
  requestType: RequestType;
  amount?: number;
  title: string;
  description: string;
  data?: Record<string, any>;
  status: RequestStatus;
  reviewedBy?: IUser | string | null;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type LoanStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'PAID_OFF';

export interface ILoanRepayment {
  amount: number;
  paidAt: string;
  transactionReference: string;
}

export interface ILoan {
  _id: string;
  userId: IUser | string;
  accountId: IBankAccount | string;
  amount: number;
  interestRate: number;
  termMonths: number;
  monthlyInstallment: number;
  remainingBalance: number;
  purpose?: string;
  status: LoanStatus;
  staffNotes?: string;
  reviewedByStaff?: IUser | string | null;
  approvedBy?: IUser | string | null;
  repayments: ILoanRepayment[];
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 'INFO' | 'TRANSACTION' | 'ALERT' | 'SECURITY';

export interface INotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

// API Response Schemas
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AuthResponse {
  token: string;
  user: IUser;
  account?: IBankAccount;
}

export interface MonthlyChartData {
  month: string;
  deposits: number;
  withdrawals: number;
}

export interface CustomerDashboardData {
  accounts: IBankAccount[];
  totalBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  activeLoansCount: number;
  totalLoanDebt: number;
  chartData: MonthlyChartData[];
  recentTransactions: ITransaction[];
}

export interface AdminAnalyticsMetrics {
  totalCustomers: number;
  totalStaff: number;
  totalAccounts: number;
  totalBankBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransactions: number;
  pendingLoansCount: number;
  activeLoansCount: number;
  totalActiveLoanDebt: number;
  pendingRequestsCount: number;
  flaggedTransactionsCount: number;
}

export interface AdminMonthlyVolume {
  month: string;
  deposits: number;
  withdrawals: number;
  transfers: number;
  volume: number;
}

export interface AccountDistribution {
  type: string;
  count: number;
  totalBalance: number;
}

export interface LoanStat {
  status: string;
  count: number;
  totalAmount: number;
}

export interface AdminAnalyticsData {
  metrics: AdminAnalyticsMetrics;
  charts: {
    monthlyVolume: AdminMonthlyVolume[];
    accountDistribution: AccountDistribution[];
    loanStats: LoanStat[];
  };
}

export interface PaginatedResponse<T> {
  transactions?: T[];
  customers?: T[];
  accounts?: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
