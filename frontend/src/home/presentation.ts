import type { CharityData, PreviewUser, RankingData, RankingEntry, VideoData } from './types';
export function rankingPreview(data: RankingData, user?: PreviewUser) {
  const top = data.entries
    .slice(0, 3)
    .map((entry) =>
      entry.id === user?.id ? { ...entry, name: user.name, points: user.points } : entry,
    );
  const own: RankingEntry | undefined =
    user && !top.some((entry) => entry.id === user.id) && data.personalPosition !== undefined
      ? { id: user.id, name: user.name, position: data.personalPosition, points: user.points }
      : undefined;
  return { top, own, unranked: !!user && !own && !top.some((entry) => entry.id === user.id) };
}
export function charityProgress(data: Pick<CharityData, 'collected' | 'goal'>) {
  if (
    data.goal === undefined ||
    !Number.isFinite(data.goal) ||
    data.goal <= 0 ||
    data.collected === undefined ||
    !Number.isFinite(data.collected) ||
    data.collected < 0
  )
    return undefined;
  const actual = Math.round((data.collected / data.goal) * 100);
  return { actual, visual: Math.min(100, actual) };
}
export function safeVideoUrl(
  raw: string | undefined,
  platform: VideoData['platform'],
): string | undefined {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port)
      return undefined;
    const host = url.hostname.toLowerCase();
    if (platform === 'YouTube') {
      if (host === 'youtu.be' && /^\/[\w-]+$/.test(url.pathname)) return url.href;
      if (!['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) return undefined;
      if (
        (url.pathname === '/watch' && /^[\w-]+$/.test(url.searchParams.get('v') ?? '')) ||
        /^\/(shorts|live)\/[\w-]+$/.test(url.pathname)
      )
        return url.href;
    } else if (
      ['tiktok.com', 'www.tiktok.com'].includes(host) &&
      /^\/@[\w.-]+\/video\/\d+$/.test(url.pathname)
    )
      return url.href;
    return undefined;
  } catch {
    return undefined;
  }
}
export function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Data nieznana'
    : new Intl.DateTimeFormat('pl-PL', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Europe/Warsaw',
      }).format(date);
}
export const formatNumber = (value: number) => value.toLocaleString('pl-PL');
export const formatMoney = (value: number) =>
  new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    maximumFractionDigits: 0,
  }).format(value);
