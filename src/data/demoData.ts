import { AchievementBadge, FinLitState, UserProfileMeta } from '../types';
import { addDaysISO, getTodayISO } from '../utils/finance';

function createDefaultBadges(overrides: Partial<Record<string, boolean>> = {}): AchievementBadge[] {
  return [
    {
      id: 'badge-tracker',
      title: 'Daily Tracker',
      description: 'Logged your campus expenses cleanly in FinLit.',
      unlocked: overrides['badge-tracker'] ?? false,
    },
    {
      id: 'badge-streak7',
      title: '7-Day Streak',
      description: 'Checked your runway 7 days in a row.',
      unlocked: overrides['badge-streak7'] ?? false,
    },
    {
      id: 'badge-roundup',
      title: 'Spare-Change Builder',
      description: 'Saved extra RWF with automatic round-ups.',
      unlocked: overrides['badge-roundup'] ?? false,
    },
    {
      id: 'badge-loan-shield',
      title: 'Debt-Trap Shield',
      description: 'Completed the Quick-Loan Traps literacy quest.',
      unlocked: overrides['badge-loan-shield'] ?? false,
    },
    {
      id: 'badge-ikimina',
      title: 'Squad Saver',
      description: 'Contributed to a shared Ikimina group pot.',
      unlocked: overrides['badge-ikimina'] ?? false,
    },
    {
      id: 'badge-emergency50',
      title: '50% Buffer Ready',
      description: 'Reached 50% of your Emergency Buffer jar.',
      unlocked: overrides['badge-emergency50'] ?? false,
    },
  ];
}

export function getDemoProfilesMeta(): UserProfileMeta[] {
  const today = getTodayISO();
  return [
    {
      id: 'profile-egide',
      name: 'Egide',
      subtitle: 'UR Nyarugenge · 150,000 RWF semester runway',
      isDemo: true,
      createdAt: addDaysISO(today, -14),
    },
    {
      id: 'profile-delice',
      name: 'Delice',
      subtitle: 'Kigali Campus · 120,000 RWF semester runway',
      isDemo: true,
      createdAt: addDaysISO(today, -12),
    },
    {
      id: 'profile-olivier',
      name: 'Olivier',
      subtitle: 'Remera Hostel · 180,000 RWF semester runway',
      isDemo: true,
      createdAt: addDaysISO(today, -18),
    },
  ];
}

