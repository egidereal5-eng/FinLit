import {
  BudgetBucket,
  BudgetHealthReport,
  ExpenseCategory,
  IOUItem,
  SavingsJar,
  SemesterBudget,
  Transaction,
} from '../types';

export function formatRWF(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} RWF`;
}

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseDateISO: string, days: number): string {
  const d = new Date(`${baseDateISO}T00:00:00`);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysBetweenISO(startISO: string, endISO: string): number {
  const start = new Date(`${startISO}T00:00:00`).getTime();
  const end = new Date(`${endISO}T00:00:00`).getTime();
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

export function calculateRoundUp(amount: number): number {
  if (amount <= 0) return 0;
  const step = amount >= 3000 ? 1000 : 500;
  const remainder = amount % step;
  if (remainder === 0) {
    return 200;
  }
  return step - remainder;
}

export function getDefaultBucketForCategory(category: ExpenseCategory): BudgetBucket {
  if (category === 'Entertainment' || category === 'Food & Snacks') {
    return 'Wants';
  }
  return 'Needs';
}

export function calculateRunwayMetrics(
  semesterBudget: SemesterBudget,
  transactions: Transaction[],
  ious: IOUItem[] = [],
  todayISO: string = getTodayISO()
) {
  const totalSpent = transactions.reduce(
    (sum, tx) => sum + tx.amount + tx.fee + tx.roundUpAdded,
    0
  );
  const activeLentTotal = ious
    .filter((iou) => iou.status === 'Active')
    .reduce((sum, iou) => sum + iou.amount, 0);
  const recoveredIouTotal = ious
    .filter((iou) => iou.status === 'Paid')
    .reduce((sum, iou) => sum + iou.amount, 0);

  // Active IOUs sit outside your spendable wallet until marked paid back
  const remainingBudget = Math.max(
    0,
    semesterBudget.totalAllowance - totalSpent - activeLentTotal
  );
  const remainingDays = daysBetweenISO(todayISO, semesterBudget.endDate);
  const totalRunwayDays = daysBetweenISO(semesterBudget.startDate, semesterBudget.endDate);
  const safeDailyLimit = Math.round(remainingBudget / remainingDays);

  const spentToday = transactions
    .filter((tx) => tx.date === todayISO)
    .reduce((sum, tx) => sum + tx.amount + tx.fee, 0);

  return {
    totalSpent,
    activeLentTotal,
    recoveredIouTotal,
    remainingBudget,
    remainingDays,
    totalRunwayDays,
    safeDailyLimit,
    spentToday,
  };
}

export function calculateWeeklyGuardrails(
  semesterBudget: SemesterBudget,
  transactions: Transaction[],
  weeklySavingsContributions: number,
  todayISO: string = getTodayISO()
) {
  const totalDays = daysBetweenISO(semesterBudget.startDate, semesterBudget.endDate);
  const totalWeeks = Math.max(1, totalDays / 7);
  const weeklyAllowance = Math.round(semesterBudget.totalAllowance / totalWeeks);

  const needsLimit = Math.max(1000, Math.round(weeklyAllowance * 0.5));
  const wantsLimit = Math.max(1000, Math.round(weeklyAllowance * 0.3));
  const savingsTarget = Math.max(1000, Math.round(weeklyAllowance * 0.2));

  const sevenDaysAgo = addDaysISO(todayISO, -6);
  const weekTransactions = transactions.filter((tx) => tx.date >= sevenDaysAgo);

  const needsSpent = weekTransactions
    .filter((tx) => tx.bucket === 'Needs')
    .reduce((sum, tx) => sum + tx.amount + tx.fee, 0);

  const wantsSpent = weekTransactions
    .filter((tx) => tx.bucket === 'Wants')
    .reduce((sum, tx) => sum + tx.amount + tx.fee, 0);

  const roundUpsThisWeek = weekTransactions.reduce((sum, tx) => sum + tx.roundUpAdded, 0);
  const totalSavedThisWeek = weeklySavingsContributions + roundUpsThisWeek;

  const needsPct = needsLimit > 0 ? Math.round((needsSpent / needsLimit) * 100) : 0;
  const wantsPct = wantsLimit > 0 ? Math.round((wantsSpent / wantsLimit) * 100) : 0;
  const savingsPct = savingsTarget > 0 ? Math.round((totalSavedThisWeek / savingsTarget) * 100) : 0;

  const categoryLimits: Record<ExpenseCategory, number> = {
    'Food & Snacks': Math.round(weeklyAllowance * 0.24),
    Transport: Math.round(weeklyAllowance * 0.2),
    'Airtime/Data': Math.round(weeklyAllowance * 0.16),
    Academics: Math.round(weeklyAllowance * 0.15),
    Entertainment: Math.round(weeklyAllowance * 0.15),
    Miscellaneous: Math.round(weeklyAllowance * 0.1),
  };

  const categoryBreakdown = (Object.keys(categoryLimits) as ExpenseCategory[]).map((category) => {
    const spent = weekTransactions
      .filter((tx) => tx.category === category)
      .reduce((sum, tx) => sum + tx.amount + tx.fee, 0);
    const limit = Math.max(1000, categoryLimits[category]);
    const pct = Math.round((spent / limit) * 100);
    return {
      category,
      spent,
      limit,
      pct,
    };
  });

  const alerts: Array<{ label: string; pct: number; spent: number; limit: number; tip: string }> = [];

  if (wantsPct >= 80) {
    alerts.push({
      label: 'Wants (30% Bucket)',
      pct: wantsPct,
      spent: wantsSpent,
      limit: wantsLimit,
      tip: 'Pause cafe snacks or weekend outings for 48 hours to protect your semester runway.',
    });
  }
  if (needsPct >= 80) {
    alerts.push({
      label: 'Needs (50% Bucket)',
      pct: needsPct,
      spent: needsSpent,
      limit: needsLimit,
      tip: 'Use your Tap&Go bus card instead of moto rides this week to stretch your transport budget.',
    });
  }

  for (const cat of categoryBreakdown) {
    if (cat.pct >= 80) {
      const tipsByCategory: Record<ExpenseCategory, string> = {
        'Food & Snacks': 'Pack campus snacks or eat at the student canteen to cut impulse food runs.',
        Transport: 'Swap short moto trips for walking or Tap&Go campus bus routes.',
        'Airtime/Data': 'Switch to a weekly student data bundle and use campus Wi-Fi for heavy downloads.',
        Academics: 'Print double-sided or share PDF handouts with your study group before printing.',
        Entertainment: 'Host a hostel movie night instead of paid outings until next week resets.',
        Miscellaneous: 'Use the Before You Buy calculator before any unplanned MoMo transfer.',
      };
      alerts.push({
        label: cat.category,
        pct: cat.pct,
        spent: cat.spent,
        limit: cat.limit,
        tip: tipsByCategory[cat.category],
      });
    }
  }

  return {
    weeklyAllowance,
    needsLimit,
    wantsLimit,
    savingsTarget,
    needsSpent,
    wantsSpent,
    totalSavedThisWeek,
    needsPct,
    wantsPct,
    savingsPct,
    categoryBreakdown,
    alerts,
  };
}

export function generateRuleBasedInsights(
  semesterBudget: SemesterBudget,
  transactions: Transaction[],
  savingsJars: SavingsJar[],
  ious: IOUItem[],
  weeklySavingsContributions: number,
  streakDays: number,
  todayISO: string = getTodayISO()
): BudgetHealthReport {
  const runway = calculateRunwayMetrics(semesterBudget, transactions, ious, todayISO);
  const guardrails = calculateWeeklyGuardrails(
    semesterBudget,
    transactions,
    weeklySavingsContributions,
    todayISO
  );
  const primaryJar = savingsJars.find((j) => j.isPrimaryRoundUp) || savingsJars[0];

  const sortedCategories = [...guardrails.categoryBreakdown].sort((a, b) => b.spent - a.spent);
  const topCat = sortedCategories[0];
  const secondCat = sortedCategories[1];
  const totalFees = transactions.reduce((sum, tx) => sum + tx.fee, 0);
  const totalRoundUps = transactions.reduce((sum, tx) => sum + tx.roundUpAdded, 0);

  let verdict: BudgetHealthReport['verdict'] = 'On Track';
  let headline = 'Your semester runway is well paced';

  if (guardrails.wantsPct >= 95 || runway.spentToday > runway.safeDailyLimit) {
    verdict = 'Tighten Pace';
    headline = 'Your Wants pace is squeezing your daily runway';
  } else if (guardrails.wantsPct >= 80 || guardrails.needsPct >= 80) {
    verdict = 'Watch Wants';
    headline = 'Steady progress, with one category near its limit';
  }

  const summary =
    transactions.length === 0
      ? `You have ${formatRWF(runway.remainingBudget)} ready across ${runway.remainingDays} days (${formatRWF(runway.safeDailyLimit)}/day). Log expenses as you spend to unlock category insights.`
      : `You have ${formatRWF(runway.remainingBudget)} left across ${runway.remainingDays} days (${formatRWF(runway.safeDailyLimit)}/day). This week your Wants are at ${guardrails.wantsPct}% and Savings are at ${guardrails.savingsPct}% of target.`;

  const spendingLeaks: string[] = [];
  if (topCat && topCat.spent > 0) {
    spendingLeaks.push(
      `${topCat.category} is your largest weekly outflow at ${formatRWF(topCat.spent)} (${topCat.pct}% of its weekly limit).`
    );
  }
  if (secondCat && secondCat.spent > 0) {
    spendingLeaks.push(
      `${secondCat.category} follows at ${formatRWF(secondCat.spent)} (${secondCat.pct}% of its weekly guardrail).`
    );
  }
  if (totalFees > 0) {
    spendingLeaks.push(
      `Transfer fees cost you ${formatRWF(totalFees)} across recent MoMo/Airtel entries—batching small transfers cuts this down.`
    );
  }
  if (runway.activeLentTotal > 0) {
    spendingLeaks.push(
      `${formatRWF(runway.activeLentTotal)} is currently tied up in active IOUs. Follow up to bring it back into your Safe-to-Spend balance.`
    );
  }
  if (spendingLeaks.length === 0) {
    spendingLeaks.push('No major leaks spotted yet—keep logging daily cash and MoMo spend.');
  }

  const wins: string[] = [];
  if (totalRoundUps > 0) {
    wins.push(
      `Spare-change round-ups automatically tucked ${formatRWF(totalRoundUps)} into ${primaryJar?.name || 'your jar'}.`
    );
  }
  if (guardrails.savingsPct >= 80) {
    wins.push(
      `You hit ${guardrails.savingsPct}% of your 20% weekly savings target (${formatRWF(guardrails.totalSavedThisWeek)}).`
    );
  }
  if (streakDays >= 3) {
    wins.push(`Your ${streakDays}-day tracking streak keeps hidden campus leaks visible early.`);
  }
  if (wins.length === 0) {
    wins.push(
      `Your daily Safe-to-Spend pace stands at ${formatRWF(runway.safeDailyLimit)}/day with clear visibility.`
    );
  }

  const actionTips: string[] = [];
  if (guardrails.wantsPct >= 75) {
    actionTips.push(
      'Try a 48-hour pause on cafe drinks and paid outings to pull your Wants bucket back below 70%.'
    );
  } else {
    actionTips.push(
      'Keep your Wants under 30% this week so leftover cash rolls straight into your Emergency Buffer.'
    );
  }

  if (topCat?.category === 'Transport') {
    actionTips.push(
      'Top up your Tap&Go bus card in bulk once a week instead of relying on last-minute moto rides.'
    );
  } else if (topCat?.category === 'Food & Snacks') {
    actionTips.push(
      'Batch-buy campus snacks or eat at the student canteen 3 days this week to save 1,500–2,500 RWF.'
    );
  } else if (topCat?.category === 'Airtime/Data') {
    actionTips.push(
      'Use campus Wi-Fi for lecture downloads and switch to a weekly student data bundle.'
    );
  } else {
    actionTips.push(
      `Keep auto daily micro-transfers active on ${primaryJar?.name || 'your primary jar'} to hit your next milestone without thinking.`
    );
  }

  if (runway.activeLentTotal > 0) {
    actionTips.push(
      `Check your Who Owes Me tab and collect your ${formatRWF(runway.activeLentTotal)} in pending IOUs to boost your daily limit.`
    );
  } else {
    actionTips.push(
      'Run any non-essential purchase over 3,000 RWF through the Before You Buy calculator first.'
    );
  }

  return {
    verdict,
    headline,
    summary,
    spendingLeaks: spendingLeaks.slice(0, 3),
    wins: wins.slice(0, 2),
    actionTips: actionTips.slice(0, 3),
  };
}

export function getLevelInfo(xp: number) {
  const level = Math.floor(xp / 150) + 1;
  const titles = [
    'Coin Starter',
    'MoMo Tracker',
    'Round-Up Builder',
    'Budget Strategist',
    'Runway Pro',
    'Ikimina Captain',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const currentLevelStart = (level - 1) * 150;
  const nextLevelAt = level * 150;
  const progressPct = Math.round(((xp - currentLevelStart) / 150) * 100);
  return { level, title, progressPct, nextLevelAt };
}

export function getDailyMicroSavingsRate(jars: SavingsJar[]): number {
  const activeAuto = jars.reduce(
    (sum, jar) => sum + (jar.autoDailyEnabled ? jar.autoDailyAmount : 0),
    0
  );
  return Math.max(500, activeAuto);
}
