'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, AlertCircle, ArrowRight, UserCheck, Briefcase, ShieldAlert } from 'lucide-react';
import { useLoginMutation } from '@/redux/api/bankApi';
import { useAppDispatch } from '@/redux/store';
import { setCredentials } from '@/redux/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [loginMutation, { isLoading }] = useLoginMutation();

  const handleQuickFill = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('Password123!');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please provide both your registered email address and password.');
      return;
    }

    try {
      const res = await loginMutation({
        email: email.trim().toLowerCase(),
        password,
      }).unwrap();

      if (res.success && res.data) {
        dispatch(
          setCredentials({
            user: res.data.user,
            token: res.data.token,
          })
        );

        // Role-based routing
        if (res.data.user.role === 'ADMIN') {
          router.push('/admin');
        } else if (res.data.user.role === 'STAFF') {
          router.push('/staff');
        } else {
          router.push('/customer');
        }
      }
    } catch (err: any) {
      console.error('Login error:', err);
      const backendMessage =
        err?.data?.message ||
        (typeof err?.data === 'string' ? err.data : null) ||
        (err?.status === 'FETCH_ERROR' || String(err?.error || '').toLowerCase().includes('fetch')
          ? 'Cannot connect to backend server at http://localhost:8000. Please ensure the backend is running.'
          : err?.error || err?.message || 'Authentication failed. Please verify your credentials.');
      setErrorMessage(backendMessage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 transition-colors selection:bg-emerald-100">
      {/* Top Brand Link */}
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs group-hover:bg-emerald-700 transition-colors">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl text-slate-900 dark:text-slate-100 tracking-tight">
            Apex Bank
          </span>
        </Link>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Authorized Digital Banking Access Point
        </p>
      </div>

      {/* Main Authentication Card */}
      <Card className="w-full max-w-md shadow-lg border-slate-200/90 dark:border-slate-800">
        <CardHeader className="text-left pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Sign In to Your Account
            </h2>
            <Badge variant="neutral" dot>
              SSL 256-bit
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access retail accounts, branch operations, or executive analytics.
          </p>
        </CardHeader>

        <CardContent className="pt-4 text-left">
          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              autoComplete="current-password"
              required
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20"
                />
                <span>Remember this terminal</span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  alert('For password resets, please consult bank staff or use the demo credentials below.');
                }}
                className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
              >
                Reset PIN / Key?
              </a>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Authenticate & Enter
            </Button>
          </form>

          {/* Quick Fill Demo Credentials */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
              Quick Fill Demo Roles
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('customer@bank.com')}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Customer</span>
                </div>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">Alex Morgan</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('staff@bank.com')}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-600">
                  <Briefcase className="w-3.5 h-3.5 text-sky-600" />
                  <span>Staff</span>
                </div>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">Branch Ops</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('admin@bank.com')}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-rose-600">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>Admin</span>
                </div>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">Exec Ledger</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2 font-mono">
              Demo Password: Password123! &bull; PIN: 1234
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Switch to Register */}
      <div className="mt-5 text-xs text-slate-500 dark:text-slate-400">
        New to Apex Digital Banking?{' '}
        <Link
          href="/register"
          className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
        >
          Enroll as a Customer
        </Link>
      </div>
    </div>
  );
}
