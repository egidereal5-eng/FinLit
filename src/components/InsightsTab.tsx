import React, { useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  PauseCircle,
  PiggyBank,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { IOUItem, SavingsJar, SemesterBudget, Transaction } from '../types';
import {
  calculateRunwayMetrics,
  formatRWF,
  generateRuleBasedInsights,
  getDailyMicroSavingsRate,
  getTodayISO,
} from '../utils/finance';

interface InsightsTabProps {
  semesterBudget: SemesterBudget;
  transactions: Transaction[];
  savingsJars: SavingsJar[];
  ious: IOUItem[];
  primaryJar: SavingsJar;
  weeklySavingsContributions: number;
  streakDays: number;
  onRewardImpulseSkip: (jarId: string, amount: number) => void;
}

const IMPULSE_PRESETS = [
  { name: 'Hoodie on Instagram', price: 18000 },
  { name: 'Friday Grill & Drinks', price: 12000 },
  { name: 'Wireless Earbuds', price: 25000 },
];

export const InsightsTab: React.FC<InsightsTabProps> = ({
  semesterBudget,
  transactions,
  savingsJars,
  ious,
  primaryJar,
  weeklySavingsContributions,
  streakDays,
  onRewardImpulseSkip,
}) => {
  const [itemName, setItemName] = useState('Friday Grill & Drinks');
  const [itemPrice, setItemPrice] = useState('12000');
  const [skippedFeedback, setSkippedFeedback] = useState<string | null>(null);

  const todayISO = getTodayISO();
  const runway = calculateRunwayMetrics(semesterBudget, transactions, ious, todayISO);
  const report = generateRuleBasedInsights(
    semesterBudget,
    transactions,
    savingsJars,
    ious,
    weeklySavingsContributions,
    streakDays,
    todayISO
  );
  const dailySavingsRate = getDailyMicroSavingsRate(savingsJars);

  const parsedPrice = Math.max(0, Number(itemPrice) || 0);
  const daysOfAllowance =
    runway.safeDailyLimit > 0 ? +(parsedPrice / runway.safeDailyLimit).toFixed(1) : 0;
  const daysJarDelayed =
    dailySavingsRate > 0 ? Math.ceil(parsedPrice / dailySavingsRate) : 0;

  const newRemainingAfterBuy = Math.max(0, runway.remainingBudget - parsedPrice);
  const newDailyLimitAfterBuy = Math.round(newRemainingAfterBuy / runway.remainingDays);
  const dailyDrop = Math.max(0, runway.safeDailyLimit - newDailyLimitAfterBuy);

  let impulseVerdict: {
    label: string;
    tone: 'emerald' | 'amber' | 'rose';
    message: string;
  };

  if (parsedPrice <= 0) {
    impulseVerdict = {
      label: 'Enter an amount',
      tone: 'emerald',
      message: 'Type an item price in RWF to see its exact impact on your semester runway.',
    };
  } else if (daysOfAllowance <= 0.8 && parsedPrice <= runway.safeDailyLimit) {
    impulseVerdict = {
      label: 'Fits Today’s Budget',
      tone: 'emerald',
      message: `At ${daysOfAllowance} days of allowance, this fits inside today's Safe-to-Spend limit without derailing ${primaryJar.name}.`,
    };
  } else if (daysOfAllowance <= 3) {
    impulseVerdict = {
      label: 'Wait 48 Hours',
      tone: 'amber',
      message: `This consumes ${daysOfAllowance} full days of your Safe-to-Spend limit and pushes ${primaryJar.name} back by ${daysJarDelayed} days. Sleep on it first.`,
    };
  } else {
    impulseVerdict = {
      label: 'Skip & Protect Your Runway',
      tone: 'rose',
      message: `Buying this consumes ${daysOfAllowance} days of allowance and drops your daily pace by ${formatRWF(dailyDrop)}/day for the rest of the semester.`,
    };
  }

  const handleSkipPurchase = () => {
    const rewardAmount = 500;
    onRewardImpulseSkip(primaryJar.id, rewardAmount);
    setSkippedFeedback(
      `Skipped "${itemName || 'impulse buy'}"! Added +${formatRWF(rewardAmount)} to ${primaryJar.name} and earned +30 XP.`
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Deterministic Rule-Based Budget Health & Tips */}
      <section
        aria-label="Rule-based budget insights"
        className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Budget Insights &amp; Tips
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Live rule-based checkup across {transactions.length} transactions and{' '}
              {formatRWF(runway.safeDailyLimit)}/day pace
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </span>
        </div>

        {/* Verdict Summary Block */}
        <div
          className={`rounded-2xl border p-5 space-y-2 ${
            report.verdict === 'On Track'
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-amber-200 bg-amber-50/60'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
            <span
              className={
                report.verdict === 'On Track' ? 'text-emerald-700' : 'text-amber-700'
              }
            >
              {report.verdict}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-500">Weekly Pace Summary</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">{report.headline}</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{report.summary}</p>
        </div>

        {/* Leaks & Wins Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-amber-600" />
              <span>Spending Leaks to Watch</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {report.spendingLeaks.map((leak, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold mt-0.5">·</span>
                  <span>{leak}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>What You’re Nailing</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {report.wins.map((win, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold mt-0.5">·</span>
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Practical Action Playbook */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-slate-800" />
            <span>Action Steps for This Week</span>
          </h3>
          <ol className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {report.actionTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-emerald-700 mt-0.5">
                  0{idx + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Right: Before You Buy Impulse-Pause Calculator */}
      <section
        aria-label="Before You Buy Impulse Calculator"
        className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <PauseCircle className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              “Before You Buy” Pause
            </h2>
            <p className="text-xs text-slate-500">
              Test an impulse purchase against your Semester Runway &amp; {primaryJar.name}
            </p>
          </div>
        </div>

        {/* Preset Test Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {IMPULSE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                setItemName(preset.name);
                setItemPrice(String(preset.price));
                setSkippedFeedback(null);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
            >
              {preset.name} ({preset.price.toLocaleString()})
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="impulse-item" className="block text-xs font-medium text-slate-600 mb-1">
              What are you thinking of buying?
            </label>
            <input
              id="impulse-item"
              type="text"
              value={itemName}
              onChange={(e) => {
                setItemName(e.target.value);
                setSkippedFeedback(null);
              }}
              placeholder="e.g. Sneakers, Concert Ticket"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="impulse-price" className="block text-xs font-medium text-slate-600 mb-1">
              Price (RWF)
            </label>
            <input
              id="impulse-price"
              type="number"
              min={0}
              step={500}
              value={itemPrice}
              onChange={(e) => {
                setItemPrice(e.target.value);
                setSkippedFeedback(null);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base font-mono font-semibold tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Live Impact Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
            <p className="text-[11px] text-slate-500">Allowance Consumed</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              {daysOfAllowance} <span className="text-xs font-medium text-slate-500">days</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              at {formatRWF(runway.safeDailyLimit)}/day
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
            <p className="text-[11px] text-slate-500">Savings Jar Delay</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              +{daysJarDelayed} <span className="text-xs font-medium text-slate-500">days</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              for {primaryJar.name}
            </p>
          </div>
        </div>

        {/* Verdict Box */}
        <div
          className={`rounded-xl border p-4 space-y-1.5 ${
            impulseVerdict.tone === 'emerald'
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
              : impulseVerdict.tone === 'amber'
              ? 'border-amber-200 bg-amber-50/70 text-amber-950'
              : 'border-rose-200 bg-rose-50/70 text-rose-950'
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-wide">{impulseVerdict.label}</p>
          <p className="text-xs sm:text-sm leading-relaxed">{impulseVerdict.message}</p>
        </div>

        {skippedFeedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{skippedFeedback}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSkipPurchase}
          disabled={parsedPrice <= 0}
          className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <PiggyBank className="w-4 h-4" />
          <span>Skip Purchase &amp; Bank +500 RWF</span>
        </button>
      </section>
    </div>
  );
};
