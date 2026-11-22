'use client';

import React, { useState } from 'react';
import {
  ReceiptText,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Receipt,
  FileQuestion,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { TransactionReceiptModal } from '@/components/customer/TransactionReceiptModal';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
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
  useGetStaffTransactionsQuery,
  useFlagTransactionMutation,
  useGetStaffRequestsQuery,
} from '@/redux/api/bankApi';
import { ITransaction } from '@/types/banking';

export default function StaffTransactionsPage() {
  const [activeTab, setActiveTab] = useState<'transactions' | 'requests'>('transactions');

  // Transaction query states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [flagFilter, setFlagFilter] = useState<'all' | 'flagged'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Flag Suspicious Transaction Modal states
  const [flaggingTxn, setFlaggingTxn] = useState<ITransaction | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [flagError, setFlagError] = useState('');
  const [flagSuccess, setFlagSuccess] = useState('');

  // Selected receipt modal
  const [selectedTxn, setSelectedTxn] = useState<ITransaction | null>(null);

  const { data: txnRes, isLoading: isTxnLoading } = useGetStaffTransactionsQuery({
    search: searchTerm.trim() || undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    isFlagged: flagFilter === 'flagged' ? true : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit: 15,
  });

  const { data: requestsRes, isLoading: isReqLoading } = useGetStaffRequestsQuery({
    status: 'ALL',
  });

  const [flagTransactionMutation, { isLoading: isFlagging }] = useFlagTransactionMutation();

  const transactions = txnRes?.data?.transactions || [];
  const pagination = txnRes?.data?.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 };
  const requests = requestsRes?.data || [];

  const handleOpenFlagModal = (txn: ITransaction) => {
    setFlaggingTxn(txn);
    setFlagReason('');
    setFlagError('');
    setFlagSuccess('');
  };

  const handleExecuteFlag = async () => {
    if (!flaggingTxn) return;
    if (!flagReason.trim()) {
      setFlagError('Please specify the AML or operational reason for flagging this transaction.');
      return;
    }

    try {
      await flagTransactionMutation({
        id: flaggingTxn._id,
        flagReason: flagReason.trim(),
      }).unwrap();

      setFlagSuccess('Transaction flagged and escalated to Executive Admin compliance queue.');
      setTimeout(() => {
        setFlaggingTxn(null);
      }, 1500);
    } catch (err: any) {
      console.error('Flag error:', err);
      setFlagError(err?.data?.message || 'Failed to flag transaction. Please try again.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['STAFF']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Transaction Monitoring & AML Audit
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monitor bank-wide fund movements, investigate velocity anomalies, and review customer cash requests.
            </p>
          </div>

          {/* Section Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'transactions'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Bank Transactions
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'requests'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Customer Cash Requests ({requests.filter((r) => r.status === 'PENDING').length})
            </button>
          </div>
        </div>

        {/* TAB 1: ALL TRANSACTIONS */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            {/* Filter Toolbar */}
            <Card className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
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

                <div>
                  <Select
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { value: 'ALL', label: 'All Types' },
                      { value: 'TRANSFER', label: 'Transfers' },
                      { value: 'DEPOSIT', label: 'Deposits' },
                      { value: 'WITHDRAWAL', label: 'Withdrawals' },
                      { value: 'LOAN_DISBURSEMENT', label: 'Loan Disbursements' },
                      { value: 'LOAN_REPAYMENT', label: 'Loan Repayments' },
                    ]}
                  />
                </div>

                <div>
                  <Select
                    value={flagFilter}
                    onChange={(e) => {
                      setFlagFilter(e.target.value as any);
                      setPage(1);
                    }}
                    options={[
                      { value: 'all', label: 'All Flag States' },
                      { value: 'flagged', label: 'Flagged Suspicious Only' },
                    ]}
                  />
                </div>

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
            </Card>

            {/* Transactions Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Accounts Involved</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Compliance</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableEmptyState
                        message="No transaction records match the specified filters."
                        colSpan={7}
                      />
                    ) : (
                      transactions.map((txn) => {
                        const fromAcc =
                          typeof txn.fromAccount === 'object'
                            ? txn.fromAccount?.accountNumber
                            : txn.fromAccount;
                        const toAcc =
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
                              <span className="block text-[11px] text-slate-400 truncate max-w-[150px]">
                                {txn.description || 'N/A'}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono text-[11px] text-slate-500">
                              {fromAcc && <div>From: {fromAcc}</div>}
                              {toAcc && <div>To: {toAcc}</div>}
                            </TableCell>
                            <TableCell className="text-xs text-slate-500 tabular-nums">
                              {new Date(txn.createdAt).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </TableCell>
                            <TableCell>
                              {txn.isFlagged ? (
                                <Badge variant="danger" dot title={txn.flagReason}>
                                  SUSPICIOUS
                                </Badge>
                              ) : (
                                <Badge variant="success" dot>
                                  CLEARED
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell tabularNums className="text-right font-bold text-xs text-slate-900 dark:text-slate-100">
                              ${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedTxn(txn)}
                                  className="p-1 rounded text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Inspect Voucher"
                                >
                                  <Receipt className="w-4 h-4" />
                                </button>
                                {!txn.isFlagged && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenFlagModal(txn)}
                                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                    title="Flag as Suspicious for Admin"
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Page {pagination.page} of {pagination.totalPages} ({pagination.total} entries)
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
        )}

        {/* TAB 2: PENDING SERVICE REQUESTS */}
        {activeTab === 'requests' && (
          <Card>
            <CardHeader>
              <CardTitle>Customer Cash & Service Requests</CardTitle>
              <CardDescription>Review cashier checks, cash withdrawals, and replacement card requests</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Request Type</TableHead>
                    <TableHead>Details & Memo</TableHead>
                    <TableHead>Requested Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.length === 0 ? (
                    <TableEmptyState message="No requests recorded in the queue." colSpan={6} />
                  ) : (
                    requests.map((req: any) => (
                      <TableRow key={req._id}>
                        <TableCell>
                          <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                            {req.userId?.name || 'Customer'}
                          </p>
                          <p className="text-[11px] text-slate-400">{req.userId?.email || 'N/A'}</p>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                            {req.requestType}
                          </span>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-xs text-slate-800 dark:text-slate-200">
                            {req.title}
                          </p>
                          <p className="text-[11px] text-slate-400 max-w-[240px] truncate">
                            {req.description}
                          </p>
                        </TableCell>
                        <TableCell tabularNums className="font-bold text-xs">
                          {req.amount ? `$${req.amount.toFixed(2)}` : '—'}
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 tabular-nums">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              req.status === 'APPROVED'
                                ? 'success'
                                : req.status === 'REJECTED'
                                ? 'danger'
                                : 'warning'
                            }
                            dot
                          >
                            {req.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Flag Suspicious Transaction Modal */}
      {flaggingTxn && (
        <Modal
          isOpen={!!flaggingTxn}
          onClose={() => setFlaggingTxn(null)}
          title="Flag Suspicious Transaction"
          description={`Reference: ${flaggingTxn.reference} | Amount: $${flaggingTxn.amount.toLocaleString()}`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFlaggingTxn(null)}
                disabled={isFlagging}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleExecuteFlag}
                isLoading={isFlagging}
              >
                Submit AML Flag
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs text-left">
            {flagError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {flagError}
              </div>
            )}
            {flagSuccess && (
              <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                {flagSuccess}
              </div>
            )}

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Flagging this transaction will immediately mark it as Suspicious and alert the Executive Administration for compliance audit.
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Reason for Suspicion (Required)
              </label>
              <textarea
                rows={3}
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                placeholder="e.g. Rapid successive transfers below daily limit, unverified beneficiary, or inconsistent routing pattern..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs p-3 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                required
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Transaction Receipt Modal */}
      <TransactionReceiptModal
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
        transaction={selectedTxn}
      />
    </DashboardLayout>
  );
}
