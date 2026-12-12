import type { AssetId } from '../config/assets';

// Presentation models, not production API contracts or business rules.
export type SectionStatus = 'ready' | 'empty' | 'loading' | 'error';
export type SectionData<T> =
  | { status: 'ready'; data: T }
  | { status: 'empty' | 'loading' }
  | { status: 'error'; message: string };
export interface PreviewUser {
  id: string;
  name: string;
  initials: string;
  points: number;
  streakDays: number;
}
export interface RankingEntry {
  id: string;
  name: string;
  position: number;
  points: number;
}
export interface RankingData {
  entries: RankingEntry[];
  personalPosition?: number;
}
export interface ChallengeData {
  id: string;
  status: 'not-started' | 'before' | 'partial' | 'complete' | 'pending' | 'ended';
  endDate?: string;
  incomplete?: boolean;
  day?: number;
  pushupGoal?: number;
  pullupGoal?: number;
  pushupsDone?: number;
  pullupsDone?: number;
  totalPushups?: number;
  totalPullups?: number;
  illustration?: AssetId;
}
export interface CharityData {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'closed';
  collected?: number;
  goal?: number;
  participants?: number;
  illustration?: AssetId;
}
export interface VideoData {
  id: string;
  title: string;
  publishedAt: string;
  platform: 'YouTube' | 'TikTok';
  description?: string;
  url?: string;
  thumbnail?: AssetId;
}
export interface ActivityEntry {
  id: string;
  kind: 'streak' | 'badge' | 'goal' | 'idea' | 'joined';
  user?: string;
  description: string;
  date: string;
}
export interface NewsEntry {
  id: string;
  title: string;
  description: string;
  date: string;
  category?: string;
}
export interface MarketItem {
  id: string;
  name: string;
  description: string;
  image: AssetId;
}
export interface IdeaEntry {
  id: string;
  title: string;
  votes?: number;
  author?: string;
}
export interface HomeData {
  ranking: SectionData<RankingData>;
  challenge: SectionData<ChallengeData>;
  charity: SectionData<CharityData>;
  video: SectionData<VideoData>;
  activity: SectionData<ActivityEntry[]>;
  news: SectionData<NewsEntry[]>;
  market: SectionData<MarketItem[]>;
  ideas: SectionData<IdeaEntry[]>;
}
export type HomeSectionId = keyof HomeData;
export type WeekStatus = 'done' | 'pending' | 'missed' | 'protected' | 'future' | 'before-joining';
export interface WeekDay {
  id: string;
  label: string;
  date: string;
  status: WeekStatus;
  today?: boolean;
}
export interface RewardPreview {
  status: 'available' | 'claimed' | 'loading' | 'error';
  context: 'returning' | 'new' | 'broken' | 'protected';
  amount: number;
  after: { points: number; streakDays: number };
  week: WeekDay[];
  longestStreak?: number;
  failNextClaim: boolean;
}
