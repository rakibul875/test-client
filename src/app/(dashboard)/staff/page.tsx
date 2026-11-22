'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  ReceiptText,
  AlertTriangle,
  Clock,
  ShieldCheck,
  CheckSquare,
  ArrowRight,
  UserPlus,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  FileQuestion,
  Eye,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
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
import {
  useGetStaffRequestsQuery,
  useGetStaffTransactionsQuery,
  useGetStaffLoansQuery,
  useGetStaffCustomersQuery,
} from '@/redux/api/bankApi';
import { useAppSelector } from '@/redux/store';

export default function StaffOverviewPage() {
  const { user } = useAppSelector((state) => state.auth);

  const { data: pendingRequestsRes } = useGetStaffRequestsQuery({ status: 'PENDING' });
  const { data: allTxnRes } = useGetStaffTransactionsQuery({ limit: 10 });
  const { data: flaggedTxnRes } = useGetStaffTransactionsQuery({ isFlagged: true });
  const { data: pendingLoansRes } = useGetStaffLoansQuery({ status: 'PENDING' });
  const { data: customersRes } = useGetStaffCustomersQuery({ limit: 5 });

  const pendingRequests = pendingRequestsRes?.data || [];
  const recentTransactions = allTxnRes?.data?.transactions || [];
  const totalTransactionsCount = allTxnRes?.data?.pagination?.total || 0;
  const flaggedTransactions = flaggedTxnRes?.data?.transactions || [];
  const pendingLoans = pendingLoansRes?.data || [];
  const totalCustomers = customersRes?.data?.pagination?.total || 0;

  return (
    <DashboardLayout allowedRoles={['STAFF']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Staff Operations Hub
              </h1>
              <Badge variant="info">Branch Officer</Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Logged in as {user?.name || 'Staff Member'} &bull; Branch Ledger Management
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/staff/customers">
              <Button size="sm" variant="primary" leftIcon={<UserPlus className="w-3.5 h-3.5" />}>
                Register Customer
              </Button>
            </Link>
            <Link href="/staff/transactions">
              <Button size="sm" variant="outline" leftIcon={<AlertTriangle className="w-3.5 h-3.5" />}>
                Monitor Flagged ({flaggedTransactions.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Operational Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pending Customer Requests */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Pending Requests
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
                  <FileQuestion className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  {pendingRequests.length}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Awaiting branch clearance
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Transactions Recorded */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Transactions
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <ReceiptText className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  {totalTransactionsCount}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Bank-wide ledger entries
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Suspicious / Flagged Transactions */}
          <Card className={flaggedTransactions.length > 0 ? 'border-amber-300 dark:border-amber-900' : ''}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Flagged Suspicious
                </span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums tracking-tight block">
                  {flaggedTransactions.length}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  AML flags awaiting admin
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Loan Applications Awaiting Review */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Pending Loans
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  {pendingLoans.length}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Ready for staff note review
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Operational Navigation Strip */}
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Staff Responsibilities & Protocols
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Verify customer identities, provision accounts, and forward loan applications with internal notes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/staff/customers">
              <Button size="sm" variant="outline" leftIcon={<Users className="w-3.5 h-3.5" />}>
                Customer Directory
              </Button>
            </Link>
            <Link href="/staff/loans">
              <Button size="sm" variant="outline" leftIcon={<CheckSquare className="w-3.5 h-3.5" />}>
                Review Loans ({pendingLoans.length})
              </Button>
            </Link>
            <Link href="/staff/transactions">
              <Button size="sm" variant="primary" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Audit Transactions
              </Button>
            </Link>
          </div>
        </div>

        {/* Grid: Pending Requests & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pending Service Requests */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Customer Service Queue</CardTitle>
                <CardDescription>Pending cashier check & withdrawal orders</CardDescription>
              </div>
              <Link href="/staff/transactions">
                <Button size="sm" variant="ghost">
                  View All &rarr;
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
                {pendingRequests.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No pending customer requests at this time.
                  </div>
                ) : (
                  pendingRequests.slice(0, 5).map((req) => (
                    <div key={req._id} className="p-4 text-xs space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {req.requestType}
                        </span>
                        <Badge variant="warning" dot>
                          PENDING
                        </Badge>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{req.title}</p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Amount: {req.amount ? `$${req.amount.toFixed(2)}` : 'N/A'}</span>
                        <span className="tabular-nums">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Bank-wide Transactions */}
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Bank Transactions</CardTitle>
                <CardDescription>Live transactions across all customer accounts</CardDescription>
              </div>
              <Link href="/staff/transactions">
                <Button size="sm" variant="ghost">
                  Audit Ledger &rarr;
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.length === 0 ? (
                    <TableEmptyState message="No transactions recorded." colSpan={4} />
                  ) : (
                    recentTransactions.slice(0, 6).map((txn) => (
                      <TableRow key={txn._id}>
                        <TableCell tabularNums className="font-mono text-xs font-bold">
                          {txn.reference}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-xs text-slate-800 dark:text-slate-200">
                            {txn.transactionType}
                          </span>
                          {txn.isFlagged && (
                            <span className="block text-[10px] text-rose-600 font-bold">
                              SUSPICIOUS
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={txn.status === 'COMPLETED' ? 'success' : 'warning'}
                            dot
                          >
                            {txn.status}
                          </Badge>
                        </TableCell>
                        <TableCell tabularNums className="text-right font-bold text-xs">
                          ${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
