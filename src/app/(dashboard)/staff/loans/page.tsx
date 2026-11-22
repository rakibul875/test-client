'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Search,
  CreditCard,
  Clock,
  AlertCircle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ArrowRight,
  FileText,
  User,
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
  useReviewLoanStaffMutation,
} from '@/redux/api/bankApi';
import { ILoan } from '@/types/banking';

export default function StaffLoansPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Review Modal state
  const [reviewingLoan, setReviewingLoan] = useState<ILoan | null>(null);
  const [staffNotes, setStaffNotes] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const { data: loansRes, isLoading, refetch } = useGetStaffLoansQuery({
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
  });

  const [reviewLoanStaff, { isLoading: isSubmitting }] = useReviewLoanStaffMutation();

  const loans = loansRes?.data || [];

  const filteredLoans = loans.filter((l: any) => {
    if (!searchTerm) return true;
    const applicantName = (l.userId?.name || '').toLowerCase();
    const applicantEmail = (l.userId?.email || '').toLowerCase();
    const purpose = (l.purpose || '').toLowerCase();
    const s = searchTerm.toLowerCase();
    return applicantName.includes(s) || applicantEmail.includes(s) || purpose.includes(s);
  });

  const handleOpenReview = (loan: ILoan) => {
    setReviewingLoan(loan);
    setStaffNotes(loan.staffNotes || '');
    setReviewError('');
    setReviewSuccess('');
  };

  const handleForwardToAdmin = async () => {
    if (!reviewingLoan) return;
    if (!staffNotes.trim()) {
      setReviewError('Internal staff review notes are required before forwarding to Admin.');
      return;
    }

    try {
      await reviewLoanStaff({
        id: reviewingLoan._id,
        staffNotes: staffNotes.trim(),
      }).unwrap();

      setReviewSuccess('Loan application successfully annotated and forwarded to Admin (UNDER_REVIEW).');
      setTimeout(() => {
        setReviewingLoan(null);
      }, 1500);
    } catch (err: any) {
      console.error('Staff review error:', err);
      setReviewError(err?.data?.message || 'Failed to submit loan review.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['STAFF']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Loan Application Review & Assistance
              </h1>
              <Badge variant="info">Staff Underwriting</Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Review customer credit applications, add verification notes, and forward for executive sign-off.
            </p>
          </div>

          <Badge variant="neutral" className="font-mono">
            {loans.length} Applications Total
          </Badge>
        </div>

        {/* Role Advisory Notice */}
        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-xs flex items-start gap-3">
          <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Staff Underwriting Advisory
            </p>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Staff members are authorized to review customer documents and submit internal notes. Final credit approval, contract ratification, and automated fund disbursement are strictly restricted to Bank Administrators.
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <Input
                placeholder="Search by customer name, email, or stated loan purpose..."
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
                  { value: 'ALL', label: 'All Application Statuses' },
                  { value: 'PENDING', label: 'Pending Staff Review' },
                  { value: 'UNDER_REVIEW', label: 'Forwarded (Under Admin Review)' },
                  { value: 'ACTIVE', label: 'Approved & Active' },
                  { value: 'PAID_OFF', label: 'Fully Paid Off' },
                  { value: 'REJECTED', label: 'Rejected by Admin' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Loans Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Requested Facility</TableHead>
                  <TableHead>Term & Installment</TableHead>
                  <TableHead>Staff Notes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLoans.length === 0 ? (
                  <TableEmptyState
                    message="No loan applications match your filter selection."
                    colSpan={6}
                  />
                ) : (
                  filteredLoans.map((loan: any) => (
                    <TableRow key={loan._id}>
                      <TableCell>
                        <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                          {loan.userId?.name || 'Applicant'}
                        </p>
                        <p className="text-[11px] text-slate-400">{loan.userId?.email || 'N/A'}</p>
                        {loan.userId?.phone && (
                          <p className="text-[10px] text-slate-400 font-mono">{loan.userId?.phone}</p>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="font-bold text-xs text-slate-900 dark:text-slate-100 tabular-nums">
                          ${loan.amount?.toLocaleString()} USD
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[160px]">
                          {loan.purpose || 'Personal Loan'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                          ${loan.monthlyInstallment?.toFixed(2)}/mo
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {loan.termMonths} Months &bull; {loan.interestRate}% APR
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        {loan.staffNotes ? (
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                            {loan.staffNotes}
                          </p>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No notes added</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            loan.status === 'ACTIVE'
                              ? 'success'
                              : loan.status === 'UNDER_REVIEW'
                              ? 'info'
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
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs px-2.5"
                          onClick={() => handleOpenReview(loan)}
                          leftIcon={<FileText className="w-3.5 h-3.5" />}
                        >
                          {loan.status === 'PENDING' ? 'Add Notes & Forward' : 'Inspect Dossier'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Review & Forward Modal */}
      {reviewingLoan && (
        <Modal
          isOpen={!!reviewingLoan}
          onClose={() => setReviewingLoan(null)}
          title="Loan Dossier Review"
          description={`Application ID: ${reviewingLoan._id}`}
          maxWidth="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReviewingLoan(null)}
                disabled={isSubmitting}
              >
                Close
              </Button>
              {reviewingLoan.status === 'PENDING' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleForwardToAdmin}
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Forward to Admin (UNDER_REVIEW)
                </Button>
              )}
            </div>
          }
        >
          <div className="space-y-4 text-xs text-left">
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

            {/* Applicant Dossier Summary */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {(reviewingLoan.userId as any)?.name || 'Customer'}
                </span>
                <Badge
                  variant={reviewingLoan.status === 'ACTIVE' ? 'success' : 'warning'}
                  dot
                >
                  {reviewingLoan.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-500 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block">Requested Amount</span>
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    ${reviewingLoan.amount.toLocaleString()} USD
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Calculated Installment</span>
                  <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">
                    ${reviewingLoan.monthlyInstallment.toFixed(2)} / month
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Term Duration</span>
                  <span className="font-medium">{reviewingLoan.termMonths} Months</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Fixed Interest Rate</span>
                  <span className="font-medium">{reviewingLoan.interestRate}% APR</span>
                </div>
              </div>
            </div>

            {/* Internal Staff Notes */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Internal Staff Underwriting Notes &amp; Verification
              </label>
              <textarea
                rows={4}
                value={staffNotes}
                onChange={(e) => setStaffNotes(e.target.value)}
                placeholder="Record customer identification check, employment verification, debt-to-income ratio assessment, and credit evaluation notes..."
                disabled={reviewingLoan.status !== 'PENDING'}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 disabled:opacity-60"
              />
              <p className="text-[10px] text-slate-400">
                These notes will be displayed to the Executive Administrator during the final approval step.
              </p>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
