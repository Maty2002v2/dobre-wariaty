import { demoActivity, demoUser } from './fixtures';
import type { HomeData, HomeSectionId, PreviewUser, RewardPreview, WeekDay } from '../home/types';
export const homeSectionLabels: Record<HomeSectionId, string> = {
  ranking: 'Ranking społeczności',
  challenge: 'Wyzwanie TJM',
  charity: 'Razem pomagamy',
  video: 'Najnowszy film TJM',
  activity: 'Życie społeczności',
  news: 'Aktualności portalu',
  market: 'Targowisko',
  ideas: 'Pomysły społeczności',
};
export const homeScenarioLabels = {
  standard: 'Standardowy użytkownik · nagroda dostępna',
  claimed: 'Nagroda odebrana',
  new: 'Nowy użytkownik',
  broken: 'Przerwana seria',
  protected: 'Seria ochroniona',
  'claim-error': 'Błąd przy pierwszym odbiorze',
  'reward-loading': 'Ładowanie nagrody',
  empty: 'Pusta społeczność',
  partial: 'Częściowe dane',
  'section-error': 'Błąd rankingu',
  'section-loading': 'Ładowanie filmu',
  long: 'Długie treści i duże liczby',
} as const;
export type HomeScenario = keyof typeof homeScenarioLabels;
export function isHomeScenario(value: string | null): value is HomeScenario {
  return !!value && Object.hasOwn(homeScenarioLabels, value);
}
const week = (): WeekDay[] => [
  { id: 'mon', label: 'Pn', date: '2026-12-07', status: 'done' },
  { id: 'tue', label: 'Wt', date: '2026-12-08', status: 'done' },
  { id: 'wed', label: 'Śr', date: '2026-12-09', status: 'done' },
  { id: 'thu', label: 'Cz', date: '2026-12-10', status: 'pending', today: true },
  { id: 'fri', label: 'Pt', date: '2026-12-11', status: 'future' },
  { id: 'sat', label: 'So', date: '2026-12-12', status: 'future' },
  { id: 'sun', label: 'Nd', date: '2026-12-13', status: 'future' },
];
export function emptyHomeData(): HomeData {
  return {
    ranking: { status: 'empty' },
    challenge: { status: 'empty' },
    charity: { status: 'empty' },
    video: { status: 'empty' },
    activity: { status: 'empty' },
    news: { status: 'empty' },
    market: { status: 'empty' },
    ideas: { status: 'empty' },
  };
}
export function createHomeData(): HomeData {
  return {
    ranking: {
      status: 'ready',
      data: {
        personalPosition: 12,
        entries: [
          { id: 'demo-ania', name: 'AniaNaSzlaku', position: 1, points: 3280 },
          { id: 'demo-kuba', name: 'KubaDajeRade', position: 2, points: 2910 },
          { id: 'demo-ola', name: 'OliwkowaOla', position: 3, points: 2540 },
        ],
      },
    },
    challenge: {
      status: 'ready',
      data: {
        id: 'demo-tjm',
        status: 'before',
        day: demoActivity.challengeDay,
        pushupGoal: demoActivity.pushups,
        pullupGoal: demoActivity.pullups,
        pushupsDone: 0,
        pullupsDone: 0,
        totalPushups: 3810,
        totalPullups: 1010,
      },
    },
    charity: {
      status: 'ready',
      data: {
        id: 'demo-help',
        title: 'Razem dla lokalnego schroniska',
        description: 'Przykładowa inicjatywa wspólnego pomagania. To nie jest prowadzona zbiórka.',
        status: 'active',
        collected: 3100,
        goal: 5000,
        participants: 42,
        illustration: 'capuchin-with-heart',
      },
    },
    video: {
      status: 'ready',
      data: {
        id: 'demo-video',
        title: 'TJM — każdego dnia o krok dalej',
        publishedAt: '2026-12-09T17:00:00+01:00',
        platform: 'YouTube',
        description:
          'Podgląd miejsca na najnowszy materiał twórcy. Adres nie został jeszcze podany.',
        thumbnail: 'landscape-day',
      },
    },
    activity: {
      status: 'ready',
      data: [
        {
          id: 'event-1',
          kind: 'streak',
          user: 'AniaNaSzlaku',
          description: 'świętuje przykład serii 100 dni.',
          date: '2026-12-10T10:00:00+01:00',
        },
        {
          id: 'event-2',
          kind: 'badge',
          user: 'KubaDajeRade',
          description: 'zdobywa przykładową odznakę systematyczności.',
          date: '2026-12-10T09:00:00+01:00',
        },
        {
          id: 'event-3',
          kind: 'goal',
          description: 'Społeczność osiąga przykładowy wspólny cel.',
          date: '2026-12-09T19:00:00+01:00',
        },
        {
          id: 'event-4',
          kind: 'idea',
          user: 'OliwkowaOla',
          description: 'proponuje wspólne weekendowe wyzwania.',
          date: '2026-12-09T18:00:00+01:00',
        },
        {
          id: 'event-5',
          kind: 'joined',
          user: 'NowyNaSzlaku',
          description: 'dołącza do naszej przykładowej społeczności.',
          date: '2026-12-09T17:00:00+01:00',
        },
      ],
    },
    news: {
      status: 'ready',
      data: [
        {
          id: 'news-1',
          title: 'Nasze miejsce nabiera kształtu',
          description: 'Poznaj kierunek rozwoju portalu.',
          date: '2026-12-10',
          category: 'Projekt',
        },
        {
          id: 'news-2',
          title: 'Małe kroki, wspólna droga',
          description: 'Systematyczność, zaangażowanie i pomaganie.',
          date: '2026-12-09',
          category: 'Społeczność',
        },
      ],
    },
    market: {
      status: 'ready',
      data: [
        {
          id: 'item-shield',
          name: 'Tarcza serii',
          description: 'Przykładowy przedmiot. Zasady działania do ustalenia.',
          image: 'streak-shield',
        },
        {
          id: 'item-potion',
          name: 'Mikstura przywracania',
          description: 'Podgląd przedmiotu. Bez zakupu i używania.',
          image: 'streak-restoration-potion',
        },
      ],
    },
    ideas: {
      status: 'ready',
      data: [
        { id: 'idea-1', title: 'Wspólne wyzwania weekendowe', votes: 42, author: 'OliwkowaOla' },
        { id: 'idea-2', title: 'Nowe odznaki za systematyczność', votes: 28 },
      ],
    },
  };
}
export function createHomeScenario(scenario: HomeScenario) {
  const user: PreviewUser = { ...demoUser };
  const reward: RewardPreview = {
    status: 'available',
    context: 'returning',
    amount: 2,
    after: { points: 1422, streakDays: 127 },
    week: week(),
    failNextClaim: false,
  };
  let home = createHomeData();
  if (scenario === 'new') {
    Object.assign(user, { points: 0, streakDays: 0 });
    Object.assign(reward, { context: 'new', amount: 1, after: { points: 1, streakDays: 1 } });
    reward.week
      .filter((day) => day.status === 'done')
      .forEach((day) => {
        day.status = 'before-joining';
      });
    if (home.ranking.status === 'ready') delete home.ranking.data.personalPosition;
  }
  if (scenario === 'broken') {
    user.streakDays = 0;
    Object.assign(reward, {
      context: 'broken',
      amount: 1,
      longestStreak: 31,
      after: { points: 1421, streakDays: 1 },
    });
    reward.week[2]!.status = 'missed';
  }
  if (scenario === 'protected') {
    reward.context = 'protected';
    reward.week[2]!.status = 'protected';
  }
  if (scenario === 'claimed') {
    Object.assign(user, reward.after);
    reward.status = 'claimed';
    reward.week[3]!.status = 'done';
  }
  if (scenario === 'claim-error') reward.failNextClaim = true;
  if (scenario === 'reward-loading') reward.status = 'loading';
  if (scenario === 'empty') home = emptyHomeData();
  if (scenario === 'partial') {
    if (home.ranking.status === 'ready') {
      home.ranking.data.entries = home.ranking.data.entries.slice(0, 2);
      delete home.ranking.data.personalPosition;
    }
    if (home.challenge.status === 'ready') {
      delete home.challenge.data.pushupsDone;
      delete home.challenge.data.pullupsDone;
      delete home.challenge.data.totalPullups;
    }
    if (home.charity.status === 'ready') {
      delete home.charity.data.goal;
      delete home.charity.data.participants;
    }
    if (home.video.status === 'ready') delete home.video.data.thumbnail;
    home.activity = { status: 'empty' };
    home.ideas = { status: 'empty' };
  }
  if (scenario === 'section-error')
    home.ranking = { status: 'error', message: 'Nie udało się odczytać rankingu.' };
  if (scenario === 'section-loading') home.video = { status: 'loading' };
  if (scenario === 'long') {
    user.name = 'BardzoDługaNazwaUżytkownikaSprawdzającaUkład';
    user.points = 999999999;
    user.streakDays = 100000;
    reward.after = { points: 1000000001, streakDays: 100001 };
    const title =
      'Wspólna droga przez kolejne dni — długi tytuł sprawdzający czytelność i zawijanie treści w małych ekranach';
    if (home.charity.status === 'ready') home.charity.data.title = title;
    if (home.video.status === 'ready') home.video.data.title = title;
    if (home.ideas.status === 'ready') home.ideas.data[0]!.title = title;
  }
  return { user, reward, home };
}
