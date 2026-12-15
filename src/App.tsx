import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { DashboardTab } from './components/DashboardTab';
import { InsightsTab } from './components/InsightsTab';
import { IOUsTab } from './components/IOUsTab';
import { JarsTab } from './components/JarsTab';
import { ProfileGate } from './components/ProfileGate';
import { QuestsTab } from './components/QuestsTab';
import { TopHeader } from './components/TopHeader';
import {
  BudgetBucket,
  ExpenseCategory,
  FinLitState,
  QuestData,
  SemesterBudget,
  TabId,
  Transaction,
  UserProfileMeta,
} from './types';
import { calculateRunwayMetrics, formatRWF, getTodayISO } from './utils/finance';
import {
  createCustomProfile,
  loadActiveProfileId,
  loadProfileState,
  loadProfilesRegistry,
  resetDemoProfileState,
  saveActiveProfileId,
  saveProfileState,
  saveProfilesRegistry,
} from './utils/storage';

export default function App() {
  const [profiles, setProfiles] = useState<UserProfileMeta[]>(() => loadProfilesRegistry());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => loadActiveProfileId());
  const [showProfileGate, setShowProfileGate] = useState<boolean>(() => !loadActiveProfileId());
  const [state, setState] = useState<FinLitState | null>(() => {
    const id = loadActiveProfileId();
    return id ? loadProfileState(id) : null;
  });

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (activeProfileId && state) {
      saveProfileState(activeProfileId, state);
    }
  }, [activeProfileId, state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleSelectProfile = (profileId: string) => {
    const loadedState = loadProfileState(profileId);
    setActiveProfileId(profileId);
    saveActiveProfileId(profileId);
    setState(loadedState);
    setShowProfileGate(false);
    setActiveTab('dashboard');
    const chosen = profiles.find((p) => p.id === profileId);
    if (chosen) {
      showToast(`Switched to ${chosen.name}’s profile.`);
    }
  };

  const handleCreateProfile = (name: string, startingAllowance: number, runwayDays: number) => {
    const { meta, state: newState } = createCustomProfile(name, startingAllowance, runwayDays);
    const updatedProfiles = [...profiles, meta];
    setProfiles(updatedProfiles);
    saveProfilesRegistry(updatedProfiles);
    setActiveProfileId(meta.id);
    saveActiveProfileId(meta.id);
    setState(newState);
    setShowProfileGate(false);
    setActiveTab('dashboard');
    showToast(`Welcome ${meta.name}! Your ${formatRWF(startingAllowance)} runway is ready.`);
  };

  if (showProfileGate || !activeProfileId || !state) {
    return (
      <ProfileGate
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
      />
    );
  }

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const primaryJar =
    state.savingsJars.find((j) => j.isPrimaryRoundUp) || state.savingsJars[0];
  const totalSaved = state.savingsJars.reduce((sum, j) => sum + j.currentAmount, 0);
  const runway = calculateRunwayMetrics(state.semesterBudget, state.transactions, state.ious);

  const unlockBadgeIfReady = (
    badges: FinLitState['badges'],
    badgeId: string
  ): FinLitState['badges'] =>
    badges.map((b) => (b.id === badgeId ? { ...b, unlocked: true } : b));

  const handleUpdateBudget = (updated: SemesterBudget) => {
    setState((prev) => (prev ? { ...prev, semesterBudget: updated } : prev));
    showToast('Semester Runway daily pace updated.');
  };

  const handleAddExpense = (data: {
    merchant: string;
    amount: number;
    fee: number;
    category: ExpenseCategory;
    bucket: BudgetBucket;
    date: string;
    source: 'Quick Entry' | 'MoMo' | 'Airtel Money' | 'Cash';
    roundUpAdded: number;
  }) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      merchant: data.merchant,
      amount: data.amount,
      fee: data.fee,
      category: data.category,
      bucket: data.bucket,
      date: data.date,
      source: data.source,
      roundUpAdded: data.roundUpAdded,
    };

    setState((prev) => {
      if (!prev) return prev;
      const targetJarId =
        prev.savingsJars.find((j) => j.isPrimaryRoundUp)?.id || prev.savingsJars[0]?.id;

      const updatedJars = prev.savingsJars.map((jar) =>
        jar.id === targetJarId
          ? { ...jar, currentAmount: jar.currentAmount + data.roundUpAdded }
          : jar
      );

      let updatedBadges = unlockBadgeIfReady(prev.badges, 'badge-tracker');
      if (data.roundUpAdded > 0) {
        updatedBadges = unlockBadgeIfReady(updatedBadges, 'badge-roundup');
      }
      const emergencyJar = updatedJars.find((j) => j.id === 'jar-emergency');
      if (emergencyJar && emergencyJar.currentAmount >= emergencyJar.targetAmount * 0.5) {
        updatedBadges = unlockBadgeIfReady(updatedBadges, 'badge-emergency50');
      }

      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
        savingsJars: updatedJars,
        xp: prev.xp + 15,
        badges: updatedBadges,
      };
    });

    if (data.roundUpAdded > 0) {
      showToast(
        `Logged ${formatRWF(data.amount)} and rounded up +${formatRWF(data.roundUpAdded)} into ${primaryJar.name}.`
      );
    } else {
      showToast(`Logged ${formatRWF(data.amount)} at ${data.merchant}.`);
    }
  };

  const handleToggleAutoTransfer = (jarId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            savingsJars: prev.savingsJars.map((j) =>
              j.id === jarId ? { ...j, autoDailyEnabled: !j.autoDailyEnabled } : j
            ),
          }
        : prev
    );
  };

  const handleUpdateAutoAmount = (jarId: string, amount: number) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            savingsJars: prev.savingsJars.map((j) =>
              j.id === jarId ? { ...j, autoDailyAmount: amount } : j
            ),
          }
        : prev
    );
  };

  const handleSetPrimaryJar = (jarId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            savingsJars: prev.savingsJars.map((j) => ({
              ...j,
              isPrimaryRoundUp: j.id === jarId,
            })),
          }
        : prev
    );
    showToast('Updated your primary round-up jar.');
  };

  const handleDepositToJar = (jarId: string, amount: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const updatedJars = prev.savingsJars.map((j) =>
        j.id === jarId ? { ...j, currentAmount: j.currentAmount + amount } : j
      );
      let updatedBadges = prev.badges;
      const emergencyJar = updatedJars.find((j) => j.id === 'jar-emergency');
      if (emergencyJar && emergencyJar.currentAmount >= emergencyJar.targetAmount * 0.5) {
        updatedBadges = unlockBadgeIfReady(updatedBadges, 'badge-emergency50');
      }
      return {
        ...prev,
        savingsJars: updatedJars,
        weeklySavingsContributions: prev.weeklySavingsContributions + amount,
        xp: prev.xp + 25,
        badges: updatedBadges,
      };
    });
    showToast(`Saved +${formatRWF(amount)} (+25 XP).`);
  };

  const handleCreateJar = (name: string, targetAmount: number) => {
    const colors: Array<'emerald' | 'navy' | 'amber'> = ['amber', 'emerald', 'navy'];
    const accentColor = colors[state.savingsJars.length % colors.length];

    setState((prev) =>
      prev
        ? {
            ...prev,
            savingsJars: [
              ...prev.savingsJars,
              {
                id: `jar-${Date.now()}`,
                name,
                targetAmount,
                currentAmount: 0,
                isPrimaryRoundUp: false,
                autoDailyEnabled: false,
                autoDailyAmount: 500,
                accentColor,
              },
            ],
          }
        : prev
    );
    showToast(`Created "${name}" savings jar.`);
  };

  const handleContributeToSquad = (squadId: string, amount: number) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            squadGoals: prev.squadGoals.map((sq) => {
              if (sq.id !== squadId) return sq;
              return {
                ...sq,
                contributions: sq.contributions.map((c) =>
                  c.isCurrentUser ? { ...c, amount: c.amount + amount } : c
                ),
              };
            }),
            weeklySavingsContributions: prev.weeklySavingsContributions + amount,
            xp: prev.xp + 25,
            badges: unlockBadgeIfReady(prev.badges, 'badge-ikimina'),
          }
        : prev
    );
    showToast(`Added +${formatRWF(amount)} to Squad Goal (+25 XP).`);
  };

  const handleAddIou = (data: {
    borrowerName: string;
    borrowerType: 'Individual' | 'Group';
    amount: number;
    reason: string;
    dateLent: string;
  }) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            ious: [
              {
                id: `iou-${Date.now()}`,
                borrowerName: data.borrowerName,
                borrowerType: data.borrowerType,
                amount: data.amount,
                reason: data.reason,
                dateLent: data.dateLent,
                status: 'Active',
              },
              ...prev.ious,
            ],
          }
        : prev
    );
    showToast(`Logged ${formatRWF(data.amount)} IOU for ${data.borrowerName}.`);
  };

  const handleMarkIouPaid = (iouId: string) => {
    const targetIou = state.ious.find((i) => i.id === iouId && i.status === 'Active');
    if (!targetIou) return;

    const today = getTodayISO();
    setState((prev) =>
      prev
        ? {
            ...prev,
            ious: prev.ious.map((i) =>
              i.id === iouId ? { ...i, status: 'Paid', datePaid: today } : i
            ),
            xp: prev.xp + 20,
          }
        : prev
    );
    showToast(
      `${targetIou.borrowerName} paid back ${formatRWF(targetIou.amount)}! Restored to your Safe-to-Spend balance.`
    );
  };

  const handleRewardImpulseSkip = (jarId: string, amount: number) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            savingsJars: prev.savingsJars.map((j) =>
              j.id === jarId ? { ...j, currentAmount: j.currentAmount + amount } : j
            ),
            weeklySavingsContributions: prev.weeklySavingsContributions + amount,
            xp: prev.xp + 30,
          }
        : prev
    );
    showToast(`Impulse skipped! +${formatRWF(amount)} added to ${primaryJar.name}.`);
  };

  const handleCompleteQuest = (quest: QuestData, correctCount: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const alreadyCompleted = prev.completedQuestIds.includes(quest.id);
      let updatedBadges = prev.badges;
      if (quest.id === 'quest-quickloans') {
        updatedBadges = unlockBadgeIfReady(updatedBadges, 'badge-loan-shield');
      }

      return {
        ...prev,
        xp: prev.xp + quest.xpReward,
        streakDays: alreadyCompleted ? prev.streakDays : prev.streakDays + 1,
        completedQuestIds: alreadyCompleted
          ? prev.completedQuestIds
          : [...prev.completedQuestIds, quest.id],
        badges: updatedBadges,
      };
    });
    showToast(`Quest finished (${correctCount}/3)! +${quest.xpReward} XP earned.`);
  };

  const handleResetCurrentProfile = () => {
    if (activeProfile.isDemo) {
      const fresh = resetDemoProfileState(activeProfile.id);
      setState(fresh);
      setActiveTab('dashboard');
      showToast(`Reset ${activeProfile.name}’s demo data.`);
    } else {
      setShowProfileGate(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        streakDays={state.streakDays}
        xp={state.xp}
        totalSaved={totalSaved}
        profiles={profiles}
        activeProfile={activeProfile}
        onSwitchProfile={handleSelectProfile}
        onOpenProfileGate={() => setShowProfileGate(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            profileName={activeProfile.name}
            semesterBudget={state.semesterBudget}
            transactions={state.transactions}
            ious={state.ious}
            primaryJar={primaryJar}
            weeklySavingsContributions={state.weeklySavingsContributions}
            onUpdateBudget={handleUpdateBudget}
            onOpenIOUs={() => setActiveTab('ious')}
            onAddExpense={handleAddExpense}
          />
        )}

        {activeTab === 'jars' && (
          <JarsTab
            jars={state.savingsJars}
            squadGoals={state.squadGoals}
            onToggleAutoTransfer={handleToggleAutoTransfer}
            onUpdateAutoAmount={handleUpdateAutoAmount}
            onSetPrimaryJar={handleSetPrimaryJar}
            onDepositToJar={handleDepositToJar}
            onCreateJar={handleCreateJar}
            onContributeToSquad={handleContributeToSquad}
          />
        )}

        {activeTab === 'ious' && (
          <IOUsTab
            ious={state.ious}
            availableBalance={runway.remainingBudget}
            onAddIou={handleAddIou}
            onMarkPaid={handleMarkIouPaid}
          />
        )}

        {activeTab === 'insights' && (
          <InsightsTab
            semesterBudget={state.semesterBudget}
            transactions={state.transactions}
            savingsJars={state.savingsJars}
            ious={state.ious}
            primaryJar={primaryJar}
            weeklySavingsContributions={state.weeklySavingsContributions}
            streakDays={state.streakDays}
            onRewardImpulseSkip={handleRewardImpulseSkip}
          />
        )}

        {activeTab === 'quests' && (
          <QuestsTab
            xp={state.xp}
            streakDays={state.streakDays}
            completedQuestIds={state.completedQuestIds}
            badges={state.badges}
            onCompleteQuest={handleCompleteQuest}
          />
        )}

        <footer className="mt-10 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>FinLit · Youth Micro-Savings &amp; Budgeting (100% Local · RWF)</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowProfileGate(true)}
              className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer py-1"
            >
              Switch Profile
            </button>
            {activeProfile.isDemo && (
              <button
                type="button"
                onClick={handleResetCurrentProfile}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium cursor-pointer py-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset {activeProfile.name}’s Demo</span>
              </button>
            )}
          </div>
        </footer>
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-xl bg-slate-900 text-white px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs sm:text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

