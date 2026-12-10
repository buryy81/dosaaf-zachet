export type CategoryId =
  | 'driving'
  | 'shooting'
  | 'sky'
  | 'sport'
  | 'medical'
  | 'cyno'
  | 'social'
  | 'app'
  | 'secret';

export type AchievementTier = 'common' | 'rare' | 'secret';

export type Achievement = {
  id: string;
  title: string;
  condition: string;
  category: CategoryId;
  points: number;
  tier: AchievementTier;
  secret?: boolean;
  icon: string;
};

export type Category = {
  id: CategoryId;
  title: string;
  short: string;
};

export type Rank = {
  level: number;
  title: string;
  min: number;
  max: number | null;
};

export type RewardCategory = 'impressions' | 'training' | 'merch';

export type Reward = {
  id: string;
  title: string;
  description: string;
  category: RewardCategory;
  cost: number;
  maxPercent: 100 | 30;
  photoId: string | null;
};

export type HistoryEntry = {
  id: string;
  date: string;
  title: string;
  place: string;
  amount: number;
  type: 'earn' | 'spend';
};

export type User = {
  name: string;
  email: string;
  birthday: string;
};

export type AppState = {
  user: User | null;
  points: number;
  promo: { amount: number; expiresAt: string } | null;
  streak: number;
  unlocked: Record<string, string>;
  history: HistoryEntry[];
  quiz: { date: string; correct: boolean | null };
  interests: string[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

export type Action =
  | { type: 'LOGIN'; name: string; email: string }
  | { type: 'LOGOUT' }
  | { type: 'EARN'; title: string; place: string; amount: number; achievementId?: string }
  | { type: 'SPEND'; title: string; place: string; amount: number }
  | { type: 'CONFIRM_VISIT'; category: CategoryId; amount: number; place: string }
  | { type: 'ANSWER_QUIZ'; correct: boolean; amount: number }
  | { type: 'SET_INTERESTS'; interests: string[] }
  | { type: 'SET_BIRTHDAY'; birthday: string }
  | { type: 'RESET' };
