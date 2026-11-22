'use client';

import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Building2,
  Copy,
  Check,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Eye,
  KeyRound,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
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
  useGetStaffCustomersQuery,
  useRegisterCustomerStaffMutation,
  useGetStaffCustomerByIdQuery,
} from '@/redux/api/bankApi';

export default function StaffCustomersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Registration Modal state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [accountType, setAccountType] = useState('SAVINGS');
  const [initialDeposit, setInitialDeposit] = useState('100');
  const [transactionPin, setTransactionPin] = useState('1234');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Customer Detail Inspect Modal state
  const [inspectCustomerId, setInspectCustomerId] = useState<string | null>(null);
  const [copiedAcc, setCopiedAcc] = useState<string | null>(null);

  const { data: customersRes, isLoading, refetch } = useGetStaffCustomersQuery({
    search: searchTerm.trim() || undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    page,
    limit: 12,
  });

  const { data: inspectCustomerRes, isFetching: isFetchingInspect } = useGetStaffCustomerByIdQuery(
    inspectCustomerId || '',
    { skip: !inspectCustomerId }
  );

  const [registerCustomerStaff, { isLoading: isRegistering }] = useRegisterCustomerStaffMutation();

  const customers = customersRes?.data?.customers || [];
  const pagination = customersRes?.data?.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 };
  const inspectData = inspectCustomerRes?.data;

  const handleCopy = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedAcc(accNum);
    setTimeout(() => setCopiedAcc(null), 2000);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name.trim() || !email.trim() || !password || !transactionPin.trim()) {
      setFormError('Name, email, password, and a 4-digit PIN are required.');
      return;
    }

    if (!/^\d{4}$/.test(transactionPin.trim())) {
      setFormError('Transaction PIN must be exactly 4 numeric digits.');
      return;
    }

    try {
      await registerCustomerStaff({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        address: address.trim(),
        accountType,
        initialDeposit: Number(initialDeposit) || 0,
        transactionPin: transactionPin.trim(),
      }).unwrap();

      setFormSuccess('Customer enrolled and initial vault provisioned successfully!');
      setTimeout(() => {
        setIsRegisterModalOpen(false);
        setName('');
        setEmail('');
        setPassword('');
        setPhone('');
        setAddress('');
        setInitialDeposit('100');
        setTransactionPin('1234');
        setFormSuccess('');
      }, 1500);
    } catch (err: any) {
      console.error('Registration failed:', err);
      setFormError(err?.data?.message || 'Failed to register customer. Check input fields.');
    }
  };

  return (
    <DashboardLayout allowedRoles={['STAFF']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Customer Directory & Account Provisioning
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verify customer identities, register accounts, and inspect active balances.
            </p>
          </div>

          <Button
            size="sm"
            variant="primary"
            onClick={() => setIsRegisterModalOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            Enroll New Customer
          </Button>
        </div>

        {/* Filter Controls */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <Input
                placeholder="Search customers by legal name, email, or telephone number..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'All Customer Statuses' },
                  { value: 'ACTIVE', label: 'Active Profiles' },
                  { value: 'INACTIVE', label: 'Inactive Profiles' },
                  { value: 'BLOCKED', label: 'Blocked / Suspended Profiles' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Customer Directory Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name & Contact</TableHead>
                  <TableHead>Profile Status</TableHead>
                  <TableHead>Linked Bank Vaults</TableHead>
                  <TableHead className="text-right">Combined Balance</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.length === 0 ? (
                  <TableEmptyState
                    message="No customer records match your search criteria."
                    colSpan={5}
                  />
                ) : (
                  customers.map((c: any) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300 uppercase">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                              {c.name}
                            </p>
                            <p className="text-[11px] text-slate-400">{c.email}</p>
                            {c.phone && <p className="text-[10px] text-slate-400">{c.phone}</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            c.status === 'ACTIVE'
                              ? 'success'
                              : c.status === 'BLOCKED'
                              ? 'danger'
                              : 'neutral'
                          }
                          dot
                        >
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {c.accounts && c.accounts.length > 0 ? (
                            c.accounts.map((acc: any) => (
                              <div
                                key={acc._id}
                                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono mr-1.5"
                              >
                                <span>{acc.accountType}</span>
                                <span className="text-slate-400">{acc.accountNumber}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No active accounts</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell tabularNums className="text-right font-bold text-xs text-slate-900 dark:text-slate-100">
                        ${(c.totalBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs px-2.5"
                          onClick={() => setInspectCustomerId(c.id)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Details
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

      {/* Customer Registration Modal */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Register New Customer & Provision Vault"
        description="Onboard a verified customer and initialize primary account limits"
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs text-left">
          {formError && (
            <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className="p-3 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Legal Full Name"
                placeholder="e.g. Jordan Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="jordan@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Temporary Password"
                type="password"
                placeholder="Min. 6 chars"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Contact Phone"
                type="tel"
                placeholder="+1 555 204 9182"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <Input
              label="Residential / Business Address"
              placeholder="123 Financial District Way, New York, NY"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Initial Account Vault Type"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value)}
                options={[
                  { value: 'SAVINGS', label: 'Savings Vault' },
                  { value: 'CURRENT', label: 'Current Operating Account' },
                  { value: 'BUSINESS', label: 'Business Treasury Account' },
                ]}
              />

              <Input
                label="Initial Cash Deposit (USD)"
                type="number"
                step="1"
                min="0"
                value={initialDeposit}
                onChange={(e) => setInitialDeposit(e.target.value)}
                tabularNums
              />
            </div>

            {/* PIN Configuration */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                <KeyRound className="w-4 h-4 text-emerald-600" />
                <span>4-Digit Transaction PIN</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Set customer&apos;s initial PIN (default 1234). Customer will use this to authorize transfers.
              </p>
              <div className="max-w-[150px]">
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="1234"
                  tabularNums
                  value={transactionPin}
                  onChange={(e) => setTransactionPin(e.target.value.replace(/\D/g, ''))}
                  className="text-center font-bold tracking-widest text-base"
                  required
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsRegisterModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isRegistering}
              >
                Confirm Enrollment
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Customer Profile Inspection Modal */}
      {inspectCustomerId && (
        <Modal
          isOpen={!!inspectCustomerId}
          onClose={() => setInspectCustomerId(null)}
          title="Customer Profile & Vault Ledger"
          description="Read-only KYC details and active account holdings"
          maxWidth="lg"
        >
          {isFetchingInspect || !inspectData ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Loading customer dossier...
            </div>
          ) : (
            <div className="space-y-5 text-xs text-left">
              {/* Profile Card */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {inspectData.customer.name}
                  </h4>
                  <Badge variant="success" dot>
                    {inspectData.customer.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-500 dark:text-slate-400 pt-1">
                  <div>
                    <span className="block text-[10px] text-slate-400">Email Address</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {inspectData.customer.email}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Telephone</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {inspectData.customer.phone || 'N/A'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[10px] text-slate-400">Registered Address</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {inspectData.customer.address || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Linked Accounts */}
              <div className="space-y-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Provisioned Bank Accounts ({inspectData.accounts.length})
                </h5>
                <div className="space-y-2">
                  {inspectData.accounts.map((acc: any) => (
                    <div
                      key={acc._id}
                      className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {acc.accountType}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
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
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Daily Limit: ${acc.dailyLimit?.toLocaleString()} &bull; Max Single: ${acc.maxSingleLimit?.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                          ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] text-emerald-600 block">{acc.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Credit Facilities */}
              {inspectData.loans && inspectData.loans.length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Credit Facilities ({inspectData.loans.length})
                  </h5>
                  <div className="space-y-1.5">
                    {inspectData.loans.map((loan: any) => (
                      <div
                        key={loan._id}
                        className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {loan.purpose || 'Personal Loan'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            ${loan.amount} &bull; {loan.termMonths} mo &bull; Status: {loan.status}
                          </p>
                        </div>
                        <span className="font-bold tabular-nums">
                          Rem: ${loan.remainingBalance.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      )}
    </DashboardLayout>
  );
}
