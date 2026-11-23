'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  KeyRound,
  AlertCircle,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { useRegisterMutation } from '@/redux/api/bankApi';
import { useAppDispatch } from '@/redux/store';
import { setCredentials } from '@/redux/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [registerMutation, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name || !email || !password || !transactionPin) {
      setErrorMessage('Full name, email, password, and a 4-digit transaction PIN are required.');
      return;
    }

    if (!/^\d{4}$/.test(transactionPin.trim())) {
      setErrorMessage('Transaction PIN must consist of exactly 4 numeric digits.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await registerMutation({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        address: address.trim(),
        transactionPin: transactionPin.trim(),
      }).unwrap();

      if (res.success && res.data) {
        dispatch(
          setCredentials({
            user: res.data.user,
            token: res.data.token,
          })
        );
        router.push('/customer');
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      const backendMessage =
        err?.data?.message ||
        (typeof err?.data === 'string' ? err.data : null) ||
        (err?.status === 'FETCH_ERROR' || String(err?.error || '').toLowerCase().includes('fetch')
          ? 'Cannot connect to backend server at http://localhost:8000. Please ensure the backend is running.'
          : err?.error || err?.message || 'Enrollment failed. Please check your information and try again.');
      setErrorMessage(backendMessage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 transition-colors selection:bg-emerald-100">
      {/* Brand Header */}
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
          Open a Commercial & Retail Banking Profile
        </p>
      </div>

      <Card className="w-full max-w-lg shadow-lg border-slate-200/90 dark:border-slate-800">
        <CardHeader className="text-left pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Customer Registration
            </h2>
            <Badge variant="success" dot>
              Instant Provisioning
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Fill in your legal details. A primary Savings Account will be auto-generated upon submission.
          </p>
        </CardHeader>

        <CardContent className="pt-4 text-left">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Legal Name"
                placeholder="e.g. Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="alex@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Account Password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                placeholder="+1 555 019 2831"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />
            </div>

            <Input
              label="Mailing / Business Address"
              placeholder="742 Evergreen Terrace, Springfield, OR"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              leftIcon={<MapPin className="w-4 h-4" />}
            />

            {/* 4-digit PIN section */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  4-Digit Transaction Authorization PIN
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                This secondary security code will authorize every fund transfer and loan repayment. Never share your PIN.
              </p>
              <div className="max-w-[200px]">
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="••••"
                  tabularNums
                  value={transactionPin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setTransactionPin(val);
                  }}
                  className="tracking-widest text-center font-bold text-base"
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
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Account & Provision Primary Vault
              </Button>
            </div>
          </form>

          {/* Guarantees */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-around text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Zero account fees
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Automated routing
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Encrypted PIN storage
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Switch to Login */}
      <div className="mt-5 text-xs text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
        >
          Sign In here
        </Link>
      </div>
    </div>
  );
}
