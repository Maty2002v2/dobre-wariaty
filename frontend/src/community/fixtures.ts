import { addDays } from './calendar';
import { target, type Challenge } from './challenge';
import { privateByDefault, type Archive, type Participant } from './ranking';
import { trustedChannels, type Publication } from './sync';
export const DEMO_TODAY = '2026-12-10';
export const DEMO_MONTH = '2026-12';
export const DEMO_START = addDays(DEMO_TODAY, -126);
export function createParticipants(): Participant[] {
  return Array.from({ length: 76 }, (_, i) => {
    const names = ['AniaNaSzlaku', 'KubaDajeRade', 'OliwkowaOla'];
    return {
      id:
        i === 51
          ? 'demo-user'
          : i < 3
            ? ['demo-ania', 'demo-kuba', 'demo-ola'][i]!
            : `member-${String(i).padStart(3, '0')}`,
      name: i === 51 ? 'Wariat01' : (names[i] ?? `WariatSzlaku${String(i + 1).padStart(2, '0')}`),
      earnedTotal:
        i === 51 ? 1650 : i < 1 ? 3280 : i < 3 ? 2910 : i === 75 ? 0 : Math.max(50, 2850 - i * 32),
      earnedMonthly: {
        [DEMO_MONTH]: i === 51 ? 20 : i < 4 ? 60 : i === 75 ? 0 : Math.max(1, 58 - i),
      },
      joined: i === 75 ? '2026-12-10' : '2026-01-01',
      currentStreak: i === 51 ? 126 : i % 45,
      longestStreak: i === 51 ? 180 : 50 + i,
      privacy:
        i === 0
          ? {
              joined: true,
              currentStreak: true,
              longestStreak: true,
              trophies: true,
              achievements: true,
            }
          : privateByDefault(),
      achievements:
        i === 0
          ? [{ id: 'demo-community', name: 'Wspólna droga — przykład', asset: 'badge-community' }]
          : [],
    };
  });
}
export function createArchives(people: Participant[]): Archive[] {
  return ['2026-11', '2026-10', '2026-09'].map((month, m) => ({
    month,
    scores: people
      .filter((p) => p.joined.slice(0, 7) <= month)
      .map((p, i) => ({
        id: p.id,
        name: p.name,
        score: i === 51 ? (m === 0 ? 120 : 70) : i < 2 ? 120 : i === 2 ? 100 : Math.max(0, 95 - i),
      })),
  }));
}
export function createChallenge(): Challenge {
  const challenge: Challenge = { start: DEMO_START, today: DEMO_TODAY, records: {} };
  for (let day = 1; day < 127; day++) {
    if (day === 85) continue;
    const goal = target(day);
    challenge.records[day] = {
      day,
      pushups: goal + (day % 31 === 0 ? 2 : 0),
      pullups: goal,
      source: 'fixture',
      updatedAt: `${addDays(DEMO_START, day - 1)}T18:00:00+01:00`,
    };
  }
  return challenge;
}
export function publicationFixture(
  id = 'youtube-85',
  overrides: Partial<Publication> = {},
): Publication {
  return {
    platform: 'YouTube',
    id,
    channelId: trustedChannels.YouTube,
    title: 'Dzień 85 · demonstracja publikacji',
    description: 'Kolejny krok. #TJM_D85 #DobreWariaty',
    publishedAt: '2026-12-09T17:00:00+01:00',
    available: true,
    status: 'pending',
    reason: 'Oczekuje na symulację. Brak rzeczywistego filmu i połączenia API.',
    ...overrides,
  };
}
export const syncScenarios = {
  full: 'Pełny cel · dzień 85',
  duplicate: 'Ponowny import tego samego filmu',
  second: 'Ten sam wynik · TikTok',
  conflict: 'Sprzeczny wynik · 10/10',
  edited: 'Zmieniony opis istniejącego filmu',
  zero: 'Potwierdzone 0/0 · dzień 102',
  historical: 'Późna publikacja · dzień 119',
  absent: 'Bez oznaczenia treningu',
  invalid: 'Nieprawidłowe oznaczenie',
  untrusted: 'Niezaufany kanał',
  deleted: 'Usunięcie filmu',
  error: 'Awaria synchronizacji',
} as const;
export type SyncScenario = keyof typeof syncScenarios;
export function scenarioPublication(scenario: SyncScenario): Publication {
  if (scenario === 'second')
    return publicationFixture('tiktok-85', {
      platform: 'TikTok',
      channelId: trustedChannels.TikTok,
    });
  if (scenario === 'conflict')
    return publicationFixture('conflict-85', { description: '#TJM_D85_P10_U10' });
  if (scenario === 'edited')
    return publicationFixture('youtube-85', { description: '#TJM_D85_P8_U8' });
  if (scenario === 'zero')
    return publicationFixture('zero-102', { description: '#TJM_D102_P0_U0' });
  if (scenario === 'historical')
    return publicationFixture('late-119', { description: '#TJM_D119' });
  if (scenario === 'absent') return publicationFixture('no-tag', { description: '#DobreWariaty' });
  if (scenario === 'invalid')
    return publicationFixture('invalid', { description: '#TJM_D85_P-1_U4' });
  if (scenario === 'untrusted')
    return publicationFixture('outsider', { channelId: 'other-creator' });
  if (scenario === 'deleted') return publicationFixture('youtube-85', { available: false });
  if (scenario === 'error') return publicationFixture('error', { simulateError: true });
  return publicationFixture();
}
