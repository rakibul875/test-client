import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  ApiResponse,
  AuthResponse,
  CustomerDashboardData,
  AdminAnalyticsData,
  IBankAccount,
  ITransaction,
  IRequest,
  ILoan,
  INotification,
  IUser,
  PaginatedResponse,
} from "@/types/banking";

export const bankApi = createApi({
  reducerPath: "bankApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api",
    prepareHeaders: (headers) => {
      let token: string | null = null;
      if (typeof window !== "undefined") {
        token = localStorage.getItem("apex_token");
      }
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    "User",
    "Account",
    "Transaction",
    "Request",
    "Loan",
    "Notification",
  ],
  endpoints: (builder) => ({
    // ================= AUTH ENDPOINTS =================
    login: builder.mutation<
      ApiResponse<AuthResponse>,
      { email: string; password: string }
    >({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["User", "Account"],
    }),

    register: builder.mutation<
      ApiResponse<AuthResponse>,
      {
        name: string;
        email: string;
        password: string;
        phone?: string;
        address?: string;
        transactionPin: string;
      }
    >({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User", "Account"],
    }),

    getMe: builder.query<
      ApiResponse<{ user: IUser; accounts: IBankAccount[] }>,
      void
    >({
      query: () => "/auth/me",
      providesTags: ["User", "Account"],
    }),

    // ================= CUSTOMER ENDPOINTS =================
    getCustomerDashboard: builder.query<
      ApiResponse<CustomerDashboardData>,
      void
    >({
      query: () => "/customer/dashboard",
      providesTags: ["Account", "Transaction", "Loan"],
    }),

    transferFunds: builder.mutation<
      ApiResponse<{
        reference: string;
        amount: number;
        fromAccount: string;
        toAccount: string;
        isFlagged: boolean;
        createdAt: string;
      }>,
      {
        fromAccountNumber: string;
        toAccountNumber: string;
        amount: number;
        pin: string;
        description?: string;
      }
    >({
      query: (body) => ({
        url: "/customer/transfer",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Account", "Transaction", "Notification"],
    }),

    createCustomerRequest: builder.mutation<
      ApiResponse<IRequest>,
      {
        requestType: string;
        accountId?: string;
        amount?: number;
        title: string;
        description: string;
        data?: Record<string, any>;
      }
    >({
      query: (body) => ({
        url: "/customer/requests",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Request", "Account"],
    }),

    getCustomerRequests: builder.query<ApiResponse<IRequest[]>, void>({
      query: () => "/customer/requests",
      providesTags: ["Request"],
    }),

    getCustomerTransactions: builder.query<
      ApiResponse<{
        transactions: ITransaction[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>,
      {
        search?: string;
        type?: string;
        startDate?: string;
        endDate?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => ({
        url: "/customer/transactions",
        params: params || {},
      }),
      providesTags: ["Transaction"],
    }),

    applyLoan: builder.mutation<
      ApiResponse<ILoan>,
      {
        accountId: string;
        amount: number;
        termMonths: number;
        purpose?: string;
      }
    >({
      query: (body) => ({
        url: "/customer/loans",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Loan", "Notification"],
    }),

    getCustomerLoans: builder.query<ApiResponse<ILoan[]>, void>({
      query: () => "/customer/loans",
      providesTags: ["Loan"],
    }),

    repayLoan: builder.mutation<
      ApiResponse<{
        paidAmount: number;
        remainingBalance: number;
        status: string;
        reference: string;
      }>,
      { id: string; accountId?: string; amount?: number }
    >({
      query: ({ id, ...body }) => ({
        url: `/customer/loans/${id}/repay`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Loan", "Account", "Transaction", "Notification"],
    }),

    getNotifications: builder.query<
      ApiResponse<{ notifications: INotification[]; unreadCount: number }>,
      void
    >({
      query: () => "/customer/notifications",
      providesTags: ["Notification"],
    }),

    markNotificationRead: builder.mutation<ApiResponse<any>, string>({
      query: (id) => ({
        url: `/customer/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),

    // ================= STAFF ENDPOINTS =================
    registerCustomerStaff: builder.mutation<
      ApiResponse<{ customer: IUser; account: IBankAccount }>,
      {
        name: string;
        email: string;
        password: string;
        phone?: string;
        address?: string;
        transactionPin?: string;
        accountType?: string;
        initialDeposit?: number;
      }
    >({
      query: (body) => ({
        url: "/staff/register-customer",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User", "Account", "Transaction"],
    }),

    getStaffCustomers: builder.query<
      ApiResponse<{
        customers: any[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>,
      { search?: string; status?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: "/staff/customers",
        params: params || {},
      }),
      providesTags: ["User", "Account"],
    }),

    getStaffCustomerById: builder.query<
      ApiResponse<{
        customer: IUser;
        accounts: IBankAccount[];
        loans: ILoan[];
        recentTransactions: ITransaction[];
      }>,
      string
    >({
      query: (id) => `/staff/customers/${id}`,
      providesTags: ["User", "Account", "Loan", "Transaction"],
    }),

    getStaffAccountById: builder.query<
      ApiResponse<{ account: IBankAccount; transactions: ITransaction[] }>,
      string
    >({
      query: (id) => `/staff/accounts/${id}`,
      providesTags: ["Account", "Transaction"],
    }),

    getStaffTransactions: builder.query<
      ApiResponse<{
        transactions: ITransaction[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>,
      {
        search?: string;
        type?: string;
        status?: string;
        isFlagged?: boolean;
        startDate?: string;
        endDate?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => ({
        url: "/staff/transactions",
        params: params || {},
      }),
      providesTags: ["Transaction"],
    }),

    flagTransaction: builder.mutation<
      ApiResponse<ITransaction>,
      { id: string; flagReason: string }
    >({
      query: ({ id, flagReason }) => ({
        url: `/staff/transactions/${id}/flag`,
        method: "PATCH",
        body: { flagReason },
      }),
      invalidatesTags: ["Transaction", "Notification"],
    }),

    getStaffRequests: builder.query<
      ApiResponse<IRequest[]>,
      { status?: string; type?: string } | void
    >({
      query: (params) => ({
        url: "/staff/requests",
        params: params || {},
      }),
      providesTags: ["Request"],
    }),

    getStaffLoans: builder.query<
      ApiResponse<ILoan[]>,
      { status?: string } | void
    >({
      query: (params) => ({
        url: "/staff/loans",
        params: params || {},
      }),
      providesTags: ["Loan"],
    }),

    reviewLoanStaff: builder.mutation<
      ApiResponse<ILoan>,
      { id: string; staffNotes: string }
    >({
      query: ({ id, staffNotes }) => ({
        url: `/staff/loans/${id}/review`,
        method: "PATCH",
        body: { staffNotes },
      }),
      invalidatesTags: ["Loan", "Notification"],
    }),

    // ================= ADMIN ENDPOINTS =================
    getAdminAnalytics: builder.query<ApiResponse<AdminAnalyticsData>, void>({
      query: () => "/admin/analytics",
      providesTags: ["User", "Account", "Transaction", "Loan", "Request"],
    }),

    getAdminCustomers: builder.query<
      ApiResponse<{
        customers: any[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>,
      { search?: string; status?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: "/admin/customers",
        params: params || {},
      }),
      providesTags: ["User"],
    }),

    updateCustomerStatus: builder.mutation<
      ApiResponse<any>,
      { id: string; status: "ACTIVE" | "INACTIVE" | "BLOCKED" }
    >({
      query: ({ id, status }) => ({
        url: `/admin/customers/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["User", "Notification"],
    }),

    getAdminAccounts: builder.query<
      ApiResponse<{
        accounts: IBankAccount[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>,
      {
        search?: string;
        status?: string;
        type?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => ({
        url: "/admin/accounts",
        params: params || {},
      }),
      providesTags: ["Account"],
    }),

    createAccountAdmin: builder.mutation<
      ApiResponse<IBankAccount>,
      {
        userId: string;
        accountType?: string;
        initialBalance?: number;
        currency?: string;
        dailyLimit?: number;
        maxSingleLimit?: number;
        minBalance?: number;
      }
    >({
      query: (body) => ({
        url: "/admin/accounts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Account", "Transaction", "Notification"],
    }),

    updateAccountStatus: builder.mutation<
      ApiResponse<IBankAccount>,
      { id: string; status: "ACTIVE" | "FROZEN" | "CLOSED" }
    >({
      query: ({ id, status }) => ({
        url: `/admin/accounts/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Account", "Notification"],
    }),

    updateAccountLimits: builder.mutation<
      ApiResponse<IBankAccount>,
      {
        id: string;
        dailyLimit?: number;
        maxSingleLimit?: number;
        minBalance?: number;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/accounts/${id}/limits`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Account"],
    }),

    reviewRequestAdmin: builder.mutation<
      ApiResponse<IRequest>,
      { id: string; status: "APPROVED" | "REJECTED"; reviewNotes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/requests/${id}/review`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Request", "Account", "Transaction", "Notification"],
    }),

    reviewLoanDecisionAdmin: builder.mutation<
      ApiResponse<ILoan>,
      { id: string; decision: "APPROVED" | "REJECTED"; reviewNotes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/loans/${id}/decision`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Loan", "Account", "Transaction", "Notification"],
    }),
  }),
});

export const {
  // Auth
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  // Customer
  useGetCustomerDashboardQuery,
  useTransferFundsMutation,
  useCreateCustomerRequestMutation,
  useGetCustomerRequestsQuery,
  useGetCustomerTransactionsQuery,
  useApplyLoanMutation,
  useGetCustomerLoansQuery,
  useRepayLoanMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  // Staff
  useRegisterCustomerStaffMutation,
  useGetStaffCustomersQuery,
  useGetStaffCustomerByIdQuery,
  useGetStaffAccountByIdQuery,
  useGetStaffTransactionsQuery,
  useFlagTransactionMutation,
  useGetStaffRequestsQuery,
  useGetStaffLoansQuery,
  useReviewLoanStaffMutation,
  // Admin
  useGetAdminAnalyticsQuery,
  useGetAdminCustomersQuery,
  useUpdateCustomerStatusMutation,
  useGetAdminAccountsQuery,
  useCreateAccountAdminMutation,
  useUpdateAccountStatusMutation,
  useUpdateAccountLimitsMutation,
  useReviewRequestAdminMutation,
  useReviewLoanDecisionAdminMutation,
} = bankApi;
