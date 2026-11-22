'use client';

import React from 'react';
import { ShieldCheck, Printer, CheckCircle2, ArrowRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ITransaction } from '@/types/banking';

interface TransactionReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: ITransaction | null;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  if (!transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  const getAccountDisplay = (acc: any) => {
    if (!acc) return 'N/A';
    if (typeof acc === 'object') return acc.accountNumber || 'N/A';
    return acc;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transaction Settlement Voucher"
      description="Official banking cryptographic transaction receipt"
      maxWidth="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
          >
            Print / Save Receipt
          </Button>
        </div>
      }
    >
      <div id="printable-receipt" className="space-y-6 text-left">
        {/* Receipt Header Banner */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block leading-tight">
                Apex Bank
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Member FDIC &bull; Institutional Ledger
              </span>
            </div>
          </div>
          <Badge
            variant={
              transaction.status === 'COMPLETED'
                ? 'success'
                : transaction.status === 'FAILED'
                ? 'danger'
                : 'warning'
            }
            dot
          >
            {transaction.status}
          </Badge>
        </div>

        {/* Amount Spotlight */}
        <div className="text-center py-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Settled Transaction Amount
          </span>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums tracking-tight mt-1 block">
            ${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium inline-flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Cleared with ACID Guarantee
          </span>
        </div>

        {/* Ledger Details Grid */}
        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Reference ID</span>
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {transaction.reference}
            </span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Transaction Type</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {transaction.transactionType}
            </span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Timestamp</span>
            <span className="text-slate-800 dark:text-slate-200 tabular-nums">
              {new Date(transaction.createdAt).toLocaleString()}
            </span>
          </div>

          {transaction.fromAccount && (
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Origin Account</span>
              <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                {getAccountDisplay(transaction.fromAccount)}
              </span>
            </div>
          )}

          {transaction.toAccount && (
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Destination Account</span>
              <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                {getAccountDisplay(transaction.toAccount)}
              </span>
            </div>
          )}

          {transaction.description && (
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Memo / Description</span>
              <span className="text-slate-800 dark:text-slate-200 max-w-[240px] text-right truncate">
                {transaction.description}
              </span>
            </div>
          )}

          {transaction.isFlagged && (
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-amber-600 dark:text-amber-400">
              <span>Compliance Status</span>
              <span className="font-semibold">Flagged for AML Administrative Review</span>
            </div>
          )}
        </div>

        {/* Regulatory Watermark */}
        <div className="pt-2 text-[10px] text-slate-400 text-center leading-relaxed font-mono">
          Electronic Receipt generated automatically by Apex Banking Core.
          All atomic transfers are irreversible and logged in compliance with institutional financial standards.
        </div>
      </div>
    </Modal>
  );
};
