import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bus,
  Check,
  Coffee,
  Film,
  HandCoins,
  MoreHorizontal,
  Pencil,
  Plus,
  Smartphone,
} from 'lucide-react';
import {
  BudgetBucket,
  ExpenseCategory,
  IOUItem,
  SavingsJar,
  SemesterBudget,
  Transaction,
} from '../types';
import {
  calculateRoundUp,
  calculateRunwayMetrics,
  calculateWeeklyGuardrails,
  formatRWF,
  getDefaultBucketForCategory,
  getTodayISO,
} from '../utils/finance';

interface DashboardTabProps {
  profileName: string;
  semesterBudget: SemesterBudget;
  transactions: Transaction[];
  ious: IOUItem[];
  primaryJar: SavingsJar;
  weeklySavingsContributions: number;
  onUpdateBudget: (updated: SemesterBudget) => void;
  onOpenIOUs: () => void;
  onAddExpense: (data: {
    merchant: string;
    amount: number;
    fee: number;
    category: ExpenseCategory;
    bucket: BudgetBucket;
    date: string;
    source: 'Quick Entry' | 'MoMo' | 'Airtel Money' | 'Cash';
    roundUpAdded: number;
  }) => void;
}

const QUICK_CATEGORIES: Array<{
  category: ExpenseCategory;
  shortLabel: string;
  defaultMerchant: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    category: 'Food & Snacks',
    shortLabel: 'Food',
    defaultMerchant: 'Campus Snack / Canteen',
    icon: Coffee,
  },
  {
    category: 'Transport',
    shortLabel: 'Moto / Bus',
    defaultMerchant: 'Moto / Tap&Go Ride',
    icon: Bus,
  },
  {
    category: 'Airtime/Data',
    shortLabel: 'Data',
    defaultMerchant: 'Mobile Data Bundle',
    icon: Smartphone,
  },
  {
    category: 'Academics',
    shortLabel: 'Print / Study',
    defaultMerchant: 'Campus Print & Notes',
    icon: BookOpen,
  },
  {
    category: 'Entertainment',
    shortLabel: 'Hangout',
    defaultMerchant: 'Weekend Outing',
    icon: Film,
  },
  {
    category: 'Miscellaneous',
    shortLabel: 'Other',
    defaultMerchant: 'Quick Expense',
    icon: MoreHorizontal,
  },
];

