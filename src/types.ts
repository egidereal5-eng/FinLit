export type TabId = 'dashboard' | 'jars' | 'ious' | 'insights' | 'quests';

export type ExpenseCategory =
  | 'Food & Snacks'
  | 'Transport'
  | 'Airtime/Data'
  | 'Academics'
  | 'Entertainment'
  | 'Miscellaneous';

export type BudgetBucket = 'Needs' | 'Wants';

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  fee: number;
  category: ExpenseCategory;
  bucket: BudgetBucket;
  date: string; // YYYY-MM-DD
  source: 'Quick Entry' | 'MoMo' | 'Airtel Money' | 'Cash';
  roundUpAdded: number;
}

export interface SemesterBudget {
  totalAllowance: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface SavingsJar {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  isPrimaryRoundUp: boolean;
  autoDailyEnabled: boolean;
  autoDailyAmount: number;
  accentColor: 'emerald' | 'navy' | 'amber';
}

export interface SquadContribution {
  memberName: string;
  amount: number;
  isCurrentUser?: boolean;
}

export interface SquadGoal {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  dueDate: string;
  contributions: SquadContribution[];
}

export interface IOUItem {
  id: string;
  borrowerName: string;
  borrowerType: 'Individual' | 'Group';
  amount: number;
  reason: string;
  dateLent: string; // YYYY-MM-DD
  status: 'Active' | 'Paid';
  datePaid?: string;
}

export interface BudgetHealthReport {
  verdict: 'On Track' | 'Watch Wants' | 'Tighten Pace';
  headline: string;
  summary: string;
  spendingLeaks: string[];
  wins: string[];
  actionTips: string[];
}

export interface QuestQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuestData {
  id: string;
  title: string;
  focus: string;
  duration: string;
  xpReward: number;
  scenario: string;
  takeaway: string;
  questions: QuestQuestion[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface UserProfileMeta {
  id: string;
  name: string;
  subtitle: string;
  isDemo: boolean;
  createdAt: string;
}

export interface FinLitState {
  semesterBudget: SemesterBudget;
  transactions: Transaction[];
  savingsJars: SavingsJar[];
  squadGoals: SquadGoal[];
  ious: IOUItem[];
  streakDays: number;
  xp: number;
  weeklySavingsContributions: number;
  completedQuestIds: string[];
  badges: AchievementBadge[];
}
