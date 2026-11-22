'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRequestsRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/transactions');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
      Redirecting to Transactions & Requests Clearance...
    </div>
  );
}
