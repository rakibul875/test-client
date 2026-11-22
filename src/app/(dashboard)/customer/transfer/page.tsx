'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightLeft,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Receipt,
  Printer,
  Info,
} from 'lucide-react';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import {
  useGetCustomerDashboardQuery,
  useTransferFundsMutation,
} from '@/redux/api/bankApi';

export default function CustomerTransferPage() {
  const { data: dashboardRes } = useGetCustomerDashboardQuery();
  const accounts = dashboardRes?.data?.accounts || [];

  const [fromAccountNumber, setFromAccountNumber] = useState('');
  const [toAccountNumber, setToAccountNumber] = useState('');
  const [transferMode, setTransferMode] = useState<'external' | 'internal'>('external');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [pin, setPin] = useState('');

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [transferFunds, { isLoading }] = useTransferFundsMutation();

  // Pick first account as default if not selected
  const activeFromAcc =
    accounts.find((a) => a.accountNumber === fromAccountNumber) || accounts[0];

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const sourceAcc = fromAccountNumber || activeFromAcc?.accountNumber;
    if (!sourceAcc || !toAccountNumber.trim() || !amount || !pin.trim()) {
      setErrorMessage('Please complete all required transfer fields, including your 4-digit PIN.');
      return;
    }

    if (!/^\d{4}$/.test(pin.trim())) {
      setErrorMessage('Transaction PIN must be exactly 4 numeric digits.');
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMessage('Transfer amount must be a valid number greater than zero.');
      return;
    }

    if (sourceAcc === toAccountNumber.trim()) {
      setErrorMessage('Source and recipient account numbers cannot be identical.');
      return;
    }

    if (activeFromAcc && numAmount > activeFromAcc.balance) {
      setErrorMessage(
        `Insufficient funds. Current balance is $${activeFromAcc.balance.toFixed(2)}.`
      );
      return;
    }

    setIsConfirmModalOpen(true);
  };

  const handleExecuteTransfer = async () => {
    setErrorMessage('');
    const sourceAcc = fromAccountNumber || activeFromAcc?.accountNumber;

    try {
      const res = await transferFunds({
        fromAccountNumber: sourceAcc,
        toAccountNumber: toAccountNumber.trim(),
        amount: Number(amount),
        pin: pin.trim(),
        description: description.trim() || undefined,
      }).unwrap();

      setIsConfirmModalOpen(false);
      setSuccessReceipt(res.data);
      // Reset form
      setAmount('');
      setDescription('');
      setPin('');
    } catch (err: any) {
      console.error('Transfer failed:', err);
      setIsConfirmModalOpen(false);
      setErrorMessage(
        err?.data?.message || 'Fund transfer failed. Please verify the account number and PIN.'
      );
    }
  };

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="max-w-3xl mx-auto space-y-6 text-left">
        {/* Page Header */}
        <div className="pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Atomic Fund Transfer
            </h1>
            <Badge variant="success" dot>
              ACID Protected
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time interbank and peer-to-peer fund movement with secondary PIN authorization.
          </p>
        </div>

        {/* Transfer Form Card */}
        <Card className="shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transfer Specification</CardTitle>
                <CardDescription>Enter recipient routing and verify available liquidity</CardDescription>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setTransferMode('external');
                    setToAccountNumber('');
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    transferMode === 'external'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  To Any Customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTransferMode('internal');
                    const other = accounts.find((a) => a.accountNumber !== activeFromAcc?.accountNumber);
                    if (other) setToAccountNumber(other.accountNumber);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    transferMode === 'internal'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Between My Accounts
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Error Banner */}
            {errorMessage && (
              <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleOpenConfirm} className="space-y-4">
              {/* Origin Account Select */}
              <div className="space-y-1.5">
                <Select
                  label="Debited Origin Account"
                  value={fromAccountNumber || activeFromAcc?.accountNumber}
                  onChange={(e) => setFromAccountNumber(e.target.value)}
                  options={accounts.map((a) => ({
                    value: a.accountNumber,
                    label: `${a.accountType} (${a.accountNumber}) — Available: $${a.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                  }))}
                />
                {activeFromAcc && (
                  <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 pt-0.5">
                    <span>
                      Daily Limit: ${(activeFromAcc.dailyLimit || 10000).toLocaleString()}
                    </span>
                    <span>
                      Single Limit: ${(activeFromAcc.maxSingleLimit || 5000).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Destination Account */}
              {transferMode === 'internal' ? (
                <Select
                  label="Credited Destination Account (Your Vault)"
                  value={toAccountNumber}
                  onChange={(e) => setToAccountNumber(e.target.value)}
                  options={accounts
                    .filter((a) => a.accountNumber !== (fromAccountNumber || activeFromAcc?.accountNumber))
                    .map((a) => ({
                      value: a.accountNumber,
                      label: `${a.accountType} (${a.accountNumber}) — Balance: $${a.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                    }))}
                />
              ) : (
                <Input
                  label="Recipient Bank Account Number"
                  placeholder="e.g. ACC-1001-982341"
                  value={toAccountNumber}
                  onChange={(e) => setToAccountNumber(e.target.value)}
                  tabularNums
                  helperText="Enter the 14-character standard Apex Bank Account Number."
                  required
                />
              )}

              {/* Amount & Quick Selection */}
              <div className="space-y-2">
                <Input
                  label="Transfer Amount (USD)"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  tabularNums
                  leftIcon={<span className="text-sm font-bold text-slate-400">$</span>}
                  required
                />
                <div className="flex items-center gap-2">
                  {[50, 100, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset.toString())}
                      className="px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer tabular-nums"
                    >
                      +${preset}
                    </button>
                  ))}
                  {activeFromAcc && (
                    <button
                      type="button"
                      onClick={() => setAmount(activeFromAcc.balance.toString())}
                      className="px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                    >
                      Max Balance
                    </button>
                  )}
                </div>
              </div>

              {/* Description / Memo */}
              <Input
                label="Transfer Memo / Reference Note (Optional)"
                placeholder="e.g. Invoice #1024 or Family support"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {/* 4-digit PIN Authorization */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    4-Digit Transaction Authorization PIN
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Your cryptographic transaction PIN is required to authorize atomic ledger balance deduction.
                </p>
                <div className="max-w-[180px]">
                  <Input
                    type="password"
                    maxLength={4}
                    placeholder="••••"
                    tabularNums
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="text-center font-bold tracking-widest text-base"
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full"
                  leftIcon={<ArrowRightLeft className="w-4 h-4" />}
                >
                  Review & Authorize Transfer
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Security & Regulatory Notes */}
        <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
            <Info className="w-4 h-4 text-emerald-600" />
            <span>Institutional Clearing Guarantees</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Funds transfers are executed inside atomic ACID database sessions. Both the sender debit and receiver credit must succeed concurrently; otherwise the transaction is completely rolled back to maintain ledger integrity.
          </p>
        </div>
      </div>

      {/* Confirmation Modal Dialog */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Confirm Atomic Fund Transfer"
        description="Verify transfer parameters before executing ledger balance settlement"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsConfirmModalOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleExecuteTransfer}
              isLoading={isLoading}
            >
              Authorize & Transfer Now
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Debit Source Account:</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {fromAccountNumber || activeFromAcc?.accountNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Credit Recipient Account:</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {toAccountNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Transfer Settlement Fee:</span>
              <span className="font-bold text-emerald-600">$0.00 USD</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Total Deducted:</span>
              <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </span>
            </div>
          </div>

          {Number(amount) >= 10000 && (
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 flex items-start gap-2 text-[11px]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Note: Transfers of $10,000 or greater are automatically routed for AML compliance verification.
              </span>
            </div>
          )}
        </div>
      </Modal>

      {/* Success Receipt Modal */}
      {successReceipt && (
        <Modal
          isOpen={!!successReceipt}
          onClose={() => setSuccessReceipt(null)}
          title="Transfer Executed Successfully"
          description="Your fund transfer has been settled atomically on the ledger"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button variant="outline" size="sm" onClick={() => setSuccessReceipt(null)}>
                Close
              </Button>
              <Link href="/customer/transactions">
                <Button variant="primary" size="sm">
                  View Ledger History
                </Button>
              </Link>
            </div>
          }
        >
          <div className="text-center py-4 space-y-4 text-xs">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <p className="text-slate-500">Transferred Amount</p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight mt-0.5">
                ${successReceipt.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg space-y-1.5 text-left font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Reference Code:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{successReceipt.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Destination:</span>
                <span>{successReceipt.toAccount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cleared At:</span>
                <span>{new Date(successReceipt.createdAt).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
