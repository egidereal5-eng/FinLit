import React, { useState } from 'react';
import { ArrowRight, Flame, PiggyBank, Plus, UserCheck, Users } from 'lucide-react';
import { UserProfileMeta } from '../types';
import { calculateRunwayMetrics, formatRWF } from '../utils/finance';
import { loadProfileState } from '../utils/storage';

interface ProfileGateProps {
  profiles: UserProfileMeta[];
  activeProfileId: string | null;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, startingAllowance: number, runwayDays: number) => void;
}

export const ProfileGate: React.FC<ProfileGateProps> = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
}) => {
  const [name, setName] = useState('');
  const [allowance, setAllowance] = useState('120000');
  const [runwayDays, setRunwayDays] = useState('45');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const parsedAllowance = Math.max(1000, Number(allowance) || 100000);
    const parsedDays = Math.max(7, Number(runwayDays) || 45);
    if (!cleanName) return;
    onCreateProfile(cleanName, parsedAllowance, parsedDays);
    setName('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center px-4 py-8 sm:px-6">
      <div className="max-w-5xl w-full mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-display font-extrabold text-base">
                F
              </span>
              <span className="font-display font-bold text-xl tracking-tight text-slate-900">
                FinLit
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Select or Create Your Profile
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Jump straight into a pre-loaded student demo profile or start your own Semester
              Runway in seconds—no password or email required.
            </p>
          </div>
          {activeProfileId && (
            <button
              type="button"
              onClick={() => onSelectProfile(activeProfileId)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Return to Dashboard
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Existing / Demo Profiles */}
          <section aria-label="Student profiles" className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>Saved &amp; Demo Profiles ({profiles.length})</span>
              </h2>
              <span className="text-xs text-slate-500">Stored locally in your browser</span>
            </div>

            <div className="space-y-3">
              {profiles.map((profile) => {
                const profileState = loadProfileState(profile.id);
                const runway = calculateRunwayMetrics(
                  profileState.semesterBudget,
                  profileState.transactions,
                  profileState.ious
                );
                const totalSaved = profileState.savingsJars.reduce(
                  (sum, j) => sum + j.currentAmount,
                  0
                );
                const activeIous = profileState.ious.filter((i) => i.status === 'Active');
                const owedTotal = activeIous.reduce((sum, i) => sum + i.amount, 0);
                const isCurrent = profile.id === activeProfileId;

                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onSelectProfile(profile.id)}
                    className={`w-full text-left rounded-2xl border p-4 sm:p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                      isCurrent
                        ? 'bg-emerald-50/50 border-emerald-500'
                        : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-slate-900 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                        {profile.name.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-lg text-slate-900 truncate">
                            {profile.name}
                          </span>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <UserCheck className="w-3.5 h-3.5" />
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          {profile.isDemo ? 'Demo Profile' : 'Custom Profile'} ·{' '}
                          {formatRWF(profileState.semesterBudget.totalAllowance)} allowance
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums pt-0.5">
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <Flame className="w-3.5 h-3.5 text-amber-500" />
                            {profileState.streakDays}d streak
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <PiggyBank className="w-3.5 h-3.5 text-emerald-600" />
                            {formatRWF(totalSaved)} saved
                          </span>
                          {owedTotal > 0 && (
                            <>
                              <span className="text-slate-300">·</span>
                              <span>{formatRWF(owedTotal)} owed to you</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 tabular-nums">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] text-slate-500">Safe-to-Spend</p>
                        <p className="font-display font-bold text-base text-slate-900">
                          {formatRWF(runway.safeDailyLimit)}/day
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Create New Password-Free Profile */}
          <section
            aria-label="Create new profile"
            className="lg:col-span-5 rounded-3xl bg-slate-900 text-white p-5 sm:p-6 space-y-5"
          >
            <div className="space-y-1">
              <p className="text-xs font-medium text-emerald-300">Instant Setup · No Password</p>
              <h2 className="font-display text-xl font-bold text-white">Create a New Profile</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Enter your first name and semester starting allowance to begin tracking your own
                runway, jars, and IOUs.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="new-profile-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  First Name or Nickname
                </label>
                <input
                  id="new-profile-name"
                  type="text"
                  required
                  maxLength={32}
                  placeholder="e.g. Precious"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-profile-allowance"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Starting Allowance (RWF)
                  </label>
                  <input
                    id="new-profile-allowance"
                    type="number"
                    min={1000}
                    step={1000}
                    required
                    value={allowance}
                    onChange={(e) => setAllowance(e.target.value)}
                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-profile-days"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Runway Length (Days)
                  </label>
                  <input
                    id="new-profile-days"
                    type="number"
                    min={7}
                    max={180}
                    required
                    value={runwayDays}
                    onChange={(e) => setRunwayDays(e.target.value)}
                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Profile &amp; Start Tracking</span>
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};
