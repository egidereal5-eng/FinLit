import React, { useState } from 'react';
import {
  CheckCircle2,
  PiggyBank,
  Plus,
  Repeat,
  ShieldCheck,
  Users,
  Sparkles,
} from 'lucide-react';
import { SavingsJar, SquadGoal } from '../types';
import { daysBetweenISO, formatRWF, getTodayISO } from '../utils/finance';

interface JarsTabProps {
  jars: SavingsJar[];
  squadGoals: SquadGoal[];
  onToggleAutoTransfer: (jarId: string) => void;
  onUpdateAutoAmount: (jarId: string, amount: number) => void;
  onSetPrimaryJar: (jarId: string) => void;
  onDepositToJar: (jarId: string, amount: number) => void;
  onCreateJar: (name: string, targetAmount: number) => void;
  onContributeToSquad: (squadId: string, amount: number) => void;
}

const MILESTONES = [25, 50, 75, 100];

export const JarsTab: React.FC<JarsTabProps> = ({
  jars,
  squadGoals,
  onToggleAutoTransfer,
  onUpdateAutoAmount,
  onSetPrimaryJar,
  onDepositToJar,
  onCreateJar,
  onContributeToSquad,
}) => {
  const [showNewJarForm, setShowNewJarForm] = useState(false);
  const [newJarName, setNewJarName] = useState('');
  const [newJarTarget, setNewJarTarget] = useState('40000');
  const [customSquadAmounts, setCustomSquadAmounts] = useState<Record<string, string>>({});

  const totalSaved = jars.reduce((sum, j) => sum + j.currentAmount, 0);
  const totalTarget = jars.reduce((sum, j) => sum + j.targetAmount, 0);
  const todayISO = getTodayISO();

  const handleCreateJar = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newJarName.trim();
    const target = Math.max(5000, Number(newJarTarget) || 40000);
    if (!trimmed) return;
    onCreateJar(trimmed, target);
    setNewJarName('');
    setNewJarTarget('40000');
    setShowNewJarForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Personal Savings Jars Section */}
      <section aria-label="Personal Savings Jars" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Visual Savings Jars
            </h1>
            <p className="text-sm text-slate-500 tabular-nums">
              {formatRWF(totalSaved)} saved across {jars.length} jars · Combined target{' '}
              {formatRWF(totalTarget)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNewJarForm((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showNewJarForm ? 'Close' : 'New Goal Jar'}</span>
          </button>
        </div>

        {showNewJarForm && (
          <form
            onSubmit={handleCreateJar}
            className="rounded-2xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label
                htmlFor="new-jar-name"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Goal Name
              </label>
              <input
                id="new-jar-name"
                type="text"
                required
                placeholder="e.g. Graduation Gown"
                value={newJarName}
                onChange={(e) => setNewJarName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-jar-target"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Target (RWF)
              </label>
              <input
                id="new-jar-target"
                type="number"
                min={5000}
                step={1000}
                required
                value={newJarTarget}
                onChange={(e) => setNewJarTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Create Jar
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jars.map((jar) => {
            const pct = Math.min(100, Math.round((jar.currentAmount / jar.targetAmount) * 100));
            const remaining = Math.max(0, jar.targetAmount - jar.currentAmount);

            return (
              <article
                key={jar.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-5"
              >
                {/* Header + Visual Jar Meter */}
                <div className="flex items-start gap-4">
                  {/* Animated Visual Jar Container */}
                  <div
                    aria-hidden="true"
                    className="relative w-16 h-24 rounded-b-2xl rounded-t-lg border-2 border-slate-300 bg-slate-50 overflow-hidden shrink-0 flex items-end"
                  >
                    <div
                      className={`w-full transition-all duration-500 ${
                        jar.accentColor === 'emerald'
                          ? 'bg-emerald-500'
                          : jar.accentColor === 'amber'
                          ? 'bg-amber-500'
                          : 'bg-slate-800'
                      }`}
                      style={{ height: `${Math.max(6, pct)}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold tabular-nums text-slate-900 mix-blend-normal drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                      {pct}%
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display font-bold text-lg text-slate-900 truncate">
                          {jar.name}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {jar.isPrimaryRoundUp
                            ? 'Primary MoMo Round-Up Jar'
                            : 'Secondary Savings Goal'}
                        </p>
                      </div>

                      {!jar.isPrimaryRoundUp && (
                        <button
                          type="button"
                          onClick={() => onSetPrimaryJar(jar.id)}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2 whitespace-nowrap cursor-pointer"
                        >
                          Set Round-Up
                        </button>
                      )}
                    </div>

                    <div className="mt-3 tabular-nums">
                      <span className="font-display text-xl font-bold text-slate-900">
                        {formatRWF(jar.currentAmount)}
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5">
                        / {formatRWF(jar.targetAmount)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {remaining === 0
                        ? 'Goal reached!'
                        : `${formatRWF(remaining)} remaining to target`}
                    </p>
                  </div>
                </div>

                {/* Milestone Track */}
                <div className="space-y-2">
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        jar.accentColor === 'emerald'
                          ? 'bg-emerald-600'
                          : jar.accentColor === 'amber'
                          ? 'bg-amber-500'
                          : 'bg-slate-900'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    {MILESTONES.map((m) => {
                      const reached = pct >= m;
                      return (
                        <span
                          key={m}
                          className={`flex items-center gap-1 ${
                            reached ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {m}%
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Automated Daily Micro-Transfer & Quick Top-Up */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Repeat className="w-4 h-4 text-slate-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800">
                          Auto Daily Micro-Transfer
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {jar.autoDailyEnabled
                            ? `Active · ${formatRWF(jar.autoDailyAmount)} / day`
                            : 'Paused'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Daily micro-transfer amount for ${jar.name}`}
                        value={jar.autoDailyAmount}
                        onChange={(e) => onUpdateAutoAmount(jar.id, Number(e.target.value))}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-mono tabular-nums text-slate-700 focus:border-emerald-600 focus:outline-none"
                      >
                        <option value={300}>300</option>
                        <option value={500}>500</option>
                        <option value={1000}>1,000</option>
                      </select>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={jar.autoDailyEnabled}
                        aria-label={`Toggle auto daily transfer for ${jar.name}`}
                        onClick={() => onToggleAutoTransfer(jar.id)}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer flex items-center ${
                          jar.autoDailyEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDepositToJar(jar.id, 500)}
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 tabular-nums transition-colors cursor-pointer"
                    >
                      +500 RWF
                    </button>
                    <button
                      type="button"
                      onClick={() => onDepositToJar(jar.id, 2000)}
                      className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white tabular-nums transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <PiggyBank className="w-3.5 h-3.5" />
                      <span>+2,000 RWF Boost</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Shared Squad Goals (Ikimina) */}
      <section aria-label="Shared Squad Goals" className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <span>Shared Squad Goals (Ikimina)</span>
            </h2>
            <p className="text-sm text-slate-500">
              Pool small MoMo deposits together with friends for trips, hostel Wi-Fi, or group projects
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {squadGoals.map((squad) => {
            const combinedTotal = squad.contributions.reduce((s, c) => s + c.amount, 0);
            const pct = Math.min(100, Math.round((combinedTotal / squad.targetAmount) * 100));
            const daysLeft = daysBetweenISO(todayISO, squad.dueDate);
            const customAmt = customSquadAmounts[squad.id] ?? '1000';

            return (
              <article
                key={squad.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {squad.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{squad.description}</p>
                  </div>
                  <span className="text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums">
                    {daysLeft}d left
                  </span>
                </div>

                {/* Combined Pot Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs tabular-nums">
                    <span className="font-semibold text-slate-900">
                      {formatRWF(combinedTotal)} pooled
                    </span>
                    <span className="text-slate-500">
                      Goal: {formatRWF(squad.targetAmount)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Member Breakdown */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Member contributions</p>
                  <div className="space-y-1.5">
                    {squad.contributions.map((member) => {
                      const sharePct =
                        combinedTotal > 0 ? Math.round((member.amount / combinedTotal) * 100) : 0;
                      return (
                        <div
                          key={member.memberName}
                          className="flex items-center justify-between text-xs tabular-nums"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                member.isCurrentUser ? 'bg-emerald-600' : 'bg-slate-400'
                              }`}
                            />
                            <span
                              className={
                                member.isCurrentUser
                                  ? 'font-semibold text-slate-900 truncate'
                                  : 'text-slate-600 truncate'
                              }
                            >
                              {member.memberName}
                            </span>
                          </div>
                          <span className="text-slate-700 font-mono">
                            {formatRWF(member.amount)} ({sharePct}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Contribute to Pot */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <input
                    type="number"
                    min={200}
                    step={500}
                    aria-label={`Contribution amount for ${squad.title}`}
                    value={customAmt}
                    onChange={(e) =>
                      setCustomSquadAmounts({ ...customSquadAmounts, [squad.id]: e.target.value })
                    }
                    className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onContributeToSquad(squad.id, Math.max(200, Number(customAmt) || 1000))
                    }
                    className="flex-1 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Contribute to Pot</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Every deposit into a Savings Jar or Ikimina Squad Goal earns +25 XP toward your next level.</span>
        </p>
      </section>
    </div>
  );
};
