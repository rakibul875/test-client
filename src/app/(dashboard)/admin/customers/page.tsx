'use client';

import React, { useState } from 'react';
import {
  Users,
  Search,
  Building2,
  ShieldAlert,
  ShieldCheck,
  Check,
  Copy,
  AlertCircle,
  Eye,
  CheckCircle2,
  UserX,
  UserCheck,
  History,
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
  useGetAdminCustomersQuery,
  useUpdateCustomerStatusMutation,
  useGetStaffCustomerByIdQuery,
} from '@/redux/api/bankApi';
import { UserStatus } from '@/types/banking';

export default function AdminCustomersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Status Change Confirmation Modal
  const [statusTargetCustomer, setStatusTargetCustomer] = useState<any | null>(null);
  const [targetStatus, setTargetStatus] = useState<UserStatus>('ACTIVE');
  const [statusError, setStatusError] = useState('');

  // Inspect Customer Dossier Modal
  const [inspectCustomerId, setInspectCustomerId] = useState<string | null>(null);
  const [copiedAcc, setCopiedAcc] = useState<string | null>(null);

  const { data: customersRes, isLoading, refetch } = useGetAdminCustomersQuery({
    search: searchTerm.trim() || undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    page,
    limit: 15,
  });

  const { data: inspectCustomerRes, isFetching: isFetchingInspect } = useGetStaffCustomerByIdQuery(
    inspectCustomerId || '',
    { skip: !inspectCustomerId }
  );

  const [updateCustomerStatus, { isLoading: isUpdatingStatus }] = useUpdateCustomerStatusMutation();

  const customers = customersRes?.data?.customers || [];
  const pagination = customersRes?.data?.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 };
  const inspectData = inspectCustomerRes?.data;

  const handleOpenStatusModal = (customer: any, status: UserStatus) => {
    setStatusTargetCustomer(customer);
    setTargetStatus(status);
    setStatusError('');
  };

  const handleExecuteStatusUpdate = async () => {
    if (!statusTargetCustomer) return;
    setStatusError('');

    try {
      await updateCustomerStatus({
        id: statusTargetCustomer.id,
        status: targetStatus,
      }).unwrap();

      setStatusTargetCustomer(null);
    } catch (err: any) {
      console.error('Status update failed:', err);
      setStatusError(err?.data?.message || 'Failed to update customer status.');
    }
  };

  const handleCopy = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedAcc(accNum);
    setTimeout(() => setCopiedAcc(null), 2000);
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Customer Identity & Access Administration
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Review KYC credentials, audit customer transaction ledgers, and manage account authorization status.
            </p>
          </div>
          <Badge variant="neutral" className="font-mono">
            {pagination.total} Registered Profiles
          </Badge>
        </div>

        {/* Filter Controls */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <Input
                placeholder="Search customers by name, email, or telephone..."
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
                  { value: 'ACTIVE', label: 'Active Only' },
                  { value: 'INACTIVE', label: 'Inactive Only' },
                  { value: 'BLOCKED', label: 'Suspended / Blocked' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Customers Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Profile</TableHead>
                  <TableHead>Access Status</TableHead>
                  <TableHead>Linked Vaults</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead className="text-center">Status Control</TableHead>
                  <TableHead className="text-center">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.length === 0 ? (
                  <TableEmptyState message="No customer profiles found." colSpan={6} />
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
                            {c.phone && <p className="text-[10px] text-slate-400 font-mono">{c.phone}</p>}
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
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono mr-1"
                              >
                                <span>{acc.accountType}</span>
                                <span className="text-slate-400">({acc.accountNumber})</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No active accounts</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 tabular-nums">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {c.status !== 'ACTIVE' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs px-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              onClick={() => handleOpenStatusModal(c, 'ACTIVE')}
                            >
                              Activate
                            </Button>
                          )}
                          {c.status === 'ACTIVE' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs px-2 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                              onClick={() => handleOpenStatusModal(c, 'INACTIVE')}
                            >
                              Deactivate
                            </Button>
                          )}
                          {c.status !== 'BLOCKED' && (
                            <Button
                              size="sm"
                              variant="danger"
                              className="h-7 text-xs px-2"
                              onClick={() => handleOpenStatusModal(c, 'BLOCKED')}
                            >
                              Block
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs px-2"
                          onClick={() => setInspectCustomerId(c.id)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Audit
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

      {/* Confirmation Dialog for Customer Status */}
      {statusTargetCustomer && (
        <Modal
          isOpen={!!statusTargetCustomer}
          onClose={() => setStatusTargetCustomer(null)}
          title={`Confirm Customer Status: ${targetStatus}`}
          description={`Target profile: ${statusTargetCustomer.name} (${statusTargetCustomer.email})`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStatusTargetCustomer(null)}
                disabled={isUpdatingStatus}
              >
                Cancel
              </Button>
              <Button
                variant={targetStatus === 'BLOCKED' ? 'danger' : 'primary'}
                size="sm"
                onClick={handleExecuteStatusUpdate}
                isLoading={isUpdatingStatus}
              >
                Apply {targetStatus} Status
              </Button>
            </div>
          }
        >
          <div className="space-y-3 text-xs text-left">
            {statusError && (
              <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300">
                {statusError}
              </div>
            )}
            <p className="text-slate-600 dark:text-slate-400">
              Are you sure you want to change the customer status to{' '}
              <strong className="text-slate-900 dark:text-slate-100">{targetStatus}</strong>?
            </p>
            {targetStatus === 'BLOCKED' && (
              <div className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Warning: Blocking this customer will prevent authentication and immediately halt all outbound fund transfers.
                </span>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Customer Audit Dossier Modal */}
      {inspectCustomerId && (
        <Modal
          isOpen={!!inspectCustomerId}
          onClose={() => setInspectCustomerId(null)}
          title="Customer Audit Dossier & History"
          description="Administrative ledger inspection"
          maxWidth="lg"
        >
          {isFetchingInspect || !inspectData ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Loading customer records...
            </div>
          ) : (
            <div className="space-y-4 text-xs text-left">
              {/* Profile Card */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1.5">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {inspectData.customer.name}
                  </h4>
                  <Badge variant={inspectData.customer.status === 'ACTIVE' ? 'success' : 'danger'}>
                    {inspectData.customer.status}
                  </Badge>
                </div>
                <p className="text-slate-500">{inspectData.customer.email} &bull; {inspectData.customer.phone || 'No Phone'}</p>
                <p className="text-slate-400 text-[11px]">{inspectData.customer.address || 'No Address'}</p>
              </div>

              {/* Linked Accounts */}
              <div className="space-y-1.5">
                <h5 className="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
                  Provisioned Accounts ({inspectData.accounts.length})
                </h5>
                <div className="space-y-1.5">
                  {inspectData.accounts.map((acc: any) => (
                    <div
                      key={acc._id}
                      className="p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{acc.accountType}</span>
                        <span className="font-mono text-slate-400 text-[11px] ml-2">{acc.accountNumber}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold tabular-nums">${acc.balance.toFixed(2)}</span>
                        <span className="text-[10px] text-emerald-600 ml-1.5">{acc.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              {inspectData.recentTransactions && inspectData.recentTransactions.length > 0 && (
                <div className="space-y-1.5">
                  <h5 className="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
                    Recent Ledger Activity
                  </h5>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {inspectData.recentTransactions.slice(0, 5).map((t: any) => (
                      <div key={t._id} className="py-2 flex items-center justify-between">
                        <div>
                          <p className="font-semibold font-mono text-[11px] text-slate-800 dark:text-slate-200">
                            {t.reference}
                          </p>
                          <p className="text-[10px] text-slate-400">{t.transactionType} &bull; {new Date(t.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className="font-bold tabular-nums">
                          ${t.amount.toFixed(2)}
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
