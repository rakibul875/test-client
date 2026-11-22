'use client';

import React, { useState } from 'react';
import {
  Building2,
  Copy,
  Check,
  Download,
  Printer,
  ShieldCheck,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  AlertTriangle,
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
import { useGetCustomerDashboardQuery, useGetCustomerTransactionsQuery } from '@/redux/api/bankApi';
import { IBankAccount } from '@/types/banking';

export default function CustomerAccountsPage() {
  const { data: dashboardRes, isLoading } = useGetCustomerDashboardQuery();
  const { data: txnRes } = useGetCustomerTransactionsQuery({ limit: 50 });

  const accounts = dashboardRes?.data?.accounts || [];
  const transactions = txnRes?.data?.transactions || [];

  const [selectedAccount, setSelectedAccount] = useState<IBankAccount | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeAcc = selectedAccount || accounts[0];

  const handleCopy = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedId(accNum);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // CSV Statement Generator
  const handleExportCSV = () => {
    if (!activeAcc) return;

    const headers = ['Date', 'Reference', 'Type', 'Description', 'Amount (USD)', 'Status'];
    const rows = transactions
      .filter((t) => {
        const fromMatch =
          typeof t.fromAccount === 'object'
            ? t.fromAccount?.accountNumber === activeAcc.accountNumber
            : false;
        const toMatch =
          typeof t.toAccount === 'object'
            ? t.toAccount?.accountNumber === activeAcc.accountNumber
            : false;
        return fromMatch || toMatch;
      })
      .map((t) => [
        new Date(t.createdAt).toLocaleDateString(),
        t.reference,
        t.transactionType,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        t.amount.toFixed(2),
        t.status,
      ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `ApexBank_Statement_${activeAcc.accountNumber}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <DashboardLayout allowedRoles={['CUSTOMER']}>
      <div className="space-y-6 text-left">
        {/* Header with Export Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Bank Accounts & Vaults
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect account limits, regulatory balances, and export verified financial statements.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCSV}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Export CSV
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={handlePrint}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print Statement
            </Button>
          </div>
        </div>

        {/* Account Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {accounts.map((acc) => {
            const isSelected = activeAcc?._id === acc._id;
            return (
              <Card
                key={acc._id}
                onClick={() => setSelectedAccount(acc)}
                className={`cursor-pointer transition-all ${
                  isSelected
                    ? 'border-emerald-600 dark:border-emerald-500 ring-2 ring-emerald-500/10 shadow-md'
                    : 'hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                        {acc.accountType === 'BUSINESS' ? (
                          <Building2 className="w-5 h-5" />
                        ) : (
                          <Wallet className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {acc.accountType} Vault
                        </h3>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {acc.currency} Primary
                        </span>
                      </div>
                    </div>
                    <Badge
                      variant={acc.status === 'ACTIVE' ? 'success' : 'danger'}
                      dot
                    >
                      {acc.status}
                    </Badge>
                  </div>

                  {/* Account Number & Copy */}
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                        Account Number
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        {acc.accountNumber}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(acc.accountNumber);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-emerald-600 cursor-pointer"
                      title="Copy account number"
                    >
                      {copiedId === acc.accountNumber ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Balance Display */}
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider block">
                      Settled Balance
                    </span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
                      ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Limits Breakdown */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Daily Transfer Limit</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        ${(acc.dailyLimit || 10000).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Single Transfer Limit</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        ${(acc.maxSingleLimit || 5000).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Selected Account Detailed Statement Section */}
        {activeAcc && (
          <Card id="printable-statement" className="mt-8">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>{activeAcc.accountType} Official Statement</CardTitle>
                  <Badge variant="neutral" className="font-mono">
                    {activeAcc.accountNumber}
                  </Badge>
                </div>
                <CardDescription>
                  Comprehensive transaction ledger & balance verification
                </CardDescription>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Verified Vault Holdings</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  ${activeAcc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} {activeAcc.currency}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Reference Code</TableHead>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Description / Memo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length === 0 ? (
                    <TableEmptyState message="No recorded entries on this statement." colSpan={6} />
                  ) : (
                    transactions.map((txn) => {
                      const isCredit =
                        txn.transactionType === 'DEPOSIT' ||
                        txn.transactionType === 'LOAN_DISBURSEMENT';
                      return (
                        <TableRow key={txn._id}>
                          <TableCell className="text-xs text-slate-500 tabular-nums">
                            {new Date(txn.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </TableCell>
                          <TableCell tabularNums className="font-mono text-xs font-bold">
                            {txn.reference}
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-xs">{txn.transactionType}</span>
                          </TableCell>
                          <TableCell className="max-w-[240px] truncate text-slate-600 dark:text-slate-300">
                            {txn.description || 'N/A'}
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
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
