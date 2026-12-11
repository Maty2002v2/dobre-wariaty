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

export const useDemoPreviewStore = defineStore('demo-preview', () => {
  const enabled = import.meta.env.DEV;
  const query = new URLSearchParams(window.location.search);
  const requested = query.get('scenariusz');
  const scenario = ref<HomeScenario>(enabled && isHomeScenario(requested) ? requested : 'standard');
  const initial = createHomeScenario(scenario.value);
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
    const section = home.value.ranking;
    if (section.status !== 'ready') return;
    if (value === 'one' || value === 'two')
      section.data.entries = section.data.entries.slice(0, value === 'one' ? 1 : 2);
    if (value === 'top')
      section.data.entries[1] = {
        id: user.value.id,
        name: user.value.name,
        points: user.value.points,
        position: 2,
      };
    if (value === 'unranked') delete section.data.personalPosition;
  }
  function challengeVariant(value: 'not-started' | 'before' | 'partial' | 'complete' | 'unknown') {
    if (!enabled) return;
    retrySection('challenge');
    const section = home.value.challenge;
    if (section.status !== 'ready') return;
    section.data.status = value === 'unknown' ? 'before' : value;
    if (value === 'partial') {
      section.data.pushupsDone = 20;
      section.data.pullupsDone = 5;
    }
    if (value === 'complete') {
      section.data.pushupsDone = 42;
      section.data.pullupsDone = 12;
    }
    if (value === 'unknown') {
      delete section.data.pushupsDone;
      delete section.data.pullupsDone;
    }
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
  return {
    enabled,
    mode: readonly(mode),
    member,
    user: readonly(user),
    reward: readonly(reward),
    home,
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
