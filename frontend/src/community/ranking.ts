import type { AssetId } from '../config/assets';
export const privacyLabels = {
  joined: 'Data dołączenia',
  currentStreak: 'Aktualna seria',
  longestStreak: 'Najdłuższa seria',
  trophies: 'Trofea',
  achievements: 'Osiągnięcia',
} as const;
export type Privacy = Record<keyof typeof privacyLabels, boolean>;
export const privateByDefault = (): Privacy => ({
  joined: false,
  currentStreak: false,
  longestStreak: false,
  trophies: false,
  achievements: false,
});
export interface Participant {
  id: string;
  name: string;
  earnedTotal: number;
  earnedMonthly: Record<string, number>;
  joined: string;
  currentStreak: number;
  longestStreak: number;
  privacy: Privacy;
  achievements: { id: string; name: string; asset: AssetId }[];
}
export interface RankRow {
  id: string;
  name: string;
  score: number;
  position: number | null;
}
export interface Archive {
  month: string;
  scores: { id: string; name: string; score: number }[];
}
export interface Trophy {
  id: string;
  month: string;
  position: number;
  score: number;
  kind: 'gold' | 'silver' | 'bronze';
}
export function rank(scores: { id: string; name: string; score: number }[]): RankRow[] {
  const sorted = [...scores].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  let position = 0;
  return sorted.map((row, i) => {
    if (i === 0 || sorted[i - 1]!.score !== row.score) position = i + 1;
    return { ...row, position: row.score > 0 ? position : null };
  });
}
export function currentRanking(people: Participant[], month?: string) {
  return rank(
    people.map((p) => ({
      id: p.id,
      name: p.name,
      score: month ? (p.earnedMonthly[month] ?? 0) : p.earnedTotal,
    })),
  );
}
export function rankingPage(rows: RankRow[], search: string, requestedPage: number, size = 25) {
  const filtered = rows.filter((p) =>
    p.name.toLocaleLowerCase('pl').includes(search.trim().toLocaleLowerCase('pl')),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.max(1, Math.min(pages, Math.floor(requestedPage) || 1));
  return {
    rows: filtered.slice((page - 1) * size, page * size),
    count: filtered.length,
    page,
    pages,
  };
}
export const podium = (rows: RankRow[]) =>
  rows.filter((p) => p.position !== null && p.position <= 3);
export function trophiesFor(id: string, archives: Archive[]): Trophy[] {
  return archives.flatMap((archive) => {
    const row = podium(rank(archive.scores)).find((p) => p.id === id);
    if (!row?.position) return [];
    const kind = row.position === 1 ? 'gold' : row.position === 2 ? 'silver' : 'bronze';
    return [
      {
        id: `${archive.month}:${id}:${kind}`,
        month: archive.month,
        position: row.position,
        score: row.score,
        kind,
      },
    ];
  });
}
// Deliberate allowlist projection. Never spread a private account into this model.
export function publicProfile(
  person: Participant,
  people: Participant[],
  month: string,
  archives: Archive[],
) {
  return {
    id: person.id,
    name: person.name,
    earnedTotal: person.earnedTotal,
    overall: currentRanking(people).find((p) => p.id === person.id)!,
    monthly: currentRanking(people, month).find((p) => p.id === person.id)!,
    ...(person.privacy.joined ? { joined: person.joined } : {}),
    ...(person.privacy.currentStreak ? { currentStreak: person.currentStreak } : {}),
    ...(person.privacy.longestStreak ? { longestStreak: person.longestStreak } : {}),
    ...(person.privacy.trophies ? { trophies: trophiesFor(person.id, archives) } : {}),
    ...(person.privacy.achievements
      ? { achievements: person.achievements.map((a) => ({ ...a })) }
      : {}),
  };
}
export type PublicProfile = ReturnType<typeof publicProfile>;