const PRESET_AMOUNTS = [500, 1000, 2000, 5000];
const SOURCES: Array<'MoMo' | 'Airtel Money' | 'Cash' | 'Quick Entry'> = [
  'MoMo',
  'Airtel Money',
  'Cash',
  'Quick Entry',
];

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profileName,
  semesterBudget,
  transactions,
  ious,
  primaryJar,
  weeklySavingsContributions,
  onUpdateBudget,
  onOpenIOUs,
  onAddExpense,
}) => {
  const [editingRunway, setEditingRunway] = useState(false);
  const [draftAllowance, setDraftAllowance] = useState(String(semesterBudget.totalAllowance));
  const [draftEndDate, setDraftEndDate] = useState(semesterBudget.endDate);

  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('Food & Snacks');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickFee, setQuickFee] = useState('0');
  const [quickMerchant, setQuickMerchant] = useState('Campus Snack / Canteen');
  const [quickSource, setQuickSource] = useState<'MoMo' | 'Airtel Money' | 'Cash' | 'Quick Entry'>(
    'MoMo'
  );
  const [quickRoundUp, setQuickRoundUp] = useState(true);

  const todayISO = getTodayISO();
  const runway = calculateRunwayMetrics(semesterBudget, transactions, ious, todayISO);
  const guardrails = calculateWeeklyGuardrails(
    semesterBudget,
    transactions,
    weeklySavingsContributions,
    todayISO
  );

  const todayProgressPct =
    runway.safeDailyLimit > 0
      ? Math.min(100, Math.round((runway.spentToday / runway.safeDailyLimit) * 100))
      : 100;

  const handleSaveRunway = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAllowance = Math.max(1000, Number(draftAllowance) || semesterBudget.totalAllowance);
    const validEndDate = draftEndDate >= todayISO ? draftEndDate : semesterBudget.endDate;
    onUpdateBudget({
      ...semesterBudget,
      totalAllowance: parsedAllowance,
      endDate: validEndDate,
    });
    setEditingRunway(false);
  };

  const handleSelectCategory = (category: ExpenseCategory, defaultMerchant: string) => {
    setSelectedCategory(category);
    setQuickMerchant(defaultMerchant);
  };

  const parsedQuickAmount = Math.max(0, Number(quickAmount) || 0);
  const parsedQuickFee = Math.max(0, Number(quickFee) || 0);
  const calculatedRoundUp = quickRoundUp ? calculateRoundUp(parsedQuickAmount) : 0;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedQuickAmount <= 0) return;

    onAddExpense({
      merchant: quickMerchant.trim() || selectedCategory,
      amount: parsedQuickAmount,
      fee: parsedQuickFee,
      category: selectedCategory,
      bucket: getDefaultBucketForCategory(selectedCategory),
      date: todayISO,
      source: quickSource,
      roundUpAdded: calculatedRoundUp,
    });

    setQuickAmount('');
    setQuickFee('0');
  };

  const getCategoryIcon = (category: ExpenseCategory) => {
    const found = QUICK_CATEGORIES.find((c) => c.category === category);
    return found ? found.icon : MoreHorizontal;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left / Primary Column */}
      <div className="lg:col-span-7 space-y-6">
        {/* Dominant Focal Anchor: Semester Runway Pacer */}
        <section
          aria-label="Semester Runway Pacer"
          className="rounded-3xl bg-slate-900 text-white p-5 sm:p-7 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-300 tracking-tight">
                {profileName}’s Semester Runway · {runway.remainingDays} days left
              </p>
              <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white">
                {formatRWF(runway.safeDailyLimit)}
                <span className="text-base sm:text-lg font-medium text-slate-300 ml-1.5">
                  / day
                </span>
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 tabular-nums">
                Safe-to-Spend Daily Limit · {formatRWF(runway.remainingBudget)} left of{' '}
                {formatRWF(semesterBudget.totalAllowance)}
              </p>
              {runway.activeLentTotal > 0 && (
                <button
                  type="button"
                  onClick={onOpenIOUs}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer tabular-nums"
                >
                  <HandCoins className="w-3.5 h-3.5" />
                  <span>{formatRWF(runway.activeLentTotal)} currently lent out in IOUs</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setDraftAllowance(String(semesterBudget.totalAllowance));
                setDraftEndDate(semesterBudget.endDate);
                setEditingRunway((prev) => !prev);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editingRunway ? 'Cancel' : 'Edit Runway'}</span>
            </button>
          </div>

          {/* Inline Runway Editor */}
          {editingRunway && (
            <form
              onSubmit={handleSaveRunway}
              className="mt-5 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label
                  htmlFor="allowance-input"
                  className="block text-[11px] font-medium text-slate-300 mb-1"
                >
                  Semester Allowance (RWF)
                </label>
                <input
                  id="allowance-input"
                  type="number"
                  min={1000}
                  step={500}
                  value={draftAllowance}
                  onChange={(e) => setDraftAllowance(e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm font-mono tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="end-date-input"
                  className="block text-[11px] font-medium text-slate-300 mb-1"
                >
                  Semester End Date
                </label>
                <input
                  id="end-date-input"
                  type="date"
                  min={todayISO}
                  value={draftEndDate}
                  onChange={(e) => setDraftEndDate(e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm font-mono tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Update Pace</span>
              </button>
            </form>
          )}

          {/* Spent Today Progress Bar */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between text-xs mb-2 tabular-nums">
              <span className="text-slate-300">
                Spent today:{' '}
                <strong className="text-white font-semibold">{formatRWF(runway.spentToday)}</strong>
              </span>
              <span
                className={
                  runway.spentToday > runway.safeDailyLimit
                    ? 'text-amber-300 font-semibold'
                    : 'text-emerald-300 font-semibold'
                }
              >
                {runway.spentToday > runway.safeDailyLimit
                  ? `${formatRWF(runway.spentToday - runway.safeDailyLimit)} over today`
                  : `${formatRWF(runway.safeDailyLimit - runway.spentToday)} left today`}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  todayProgressPct >= 90 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${todayProgressPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* Budget Guardrail Alert Banner (fires when >= 80%) */}
        {guardrails.alerts.length > 0 && (
          <section
            aria-label="Budget Guardrail Alert"
            className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-slate-900">
                <span>Budget Guardrail Alert</span>
                <span className="text-amber-700 tabular-nums">
                  · {guardrails.alerts[0].label} at {guardrails.alerts[0].pct}% of weekly limit
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {guardrails.alerts[0].tip} ({formatRWF(guardrails.alerts[0].spent)} /{' '}
                {formatRWF(guardrails.alerts[0].limit)} this week)
              </p>
            </div>
          </section>
        )}

        {/* 1-Tap Quick Expense Logger */}
        <section
          aria-label="Quick expense entry"
          className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">
                Quick Expense Entry
              </h2>
              <p className="text-xs text-slate-500">
                Pick a category, enter your MoMo or cash amount, and auto-save spare change
              </p>
            </div>
            <span className="text-xs font-medium text-emerald-700 tabular-nums">
              {selectedCategory} · {getDefaultBucketForCategory(selectedCategory)}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {QUICK_CATEGORIES.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleSelectCategory(item.category, item.defaultMerchant)}
                  className={`min-h-[64px] rounded-xl border p-2 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-600'}`}
                  />
                  <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleQuickSubmit} className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setQuickAmount(String(amt))}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] tabular-nums cursor-pointer"
                  >
                    {amt.toLocaleString()}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100">
                {SOURCES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setQuickSource(src)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      quickSource === src
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="number"
                min={50}
                required
                placeholder="Amount (RWF)"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
                className="sm:col-span-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Merchant or note"
                value={quickMerchant}
                onChange={(e) => setQuickMerchant(e.target.value)}
                className="sm:col-span-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="number"
                min={0}
                step={50}
                placeholder="Fee"
                title="Optional transaction fee (RWF)"
                value={quickFee}
                onChange={(e) => setQuickFee(e.target.value)}
                className="sm:col-span-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quickRoundUp}
                  onChange={(e) => setQuickRoundUp(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="tabular-nums">
                  Auto Round-Up (+{formatRWF(calculatedRoundUp)} to {primaryJar.name})
                </span>
              </label>

              <button
                type="submit"
                disabled={parsedQuickAmount <= 0}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log Expense</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Right / Secondary Column */}
      <div className="lg:col-span-5 space-y-6">
        {/* Smart Budget Guardrails (50/30/20) */}
        <section
          aria-label="50/30/20 Budget Guardrails"
          className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display font-bold text-base text-slate-900">
              50/30/20 Weekly Guardrails
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {formatRWF(guardrails.weeklyAllowance)} / wk
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                <span className="font-medium text-slate-700">Needs (50%)</span>
                <span className="text-slate-600">
                  {formatRWF(guardrails.needsSpent)} / {formatRWF(guardrails.needsLimit)} (
                  {guardrails.needsPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    guardrails.needsPct >= 80 ? 'bg-amber-500' : 'bg-slate-800'
                  }`}
                  style={{ width: `${Math.min(100, guardrails.needsPct)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                <span className="font-medium text-slate-700">Wants (30%)</span>
                <span
                  className={
                    guardrails.wantsPct >= 80
                      ? 'font-semibold text-amber-700'
                      : 'text-slate-600'
                  }
                >
                  {formatRWF(guardrails.wantsSpent)} / {formatRWF(guardrails.wantsLimit)} (
                  {guardrails.wantsPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    guardrails.wantsPct >= 80 ? 'bg-amber-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${Math.min(100, guardrails.wantsPct)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                <span className="font-medium text-slate-700">Savings &amp; Round-Ups (20%)</span>
                <span className="text-emerald-700 font-semibold">
                  {formatRWF(guardrails.totalSavedThisWeek)} / {formatRWF(guardrails.savingsTarget)} (
                  {guardrails.savingsPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, guardrails.savingsPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Weekly Category Mini-Meters */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {guardrails.categoryBreakdown.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-slate-600 truncate pr-1">{cat.category}</span>
                  <span
                    className={cat.pct >= 80 ? 'font-semibold text-amber-700' : 'text-slate-500'}
                  >
                    {cat.pct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      cat.pct >= 80 ? 'bg-amber-500' : 'bg-slate-400'
                    }`}
                    style={{ width: `${Math.min(100, cat.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Transactions Feed */}
        <section
          aria-label="Recent transactions"
          className="rounded-2xl bg-white border border-slate-200/80 p-5"
        >
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display font-bold text-base text-slate-900">Recent Activity</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {transactions.length} entries
            </span>
          </div>

          {transactions.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No expenses logged yet for {profileName}. Use the Quick Expense form to log your
              first entry.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.slice(0, 8).map((tx) => {
                const Icon = getCategoryIcon(tx.category);
                return (
                  <div
                    key={tx.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {tx.merchant}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {tx.category} · {tx.source} · {tx.date}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-sm font-semibold text-slate-900">
                        -{formatRWF(tx.amount + tx.fee)}
                      </p>
                      {tx.roundUpAdded > 0 && (
                        <p className="text-[11px] font-medium text-emerald-700">
                          +{formatRWF(tx.roundUpAdded)} jar
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