export function createDemoStateForProfile(profileId: string): FinLitState {
  const today = getTodayISO();

  if (profileId === 'profile-delice') {
    return {
      semesterBudget: {
        totalAllowance: 120000,
        startDate: addDaysISO(today, -12),
        endDate: addDaysISO(today, 30),
      },
      transactions: [
        {
          id: 'del-tx-1',
          merchant: 'Campus Canteen Lunch',
          amount: 1500,
          fee: 0,
          category: 'Food & Snacks',
          bucket: 'Wants',
          date: today,
          source: 'Cash',
          roundUpAdded: 500,
        },
        {
          id: 'del-tx-2',
          merchant: 'Airtel Student 7GB Bundle',
          amount: 3000,
          fee: 0,
          category: 'Airtime/Data',
          bucket: 'Needs',
          date: addDaysISO(today, -1),
          source: 'Airtel Money',
          roundUpAdded: 200,
        },
        {
          id: 'del-tx-3',
          merchant: 'Tap&Go Bus Card',
          amount: 2500,
          fee: 0,
          category: 'Transport',
          bucket: 'Needs',
          date: addDaysISO(today, -2),
          source: 'MoMo',
          roundUpAdded: 500,
        },
        {
          id: 'del-tx-4',
          merchant: 'Lab Manual Printing',
          amount: 2200,
          fee: 100,
          category: 'Academics',
          bucket: 'Needs',
          date: addDaysISO(today, -4),
          source: 'MoMo',
          roundUpAdded: 300,
        },
      ],
      savingsJars: [
        {
          id: 'jar-emergency',
          name: 'Emergency Buffer',
          targetAmount: 50000,
          currentAmount: 27500,
          isPrimaryRoundUp: true,
          autoDailyEnabled: true,
          autoDailyAmount: 500,
          accentColor: 'emerald',
        },
        {
          id: 'jar-books',
          name: 'Semester Books & Lab Kit',
          targetAmount: 45000,
          currentAmount: 15000,
          isPrimaryRoundUp: false,
          autoDailyEnabled: true,
          autoDailyAmount: 300,
          accentColor: 'amber',
        },
      ],
      squadGoals: [
        {
          id: 'squad-kivu',
          title: 'Lake Kivu End-of-Semester Trip',
          description: 'Bus fare, hostel split, and boat tour for the Group 4 crew.',
          targetAmount: 120000,
          dueDate: addDaysISO(today, 30),
          contributions: [
            { memberName: 'You (Delice)', amount: 18000, isCurrentUser: true },
            { memberName: 'Egide B.', amount: 22000 },
            { memberName: 'Alice K.', amount: 25000 },
            { memberName: 'Olivier I.', amount: 20000 },
          ],
        },
      ],
      ious: [
        {
          id: 'del-iou-1',
          borrowerName: 'Diane U.',
          borrowerType: 'Individual',
          amount: 3000,
          reason: 'Shared lunch & moto fare',
          dateLent: addDaysISO(today, -2),
          status: 'Active',
        },
        {
          id: 'del-iou-2',
          borrowerName: 'Study Group Notes',
          borrowerType: 'Group',
          amount: 2400,
          reason: 'Photocopied chemistry past papers',
          dateLent: addDaysISO(today, -6),
          status: 'Paid',
          datePaid: addDaysISO(today, -1),
        },
      ],
      streakDays: 5,
      xp: 360,
      weeklySavingsContributions: 3200,
      completedQuestIds: ['quest-503020', 'quest-emergency'],
      badges: createDefaultBadges({
        'badge-tracker': true,
        'badge-roundup': true,
        'badge-emergency50': true,
      }),
    };
  }

  if (profileId === 'profile-olivier') {
    return {
      semesterBudget: {
        totalAllowance: 180000,
        startDate: addDaysISO(today, -18),
        endDate: addDaysISO(today, 38),
      },
      transactions: [
        {
          id: 'oli-tx-1',
          merchant: 'Simba Supermarket Snacks',
          amount: 3200,
          fee: 100,
          category: 'Food & Snacks',
          bucket: 'Wants',
          date: today,
          source: 'MoMo',
          roundUpAdded: 800,
        },
        {
          id: 'oli-tx-2',
          merchant: 'Moto Remera to Campus',
          amount: 1500,
          fee: 0,
          category: 'Transport',
          bucket: 'Needs',
          date: addDaysISO(today, -1),
          source: 'Cash',
          roundUpAdded: 500,
        },
        {
          id: 'oli-tx-3',
          merchant: 'MTN 10GB Data Bundle',
          amount: 5000,
          fee: 0,
          category: 'Airtime/Data',
          bucket: 'Needs',
          date: addDaysISO(today, -2),
          source: 'MoMo',
          roundUpAdded: 200,
        },
        {
          id: 'oli-tx-4',
          merchant: 'Football Turf & Drinks',
          amount: 4500,
          fee: 100,
          category: 'Entertainment',
          bucket: 'Wants',
          date: addDaysISO(today, -3),
          source: 'MoMo',
          roundUpAdded: 500,
        },
        {
          id: 'oli-tx-5',
          merchant: 'Project Binding & Prints',
          amount: 2600,
          fee: 0,
          category: 'Academics',
          bucket: 'Needs',
          date: addDaysISO(today, -5),
          source: 'Cash',
          roundUpAdded: 400,
        },
      ],
      savingsJars: [
        {
          id: 'jar-emergency',
          name: 'Emergency Buffer',
          targetAmount: 60000,
          currentAmount: 18000,
          isPrimaryRoundUp: true,
          autoDailyEnabled: true,
          autoDailyAmount: 500,
          accentColor: 'emerald',
        },
        {
          id: 'jar-phone',
          name: 'Phone Upgrade Fund',
          targetAmount: 150000,
          currentAmount: 10000,
          isPrimaryRoundUp: false,
          autoDailyEnabled: false,
          autoDailyAmount: 1000,
          accentColor: 'navy',
        },
      ],
      squadGoals: [
        {
          id: 'squad-wifi',
          title: 'Hostel Fiber Wi-Fi Split',
          description: 'Monthly shared 4G/Fiber router top-up for 4 roommates.',
          targetAmount: 30000,
          dueDate: addDaysISO(today, 10),
          contributions: [
            { memberName: 'You (Olivier)', amount: 7500, isCurrentUser: true },
            { memberName: 'Oreste N.', amount: 7500 },
            { memberName: 'Precious M.', amount: 7500 },
            { memberName: 'Kevin R.', amount: 3000 },
          ],
        },
      ],
      ious: [
        {
          id: 'oli-iou-1',
          borrowerName: 'Hostel Mates',
          borrowerType: 'Group',
          amount: 8000,
          reason: 'Shared water & electricity token',
          dateLent: addDaysISO(today, -3),
          status: 'Active',
        },
        {
          id: 'oli-iou-2',
          borrowerName: 'Eric N.',
          borrowerType: 'Individual',
          amount: 2500,
          reason: 'Emergency airtime & data transfer',
          dateLent: addDaysISO(today, -1),
          status: 'Active',
        },
      ],
      streakDays: 9,
      xp: 560,
      weeklySavingsContributions: 2400,
      completedQuestIds: ['quest-503020', 'quest-quickloans'],
      badges: createDefaultBadges({
        'badge-tracker': true,
        'badge-streak7': true,
        'badge-roundup': true,
        'badge-loan-shield': true,
      }),
    };
  }

  // Default: Egide
  return {
    semesterBudget: {
      totalAllowance: 150000,
      startDate: addDaysISO(today, -14),
      endDate: addDaysISO(today, 35),
    },
    transactions: [
      {
        id: 'tx-1',
        merchant: 'Cafe Neo Kigali',
        amount: 2800,
        fee: 0,
        category: 'Food & Snacks',
        bucket: 'Wants',
        date: today,
        source: 'MoMo',
        roundUpAdded: 200,
      },
      {
        id: 'tx-2',
        merchant: 'Tap&Go Bus Card Top-up',
        amount: 3000,
        fee: 0,
        category: 'Transport',
        bucket: 'Needs',
        date: addDaysISO(today, -1),
        source: 'MoMo',
        roundUpAdded: 200,
      },
      {
        id: 'tx-3',
        merchant: 'MTN 5GB Student Data Bundle',
        amount: 2500,
        fee: 0,
        category: 'Airtime/Data',
        bucket: 'Needs',
        date: addDaysISO(today, -2),
        source: 'Quick Entry',
        roundUpAdded: 500,
      },
      {
        id: 'tx-4',
        merchant: 'UR Nyarugenge Print & Bind',
        amount: 1800,
        fee: 100,
        category: 'Academics',
        bucket: 'Needs',
        date: addDaysISO(today, -2),
        source: 'MoMo',
        roundUpAdded: 200,
      },
      {
        id: 'tx-5',
        merchant: 'Kigali Moto (Kimironko - Campus)',
        amount: 1200,
        fee: 0,
        category: 'Transport',
        bucket: 'Needs',
        date: addDaysISO(today, -3),
        source: 'Cash',
        roundUpAdded: 300,
      },
      {
        id: 'tx-6',
        merchant: 'Century Cinema & Snacks',
        amount: 3600,
        fee: 100,
        category: 'Entertainment',
        bucket: 'Wants',
        date: addDaysISO(today, -4),
        source: 'Airtel Money',
        roundUpAdded: 400,
      },
    ],
    savingsJars: [
      {
        id: 'jar-emergency',
        name: 'Emergency Buffer',
        targetAmount: 50000,
        currentAmount: 22000,
        isPrimaryRoundUp: true,
        autoDailyEnabled: true,
        autoDailyAmount: 500,
        accentColor: 'emerald',
      },
      {
        id: 'jar-laptop',
        name: 'New Laptop Fund',
        targetAmount: 250000,
        currentAmount: 13000,
        isPrimaryRoundUp: false,
        autoDailyEnabled: false,
        autoDailyAmount: 1000,
        accentColor: 'navy',
      },
    ],
    squadGoals: [
      {
        id: 'squad-kivu',
        title: 'Lake Kivu End-of-Semester Trip',
        description: 'Bus fare, hostel split, and boat tour for the Group 4 crew.',
        targetAmount: 120000,
        dueDate: addDaysISO(today, 35),
        contributions: [
          { memberName: 'You (Egide)', amount: 22000, isCurrentUser: true },
          { memberName: 'Alice K.', amount: 25000 },
          { memberName: 'Olivier I.', amount: 20000 },
          { memberName: 'Delice I.', amount: 18000 },
        ],
      },
      {
        id: 'squad-wifi',
        title: 'Hostel Fiber Wi-Fi Split',
        description: 'Monthly shared 4G/Fiber router top-up for 4 roommates.',
        targetAmount: 30000,
        dueDate: addDaysISO(today, 12),
        contributions: [
          { memberName: 'You (Egide)', amount: 7500, isCurrentUser: true },
          { memberName: 'Oreste N.', amount: 7500 },
          { memberName: 'Precious M.', amount: 7500 },
          { memberName: 'Kevin R.', amount: 1500 },
        ],
      },
    ],
    ious: [
      {
        id: 'iou-1',
        borrowerName: 'Roommate Kevin',
        borrowerType: 'Individual',
        amount: 4500,
        reason: 'Shared dinner & drinking water',
        dateLent: addDaysISO(today, -3),
        status: 'Active',
      },
      {
        id: 'iou-2',
        borrowerName: 'Group 4 Project',
        borrowerType: 'Group',
        amount: 6000,
        reason: 'Printing & binding assignment copies',
        dateLent: addDaysISO(today, -1),
        status: 'Active',
      },
      {
        id: 'iou-3',
        borrowerName: 'Grace M.',
        borrowerType: 'Individual',
        amount: 2000,
        reason: 'Campus moto fare',
        dateLent: addDaysISO(today, -7),
        status: 'Paid',
        datePaid: addDaysISO(today, -2),
      },
    ],
    streakDays: 7,
    xp: 480,
    weeklySavingsContributions: 2500,
    completedQuestIds: ['quest-503020'],
    badges: createDefaultBadges({
      'badge-tracker': true,
      'badge-streak7': true,
      'badge-roundup': true,
    }),
  };
}

