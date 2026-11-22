'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  History,
  Building2,
  ShieldCheck,
  Zap,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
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
  useGetStaffLoansQuery,
  useReviewLoanDecisionAdminMutation,
} from '@/redux/api/bankApi';
import { ILoan } from '@/types/banking';

export default function AdminLoansPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Decision Modal state
  const [decisionLoan, setDecisionLoan] = useState<ILoan | null>(null);
  const [decisionType, setDecisionType] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [decisionError, setDecisionError] = useState('');
  const [decisionSuccess, setDecisionSuccess] = useState('');

  // Repayment Ledger History Modal state
  const [inspectRepaymentsLoan, setInspectRepaymentsLoan] = useState<ILoan | null>(null);

  const { data: loansRes, isLoading, refetch } = useGetStaffLoansQuery({
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
  });

  const [reviewLoanDecisionAdmin, { isLoading: isSubmittingDecision }] =
    useReviewLoanDecisionAdminMutation();

  const loans = loansRes?.data || [];

  const filteredLoans = loans.filter((l: any) => {
    if (!searchTerm) return true;
    const applicantName = (l.userId?.name || '').toLowerCase();
    const applicantEmail = (l.userId?.email || '').toLowerCase();
    const purpose = (l.purpose || '').toLowerCase();
    const s = searchTerm.toLowerCase();
    return applicantName.includes(s) || applicantEmail.includes(s) || purpose.includes(s);
  });

  const handleOpenDecision = (loan: ILoan, decision: 'APPROVED' | 'REJECTED') => {
    setDecisionLoan(loan);
    setDecisionType(decision);
    setDecisionNotes('');
    setDecisionError('');
    setDecisionSuccess('');
  };

  const handleExecuteDecision = async () => {
    if (!decisionLoan) return;
    setDecisionError('');
    setDecisionSuccess('');

    try {
      await reviewLoanDecisionAdmin({
        id: decisionLoan._id,
        decision: decisionType,
        reviewNotes: decisionNotes.trim() || undefined,
      }).unwrap();

      setDecisionSuccess(
        decisionType === 'APPROVED'
          ? 'Loan approved! Funds have been auto-disbursed directly into the customer account.'
          : 'Loan application has been rejected.'
      );
      setTimeout(() => {
        setDecisionLoan(null);
      }, 1500);
    } catch (err: any) {
      console.error('Decision error:', err);
      setDecisionError(err?.data?.message || 'Failed to record loan decision.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Loan Underwriting & Automated Disbursement
              </h1>
              <Badge variant="danger" dot>
                EXECUTIVE RATIFICATION
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Authorize commercial & retail credit facilities with atomic fund disbursement directly into customer vaults.
            </p>
          </div>

          <Badge variant="neutral" className="font-mono">
            {loans.length} Applications Total
          </Badge>
        </div>

        {/* Filter Controls */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <Input
                placeholder="Search by customer name, email, or loan purpose..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'UNDER_REVIEW', label: 'Under Review (Staff Forwarded)' },
                  { value: 'PENDING', label: 'Pending Initial Review' },
                  { value: 'ACTIVE', label: 'Approved & Active' },
                  { value: 'PAID_OFF', label: 'Fully Settled / Paid Off' },
                  { value: 'REJECTED', label: 'Rejected Applications' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Loan Portfolios Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Profile</TableHead>
                  <TableHead>Facility & Purpose</TableHead>
                  <TableHead>Principal</TableHead>
                  <TableHead>Remaining Balance</TableHead>
                  <TableHead>Staff Notes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Approval Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLoans.length === 0 ? (
                  <TableEmptyState message="No loan applications found matching this view." colSpan={7} />
                ) : (
                  filteredLoans.map((loan: any) => {
                    const isPendingDecision =
                      loan.status === 'PENDING' || loan.status === 'UNDER_REVIEW';

                    return (
                      <TableRow key={loan._id}>
                        <TableCell>
                          <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                            {loan.userId?.name || 'Customer'}
                          </p>
                          <p className="text-[11px] text-slate-400">{loan.userId?.email || 'N/A'}</p>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                            {loan.purpose || 'Credit Facility'}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-mono">
                            {loan.termMonths} mo &bull; {loan.interestRate}% APR
                          </span>
                        </TableCell>
                        <TableCell tabularNums className="font-bold text-xs text-slate-900 dark:text-slate-100">
                          ${loan.amount.toLocaleString()} USD
                        </TableCell>
                        <TableCell tabularNums className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                          ${loan.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          {loan.staffNotes ? (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                              {loan.staffNotes}
                            </p>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">No notes</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              loan.status === 'ACTIVE'
                                ? 'success'
                                : loan.status === 'UNDER_REVIEW'
                                ? 'info'
                                : loan.status === 'PAID_OFF'
                                ? 'neutral'
                                : loan.status === 'REJECTED'
                                ? 'danger'
                                : 'warning'
                            }
                            dot
                          >
                            {loan.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {isPendingDecision ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="primary"
                                  className="h-7 text-xs px-2.5"
                                  onClick={() => handleOpenDecision(loan, 'APPROVED')}
                                  leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                                >
                                  Disburse
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  className="h-7 text-xs px-2.5"
                                  onClick={() => handleOpenDecision(loan, 'REJECTED')}
                                  leftIcon={<XCircle className="w-3.5 h-3.5" />}
                                >
                                  Reject
                                </Button>
                              </>
                            ) : (
                              loan.repayments && loan.repayments.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setInspectRepaymentsLoan(loan)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-emerald-600 text-xs font-medium cursor-pointer"
                                  title="View Repayment Ledger"
                                >
                                  <History className="w-3.5 h-3.5" />
                                  <span>Ledger ({loan.repayments.length})</span>
                                </button>
                              )
                            )}
                          </div>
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

      {/* Decision Ratification Modal */}
      {decisionLoan && (
        <Modal
          isOpen={!!decisionLoan}
          onClose={() => setDecisionLoan(null)}
          title={`Confirm Loan ${decisionType}`}
          description={`Applicant: ${(decisionLoan.userId as any)?.name} | Amount: $${decisionLoan.amount.toLocaleString()} USD`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDecisionLoan(null)}
                disabled={isSubmittingDecision}
              >
                Cancel
              </Button>
              <Button
                variant={decisionType === 'APPROVED' ? 'primary' : 'danger'}
                size="sm"
                onClick={handleExecuteDecision}
                isLoading={isSubmittingDecision}
              >
                Ratify & {decisionType === 'APPROVED' ? 'Disburse Capital' : 'Reject'}
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs text-left">
            {decisionError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {decisionError}
              </div>
            )}
            {decisionSuccess && (
              <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                {decisionSuccess}
              </div>
            )}

            {decisionType === 'APPROVED' && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2">
                <Zap className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  Automatic Disbursement: Approving this loan will automatically credit the customer&apos;s vault with ${decisionLoan.amount.toLocaleString()} USD and generate an official LOAN_DISBURSEMENT ledger record.
                </span>
              </div>
            )}

            {decisionLoan.staffNotes && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px] uppercase tracking-wider block">
                  Internal Staff Notes:
                </span>
                <p className="text-slate-600 dark:text-slate-400">{decisionLoan.staffNotes}</p>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Executive Ratification Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="Record approval authorization code, committee sign-off, or rejection reason..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Repayment History Modal */}
      {inspectRepaymentsLoan && (
        <Modal
          isOpen={!!inspectRepaymentsLoan}
          onClose={() => setInspectRepaymentsLoan(null)}
          title="Loan Repayment Audit Trail"
          description={`Loan ID: ${inspectRepaymentsLoan._id}`}
        >
          <div className="space-y-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Voucher Reference</TableHead>
                  <TableHead className="text-right">Settled Installment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inspectRepaymentsLoan.repayments.map((rep, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-xs text-slate-500">
                      {new Date(rep.paidAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell tabularNums className="font-mono text-xs font-bold">
                      {rep.transactionReference}
                    </TableCell>
                    <TableCell tabularNums className="text-right font-bold text-xs text-emerald-600">
                      ${rep.amount.toFixed(2)} USD
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
