import { challengeLifecycle } from '../community/lifecycle';
import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  createArchives,
  createChallenge,
  createParticipants,
  DEMO_MONTH,
  DEMO_TODAY,
  scenarioPublication,
  type SyncScenario,
} from '../community/fixtures';
import { currentRanking, rank, publicProfile, type Privacy } from '../community/ranking';
import {
  challengeStats,
  dayNumber,
  target,
  trainingDay,
  type Result,
} from '../community/challenge';
import {
  quickComplete,
  resolveConflict,
  saveManual,
  syncPublication,
  type SyncState,
} from '../community/sync';
import type { SectionStatus } from '../home/types';
import { addDays, warsawMonth } from '../community/calendar';
export const useCommunityStore = defineStore('community', () => {
  const enabled = import.meta.env.DEV;
  const people = ref(enabled ? createParticipants() : []);
  const archives = ref(enabled ? createArchives(people.value) : []);
  const state = ref<SyncState>({
    challenge: enabled ? createChallenge() : { start: '', today: '', records: {} },
    publications: [],
    audit: [],
  });
  const rankingStatus = ref<SectionStatus>(enabled ? 'ready' : 'empty');
  const challengeStatus = ref<SectionStatus>(enabled ? 'ready' : 'empty');
  const admin = ref(false);
  const month = enabled ? DEMO_MONTH : warsawMonth(new Date());
  const overall = computed(() => currentRanking(people.value));
  const today = computed(() =>
    enabled ? trainingDay(state.value.challenge, state.value.challenge.today) : undefined,
  );
  const lifecycle = computed(() =>
    enabled ? challengeLifecycle(state.value.challenge) : undefined,
  );
  const stats = computed(() => (enabled ? challengeStats(state.value.challenge) : undefined));
  function ranking(selectedMonth?: string) {
    if (!selectedMonth || selectedMonth === month)
      return currentRanking(people.value, selectedMonth);
    const archive = archives.value.find((a) => a.month === selectedMonth);
    return archive ? rank(archive.scores) : undefined;
  }
  function profile(id: string) {
    const person = people.value.find((p) => p.id === id);
    return person ? publicProfile(person, people.value, month, archives.value) : undefined;
  }
  function privacy(key: keyof Privacy, value: boolean) {
    if (!enabled) return;
    const person = people.value.find((p) => p.id === 'demo-user');
    if (person) person.privacy[key] = value;
  }
  function reset(scenario = 'standard', name = 'Wariat01', streak = 126, balance = 1420) {
    if (!enabled) return;
    people.value = createParticipants();
    archives.value = createArchives(people.value);
    state.value = { challenge: createChallenge(), publications: [], audit: [] };
    rankingStatus.value = scenario === 'empty' ? 'empty' : 'ready';
    challengeStatus.value = scenario === 'empty' ? 'empty' : 'ready';
    const user = people.value.find((p) => p.id === 'demo-user')!;
    user.name = name;
    user.currentStreak = streak;
    if (scenario === 'new') {
      user.earnedTotal = 0;
      user.earnedMonthly[month] = 0;
      user.longestStreak = 0;
      user.joined = DEMO_TODAY;
      archives.value.forEach((archive) => {
        archive.scores = archive.scores.filter((p) => p.id !== user.id);
      });
    }
    if (scenario === 'claimed') {
      user.earnedTotal = 1652;
      user.earnedMonthly[month] = 22;
    }
    if (scenario === 'long') {
      user.earnedTotal = balance + 230;
      user.longestStreak = streak;
    }
    if (scenario === 'broken') user.longestStreak = 31;
    if (scenario === 'partial') people.value = people.value.slice(0, 2);
  }
  function earned(amount: number, streak: number) {
    if (!enabled) return;
    const user = people.value.find((p) => p.id === 'demo-user');
    if (user) {
      user.earnedTotal += amount;
      user.earnedMonthly[month] = (user.earnedMonthly[month] ?? 0) + amount;
      user.currentStreak = streak;
      user.longestStreak = Math.max(user.longestStreak, streak);
    }
  }
  function setRankingCase(
    value: 'standard' | 'one' | 'two' | 'top' | 'unranked' | 'empty' | 'ties' | 'long',
  ) {
    if (!enabled) return;
    people.value = createParticipants();
    rankingStatus.value = 'ready';
    if (value === 'one' || value === 'two')
      people.value = people.value.slice(0, value === 'one' ? 1 : 2);
    if (value === 'empty') people.value = [];
    const own = people.value.find((p) => p.id === 'demo-user');
    if (value === 'top' && own) own.earnedTotal = 3000;
    if (value === 'unranked' && own) {
      own.earnedTotal = 0;
      own.earnedMonthly[month] = 0;
    }
    if (value === 'ties')
      people.value.slice(0, 8).forEach((p) => {
        p.earnedTotal = 5000;
      });
    if (value === 'long')
      people.value.slice(0, 4).forEach((p) => {
        p.name = 'BardzoDługaNazwaUżytkownikaSprawdzającaUkład';
        p.earnedTotal = 999999999;
      });
  }
  function setChallengeCase(
    value:
      | 'not-started'
      | 'before'
      | 'partial'
      | 'complete'
      | 'unknown'
      | 'partial-data'
      | 'long'
      | 'active'
      | 'pending'
      | 'ended'
      | 'ended-pending'
      | 'ended-zero'
      | 'milestone-first'
      | 'milestone-different'
      | 'milestone-high'
      | 'milestone-final',
  ) {
    if (!enabled) return;
    state.value = { challenge: createChallenge(), publications: [], audit: [] };
    challengeStatus.value = 'ready';
    if (
      [
        'active',
        'ended',
        'ended-pending',
        'ended-zero',
        'milestone-first',
        'milestone-different',
      ].includes(value)
    ) {
      state.value.challenge.records[85] = {
        day: 85,
        pushups: 7,
        pullups: 7,
        source: 'fixture',
        updatedAt: DEMO_TODAY,
      };
    }
    if (value === 'ended' || value === 'ended-pending' || value === 'ended-zero') {
      state.value.challenge.records[120] = {
        day: 120,
        pushups: value === 'ended-zero' ? 0 : 9,
        pullups: value === 'ended-zero' ? 0 : 8,
        source: 'fixture',
        updatedAt: DEMO_TODAY,
      };
      if (value === 'ended-pending') delete state.value.challenge.records[85];
    }
    if (value === 'not-started') state.value.challenge.start = addDays(DEMO_TODAY, 10);
    if (value === 'long' || value === 'milestone-high' || value === 'milestone-final') {
      const completedDays = value === 'milestone-final' ? 10020 : 5000;
      state.value.challenge.start = addDays(DEMO_TODAY, -completedDays);
      for (let day = 1; day <= completedDays; day++)
        state.value.challenge.records[day] = {
          day,
          pushups: target(day),
          pullups: target(day),
          source: 'fixture',
          updatedAt: DEMO_TODAY,
        };
    }
    const day = dayNumber(state.value.challenge.start, DEMO_TODAY);
    if (value === 'milestone-first' || value === 'milestone-different') {
      const totals = challengeStats(state.value.challenge);
      state.value.challenge.records[day] = {
        day,
        pushups: (value === 'milestone-first' ? 1000 : 5000) - totals.pushups,
        pullups: value === 'milestone-first' ? target(day) : 1000 - totals.pullups,
        source: 'fixture',
        updatedAt: DEMO_TODAY,
      };
    }
    if (value === 'partial-data')
      state.value.challenge.records[day] = {
        day,
        pushups: 7,
        source: 'fixture',
        updatedAt: `${DEMO_TODAY}T12:00:00+01:00`,
      };
    if (value === 'partial' || value === 'complete' || value === 'before')
      state.value.challenge.records[day] = {
        day,
        pushups: value === 'complete' ? 10 : value === 'partial' ? 7 : 0,
        pullups: value === 'complete' ? 10 : value === 'partial' ? 4 : 0,
        source: 'fixture',
        updatedAt: `${DEMO_TODAY}T12:00:00+01:00`,
      };
  }
  function setAdmin(value: boolean) {
    admin.value = enabled && value;
  }
  function save(day: number, result: Result, note: string, reason: string, confirmed = false) {
    return (
      enabled &&
      admin.value &&
      saveManual(state.value, day, result, note, reason, 'manual', confirmed)
    );
  }
  function complete(day: number, confirmed = false, reason?: string) {
    return enabled && admin.value && quickComplete(state.value, day, confirmed, reason);
  }
  function synchronize(scenario: SyncScenario) {
    if (enabled && admin.value) syncPublication(state.value, scenarioPublication(scenario));
  }
  function resolve(key: string, choice: 'keep' | 'candidate', confirmed = false, reason = '') {
    return enabled && admin.value && resolveConflict(state.value, key, choice, confirmed, reason);
  }
  return {
    enabled,
    people,
    archives,
    month,
    state,
    rankingStatus,
    challengeStatus,
    overall,
    today,
    stats,
    lifecycle,
    admin,
    ranking,
    profile,
    privacy,
    reset,
    earned,
    setRankingCase,
    setChallengeCase,
    setAdmin,
    save,
    complete,
    synchronize,
    resolve,
  };
});