export function createNewProfileState(
  name: string,
  startingAllowance: number,
  runwayDays: number = 45
): FinLitState {
  const today = getTodayISO();
  const safeAllowance = Math.max(1000, Math.round(startingAllowance));
  const emergencyTarget = Math.max(20000, Math.round(safeAllowance * 0.3));

  return {
    semesterBudget: {
      totalAllowance: safeAllowance,
      startDate: today,
      endDate: addDaysISO(today, Math.max(7, runwayDays)),
    },
    transactions: [],
    savingsJars: [
      {
        id: 'jar-emergency',
        name: 'Emergency Buffer',
        targetAmount: emergencyTarget,
        currentAmount: 0,
        isPrimaryRoundUp: true,
        autoDailyEnabled: true,
        autoDailyAmount: 500,
        accentColor: 'emerald',
      },
      {
        id: 'jar-goal',
        name: 'Semester Goal Jar',
        targetAmount: Math.max(30000, Math.round(safeAllowance * 0.4)),
        currentAmount: 0,
        isPrimaryRoundUp: false,
        autoDailyEnabled: false,
        autoDailyAmount: 500,
        accentColor: 'navy',
      },
    ],
    squadGoals: [
      {
        id: 'squad-group',
        title: 'Hostel & Campus Squad Pot',
        description: 'Shared savings pot for group projects, Wi-Fi, or end-of-term plans.',
        targetAmount: 60000,
        dueDate: addDaysISO(today, 30),
        contributions: [
          { memberName: `You (${name})`, amount: 0, isCurrentUser: true },
          { memberName: 'Hostel Friend 1', amount: 10000 },
          { memberName: 'Hostel Friend 2', amount: 10000 },
        ],
      },
    ],
    ious: [],
    streakDays: 1,
    xp: 50,
    weeklySavingsContributions: 0,
    completedQuestIds: [],
    badges: createDefaultBadges({}),
  };
}
