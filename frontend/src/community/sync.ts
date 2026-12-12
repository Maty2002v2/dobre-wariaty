import { challengeLifecycle, correctionImpact, type EndingSnapshot } from './lifecycle';
import {
  dayNumber,
  target,
  validResult,
  type Challenge,
  type Result,
  type Training,
} from './challenge';
export const trustedChannels = { YouTube: 'demo-tjm-youtube', TikTok: 'demo-tjm-tiktok' } as const;
export const syncLabels = {
  pending: 'Oczekuje',
  synced: 'Zsynchronizowano',
  accepted: 'Przyjęto nowy wynik',
  kept: 'Zachowano wcześniejszy wynik',
  outside: 'Dzień poza zakończonym wyzwaniem',
  linked: 'Powiązano bez zmiany wyniku',
  absent: 'Brak oznaczenia',
  invalid: 'Nieprawidłowe oznaczenie',
  conflict: 'Konflikt',
  untrusted: 'Zignorowano niezaufane źródło',
  error: 'Błąd',
  unavailable: 'Niedostępny materiał',
} as const;
export type SyncStatus = keyof typeof syncLabels;
export interface Publication {
  platform: 'YouTube' | 'TikTok';
  id: string;
  channelId: string;
  title: string;
  description: string;
  publishedAt: string;
  url?: string;
  available: boolean;
  status: SyncStatus;
  reason: string;
  day?: number;
  candidate?: Result;
  candidateDay?: number;
  accepted?: { day: number; result: Result };
  simulateError?: boolean;
}
export interface AuditEvent {
  id: string;
  day: number;
  kind: 'created' | 'automatic' | 'manual' | 'linked' | 'resolved';
  previous: Training | null;
  next: Training | null;
  source: string;
  at: string;
  author: string;
  reason?: string;
  lifecycle?: { before: EndingSnapshot; after: EndingSnapshot; confirmed: boolean };
}
export interface SyncState {
  challenge: Challenge;
  publications: Publication[];
  audit: AuditEvent[];
}
export type Parsed =
  | { status: 'valid'; day: number; result: Result }
  | { status: 'absent' | 'invalid' | 'conflict'; reason: string };
export function parseTag(description: string, lastDay: number): Parsed {
  const tokens = [...description.matchAll(/#[^\s,;!?()[\]{}]+/gu)].filter((m) =>
    m[0].startsWith('#TJM_'),
  );
  if (!tokens.length)
    return {
      status: 'absent',
      reason: 'Brak znacznika treningu. #DobreWariaty nie zapisuje wyniku.',
    };
  const results: { day: number; result: Result }[] = [];
  for (const token of tokens) {
    const before = description[token.index - 1] ?? '';
    const match = /^#TJM_D([1-9]\d*)(?:_P(0|[1-9]\d*)_U(0|[1-9]\d*))?$/.exec(
      token[0].replace(/\.$/, ''),
    );
    if (!match || /[\p{L}\p{N}_]/u.test(before))
      return { status: 'invalid', reason: 'Niepełny lub nieprawidłowy znacznik.' };
    const day = Number(match[1]);
    const result = {
      pushups: match[2] === undefined ? target(day) : Number(match[2]),
      pullups: match[3] === undefined ? target(day) : Number(match[3]),
    };
    if (!Number.isSafeInteger(day) || day < 1 || day > lastDay || !validResult(result))
      return {
        status: 'invalid',
        reason: 'Nieprawidłowe liczby, dzień przed startem lub przyszły dzień.',
      };
    results.push({ day, result });
  }
  const first = results[0]!;
  if (results.some((r) => r.day !== first.day || !sameResult(r.result, first.result)))
    return {
      status: 'conflict',
      reason: 'Opis zawiera sprzeczne oznaczenia. Popraw opis lub zapisz wynik ręcznie.',
    };
  return { status: 'valid', ...first };
}
export const publicationKey = (p: Pick<Publication, 'platform' | 'id'>) => `${p.platform}:${p.id}`;
export const sameResult = (a: Partial<Result>, b: Partial<Result>) =>
  a.pushups === b.pushups && a.pullups === b.pullups;
