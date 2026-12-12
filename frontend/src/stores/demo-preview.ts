import { computed, readonly, ref } from 'vue';
import { defineStore } from 'pinia';
import { resolvePreviewMode, type PreviewMode } from '../demo/fixtures';
import {
  createHomeData,
  createHomeScenario,
  emptyHomeData,
  isHomeScenario,
  type HomeScenario,
} from '../demo/home';
import type { HomeData, HomeSectionId, SectionStatus } from '../home/types';

import { useCommunityStore } from './community';

export const useDemoPreviewStore = defineStore('demo-preview', () => {
  const enabled = import.meta.env.DEV;
  const query = new URLSearchParams(window.location.search);
  const requested = query.get('scenariusz');
  const scenario = ref<HomeScenario>(enabled && isHomeScenario(requested) ? requested : 'standard');
  const initial = createHomeScenario(scenario.value);
  const community = useCommunityStore();
  community.reset(scenario.value, initial.user.name, initial.user.streakDays, initial.user.points);
  const mode = ref<PreviewMode>(resolvePreviewMode(enabled, window.location.search));
  const user = ref(initial.user);
  const reward = ref(initial.reward);
  const home = ref<HomeData>(enabled ? initial.home : emptyHomeData());
  function setMode(value: PreviewMode) {
    mode.value = enabled && value === 'member' ? 'member' : 'guest';
  }
  const member = computed(() => enabled && mode.value === 'member');
  function setScenario(value: HomeScenario) {
    if (!enabled) return;
    scenario.value = value;
    const next = createHomeScenario(value);
    user.value = next.user;
    reward.value = next.reward;
    home.value = next.home;
    community.reset(value, next.user.name, next.user.streakDays, next.user.points);
  }
  function resetScenario() {
    setScenario(scenario.value);
  }
  function claimReward() {
    if (!enabled || !member.value || !['available', 'error'].includes(reward.value.status)) return;
    if (reward.value.failNextClaim) {
      reward.value.failNextClaim = false;
      reward.value.status = 'error';
      return;
    }
    // Apply the supplied demonstration snapshot once; never calculate production rewards.
    Object.assign(user.value, reward.value.after);
    community.earned(reward.value.amount, user.value.streakDays);
    reward.value.status = 'claimed';
    const today = reward.value.week.find((day) => day.today);
    if (today) today.status = 'done';
  }
  function setSectionStatus(id: HomeSectionId, status: SectionStatus) {
    if (!enabled) return;
    if (status === 'ready') retrySection(id);
    else
      home.value[id] =
        status === 'error'
          ? {
              status,
              message: 'Nie udało się odczytać tej sekcji. Pozostałe części nadal działają.',
            }
          : { status };
  }
  function retrySection<K extends HomeSectionId>(id: K) {
    if (enabled) home.value[id] = createHomeData()[id];
  }
  function rankingVariant(value: 'standard' | 'one' | 'two' | 'top' | 'unranked') {
    if (!enabled) return;
    retrySection('ranking');
    community.setRankingCase(value);
  }
  function challengeVariant(value: 'not-started' | 'before' | 'partial' | 'complete' | 'unknown') {
    if (!enabled) return;
    retrySection('challenge');
    community.setChallengeCase(value);
  }

  function charityVariant(value: 'active' | 'completed' | 'closed' | 'no-goal' | 'exceeded') {
    if (!enabled) return;
    retrySection('charity');
    const section = home.value.charity;
    if (section.status !== 'ready') return;
    if (value === 'no-goal') delete section.data.goal;
    else if (value === 'exceeded') section.data.collected = 6250;
    else {
      section.data.status = value;
      if (value === 'completed') section.data.collected = 5000;
    }
  }
  function configureVideo(url: string, thumbnail: boolean, platform: 'YouTube' | 'TikTok') {
    if (!enabled) return;
    retrySection('video');
    const section = home.value.video;
    if (section.status !== 'ready') return;
    section.data.url = url;
    section.data.platform = platform;
    if (!thumbnail) delete section.data.thumbnail;
  }
  const publicHome = computed<HomeData>(() => {
    const result = { ...home.value };
    if (enabled && result.ranking.status === 'ready') {
      const own = community.overall.find((row) => row.id === user.value.id);
      result.ranking = {
        status: 'ready',
        data: {
          entries: community.overall
            .filter((row) => row.position !== null)
            .map((row) => ({
              id: row.id,
              name: row.name,
              points: row.score,
              position: row.position!,
            })),
          ...(own?.position ? { personalPosition: own.position } : {}),
        },
      };
    }
    if (
      enabled &&
      result.challenge.status === 'ready' &&
      community.today &&
      community.stats &&
      community.lifecycle
    ) {
      const life = community.lifecycle;
      const day = community.today;
      const record = life.endDay ? community.state.challenge.records[life.endDay] : day.record;
      result.challenge = {
        status: 'ready',
        data: {
          id: 'demo-tjm',
          status:
            life.phase === 'ended'
              ? 'ended'
              : life.phase === 'pending'
                ? 'pending'
                : day.status === 'before'
                  ? 'not-started'
                  : day.status === 'completed'
                    ? 'complete'
                    : day.record && (day.record.pushups || day.record.pullups)
                      ? 'partial'
                      : 'before',
          day: life.days,
          ...(life.endDate ? { endDate: life.endDate } : {}),
          incomplete: !life.completeHistory,
          pushupGoal: life.goal,
          pullupGoal: life.goal,
          ...(record ? { pushupsDone: record.pushups, pullupsDone: record.pullups } : {}),
          totalPushups: community.stats.pushups,
          totalPullups: community.stats.pullups,
        },
      };
    }
    for (const id of ['ranking', 'challenge'] as const) {
      const status = id === 'ranking' ? community.rankingStatus : community.challengeStatus;
      if (enabled && status !== 'ready')
        result[id] =
          status === 'error' ? { status, message: 'Nie udało się odczytać danych.' } : { status };
    }
    return result;
  });
  return {
    enabled,
    mode: readonly(mode),
    member,
    user: readonly(user),
    reward: readonly(reward),
    home,
    publicHome,
    scenario: readonly(scenario),
    setMode,
    setScenario,
    resetScenario,
    claimReward,
    setSectionStatus,
    retrySection,
    rankingVariant,
    challengeVariant,
    charityVariant,
    configureVideo,
  };
});
