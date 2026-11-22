'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  Building2,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useGetAdminAnalyticsQuery } from '@/redux/api/bankApi';

export default function AdminAnalyticsPage() {
  const { data: analyticsRes, isLoading } = useGetAdminAnalyticsQuery(undefined, {
    pollingInterval: 30000,
  });

  const data = analyticsRes?.data;
  const metrics = data?.metrics;
  const charts = data?.charts;

  const monthlyVolume = charts?.monthlyVolume || [];
  const accountDistribution = charts?.accountDistribution || [];
  const loanStats = charts?.loanStats || [];

  const PIE_COLORS = ['#059669', '#2563eb', '#0284c7', '#d97706'];

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
      <div className="space-y-6 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Executive Analytics & Institutional Ledger
              </h1>
              <Badge variant="danger" dot>
                EXECUTIVE OVERSIGHT
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time bank liquidity, AML compliance monitoring, and balance distribution.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/admin/customers">
              <Button size="sm" variant="outline" leftIcon={<Users className="w-3.5 h-3.5" />}>
                Customer Management
              </Button>
            </Link>
            <Link href="/admin/accounts">
              <Button size="sm" variant="primary" leftIcon={<Building2 className="w-3.5 h-3.5" />}>
                Account Controls
              </Button>
            </Link>
          </div>
        </div>

        {/* 7 KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Bank Balance / Liquidity */}
          <Card className="border-emerald-500/30 dark:border-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Bank Liquidity
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums tracking-tight block">
                  ${(metrics?.totalBankBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active Vault Holdings
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Registered Customers */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Customers
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  {metrics?.totalCustomers || 0}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  {metrics?.totalAccounts || 0} active bank accounts
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Deposits */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Cumulative Deposits
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight block">
                  ${(metrics?.totalDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Inward capital flows
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Withdrawals */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Cumulative Debits
                </span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight block">
                  ${(metrics?.totalWithdrawals || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Outward settlements & withdrawals
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Metric Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider block">
                Total Ledger Transactions
              </span>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {metrics?.totalTransactions || 0}
              </span>
            </div>
            <ReceiptText className="w-5 h-5 text-slate-400" />
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider block">
                Pending Loan Applications
              </span>
              <span className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {metrics?.pendingLoansCount || 0}
              </span>
            </div>
            <CreditCard className="w-5 h-5 text-amber-500" />
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider block">
                Flagged Suspicious Transfers
              </span>
              <span className="text-xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {metrics?.flaggedTransactionsCount || 0}
              </span>
            </div>
            <ShieldAlert className="w-5 h-5 text-rose-500" />
          </div>
        </div>

        {/* Real Recharts Visualizations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Monthly Transaction Volume (AreaChart) */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Transaction Liquidity Volume</CardTitle>
                  <CardDescription>Aggregate monthly volume over past 6 billing cycles</CardDescription>
                </div>
                <Badge variant="success" dot>Live</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyVolume} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Total Volume']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      name="Volume (USD)"
                      stroke="#059669"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#volGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Chart 2: Account Distribution Donut Chart */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Vault & Product Distribution</CardTitle>
              <CardDescription>Capital allocation across account tiers</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={accountDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="totalBalance"
                      nameKey="type"
                    >
                      {accountDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any, name: any) => [`$${Number(val).toLocaleString()}`, name]}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                {accountDistribution.map((acc, idx) => (
                  <div key={acc.type} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="text-slate-600 dark:text-slate-400 font-medium">{acc.type}</span>
                    </div>
                    <span className="font-bold tabular-nums">
                      ${acc.totalBalance.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Deposit vs Withdrawal Grouped Bar Chart + Loan Lifecycle Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Grouped Bar Chart */}
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Deposit vs. Withdrawal Liquidity Comparison</CardTitle>
              <CardDescription>Monthly capital inflow (deposits) vs. outflow (withdrawals)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyVolume} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Bar dataKey="deposits" name="Inflow Deposits ($)" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="withdrawals" name="Outflow Debits ($)" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Loan Lifecycle Status Statistics */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Credit Facilities Lifecycle</CardTitle>
              <CardDescription>Loan portfolios by approval state</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loanStats.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No credit portfolio data.
                </div>
              ) : (
                loanStats.map((stat) => (
                  <div
                    key={stat.status}
                    className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {stat.status}
                        </span>
                        <span className="text-[11px] text-slate-400">({stat.count} loans)</span>
                      </div>
                      <span className="text-[11px] text-slate-400">Total Volume</span>
                    </div>
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                      ${stat.totalAmount.toLocaleString()} USD
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
