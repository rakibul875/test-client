'use client';

import React, { useState } from 'react';
import {
  FileQuestion,
  PlusCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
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
import {
  useGetCustomerDashboardQuery,
  useGetCustomerRequestsQuery,
  useCreateCustomerRequestMutation,
} from '@/redux/api/bankApi';

export default function CustomerRequestsPage() {
  const { data: dashboardRes } = useGetCustomerDashboardQuery();
  const accounts = dashboardRes?.data?.accounts || [];

  const { data: requestsRes, isLoading: isFetchingRequests } = useGetCustomerRequestsQuery();
  const requests = requestsRes?.data || [];

  const [createRequestMutation, { isLoading: isSubmitting }] = useCreateCustomerRequestMutation();

  const [requestType, setRequestType] = useState<'DEPOSIT' | 'WITHDRAWAL' | 'CARD_REPLACEMENT'>('DEPOSIT');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const activeAcc =
    accounts.find((a) => a._id === selectedAccountId) || accounts[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!title.trim() || !description.trim()) {
      setErrorMessage('Please provide a title and detailed description for your request.');
      return;
    }

    const numAmount = requestType === 'CARD_REPLACEMENT' ? 0 : Number(amount);
    if (requestType !== 'CARD_REPLACEMENT') {
      if (isNaN(numAmount) || numAmount <= 0) {
        setErrorMessage('Amount must be a valid number greater than zero.');
        return;
      }
      if (requestType === 'WITHDRAWAL' && activeAcc && numAmount > activeAcc.balance) {
        setErrorMessage(
          `Insufficient funds for withdrawal. Available balance: $${activeAcc.balance.toFixed(2)}.`
        );
        return;
      }
    }

    try {
      await createRequestMutation({
        requestType,
        accountId: activeAcc?._id,
        amount: numAmount,
        title: title.trim(),
        description: description.trim(),
      }).unwrap();

      setSuccessMessage('Your request has been submitted successfully and routed for bank review.');
      setAmount('');
      setTitle('');
      setDescription('');
    } catch (err: any) {
      console.error('Request creation error:', err);
      setErrorMessage(
        err?.data?.message || 'Failed to submit request. Please try again or contact support.'
      );
    }
  };

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="space-y-6 text-left">
        {/* Page Title */}
        <div className="pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Service, Deposit & Withdrawal Requests
            </h1>
            <Badge variant="neutral">Administrative Review</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Submit cashier check deposits, branch cash withdrawals, or replacement card orders.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Column */}
          <div className="lg:col-span-5">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle>Submit New Request</CardTitle>
                <CardDescription>Select request category and specify details</CardDescription>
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

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <Select
                    label="Request Category"
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value as any)}
                    options={[
                      { value: 'DEPOSIT', label: 'Cash / Check Deposit Request' },
                      { value: 'WITHDRAWAL', label: 'Cash Withdrawal Order' },
                      { value: 'CARD_REPLACEMENT', label: 'Debit Card Replacement' },
                    ]}
                  />

                  <Select
                    label="Target Bank Account"
                    value={selectedAccountId || activeAcc?._id}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    options={accounts.map((a) => ({
                      value: a._id,
                      label: `${a.accountType} (${a.accountNumber}) — $${a.balance.toFixed(2)}`,
                    }))}
                  />

                  {requestType !== 'CARD_REPLACEMENT' && (
                    <Input
                      label="Requested Amount (USD)"
                      type="number"
                      step="0.01"
                      min="1"
                      placeholder="e.g. 2500.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      tabularNums
                      leftIcon={<span className="text-sm font-bold text-slate-400">$</span>}
                      required
                    />
                  )}

                  <Input
                    label="Subject Title"
                    placeholder="e.g. Cashier Check Endorsement #98214"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <div className="space-y-1.5 text-left">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Detailed Instructions / Memo
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide check details, branch pickup instructions, or card damage explanation..."
                      className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="w-full"
                      isLoading={isSubmitting}
                      leftIcon={<PlusCircle className="w-4 h-4" />}
                    >
                      Submit for Bank Approval
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* History Column */}
          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Request History & Status</CardTitle>
                <CardDescription>Track status changes and administrative approval notes</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Title & Account</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.length === 0 ? (
                      <TableEmptyState message="No previous service requests recorded." colSpan={5} />
                    ) : (
                      requests.map((req) => (
                        <TableRow key={req._id}>
                          <TableCell className="text-xs text-slate-500 tabular-nums">
                            {new Date(req.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                              {req.requestType}
                            </span>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium text-xs text-slate-900 dark:text-slate-100">
                              {req.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                              {req.description}
                            </p>
                            {req.reviewNotes && (
                              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                                Note: {req.reviewNotes}
                              </p>
                            )}
                          </TableCell>
                          <TableCell tabularNums className="font-bold text-xs">
                            {req.amount ? `$${req.amount.toFixed(2)}` : '—'}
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
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
