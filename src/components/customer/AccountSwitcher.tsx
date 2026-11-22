'use client';

import React, { useState } from 'react';
import { Copy, Check, ChevronDown, CreditCard, Wallet, Building2 } from 'lucide-react';
import { IBankAccount } from '@/types/banking';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { setSelectedAccountId } from '@/redux/slices/accountSlice';
import { Badge } from '@/components/ui/Badge';

interface AccountSwitcherProps {
  accounts: IBankAccount[];
  onAccountChange?: (account: IBankAccount) => void;
}

export const AccountSwitcher: React.FC<AccountSwitcherProps> = ({
  accounts,
  onAccountChange,
}) => {
  const dispatch = useAppDispatch();
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);
  const [copied, setCopied] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const activeAccount =
    accounts.find((a) => a._id === selectedAccountId) || accounts[0];

  const handleSelect = (account: IBankAccount) => {
    dispatch(setSelectedAccountId(account._id));
    if (onAccountChange) onAccountChange(account);
    setDropdownOpen(false);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeAccount) return;
    navigator.clipboard.writeText(activeAccount.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!activeAccount) return null;

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'CHECKING':
      case 'CURRENT':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'BUSINESS':
        return <Building2 className="w-4 h-4 text-sky-600" />;
      default:
        return <Wallet className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="relative inline-block text-left w-full sm:w-auto">
      {/* Active Account Pill / Card */}
      <div
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center justify-between gap-3 p-2.5 sm:px-4 sm:py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            {getAccountIcon(activeAccount.accountType)}
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {activeAccount.accountType} Account
              </span>
              <Badge
                variant={activeAccount.status === 'ACTIVE' ? 'success' : 'danger'}
                className="text-[10px] py-0 px-1.5"
              >
                {activeAccount.status}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {activeAccount.accountNumber}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy account number"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pl-2 sm:pl-4 border-l border-slate-100 dark:border-slate-800 text-right">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Balance
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              ${activeAccount.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {/* Backdrop */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setDropdownOpen(false)}
        />
      )}

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute left-0 mt-2 w-full sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          <div className="p-2.5 bg-slate-50/70 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Your Available Bank Accounts
          </div>
          {accounts.map((acc) => {
            const isSelected = acc._id === activeAccount._id;
            return (
              <div
                key={acc._id}
                onClick={() => handleSelect(acc)}
                className={`p-3 flex items-center justify-between text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 font-medium'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {getAccountIcon(acc.accountType)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {acc.accountType}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {acc.accountNumber}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    {acc.currency}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
