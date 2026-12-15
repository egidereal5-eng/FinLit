import { QuestData } from '../types';

export const BUILT_IN_QUESTS: QuestData[] = [
  {
    id: 'quest-503020',
    title: 'Mastering the 50/30/20 Rule on a Stipend',
    focus: 'Splitting an irregular student allowance into Needs, Wants, and Savings without feeling broke.',
    duration: '3 min',
    xpReward: 100,
    scenario:
      'You just received 150,000 RWF via MoMo to cover the next 6 weeks at campus. Your friends want to grab brochettes and drinks tonight, while your Tap&Go bus card and 10GB student bundle still need topping up.',
    takeaway:
      'Lock in your 50% Needs and 20% Savings first on allowance day so every RWF left in your 30% Wants bucket is guilt-free.',
    questions: [
      {
        prompt: 'Out of a 150,000 RWF allowance, how much belongs to your 20% Savings goal?',
        options: ['15,000 RWF', '30,000 RWF', '50,000 RWF'],
        correctIndex: 1,
        explanation:
          '20% of 150,000 RWF is 30,000 RWF. Moving this into a Savings Jar right away stops impulse spending from eating it.',
      },
      {
        prompt: 'Which expense counts as a Need (50% bucket) rather than a Want?',
        options: [
          'Weekend cinema tickets with snacks',
          'Tap&Go bus card top-up for lectures',
          'Upgrading to designer sneakers mid-semester',
        ],
        correctIndex: 1,
        explanation:
          'Getting to class is an essential Need. Cinema outings and lifestyle upgrades belong in your 30% Wants bucket.',
      },
      {
        prompt: 'What is the smartest move when your Wants bucket hits 85% mid-week?',
        options: [
          'Pause non-essential snacks and outings for 48 hours',
          'Borrow from your Emergency Buffer jar for Friday drinks',
          'Stop tracking expenses until next month',
        ],
        correctIndex: 0,
        explanation:
          'A short 48-hour spending pause keeps your Semester Runway intact without draining your emergency safety net.',
      },
    ],
  },
  {
    id: 'quest-quickloans',
    title: 'Spotting High-Interest Mobile Quick-Loan Traps',
    focus: 'Understanding hidden fees, short repayment windows, and rollover debt cycles in mobile micro-loans.',
    duration: '3 min',
    xpReward: 120,
    scenario:
      'Your laptop charger broke on Wednesday and costs 18,000 RWF. A quick-loan app offers 20,000 RWF instantly with a "small 10% weekly fee" due in 7 days—before your next stipend arrives in 3 weeks.',
    takeaway:
      'A 10% weekly fee equals over 500% per year if rolled over. Use an Emergency Buffer or interest-free IOU agreements before touching quick loans.',
    questions: [
      {
        prompt: 'If a 20,000 RWF quick loan charges 10% per week and you roll it over for 3 weeks, how much in fees do you owe?',
        options: ['2,000 RWF total', '6,000+ RWF in fees alone', '500 RWF flat'],
        correctIndex: 1,
        explanation:
          'Short 7-day fees stack fast every single week you cannot repay on time, turning a small shortfall into an expensive debt cycle.',
      },
      {
        prompt: 'What is your healthiest first line of defense against a sudden 18,000 RWF repair?',
        options: [
          'Your Emergency Buffer savings jar built from round-ups',
          'Taking two quick loans at once to cover each other',
          'Skipping transport to class for two weeks',
        ],
        correctIndex: 0,
        explanation:
          'Even a 22,000 RWF Emergency Buffer turns a crisis into a minor inconvenience with zero interest paid.',
      },
      {
        prompt: 'When you truly must borrow from a trusted friend for an urgent academic cost, what keeps things fair?',
        options: [
          'Keep it verbal and hope you remember',
          'Log the exact amount, reason, and repayment date cleanly',
          'Borrow extra for weekend entertainment too',
        ],
        correctIndex: 1,
        explanation:
          'Recording exact RWF amounts and repayment dates protects both your budget and your friendship.',
      },
    ],
  },
  {
    id: 'quest-emergency',
    title: 'Building a 50,000 RWF Emergency Buffer',
    focus: 'How spare-change round-ups protect you from broken phone screens, sudden transport spikes, or medical costs.',
    duration: '3 min',
    xpReward: 100,
    scenario:
      'Saving 50,000 RWF at once feels impossible on a student stipend. But saving 300–500 RWF every time you pay via MoMo or buy lunch feels painless—and adds up quietly every week.',
    takeaway:
      'Consistency beats big deposits. Small automated daily transfers and spare-change round-ups build a real cushion in weeks.',
    questions: [
      {
        prompt: 'You pay 1,650 RWF for groceries. Rounding up to the nearest 500 RWF saves how much?',
        options: ['150 RWF', '350 RWF', '500 RWF'],
        correctIndex: 1,
        explanation:
          '2,000 RWF minus 1,650 RWF equals 350 RWF tucked straight into your jar without straining your daily pocket money.',
      },
      {
        prompt: 'If you automate just 500 RWF per day into an Emergency Buffer, how much do you save in 60 days?',
        options: ['15,000 RWF', '30,000 RWF', '45,000 RWF'],
        correctIndex: 1,
        explanation:
          '500 RWF × 60 days = 30,000 RWF—over halfway to a solid 50,000 RWF student emergency cushion.',
      },
      {
        prompt: 'Which expense justifies dipping into your Emergency Buffer?',
        options: [
          'Unexpected clinic prescription or broken phone screen',
          'Half-price sneakers on Instagram',
          'Last-minute Friday night drinks',
        ],
        correctIndex: 0,
        explanation:
          'Your Emergency Buffer is strictly for urgent, unexpected needs—not planned purchases or impulse wants.',
      },
    ],
  },
  {
    id: 'quest-peer-pressure',
    title: 'Handling Weekend Peer Pressure & FOMO',
    focus: 'Saying no to unplanned Friday outings or splitting bills fairly without hurting friendships.',
    duration: '3 min',
    xpReward: 110,
    scenario:
      'Friday evening arrives and your squad proposes a 12,000 RWF grill outing. Your Safe-to-Spend limit is 3,400 RWF/day, and you are saving for your Lake Kivu end-of-semester trip.',
    takeaway:
      'Suggesting a budget-friendly alternative or setting a hard cash cap protects your goals while keeping your social life strong.',
    questions: [
      {
        prompt: 'Spending 12,000 RWF in one night at a 3,400 RWF/day limit consumes roughly how many days of allowance?',
        options: ['About 1 day', 'About 3.5 days', 'About 10 days'],
        correctIndex: 1,
        explanation:
          '12,000 ÷ 3,400 = 3.5 days of your daily food, transport, and study runway gone in a single evening.',
      },
      {
        prompt: 'What is the easiest way to avoid overspending when friends split a big group bill?',
        options: [
          'Ask for separate tabs or pay only for what you ordered via MoMo',
          'Always split the total equally even if you only ordered water',
          'Put the whole group bill on your account and never track IOUs',
        ],
        correctIndex: 0,
        explanation:
          'Paying for your own order—or logging shared IOUs right away—keeps group hangouts fair and predictable.',
      },
      {
        prompt: 'How can you stay social on a tight week without blowing your budget?',
        options: [
          'Suggest a hostel movie night or campus walk instead of an expensive venue',
          'Ghost your friends for the rest of the semester',
          'Drain your Laptop Fund jar',
        ],
        correctIndex: 0,
        explanation:
          'True friends care about hanging out, not the price tag. Proposing a low-cost plan lets everyone save.',
      },
    ],
  },
];
