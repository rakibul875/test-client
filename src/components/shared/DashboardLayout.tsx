'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  ArrowRightLeft,
  ReceiptText,
  FileQuestion,
  CreditCard,
  Users,
  Building2,
  CheckSquare,
  AlertTriangle,
  BarChart3,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ChevronRight,
  UserPlus,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { toggleSidebar, toggleTheme } from '@/redux/slices/uiSlice';
import { logout } from '@/redux/slices/authSlice';
import { useGetNotificationsQuery, useMarkNotificationReadMutation } from '@/redux/api/bankApi';
import { Badge } from '@/components/ui/Badge';
import { UserRole } from '@/types/banking';

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  allowedRoles,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, token, isAuthenticated } = useAppSelector((state) => state.auth);
  const { theme, sidebarOpen } = useAppSelector((state) => state.ui);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Synchronize cookies with state for Next.js middleware
  useEffect(() => {
    if (typeof window !== 'undefined' && token && user) {
      if (!document.cookie.includes('apex_token=')) {
        document.cookie = `apex_token=${token}; path=/; max-age=86400; SameSite=Lax`;
      }
      if (!document.cookie.includes('apex_role=')) {
        document.cookie = `apex_role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
      }
    }
  }, [token, user]);

  // Fetch notifications
  const { data: notificationData } = useGetNotificationsQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 30000,
  });
  const [markAsRead] = useMarkNotificationReadMutation();

  const notifications = notificationData?.data?.notifications || [];
  const unreadCount = notificationData?.data?.unreadCount || 0;

  useEffect(() => {
    // Auth redirect if unauthenticated or not matching role
    if (!isAuthenticated || !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    // Check specific allowed roles prop
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === 'ADMIN') router.push('/admin');
      else if (user.role === 'STAFF') router.push('/staff');
      else router.push('/customer');
      return;
    }
    // Check route prefix boundaries
    if (pathname.startsWith('/admin') && user.role !== 'ADMIN') {
      if (user.role === 'STAFF') router.push('/staff');
      else router.push('/customer');
      return;
    }
    if (pathname.startsWith('/staff') && user.role !== 'STAFF') {
      if (user.role === 'ADMIN') router.push('/admin');
      else router.push('/customer');
      return;
    }
    if (pathname.startsWith('/customer') && user.role !== 'CUSTOMER') {
      if (user.role === 'ADMIN') router.push('/admin');
      else router.push('/staff');
      return;
    }
  }, [isAuthenticated, user, allowedRoles, pathname, router]);

  // Close mobile menu on path change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  const handleNotificationClick = async (id: string) => {
    try {
      await markAsRead(id);
    } catch (e) {
      console.error('Error marking notification read:', e);
    }
  };

  // Nav items per role
  const customerNav = [
    { label: 'Overview', href: '/customer', icon: LayoutDashboard },
    { label: 'My Accounts', href: '/customer/accounts', icon: Building2 },
    { label: 'Transfer Funds', href: '/customer/transfer', icon: ArrowRightLeft },
    { label: 'Transactions', href: '/customer/transactions', icon: ReceiptText },
    { label: 'Service Requests', href: '/customer/requests', icon: FileQuestion },
    { label: 'Loans & Credit', href: '/customer/loans', icon: CreditCard },
  ];

  const staffNav = [
    { label: 'Staff Overview', href: '/staff', icon: LayoutDashboard },
    { label: 'Customer Operations', href: '/staff/customers', icon: Users },
    { label: 'Transaction Monitoring', href: '/staff/transactions', icon: ReceiptText },
    { label: 'Loan Assistance', href: '/staff/loans', icon: CheckSquare },
  ];

  const adminNav = [
    { label: 'Executive Analytics', href: '/admin', icon: BarChart3 },
    { label: 'Customer Management', href: '/admin/customers', icon: Users },
    { label: 'Account Management', href: '/admin/accounts', icon: Building2 },
    { label: 'Transactions & Requests', href: '/admin/transactions', icon: ReceiptText },
    { label: 'Loan Management', href: '/admin/loans', icon: CreditCard },
  ];

  const navItems =
    user?.role === 'ADMIN' ? adminNav : user?.role === 'STAFF' ? staffNav : customerNav;

  const isAuthorized =
    isAuthenticated &&
    !!user &&
    (!allowedRoles || allowedRoles.includes(user.role)) &&
    !(pathname.startsWith('/admin') && user.role !== 'ADMIN') &&
    !(pathname.startsWith('/staff') && user.role !== 'STAFF') &&
    !(pathname.startsWith('/customer') && user.role !== 'CUSTOMER');

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Verifying session authorization...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Redirecting to authorized dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarOpen ? 'lg:w-64' : 'lg:w-20'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <span className="font-bold text-sm tracking-tight block leading-tight">
                  Apex Bank
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider block">
                  {user.role} Portal
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
                title={item.label}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-600' : ''}`} />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Card & Sign Out */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-semibold text-xs text-slate-700 dark:text-slate-300 shrink-0 uppercase">
                {user.name.charAt(0)}
              </div>
              {sidebarOpen && (
                <div className="truncate text-left">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </p>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="hidden lg:flex p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle sidebar width"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Badge
              variant={
                user.role === 'ADMIN' ? 'danger' : user.role === 'STAFF' ? 'info' : 'success'
              }
              dot
            >
              {user.role} ENVIRONMENT
            </Badge>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle color mode"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Dropdown Toggle */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {notificationsOpen && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotificationsOpen(false)}
                />
              )}

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden text-left">
                  <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        System Notifications
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => handleNotificationClick('all')}
                        className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No recent notifications.
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => !n.isRead && handleNotificationClick(n._id)}
                          className={`p-3 text-xs cursor-pointer transition-colors ${
                            n.isRead
                              ? 'bg-white dark:bg-slate-900 opacity-70'
                              : 'bg-emerald-50/40 dark:bg-emerald-950/20 font-medium'
                          } hover:bg-slate-50 dark:hover:bg-slate-800/50`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
