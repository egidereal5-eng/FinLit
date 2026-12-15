import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Flame, PiggyBank, Plus, Trophy } from 'lucide-react';
import { TabId, UserProfileMeta } from '../types';
import { formatRWF, getLevelInfo } from '../utils/finance';

interface TopHeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  streakDays: number;
  xp: number;
  totalSaved: number;
  profiles: UserProfileMeta[];
  activeProfile: UserProfileMeta;
  onSwitchProfile: (profileId: string) => void;
  onOpenProfileGate: () => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'dashboard', label: 'Runway' },
  { id: 'jars', label: 'Savings Jars' },
  { id: 'ious', label: 'Who Owes Me' },
  { id: 'insights', label: 'Insights' },
  { id: 'quests', label: 'Quests' },
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  onSelectTab,
  streakDays,
  xp,
  totalSaved,
  profiles,
  activeProfile,
  onSwitchProfile,
  onOpenProfileGate,
}) => {
  const { level } = getLevelInfo(xp);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-16 flex items-center justify-between gap-3 md:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center font-display font-extrabold text-sm tracking-tight">
            F
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-slate-900">
            FinLit
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Text Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded ${
                  isActive
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-emerald-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Streak, XP, Jar Total + Profile Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 text-xs sm:text-sm tabular-nums whitespace-nowrap shrink-0">
          <div
            className="hidden sm:flex items-center gap-1 text-amber-700 font-semibold"
            title="Daily financial check-in streak"
          >
            <Flame className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span>{streakDays}d</span>
          </div>

          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            |
          </span>

          <div
            className="hidden lg:flex items-center gap-1 text-slate-700 font-medium"
            title={`${xp} XP earned`}
          >
            <Trophy className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
            <span>Lv.{level}</span>
          </div>

          <span className="hidden lg:inline text-slate-300" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            onClick={() => onSelectTab('jars')}
            className="flex items-center gap-1 text-emerald-700 font-semibold hover:text-emerald-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
            title="Total across active Savings Jars"
          >
            <PiggyBank className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{formatRWF(totalSaved)}</span>
          </button>

          <span className="text-slate-300" aria-hidden="true">
            |
          </span>

          {/* Profile Switcher Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="min-h-[36px] md:min-h-[40px] pl-1.5 pr-2 py-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-display font-bold flex items-center justify-center shrink-0">
                {activeProfile.name.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[78px] truncate">{activeProfile.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-lg py-2 z-50"
              >
                <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400">
                  Switch Student Profile
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {profiles.map((p) => {
                    const isSelected = p.id === activeProfile.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSwitchProfile(p.id);
                          setMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-display font-bold flex items-center justify-center shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.isDemo ? 'Demo profile' : 'Custom profile'}
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-1.5 mt-1 border-t border-slate-100 px-2">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfileGate();
                    }}
                    className="w-full min-h-[40px] px-2.5 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create or Manage Profiles</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
