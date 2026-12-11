// Presentation fixtures only. These values never authorize actions or reach the API.
export const demoUser = Object.freeze({
  id: 'demo-user',
  name: 'Wariat01',
  initials: 'W',
  points: 1420,
  streakDays: 126,
});
export const demoActivity = Object.freeze({
  streakDays: 127,
  challengeDay: 127,
  pushups: 42,
  pullups: 12,
  dailyPoints: 2,
  helpingProgress: 62,
});
export type PreviewMode = 'guest' | 'member';
export function resolvePreviewMode(enabled: boolean, search: string): PreviewMode {
  return enabled && new URLSearchParams(search).get('podglad') === 'uzytkownik'
    ? 'member'
    : 'guest';
}
