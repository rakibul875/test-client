'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  History,
  DollarSign,
  TrendingDown,
  ChevronRight,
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
  useGetCustomerDashboardQuery,
  useGetCustomerLoansQuery,
  useApplyLoanMutation,
  useRepayLoanMutation,
} from '@/redux/api/bankApi';
import { ILoan } from '@/types/banking';

export default function CustomerLoansPage() {
  const { data: dashboardRes } = useGetCustomerDashboardQuery();
  const accounts = dashboardRes?.data?.accounts || [];

  const { data: loansRes, isLoading: isFetchingLoans } = useGetCustomerLoansQuery();
  const loans = loansRes?.data || [];

  const [applyLoanMutation, { isLoading: isApplying }] = useApplyLoanMutation();
  const [repayLoanMutation, { isLoading: isRepaying }] = useRepayLoanMutation();

  // Application form states
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [termMonths, setTermMonths] = useState('12');
  const [purpose, setPurpose] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('FULL_TIME');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Repayment Modal states
  const [repayingLoan, setRepayingLoan] = useState<ILoan | null>(null);
  const [repayAccountId, setRepayAccountId] = useState('');
  const [repayAmount, setRepayAmount] = useState('');
  const [repayError, setRepayError] = useState('');
  const [repaySuccess, setRepaySuccess] = useState('');

  // Repayment history inspection modal
  const [inspectLoan, setInspectLoan] = useState<ILoan | null>(null);

  const activeAcc =
    accounts.find((a) => a._id === selectedAccountId) || accounts[0];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const numAmount = Number(amount);
    const months = Number(termMonths);

    if (isNaN(numAmount) || numAmount < 500) {
      setErrorMessage('Minimum loan application amount is $500.');
      return;
    }

    try {
      await applyLoanMutation({
        accountId: activeAcc?._id,
        amount: numAmount,
        termMonths: months,
        purpose: purpose.trim() || 'Personal Liquidity Loan',
      }).unwrap();

      setSuccessMessage('Loan application submitted successfully! It is now under review.');
      setAmount('');
      setPurpose('');
      setMonthlyIncome('');
    } catch (err: any) {
      console.error('Loan apply error:', err);
      setErrorMessage(
        err?.data?.message || 'Failed to submit loan application. Please try again.'
      );
    }
  };

  const handleOpenRepayModal = (loan: ILoan) => {
    setRepayingLoan(loan);
    setRepayAccountId(loan.accountId ? (loan.accountId as any)._id || loan.accountId : '');
    setRepayAmount(Math.min(loan.monthlyInstallment, loan.remainingBalance).toFixed(2));
    setRepayError('');
    setRepaySuccess('');
  };

  const handleExecuteRepay = async () => {
    if (!repayingLoan) return;
    setRepayError('');
    setRepaySuccess('');

    const num = Number(repayAmount);
    if (isNaN(num) || num <= 0) {
      setRepayError('Please specify a valid payment amount greater than zero.');
      return;
    }

    try {
      await repayLoanMutation({
        id: repayingLoan._id,
        accountId: repayAccountId || undefined,
        amount: num,
      }).unwrap();

      setRepaySuccess('Payment settled successfully!');
      setTimeout(() => {
        setRepayingLoan(null);
      }, 1500);
    } catch (err: any) {
      console.error('Repay error:', err);
      setRepayError(
        err?.data?.message || 'Failed to process installment repayment. Check account balance.'
      );
    }
  };

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="space-y-6 text-left">
        {/* Page Header */}
        <div className="pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Personal & Commercial Credit Facilities
            </h1>
            <Badge variant="info">Fixed 6.5% APR</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Apply for commercial loans, review installment schedules, and make direct ledger repayments.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Application Form */}
          <div className="lg:col-span-5">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle>Apply for Credit Line</CardTitle>
                <CardDescription>Instant calculation and loan disbursement upon administrative approval</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {errorMessage && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                <form onSubmit={handleApply} className="space-y-3.5">
                  <Select
                    label="Disbursement & Repayment Vault"
                    value={selectedAccountId || activeAcc?._id}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    options={accounts.map((a) => ({
                      value: a._id,
                      label: `${a.accountType} (${a.accountNumber})`,
                    }))}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Principal Amount (USD)"
                      type="number"
                      step="100"
                      min="500"
                      placeholder="e.g. 5000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      tabularNums
                      leftIcon={<span className="text-sm font-bold text-slate-400">$</span>}
                      required
                    />

                    <Select
                      label="Term Duration"
                      value={termMonths}
                      onChange={(e) => setTermMonths(e.target.value)}
                      options={[
                        { value: '6', label: '6 Months (Half Year)' },
                        { value: '12', label: '12 Months (1 Year)' },
                        { value: '24', label: '24 Months (2 Years)' },
                        { value: '36', label: '36 Months (3 Years)' },
                        { value: '48', label: '48 Months (4 Years)' },
                      ]}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Monthly Income (USD)"
                      type="number"
                      placeholder="e.g. 4500"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      tabularNums
                    />

                    <Select
                      label="Employment Status"
                      value={employmentStatus}
                      onChange={(e) => setEmploymentStatus(e.target.value)}
                      options={[
                        { value: 'FULL_TIME', label: 'Full-Time Employed' },
                        { value: 'SELF_EMPLOYED', label: 'Self-Employed / Business' },
                        { value: 'PART_TIME', label: 'Part-Time' },
                        { value: 'RETIRED', label: 'Retired' },
                      ]}
                    />
                  </div>

                  <Input
                    label="Intended Loan Purpose"
                    placeholder="e.g. Business Inventory or Equipment Purchase"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    required
                  />

                  {/* Dynamic Installment Preview */}
                  {amount && Number(amount) >= 500 && (
                    <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Estimated Monthly Installment:</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          ${((Number(amount) * (1 + 0.065 * (Number(termMonths) / 12))) / Number(termMonths)).toFixed(2)} / mo
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Total Payback with Interest:</span>
                        <span className="tabular-nums">
                          ${(Number(amount) * (1 + 0.065 * (Number(termMonths) / 12))).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="w-full"
                      isLoading={isApplying}
                      leftIcon={<PlusCircle className="w-4 h-4" />}
                    >
                      Submit Credit Application
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Loans Ledger Column */}
          <div className="lg:col-span-7 space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>My Credit Facilities & Loans</CardTitle>
                <CardDescription>Track remaining balances, installment schedules, and make payments</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Facility</TableHead>
                      <TableHead>Principal</TableHead>
                      <TableHead>Remaining</TableHead>
                      <TableHead>Installment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loans.length === 0 ? (
                      <TableEmptyState message="No credit facilities or loans found." colSpan={6} />
                    ) : (
                      loans.map((loan) => (
                        <TableRow key={loan._id}>
                          <TableCell>
                            <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                              {loan.purpose || 'Personal Credit Line'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {loan.termMonths} mo &bull; {loan.interestRate}% APR
                            </p>
                          </TableCell>
                          <TableCell tabularNums className="font-bold text-xs">
                            ${loan.amount.toLocaleString()}
                          </TableCell>
                          <TableCell tabularNums className="font-bold text-xs text-slate-900 dark:text-slate-100">
                            ${loan.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell tabularNums className="text-xs text-slate-600 dark:text-slate-300">
                            ${loan.monthlyInstallment.toFixed(2)}/mo
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                loan.status === 'ACTIVE'
                                  ? 'success'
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
                              {loan.status === 'ACTIVE' && loan.remainingBalance > 0 && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  className="h-7 text-xs px-2.5"
                                  onClick={() => handleOpenRepayModal(loan)}
                                >
                                  Pay Installment
                                </Button>
                              )}
                              {loan.repayments && loan.repayments.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setInspectLoan(loan)}
                                  title="View Repayment Ledger"
                                  className="p-1 rounded text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                  <History className="w-4 h-4" />
                                </button>
                              )}
                            </div>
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
      </div>

      {/* Repay Modal */}
      {repayingLoan && (
        <Modal
          isOpen={!!repayingLoan}
          onClose={() => setRepayingLoan(null)}
          title="Pay Loan Installment"
          description={`Principal: $${repayingLoan.amount.toLocaleString()} | Remaining: $${repayingLoan.remainingBalance.toFixed(2)}`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRepayingLoan(null)}
                disabled={isRepaying}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleExecuteRepay}
                isLoading={isRepaying}
              >
                Confirm Payment
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs text-left">
            {repayError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {repayError}
              </div>
            )}
            {repaySuccess && (
              <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                {repaySuccess}
              </div>
            )}

            <Select
              label="Debit From Account"
              value={repayAccountId}
              onChange={(e) => setRepayAccountId(e.target.value)}
              options={accounts.map((a) => ({
                value: a._id,
                label: `${a.accountType} (${a.accountNumber}) — $${a.balance.toFixed(2)} Available`,
              }))}
            />

            <Input
              label="Installment Repayment Amount (USD)"
              type="number"
              step="0.01"
              value={repayAmount}
              onChange={(e) => setRepayAmount(e.target.value)}
              tabularNums
              leftIcon={<DollarSign className="w-4 h-4 text-slate-400" />}
              helperText={`Suggested installment: $${repayingLoan.monthlyInstallment.toFixed(2)}`}
              required
            />
          </div>
        </Modal>
      )}

      {/* Repayments History Modal */}
      {inspectLoan && (
        <Modal
          isOpen={!!inspectLoan}
          onClose={() => setInspectLoan(null)}
          title="Installment Payment History"
          description={`Audit trail for loan ${inspectLoan._id}`}
        >
          <div className="space-y-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="text-right">Amount Settled</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inspectLoan.repayments.map((rep, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-xs text-slate-500">
                      {new Date(rep.paidAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell tabularNums className="font-mono text-xs font-bold">
                      {rep.transactionReference}
                    </TableCell>
                    <TableCell tabularNums className="text-right font-bold text-xs text-emerald-600">
                      ${rep.amount.toFixed(2)}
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
