"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Zap,
  Building,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";

export default function HomePage() {
  const [selectedCardAccount, setSelectedCardAccount] = useState<
    "checking" | "savings" | "business"
  >("checking");

  const cardAccountData = {
    checking: {
      title: "Commercial Checking",
      number: "ACC-1001-982341",
      balance: "$5,420.50",
      status: "Active & Verified",
      recent: [
        {
          title: "Payroll Direct Deposit",
          amount: "+$5,000.00",
          positive: true,
          time: "Today",
        },
        {
          title: "Software Infrastructure",
          amount: "-$129.00",
          positive: false,
          time: "Yesterday",
        },
        {
          title: "Card Tap - Supermarket",
          amount: "-$79.50",
          positive: false,
          time: "2 days ago",
        },
      ],
    },
    savings: {
      title: "High-Yield Savings",
      number: "ACC-2002-837192",
      balance: "$24,850.75",
      status: "4.85% APY Accruing",
      recent: [
        {
          title: "Interest Compounded Monthly",
          amount: "+$98.40",
          positive: true,
          time: "Nov 1",
        },
        {
          title: "Automated Treasury Transfer",
          amount: "+$1,500.00",
          positive: true,
          time: "Oct 28",
        },
      ],
    },
    business: {
      title: "Corporate Treasury",
      number: "ACC-3003-441290",
      balance: "$142,390.00",
      status: "Multi-Signature Active",
      recent: [
        {
          title: "Client Wire Inward",
          amount: "+$35,000.00",
          positive: true,
          time: "Today",
        },
        {
          title: "Supplier ACH Settlement",
          amount: "-$12,400.00",
          positive: false,
          time: "Yesterday",
        },
      ],
    },
  };

  const currentCard = cardAccountData[selectedCardAccount];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-emerald-100 dark:selection:bg-emerald-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  FDIC Insured &bull; Institutional Ledger Architecture
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]">
                Commercial Banking Engineered for{" "}
                <span className="text-emerald-600 dark:text-emerald-400">
                  Precision and Scale
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Experience precision-built digital accounts with atomic fund
                transfer guarantees, dual-approval controls, and real-time
                ledger intelligence for customers, branch staff, and executives.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/register">
                  <Button
                    size="lg"
                    variant="primary"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Open an Account
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline">
                    Explore Demo Portal
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200/60 dark:border-slate-800/60 grid grid-cols-3 gap-6 text-left">
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
                    $0
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Monthly Maintenance
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight">
                    100%
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Atomic ACID Isolation
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
                    4-Digit
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Hashed PIN Protection
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive CSS Fintech Preview Card */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-5 sm:p-6 space-y-5">
                {/* Account Switcher Tabs */}
                <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/70 p-1 rounded-xl">
                  {(["checking", "savings", "business"] as const).map((acc) => (
                    <button
                      key={acc}
                      onClick={() => setSelectedCardAccount(acc)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                        selectedCardAccount === acc
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      {acc}
                    </button>
                  ))}
                </div>

                {/* Physical-style Fintech Card */}
                <div className="relative h-48 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 text-white p-5 flex flex-col justify-between shadow-md border border-slate-700/60 overflow-hidden">
                  {/* Subtle Card Grid Overlay */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                  <div className="relative flex items-center justify-between z-10">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                      {currentCard.title}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-slate-300">
                      APEX CORPS
                    </span>
                  </div>

                  {/* EMV Chip & Contactless */}
                  <div className="relative flex items-center gap-3 z-10">
                    <div className="w-10 h-7 rounded bg-amber-400/90 border border-amber-300 shadow-inner flex items-center justify-center">
                      <div className="w-6 h-4 border border-amber-600/60 rounded-xs" />
                    </div>
                    <span className="text-[10px] text-slate-400 tracking-wider font-mono">
                      CONTACTLESS ACTIVE
                    </span>
                  </div>

                  <div className="relative z-10 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                        Available Balance
                      </p>
                      <p className="text-2xl font-bold tabular-nums tracking-tight text-white">
                        {currentCard.balance}
                      </p>
                      <p className="text-[11px] text-slate-300 font-mono tabular-nums mt-0.5">
                        {currentCard.number}
                      </p>
                    </div>
                    <Badge
                      variant="success"
                      dot
                      className="bg-emerald-900/60 text-emerald-300 border-emerald-600/50"
                    >
                      Verified
                    </Badge>
                  </div>
                </div>

                {/* Ledger Activity Preview */}
                <div className="space-y-2.5 text-left pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Real-time Activity
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Verified Ledger
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {currentCard.recent.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-2 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-md flex items-center justify-center ${
                              item.positive
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                            }`}
                          >
                            {item.positive ? (
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-200">
                              {item.title}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {item.time}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-semibold tabular-nums ${
                            item.positive
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {item.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card CTA */}
                <Link href="/login" className="block w-full">
                  <Button variant="secondary" size="sm" className="w-full">
                    Launch Interactive Demo &rarr;
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Account Types Showcase */}
      <section
        id="accounts"
        className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="neutral" className="mb-3">
            TIERED PRODUCTS
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Engineered for Individuals and Enterprises
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Every account is protected by institutional limits, daily
            thresholds, and real-time ledger accounting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Savings Card */}
          <Card hoverEffect className="flex flex-col justify-between">
            <CardContent className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Savings Account
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  High-yield personal liquid savings with compounding monthly
                  return.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>4.85% Annual Percentage Yield</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Daily limit: $10,000 / day</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Zero monthly minimum balance fees</span>
                </div>
              </div>
            </CardContent>
            <div className="p-5 pt-0">
              <Link href="/register" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Open Savings
                </Button>
              </Link>
            </div>
          </Card>

          {/* Current / Checking Card */}
          <Card
            hoverEffect
            className="flex flex-col justify-between border-emerald-500/40 dark:border-emerald-500/40 shadow-sm"
          >
            <CardContent className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Current Account
                  </h3>
                  <Badge variant="success">Popular</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Everyday operating accounts with debit card provisioning &
                  atomic transfers.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant peer-to-peer transfers</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Debit card replacement on demand</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Direct ACH and Payroll auto-clearing</span>
                </div>
              </div>
            </CardContent>
            <div className="p-5 pt-0">
              <Link href="/register" className="block">
                <Button variant="primary" size="sm" className="w-full">
                  Open Current Account
                </Button>
              </Link>
            </div>
          </Card>

          {/* Business Account Card */}
          <Card hoverEffect className="flex flex-col justify-between">
            <CardContent className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Business Treasury
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Corporate operating liquidity with custom daily thresholds and
                  credit facilities.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>High limits: $50,000+ daily volume</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Integrated business loan disbursements</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Exportable audit trails & tax ledger reports</span>
                </div>
              </div>
            </CardContent>
            <div className="p-5 pt-0">
              <Link href="/register" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Open Business Account
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Security Architecture Highlights */}
      <section
        id="security"
        className="py-16 bg-white dark:bg-slate-900/60 border-y border-slate-200/60 dark:border-slate-800/60 text-left"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="info" className="mb-3">
              SECURITY & CONTROLS
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Security Built into the Ledger Architecture
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Protecting institutional and customer assets with atomic
              transaction isolation and automated fraud detection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                4-Digit Salted PIN Authorization
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Critical transactions require secondary cryptographic PIN
                validation. PINs are salted with bcryptjs and hidden from
                default database projection.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Atomic Fund Transfers
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Fund movement is executed inside atomic database sessions.
                Deductions and deposits occur simultaneously or abort
                completely—preventing double spending.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Automated AML & Anomaly Flags
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Transfers exceeding regulatory limits are automatically flagged
                and routed to the executive administration queue for immediate
                compliance review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-emerald-600 flex items-center justify-center text-white">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Apex Bank
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Next-generation digital banking platform offering high-security
                retail and commercial financial infrastructure.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">
                Products
              </p>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <Link
                    href="#accounts"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Savings Accounts
                  </Link>
                </li>
                <li>
                  <Link
                    href="#accounts"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Commercial Checking
                  </Link>
                </li>
                <li>
                  <Link
                    href="#accounts"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Corporate Treasury
                  </Link>
                </li>
                <li>
                  <Link
                    href="#accounts"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Instant Credit Lines
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">
                Security & Compliance
              </p>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <Link
                    href="#security"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Atomic Isolation
                  </Link>
                </li>
                <li>
                  <Link
                    href="#security"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    AML Compliance
                  </Link>
                </li>
                <li>
                  <Link
                    href="#security"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    PIN Authorization
                  </Link>
                </li>
                <li>
                  <Link
                    href="#security"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Ledger Auditing
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">
                Portal Access
              </p>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <Link
                    href="/login"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Customer Portal Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Staff Management Hub
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Admin Executive Ledger
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    Enroll as New Customer
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
            <p>&copy; Apex Digital Banking Corporation. All rights reserved.</p>
            <p className="text-[11px]">
              Member FDIC &bull; Equal Housing Lender &bull; NMLS #994821
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
