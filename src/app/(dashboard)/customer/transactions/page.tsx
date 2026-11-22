'use client';

import React, { useState } from 'react';
import {
  ReceiptText,
  Search,
  Filter,
  Receipt,
  Download,
  Calendar,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { TransactionReceiptModal } from '@/components/customer/TransactionReceiptModal';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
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
import { useGetCustomerTransactionsQuery } from '@/redux/api/bankApi';
import { ITransaction } from '@/types/banking';

export default function CustomerTransactionsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedTxn, setSelectedTxn] = useState<ITransaction | null>(null);

  const { data: txnRes, isLoading, refetch } = useGetCustomerTransactionsQuery({
    search: searchTerm.trim() || undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit: 10,
  });

  const transactions = txnRes?.data?.transactions || [];
  const pagination = txnRes?.data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('ALL');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Transaction History & Vouchers
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Comprehensive cryptographically recorded ledger entries and downloadable receipts.
            </p>
          </div>
          <Badge variant="neutral" className="font-mono">
            {pagination.total} Recorded Transactions
          </Badge>
        </div>

        {/* Filter Controls Toolbar */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search Input */}
            <div className="lg:col-span-2">
              <Input
                placeholder="Search by Reference (TXN-...) or memo..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>

            {/* Type Selector */}
            <div>
              <Select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'All Transaction Types' },
                  { value: 'TRANSFER', label: 'Fund Transfers' },
                  { value: 'DEPOSIT', label: 'Cash / Check Deposits' },
                  { value: 'WITHDRAWAL', label: 'Cash Withdrawals' },
                  { value: 'LOAN_DISBURSEMENT', label: 'Loan Disbursements' },
                  { value: 'LOAN_REPAYMENT', label: 'Loan Repayments' },
                ]}
              />
            </div>

            {/* Date Filters */}
            <div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {(searchTerm || typeFilter !== 'ALL' || startDate || endDate) && (
            <div className="pt-3 flex items-center justify-between text-xs">
              <span className="text-slate-500">Filtered view active</span>
              <button
                onClick={handleResetFilters}
                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          )}
        </Card>

        {/* Transaction Ledger Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description / Memo</TableHead>
                  <TableHead>Origin / Destination</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-center">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableEmptyState
                    message="No transactions match your search and filter criteria."
                    colSpan={8}
                  />
                ) : (
                  transactions.map((txn) => {
                    const isCredit =
                      txn.transactionType === 'DEPOSIT' ||
                      txn.transactionType === 'LOAN_DISBURSEMENT';

                    const fromAccNum =
                      typeof txn.fromAccount === 'object'
                        ? txn.fromAccount?.accountNumber
                        : txn.fromAccount;
                    const toAccNum =
                      typeof txn.toAccount === 'object'
                        ? txn.toAccount?.accountNumber
                        : txn.toAccount;

                    return (
                      <TableRow key={txn._id}>
                        <TableCell tabularNums className="font-mono text-xs font-bold">
                          {txn.reference}
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                            {txn.transactionType}
                          </span>
                          {txn.isFlagged && (
                            <span className="block text-[10px] text-amber-600 font-medium">
                              AML Flagged
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[180px] truncate text-slate-600 dark:text-slate-300">
                          {txn.description || 'N/A'}
                        </TableCell>
                        <TableCell className="font-mono text-[11px] text-slate-500">
                          {fromAccNum && <div>From: {fromAccNum}</div>}
                          {toAccNum && <div>To: {toAccNum}</div>}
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
                            title="Download PDF Receipt"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition-colors cursor-pointer text-xs font-medium"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Voucher</span>
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage(pagination.page - 1)}
                    leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage(pagination.page + 1)}
                    rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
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