function audit(
  s: SyncState,
  day: number,
  kind: AuditEvent['kind'],
  previous: Training | undefined,
  source: string,
  reason?: string,
) {
  const at = new Date(
    Date.parse(`${s.challenge.today}T12:00:00+01:00`) + s.audit.length * 1000,
  ).toISOString();
  s.audit.push({
    id: `demo-event-${s.audit.length + 1}`,
    day,
    kind,
    previous: previous ? { ...previous } : null,
    next: s.challenge.records[day] ? { ...s.challenge.records[day] } : null,
    source,
    at,
    author: source === 'manual' ? 'Administrator demonstracyjny' : 'Symulator synchronizacji',
    ...(reason ? { reason } : {}),
  });
}
export function saveManual(
  s: SyncState,
  day: number,
  result: Result,
  note = '',
  reason = '',
  kind: 'manual' | 'resolved' = 'manual',
  confirmed = false,
) {
  if (
    !Number.isSafeInteger(day) ||
    day < 1 ||
    day > dayNumber(s.challenge.start, s.challenge.today) ||
    !validResult(result)
  )
    return false;
  const previous = s.challenge.records[day];
  const lifecycle = challengeLifecycle(s.challenge);
  if (lifecycle.endDay && day > lifecycle.endDay && !previous) return false;
  const impact = correctionImpact(s.challenge, day, result);
  if (impact.requiresConfirmation && (!confirmed || !reason.trim())) return false;
  s.challenge.records[day] = {
    day,
    ...result,
    source: 'manual',
    note: note.slice(0, 1000),
    updatedAt: `${s.challenge.today}T12:00:00+01:00`,
  };
  audit(
    s,
    day,
    kind === 'resolved' ? kind : previous ? 'manual' : 'created',
    previous,
    'manual',
    reason,
  );
  s.audit[s.audit.length - 1]!.lifecycle = {
    before: impact.before,
    after: impact.after,
    confirmed: impact.requiresConfirmation && confirmed,
  };
  return true;
}
export function quickComplete(
  s: SyncState,
  day: number,
  confirmed = false,
  reason = 'Szybkie zaliczenie celu',
) {
  const previous = s.challenge.records[day];
  return saveManual(
    s,
    day,
    {
      pushups: Math.max(target(day), previous?.pushups ?? 0),
      pullups: Math.max(target(day), previous?.pullups ?? 0),
    },
    previous?.note,
    reason,
    'manual',
    confirmed,
  );
}
export function syncPublication(s: SyncState, incoming: Publication) {
  const key = publicationKey(incoming);
  const index = s.publications.findIndex((p) => publicationKey(p) === key);
  const previousPublication = index < 0 ? undefined : s.publications[index];
  const p: Publication = {
    ...incoming,
    ...(previousPublication?.accepted
      ? { accepted: previousPublication.accepted, day: previousPublication.accepted.day }
      : {}),
  };
  delete p.candidate;
  delete p.candidateDay;
  const finish = (status: SyncStatus, reason: string) => {
    p.status = status;
    p.reason = reason;
    if (index < 0) s.publications.push(p);
    else s.publications[index] = p;
  };
  if (p.channelId !== trustedChannels[p.platform])
    return finish('untrusted', 'Identyfikator kanału nie należy do demonstracyjnego twórcy.');
  if (p.simulateError) return finish('error', 'Symulowana awaria. Poprzednie wyniki zachowane.');
  if (!p.available) return finish('unavailable', 'Materiał niedostępny. Zapisany wynik pozostaje.');
  const parsed = parseTag(p.description, dayNumber(s.challenge.start, s.challenge.today));
  if (parsed.status !== 'valid') return finish(parsed.status, parsed.reason);
  p.candidate = parsed.result;
  p.candidateDay = parsed.day;
  const lifecycle = challengeLifecycle(s.challenge);
  if (lifecycle.endDay && parsed.day > lifecycle.endDay)
    return finish(
      'outside',
      'Wynik po dacie zakończenia nie zmienia statystyk. Materiał źródłowy zachowano.',
    );
  if (
    p.accepted &&
    (p.accepted.day !== parsed.day || !sameResult(p.accepted.result, parsed.result))
  )
    return finish(
      'conflict',
      'Zmiana opisu wcześniej rozpoznanego filmu wymaga ręcznej weryfikacji.',
    );
  p.day = parsed.day;
  if (previousPublication?.accepted && previousPublication.status !== 'conflict') {
    return finish(
      'linked',
      'Publikacja już rozpoznana. Zachowano obecny wynik, bez ponownego naliczenia.',
    );
  }
  const record = s.challenge.records[parsed.day];
  if (record && !sameResult(record, parsed.result))
    return finish(
      'conflict',
      record.source === 'manual'
        ? 'Ręczna korekta jest chroniona. Wybierz wynik świadomie.'
        : 'Inny wynik tego samego dnia. Wyników nie sumujemy.',
    );
  if (correctionImpact(s.challenge, parsed.day, parsed.result).requiresConfirmation)
    return finish(
      'conflict',
      'Propozycja zmienia zakończenie wyzwania. Wymaga świadomego potwierdzenia administratora.',
    );
  if (!record) {
    s.challenge.records[parsed.day] = {
      ...parsed.result,
      day: parsed.day,
      source: 'sync',
      updatedAt: `${s.challenge.today}T12:00:00+01:00`,
    };
    audit(s, parsed.day, 'automatic', undefined, key);
  }
  if (!previousPublication?.accepted) audit(s, parsed.day, 'linked', record, key);
  p.accepted = { day: parsed.day, result: { ...parsed.result } };
  finish(
    record ? 'linked' : 'synced',
    record ? 'Powiązano materiał. Nie doliczono powtórzeń.' : 'Zapisano całkowity wynik dnia.',
  );
}
export function resolveConflict(
  s: SyncState,
  key: string,
  choice: 'keep' | 'candidate',
  confirmed = false,
  reason = '',
) {
  const p = s.publications.find((item) => publicationKey(item) === key);
  if (!p || p.status !== 'conflict' || !p.candidate) return false;
  const parsed = parseTag(p.description, dayNumber(s.challenge.start, s.challenge.today));
  if (parsed.status !== 'valid') return false;
  // Retargeting an edited publication is explicit; it never deletes the former day's result.
  const day = parsed.day;
  const lifecycle = challengeLifecycle(s.challenge);
  if (lifecycle.endDay && day > lifecycle.endDay) return false;
  if (choice === 'candidate') {
    if (
      !saveManual(
        s,
        day,
        p.candidate,
        s.challenge.records[day]?.note,
        reason || `${key}: przyjęto propozycję`,
        'resolved',
        confirmed,
      )
    )
      return false;
  } else {
    audit(
      s,
      day,
      'resolved',
      s.challenge.records[day],
      'manual',
      `${key}: zachowano wcześniejszy wynik`,
    );
  }
  p.day = day;
  p.accepted = { day, result: { ...p.candidate } };
  p.status = choice === 'candidate' ? 'accepted' : 'kept';
  p.reason =
    choice === 'keep'
      ? 'Administrator zachował wynik dnia.'
      : 'Administrator zatwierdził wynik publikacji.';
  return true;
}

export const auditLabels: Record<AuditEvent['kind'], string> = {
  created: 'Utworzenie wyniku',
  automatic: 'Zapis automatyczny',
  manual: 'Ręczna korekta',
  linked: 'Powiązanie filmu',
  resolved: 'Rozstrzygnięcie konfliktu',
};
