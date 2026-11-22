'use client';

import React, { useState } from 'react';
import {
  ReceiptText,
  Search,
  CheckSquare,
  AlertTriangle,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Filter,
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
  useGetStaffRequestsQuery,
  useReviewRequestAdminMutation,
} from '@/redux/api/bankApi';
import { ITransaction, IRequest } from '@/types/banking';

export default function AdminTransactionsAuditPage() {
  const [activeTab, setActiveTab] = useState<'transactions' | 'requests' | 'flagged'>('transactions');

  // Transactions query states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Selected receipt modal
  const [selectedTxn, setSelectedTxn] = useState<ITransaction | null>(null);

  // Request review modal
  const [reviewingRequest, setReviewingRequest] = useState<IRequest | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const { data: txnRes, isLoading: isTxnLoading } = useGetStaffTransactionsQuery({
    search: searchTerm.trim() || undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    isFlagged: activeTab === 'flagged' ? true : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit: 15,
  });

  const { data: requestsRes, isLoading: isReqLoading } = useGetStaffRequestsQuery({
    status: 'ALL',
  });

  const [reviewRequestAdmin, { isLoading: isReviewingReq }] = useReviewRequestAdminMutation();

  const transactions = txnRes?.data?.transactions || [];
  const pagination = txnRes?.data?.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 };
  const requests = requestsRes?.data || [];
  const pendingRequestsCount = requests.filter((r) => r.status === 'PENDING').length;

  const handleOpenReviewRequest = (req: IRequest, decision: 'APPROVED' | 'REJECTED') => {
    setReviewingRequest(req);
    setReviewDecision(decision);
    setReviewNotes('');
    setReviewError('');
    setReviewSuccess('');
  };

  const handleExecuteRequestReview = async () => {
    if (!reviewingRequest) return;
    setReviewError('');
    setReviewSuccess('');

    try {
      await reviewRequestAdmin({
        id: reviewingRequest._id,
        status: reviewDecision,
        reviewNotes: reviewNotes.trim() || undefined,
      }).unwrap();

      setReviewSuccess(`Request has been successfully ${reviewDecision.toLowerCase()}.`);
      setTimeout(() => {
        setReviewingRequest(null);
      }, 1500);
    } catch (err: any) {
      console.error('Request review error:', err);
      setReviewError(err?.data?.message || 'Failed to review request.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Audit Ledger & Service Requests Clearance
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Executive transaction audit, AML investigative logs, and cash deposit/withdrawal authorization.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => {
                setActiveTab('transactions');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'transactions'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Transactions
            </button>
            <button
              onClick={() => {
                setActiveTab('flagged');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'flagged'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Flagged AML</span>
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'requests'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Service Approvals</span>
              {pendingRequestsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* TAB 1 & 2: TRANSACTIONS & FLAGGED */}
        {(activeTab === 'transactions' || activeTab === 'flagged') && (
          <div className="space-y-4">
            {/* Filter Toolbar */}
            <Card className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="lg:col-span-2">
                  <Input
                    placeholder="Search by reference ID or memo..."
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
                      { value: 'ALL', label: 'All Operations' },
                      { value: 'TRANSFER', label: 'Transfers' },
                      { value: 'DEPOSIT', label: 'Deposits' },
                      { value: 'WITHDRAWAL', label: 'Withdrawals' },
                      { value: 'LOAN_DISBURSEMENT', label: 'Loan Disbursements' },
                      { value: 'LOAN_REPAYMENT', label: 'Loan Repayments' },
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
                      <TableHead>Operation Type</TableHead>
                      <TableHead>Account Route</TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>AML Audit</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-center">Receipt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableEmptyState message="No transactions recorded for this filter criteria." colSpan={7} />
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
                              <span className="block text-[11px] text-slate-400 max-w-[150px] truncate">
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
                                <div>
                                  <Badge variant="danger" dot>
                                    SUSPICIOUS
                                  </Badge>
                                  {txn.flagReason && (
                                    <span className="block text-[10px] text-rose-600 mt-0.5 truncate max-w-[180px]">
                                      {txn.flagReason}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <Badge variant="success" dot>
                                  VERIFIED
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell tabularNums className="text-right font-bold text-xs text-slate-900 dark:text-slate-100">
                              ${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="text-center">
                              <button
                                type="button"
                                onClick={() => setSelectedTxn(txn)}
                                className="p-1 rounded text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                title="Inspect Voucher"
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

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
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

        {/* TAB 3: SERVICE REQUEST APPROVALS */}
        {activeTab === 'requests' && (
          <Card>
            <CardHeader>
              <CardTitle>Customer Deposit & Withdrawal Requests Queue</CardTitle>
              <CardDescription>
                Approving deposit/withdrawal atomically updates balance and creates a completed transaction record
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Request Type</TableHead>
                    <TableHead>Target Account</TableHead>
                    <TableHead>Requested Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Executive Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.length === 0 ? (
                    <TableEmptyState message="No requests currently in the queue." colSpan={7} />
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
                          <span className="block text-[11px] text-slate-400 truncate max-w-[180px]">
                            {req.title}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {req.accountId?.accountNumber || 'N/A'}
                          {req.accountId && (
                            <span className="block text-[10px] text-slate-400">
                              Balance: ${req.accountId.balance?.toFixed(2)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell tabularNums className="font-bold text-xs text-slate-900 dark:text-slate-100">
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
                        <TableCell className="text-center">
                          {req.status === 'PENDING' ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <Button
                                size="sm"
                                variant="primary"
                                className="h-7 text-xs px-2.5"
                                onClick={() => handleOpenReviewRequest(req, 'APPROVED')}
                                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                className="h-7 text-xs px-2.5"
                                onClick={() => handleOpenReviewRequest(req, 'REJECTED')}
                                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                              >
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium">Reviewed</span>
                          )}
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

      {/* Review Request Modal Dialog */}
      {reviewingRequest && (
        <Modal
          isOpen={!!reviewingRequest}
          onClose={() => setReviewingRequest(null)}
          title={`Confirm ${reviewDecision} Request`}
          description={`Customer: ${(reviewingRequest.userId as any)?.name} | Amount: $${reviewingRequest.amount?.toFixed(2) || '0.00'}`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReviewingRequest(null)}
                disabled={isReviewingReq}
              >
                Cancel
              </Button>
              <Button
                variant={reviewDecision === 'APPROVED' ? 'primary' : 'danger'}
                size="sm"
                onClick={handleExecuteRequestReview}
                isLoading={isReviewingReq}
              >
                Confirm {reviewDecision}
              </Button>
            </div>
          }
        >
          <div className="space-y-3.5 text-xs text-left">
            {reviewError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {reviewError}
              </div>
            )}
            {reviewSuccess && (
              <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                {reviewSuccess}
              </div>
            )}

            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-200">{reviewingRequest.title}</p>
              <p className="text-slate-500 text-[11px]">{reviewingRequest.description}</p>
              {reviewDecision === 'APPROVED' && reviewingRequest.amount && (
                <p className="text-emerald-600 font-bold pt-1">
                  Action: Ledger balance will automatically be updated by ${reviewingRequest.amount.toFixed(2)} USD.
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Executive Review Notes / Feedback to Customer
              </label>
              <textarea
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="e.g. Approved per branch cash validation or check endorsement #..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Transaction Receipt Voucher Modal */}
      <TransactionReceiptModal
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
        transaction={selectedTxn}
      />
    </DashboardLayout>
  );
}
