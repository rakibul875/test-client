'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  ArrowRightLeft,
  FileQuestion,
  TrendingUp,
  Receipt,
  Eye,
  PlusCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { AccountSwitcher } from '@/components/customer/AccountSwitcher';
import { TransactionReceiptModal } from '@/components/customer/TransactionReceiptModal';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableEmptyState,
} from '@/components/ui/Table';
import { useGetCustomerDashboardQuery } from '@/redux/api/bankApi';
import { useAppSelector } from '@/redux/store';
import { ITransaction } from '@/types/banking';

export default function CustomerDashboardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const { data: dashboardRes, isLoading, refetch } = useGetCustomerDashboardQuery();
  const [selectedTxn, setSelectedTxn] = useState<ITransaction | null>(null);

  const dashboardData = dashboardRes?.data;
  const accounts = dashboardData?.accounts || [];

  // Filter or prioritize selected account if user switched
  const activeAccount =
    accounts.find((a) => a._id === selectedAccountId) || accounts[0];

  const recentTransactions = dashboardData?.recentTransactions || [];
  const chartData = dashboardData?.chartData || [];

  // Transaction distribution data
  let depositSum = 0;
  let withdrawalSum = 0;
  let transferSum = 0;

  recentTransactions.forEach((t) => {
    if (t.transactionType === 'DEPOSIT' || t.transactionType === 'LOAN_DISBURSEMENT') {
      depositSum += t.amount;
    } else if (t.transactionType === 'WITHDRAWAL' || t.transactionType === 'LOAN_REPAYMENT') {
      withdrawalSum += t.amount;
    } else if (t.transactionType === 'TRANSFER') {
      transferSum += t.amount;
    }
  });

  const pieData = [
    { name: 'Deposits', value: Math.max(1, depositSum) },
    { name: 'Withdrawals', value: Math.max(1, withdrawalSum) },
    { name: 'Transfers', value: Math.max(1, transferSum) },
  ];

  const PIE_COLORS = ['#059669', '#0284c7', '#475569'];

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="space-y-6 text-left">
        {/* Top Header & Account Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Welcome back, {user?.name || 'Customer'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Digital Banking Overview & Real-time Account Ledger
            </p>
          </div>

          {/* Account Switcher Component */}
          {accounts.length > 0 && (
            <AccountSwitcher accounts={accounts} />
          )}
        </div>

        {/* Financial Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Active Account Balance */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {activeAccount ? `${activeAccount.accountType} Balance` : 'Available Balance'}
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums tracking-tight block">
                  ${activeAccount ? activeAccount.balance.toLocaleString('en-US', { minimumFractionDigits: 2 }) : (dashboardData?.totalBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block truncate">
                  {activeAccount?.accountNumber || 'Total Vault Balance'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Deposits */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Deposits
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight block">
                  ${(dashboardData?.totalDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Inward transfers & settlements
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Withdrawals */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Withdrawals
                </span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  ${(dashboardData?.totalWithdrawals || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Payments, transfers & debits
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Active Loan Balance */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Active Credit / Debt
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  ${(dashboardData?.totalLoanDebt || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  {dashboardData?.activeLoansCount || 0} active credit facility
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Action Navigation Bar */}
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 pl-2">
            Quick Actions:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/customer/transfer">
              <Button size="sm" variant="primary" leftIcon={<ArrowRightLeft className="w-3.5 h-3.5" />}>
                Transfer Funds
              </Button>
            </Link>
            <Link href="/customer/requests">
              <Button size="sm" variant="outline" leftIcon={<PlusCircle className="w-3.5 h-3.5" />}>
                Deposit / Withdraw Request
              </Button>
            </Link>
            <Link href="/customer/loans">
              <Button size="sm" variant="outline" leftIcon={<CreditCard className="w-3.5 h-3.5" />}>
                Apply for Loan
              </Button>
            </Link>
            <Link href="/customer/accounts">
              <Button size="sm" variant="secondary">
                View Account Statements
              </Button>
            </Link>
          </div>
        </div>

        {/* Real Recharts Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Spending vs Monthly Deposit Bar Chart */}
          <Card className="lg:col-span-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Cash Flow & Liquidity History</CardTitle>
                  <CardDescription>
                    Monthly breakdown of inward deposits vs. outward debits (past 6 months)
                  </CardDescription>
                </div>
                <Badge variant="success" dot>
                  Live Ledger
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Bar dataKey="deposits" name="Deposits In ($)" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="withdrawals" name="Withdrawals Out ($)" fill="#475569" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Type Distribution */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Volume by Category</CardTitle>
              <CardDescription>Activity split across operations</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 w-full pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                <div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block mb-1" />
                  <p className="text-[10px] text-slate-400">Deposits</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    ${depositSum.toFixed(0)}
                  </p>
                </div>
                <div>
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block mb-1" />
                  <p className="text-[10px] text-slate-400">Withdrawals</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    ${withdrawalSum.toFixed(0)}
                  </p>
                </div>
                <div>
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600 inline-block mb-1" />
                  <p className="text-[10px] text-slate-400">Transfers</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    ${transferSum.toFixed(0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Ledger Transactions</CardTitle>
              <CardDescription>Latest atomic fund debits and credits</CardDescription>
            </div>
            <Link href="/customer/transactions">
              <Button size="sm" variant="ghost">
                View All Transactions &rarr;
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.length === 0 ? (
                  <TableEmptyState message="No recent transactions found on this account." colSpan={7} />
                ) : (
                  recentTransactions.map((txn) => {
                    const isCredit =
                      txn.transactionType === 'DEPOSIT' ||
                      txn.transactionType === 'LOAN_DISBURSEMENT';
                    return (
                      <TableRow key={txn._id}>
                        <TableCell tabularNums className="font-mono text-xs font-bold">
                          {txn.reference}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-xs">{txn.transactionType}</span>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate text-slate-600 dark:text-slate-300">
                          {txn.description || 'N/A'}
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 tabular-nums">
                          {new Date(txn.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              txn.status === 'COMPLETED'
                                ? 'success'
                                : txn.status === 'FAILED'
                                ? 'danger'
                                : 'warning'
                            }
                            dot
                          >
                            {txn.status}
                          </Badge>
                        </TableCell>
                        <TableCell
                          tabularNums
                          className={`text-right font-bold text-xs ${
                            isCredit
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {isCredit ? '+' : '-'}${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-center">
                          <button
                            onClick={() => setSelectedTxn(txn)}
                            title="Inspect Voucher"
                            className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Receipt Modal */}
      <TransactionReceiptModal
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
        transaction={selectedTxn}
      />
    </DashboardLayout>
  );
}
