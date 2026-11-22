'use client';

import React, { useState } from 'react';
import {
  Building2,
  Search,
  PlusCircle,
  Copy,
  Check,
  Lock,
  Unlock,
  Sliders,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
  Wallet,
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
  useGetAdminAccountsQuery,
  useCreateAccountAdminMutation,
  useUpdateAccountStatusMutation,
  useUpdateAccountLimitsMutation,
  useGetAdminCustomersQuery,
} from '@/redux/api/bankApi';
import { IBankAccount, AccountStatus } from '@/types/banking';

export default function AdminAccountsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [limitsAccount, setLimitsAccount] = useState<IBankAccount | null>(null);
  const [statusTargetAccount, setStatusTargetAccount] = useState<IBankAccount | null>(null);
  const [targetStatus, setTargetStatus] = useState<AccountStatus>('ACTIVE');

  // Form states for creating account
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [newAccountType, setNewAccountType] = useState('SAVINGS');
  const [initialBalance, setInitialBalance] = useState('0');
  const [dailyLimit, setDailyLimit] = useState('10000');
  const [maxSingleLimit, setMaxSingleLimit] = useState('5000');
  const [minBalance, setMinBalance] = useState('0');
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  // Limits adjustment states
  const [editDailyLimit, setEditDailyLimit] = useState('');
  const [editMaxSingleLimit, setEditMaxSingleLimit] = useState('');
  const [editMinBalance, setEditMinBalance] = useState('');
  const [limitsError, setLimitsError] = useState('');
  const [limitsSuccess, setLimitsSuccess] = useState('');

  const [copiedAcc, setCopiedAcc] = useState<string | null>(null);

  const { data: accountsRes, isLoading } = useGetAdminAccountsQuery({
    search: searchTerm.trim() || undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    page,
    limit: 15,
  });

  const { data: customersRes } = useGetAdminCustomersQuery({ limit: 50 });
  const customersList = customersRes?.data?.customers || [];

  const [createAccountAdmin, { isLoading: isCreating }] = useCreateAccountAdminMutation();
  const [updateAccountStatus, { isLoading: isUpdatingStatus }] = useUpdateAccountStatusMutation();
  const [updateAccountLimits, { isLoading: isUpdatingLimits }] = useUpdateAccountLimitsMutation();

  const accounts = accountsRes?.data?.accounts || [];
  const pagination = accountsRes?.data?.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 };

  const handleCopy = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedAcc(accNum);
    setTimeout(() => setCopiedAcc(null), 2000);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateSuccess('');

    if (!selectedCustomerId) {
      setCreateError('Please select a customer for this bank account.');
      return;
    }

    try {
      await createAccountAdmin({
        userId: selectedCustomerId,
        accountType: newAccountType,
        initialBalance: Number(initialBalance) || 0,
        dailyLimit: Number(dailyLimit) || 10000,
        maxSingleLimit: Number(maxSingleLimit) || 5000,
        minBalance: Number(minBalance) || 0,
      }).unwrap();

      setCreateSuccess('Bank account created successfully!');
      setTimeout(() => {
        setIsCreateModalOpen(false);
        setInitialBalance('0');
        setCreateSuccess('');
      }, 1500);
    } catch (err: any) {
      console.error('Account creation error:', err);
      setCreateError(err?.data?.message || 'Failed to create account.');
    }
  };

  const handleOpenLimitsModal = (acc: IBankAccount) => {
    setLimitsAccount(acc);
    setEditDailyLimit((acc.dailyLimit || 10000).toString());
    setEditMaxSingleLimit((acc.maxSingleLimit || 5000).toString());
    setEditMinBalance((acc.minBalance || 0).toString());
    setLimitsError('');
    setLimitsSuccess('');
  };

  const handleSaveLimits = async () => {
    if (!limitsAccount) return;
    setLimitsError('');
    setLimitsSuccess('');

    try {
      await updateAccountLimits({
        id: limitsAccount._id,
        dailyLimit: Number(editDailyLimit) || 0,
        maxSingleLimit: Number(editMaxSingleLimit) || 0,
        minBalance: Number(editMinBalance) || 0,
      }).unwrap();

      setLimitsSuccess('Account limits updated successfully.');
      setTimeout(() => {
        setLimitsAccount(null);
      }, 1500);
    } catch (err: any) {
      console.error('Limits update error:', err);
      setLimitsError(err?.data?.message || 'Failed to update account limits.');
    }
  };

  const handleExecuteStatusChange = async () => {
    if (!statusTargetAccount) return;

    try {
      await updateAccountStatus({
        id: statusTargetAccount._id,
        status: targetStatus,
      }).unwrap();

      setStatusTargetAccount(null);
    } catch (err: any) {
      console.error('Account status error:', err);
      alert(err?.data?.message || 'Failed to update account status.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Bank Account Portfolio & Limits Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Provision commercial & retail vaults, configure daily transfer ceilings, and freeze compromised accounts.
            </p>
          </div>

          <Button
            size="sm"
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Provision New Vault
          </Button>
        </div>

        {/* Filter Controls */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <Input
                placeholder="Search by account number (ACC-XXXX-XXXXXX)..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="sm:col-span-3">
              <Select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'All Vault Types' },
                  { value: 'SAVINGS', label: 'Savings Vault' },
                  { value: 'CURRENT', label: 'Current Operating' },
                  { value: 'CHECKING', label: 'Checking Account' },
                  { value: 'BUSINESS', label: 'Business Treasury' },
                ]}
              />
            </div>
            <div className="sm:col-span-3">
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'All Vault Statuses' },
                  { value: 'ACTIVE', label: 'Active Vaults' },
                  { value: 'FROZEN', label: 'Frozen Vaults' },
                  { value: 'CLOSED', label: 'Closed Vaults' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Accounts Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account Number & Type</TableHead>
                  <TableHead>Account Holder</TableHead>
                  <TableHead>Daily / Single Limits</TableHead>
                  <TableHead>Min. Balance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="text-center">Controls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.length === 0 ? (
                  <TableEmptyState message="No bank accounts match the specified criteria." colSpan={7} />
                ) : (
                  accounts.map((acc: any) => (
                    <TableRow key={acc._id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                            {acc.accountNumber}
                          </span>
                          <button
                            onClick={() => handleCopy(acc.accountNumber)}
                            className="p-0.5 text-slate-400 hover:text-emerald-600"
                          >
                            {copiedAcc === acc.accountNumber ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {acc.accountType} Vault &bull; {acc.currency}
                        </span>
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                          {acc.userId?.name || 'Customer'}
                        </p>
                        <p className="text-[11px] text-slate-400">{acc.userId?.email || 'N/A'}</p>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="tabular-nums">Daily: ${(acc.dailyLimit || 10000).toLocaleString()}</span>
                        <span className="block text-[11px] text-slate-400 tabular-nums">
                          Max: ${(acc.maxSingleLimit || 5000).toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell tabularNums className="text-xs text-slate-500 font-medium">
                        ${(acc.minBalance || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            acc.status === 'ACTIVE'
                              ? 'success'
                              : acc.status === 'FROZEN'
                              ? 'danger'
                              : 'neutral'
                          }
                          dot
                        >
                          {acc.status}
                        </Badge>
                      </TableCell>
                      <TableCell tabularNums className="text-right font-bold text-xs text-slate-900 dark:text-slate-100">
                        ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2"
                            onClick={() => handleOpenLimitsModal(acc)}
                            leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                          >
                            Limits
                          </Button>

                          {acc.status === 'ACTIVE' ? (
                            <Button
                              size="sm"
                              variant="danger"
                              className="h-7 text-xs px-2"
                              onClick={() => {
                                setStatusTargetAccount(acc);
                                setTargetStatus('FROZEN');
                              }}
                              leftIcon={<Lock className="w-3.5 h-3.5" />}
                            >
                              Freeze
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs px-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              onClick={() => {
                                setStatusTargetAccount(acc);
                                setTargetStatus('ACTIVE');
                              }}
                              leftIcon={<Unlock className="w-3.5 h-3.5" />}
                            >
                              Unfreeze
                            </Button>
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

      {/* Provision New Account Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Provision New Customer Vault"
        description="Allocate an institutional bank account with customized limits"
      >
        <div className="space-y-4 text-xs text-left">
          {createError && (
            <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
              {createError}
            </div>
          )}
          {createSuccess && (
            <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
              {createSuccess}
            </div>
          )}

          <form onSubmit={handleCreateSubmit} className="space-y-3.5">
            <Select
              label="Account Holder (Customer)"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              options={[
                { value: '', label: 'Select a Customer Profile...' },
                ...customersList.map((c: any) => ({
                  value: c.id,
                  label: `${c.name} (${c.email})`,
                })),
              ]}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Account Vault Type"
                value={newAccountType}
                onChange={(e) => setNewAccountType(e.target.value)}
                options={[
                  { value: 'SAVINGS', label: 'Savings Vault' },
                  { value: 'CURRENT', label: 'Current Operating' },
                  { value: 'CHECKING', label: 'Checking Account' },
                  { value: 'BUSINESS', label: 'Business Treasury' },
                ]}
              />

              <Input
                label="Initial Capital Deposit (USD)"
                type="number"
                step="1"
                min="0"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                tabularNums
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Input
                label="Daily Limit"
                type="number"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(e.target.value)}
                tabularNums
              />
              <Input
                label="Max Single"
                type="number"
                value={maxSingleLimit}
                onChange={(e) => setMaxSingleLimit(e.target.value)}
                tabularNums
              />
              <Input
                label="Min Balance"
                type="number"
                value={minBalance}
                onChange={(e) => setMinBalance(e.target.value)}
                tabularNums
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isCreating}>
                Provision Vault
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Adjust Limits Modal */}
      {limitsAccount && (
        <Modal
          isOpen={!!limitsAccount}
          onClose={() => setLimitsAccount(null)}
          title="Configure Transaction Limits"
          description={`Vault: ${limitsAccount.accountType} (${limitsAccount.accountNumber})`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setLimitsAccount(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveLimits}
                isLoading={isUpdatingLimits}
              >
                Save Limits
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs text-left">
            {limitsError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {limitsError}
              </div>
            )}
            {limitsSuccess && (
              <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                {limitsSuccess}
              </div>
            )}

            <Input
              label="Daily Transfer Limit (USD)"
              type="number"
              step="100"
              min="0"
              value={editDailyLimit}
              onChange={(e) => setEditDailyLimit(e.target.value)}
              tabularNums
              helperText="Maximum cumulative outbound transfers permitted per 24-hour cycle."
            />

            <Input
              label="Maximum Single Transfer Limit (USD)"
              type="number"
              step="100"
              min="0"
              value={editMaxSingleLimit}
              onChange={(e) => setEditMaxSingleLimit(e.target.value)}
              tabularNums
              helperText="Maximum allowed per single atomic transfer transaction."
            />

            <Input
              label="Minimum Required Vault Balance (USD)"
              type="number"
              step="10"
              min="0"
              value={editMinBalance}
              onChange={(e) => setEditMinBalance(e.target.value)}
              tabularNums
              helperText="Minimum balance floor that cannot be breached during transfers."
            />
          </div>
        </Modal>
      )}

      {/* Status Confirmation Modal (Freeze / Unfreeze) */}
      {statusTargetAccount && (
        <Modal
          isOpen={!!statusTargetAccount}
          onClose={() => setStatusTargetAccount(null)}
          title={targetStatus === 'FROZEN' ? 'Freeze Bank Account' : 'Unfreeze Bank Account'}
          description={`Account Number: ${statusTargetAccount.accountNumber}`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStatusTargetAccount(null)}
                disabled={isUpdatingStatus}
              >
                Cancel
              </Button>
              <Button
                variant={targetStatus === 'FROZEN' ? 'danger' : 'primary'}
                size="sm"
                onClick={handleExecuteStatusChange}
                isLoading={isUpdatingStatus}
              >
                Confirm {targetStatus}
              </Button>
            </div>
          }
        >
          <div className="space-y-3 text-xs text-left">
            <p className="text-slate-600 dark:text-slate-400">
              Are you sure you want to change the status of this account to{' '}
              <strong className="text-slate-900 dark:text-slate-100">{targetStatus}</strong>?
            </p>
            {targetStatus === 'FROZEN' && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Freezing this account will immediately reject all outward debit transfers and loan repayments. Inward deposits will still be held.
                </span>
              </div>
            )}
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
