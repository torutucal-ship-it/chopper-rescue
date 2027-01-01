/* 🕹️ 파비 오락실 통합 로비 — 「레인 드리프트 · 해안 대교·해저 터널 배틀」 플레이 수 카운터 (Abacus, 무료·가입 불필요)
   · 점수 게임이 아니므로 '전체 최고' 기록은 없다. 플레이 수만 집계한다.
   · 로컬(localhost/127.0.0.1/file:)에서는 서버 호출을 건너뜀
   · 4초 타임아웃 + 조용한 실패 + localStorage 마지막 값 폴백
   · 이 게임의 세이브·접속자 정보는 전혀 전송하지 않는다 (정수 카운터 +1 만 요청). */
(() => {
  'use strict';
  const SLUG = 'race-rain-drift';
  const NS = 'torutucal-ship-it-arcade-' + SLUG;
  const API = 'https://abacus.jasoncameron.dev';
  const TIMEOUT_MS = 4000;
  const PLAYS_CACHE = 'arcade_' + SLUG + '_plays_cache_v1';

  const host = location.hostname;
  const apiEnabled = location.protocol !== 'file:' &&
    host !== '' && host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]';

  const playEl = document.getElementById('arcadePlayCount');

  function readCache() {
    try {
      const raw = localStorage.getItem(PLAYS_CACHE);
      if (raw === null) return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    } catch { return null; }
  }
  function writeCache(n) {
    try { localStorage.setItem(PLAYS_CACHE, String(n)); } catch {}
  }

  const state = { plays: readCache() };

  function paint() {
    if (playEl) playEl.textContent = state.plays === null ? '—' : state.plays.toLocaleString('ko-KR');
  }

  async function callAbacus(path, opts) {
    if (!apiEnabled) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${API}${path}`, {
        method: 'GET', mode: 'cors', cache: 'no-store', signal: ctrl.signal
      });
      if (res.status === 404 && opts && opts.zeroOn404) return 0;
      if (!res.ok) return null;
      const data = await res.json();
      const value = Number(data && data.value);
      return Number.isFinite(value) ? value : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function refreshPlays() {
    const value = await callAbacus(`/get/${NS}/plays`, { zeroOn404: true });
    if (value !== null && (state.plays === null || value >= state.plays)) {
      state.plays = value;
      writeCache(value);
      paint();
    }
  }

  let playSeq = 0;
  async function countPlay() {
    if (!apiEnabled) return;
    const mySeq = ++playSeq;
    const value = await callAbacus(`/hit/${NS}/plays`);
    if (value === null) return;
    if (mySeq === playSeq || state.plays === null || value > state.plays) {
      state.plays = value;
      writeCache(value);
      paint();
    }
  }

  /* 로비 통합 스크립트와 같은 window.ArcadeStats 이름을 유지한다(점수 기능은 없음). */
  window.ArcadeStats = {
    slug: SLUG,
    ns: NS,
    bestKey: null,
    mode: 'plays',
    format: 'none',
    countPlay,
    refreshPlays,
    refreshGlobalBest: () => {},
    reportScore: () => false,
    isNewGlobalRecord: () => false,
    getState: () => ({ plays: state.plays }),
  };

  paint();
  refreshPlays();
})();
