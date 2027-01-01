/* ============================================================================
 * 🌧️ 레인 드리프트 · 해안 대교·해저 터널 배틀 — track.js
 * 의사 3D(OutRun/Lotus 스타일) 세그먼트 트랙 생성
 *   - 0 .. 100    : 스톰 코스트 (폭풍 해안 도로, 진입)
 *   - 100 .. 660  : 해안 대교 (사장교 · 큰 아치 상승/하강 · S 커브)
 *   - 660 .. 1470 : 해저 터널 (급내리막 진입 → 심해 저지대 → 급상승 탈출)
 *   - 1470 .. 1850: 스톰 코스트 귀환 → 피니시 라인
 * ========================================================================== */
(function (global) {
  'use strict';

  const SEG = 200;            // 세그먼트 길이 (world units)
  const ROAD_WIDTH = 2200;    // 도로 전체 폭 (3차선)
  const LAPS = 3;
  const TUNNEL_START = 660;   // 해저 터널 포털 (진입)
  const TUNNEL_END = 1470;    // 해저 터널 포털 (탈출)
  const BRIDGE_START = 100;
  const BRIDGE_END = 660;

  // [count, c0→c1(곡률), d0→d1(세그먼트당 고저), theme, zone label]
  const BLOCKS = [
    // ── 스톰 코스트 진입 ─────────────────────────────────────────────
    { n: 60, c0: 0,    c1: 0.9,  d0: 0,     d1: -0.6,  theme: 'coast',  zone: '스톰 코스트' },
    { n: 40, c0: 0.9,  c1: -1.4, d0: -0.6,  d1: -0.8,  theme: 'coast',  zone: '스톰 코스트' },
    // ── 해안 대교 : 램프 진입 → 큰 아치 상승 ─────────────────────────
    { n: 30, c0: -1.4, c1: 0,    d0: -0.8,  d1: 3.0,   theme: 'bridge', zone: '해안 대교 진입' },
    { n: 80, c0: 0,    c1: 2.0,  d0: 3.0,   d1: 8.0,   theme: 'bridge', zone: '해안 대교 · 상승' },
    { n: 60, c0: 2.0,  c1: 1.0,  d0: 8.0,   d1: 9.0,   theme: 'bridge', zone: '해안 대교 · 상승' },
    { n: 70, c0: 1.0,  c1: -2.6, d0: 9.0,   d1: 4.5,   theme: 'bridge', zone: '해안 대교 · 정상' },
    // ── 해안 대교 : 아치 하강 S 커브 ─────────────────────────────────
    { n: 70, c0: -2.6, c1: -3.2, d0: 4.5,   d1: -6.0,  theme: 'bridge', zone: '해안 대교 · 하강' },
    { n: 80, c0: -3.2, c1: 1.8,  d0: -6.0,  d1: -9.0,  theme: 'bridge', zone: '해안 대교 · 하강' },
    { n: 70, c0: 1.8,  c1: 0.8,  d0: -9.0,  d1: -4.0,  theme: 'bridge', zone: '해안 대교 · 하강' },
    { n: 60, c0: 0.8,  c1: -1.6, d0: -4.0,  d1: -0.5,  theme: 'bridge', zone: '해저 터널 진입' },
    { n: 40, c0: -1.6, c1: 0,    d0: -0.5,  d1: 0.5,   theme: 'bridge', zone: '해저 터널 진입' },
    // ── 해저 터널 : 급내리막 진입 ────────────────────────────────────
    { n: 70, c0: 0,    c1: 2.0,  d0: 0.5,   d1: -13.5, theme: 'tunnel', zone: '해저 터널 진입' },
    { n: 110, c0: 2.0, c1: -2.8, d0: -13.5, d1: -2.0,  theme: 'tunnel', zone: '심해 터널' },
    // ── 심해 저지대 S 커브 ───────────────────────────────────────────
    { n: 90, c0: -2.8, c1: 0,    d0: -2.0,  d1: 0.5,   theme: 'tunnel', zone: '심해 터널' },
    { n: 80, c0: 0,    c1: 3.2,  d0: 0.5,   d1: 1.0,   theme: 'tunnel', zone: '심해 터널' },
    { n: 80, c0: 3.2,  c1: -1.2, d0: 1.0,   d1: 0.5,   theme: 'tunnel', zone: '심해 터널' },
    { n: 60, c0: -1.2, c1: 0,    d0: 0.5,   d1: 0.2,   theme: 'tunnel', zone: '심해 터널' },
    // ── 터널 부스트 스트레이트 ───────────────────────────────────────
    { n: 180, c0: 0,   c1: 0,    d0: 0.2,   d1: -0.2,  theme: 'tunnel', zone: '터널 부스트 스트레이트' },
    // ── 해저 터널 : 급상승 탈출 ──────────────────────────────────────
    { n: 60, c0: 0,    c1: -1.8, d0: -0.2,  d1: 4.0,   theme: 'tunnel', zone: '해저 터널 탈출' },
    { n: 80, c0: -1.8, c1: 0,    d0: 4.0,   d1: 20.0,  theme: 'tunnel', zone: '해저 터널 탈출' },
    // ── 스톰 코스트 귀환 → 피니시 ────────────────────────────────────
    { n: 50, c0: 0,    c1: 2.0,  d0: 20.0,  d1: 5.0,   theme: 'coast',  zone: '스톰 코스트 귀환' },
    { n: 70, c0: 2.0,  c1: 1.2,  d0: 5.0,   d1: -1.0,  theme: 'coast',  zone: '스톰 코스트 귀환' },
    { n: 70, c0: 1.2,  c1: -2.2, d0: -1.0,  d1: -5.6,  theme: 'coast',  zone: '스톰 코스트 귀환' },
    { n: 70, c0: -2.2, c1: -1.0, d0: -5.6,  d1: -4.0,  theme: 'coast',  zone: '스톰 코스트 귀환' },
    { n: 70, c0: -1.0, c1: 0,    d0: -4.0,  d1: -1.5,  theme: 'coast',  zone: '스톰 코스트 귀환' },
    { n: 50, c0: 0,    c1: 0,    d0: -1.9,  d1: 1.4,   theme: 'coast',  zone: '스톰 코스트 귀환' }
  ];

  const PYLONS = [150, 240, 330, 420, 510, 600];            // 사장교 주탑 세그먼트
  // [세그먼트, 좌우 오프셋(도로 반폭 단위, +면 오른쪽)]
  const LIGHTHOUSES = [[40, 4.4], [236, -4.9], [505, 5.0], [1608, 4.2], [1790, -4.4]];
  // [세그먼트, 종류]
  const SIGNS = [[0, 'signFinish'], [104, 'signBridge'], [628, 'signTunnel'], [1136, 'signBoost'], [1476, 'signCoast']];
  const PAD_START = 1152, PAD_END = 1344;                   // 부스트 존 노면 화살표

  function smooth(t) { return t * t * (3 - 2 * t); }

  function build() {
    const segs = [];
    let y = 0;
    let idx = 0;

    for (let bi = 0; bi < BLOCKS.length; bi++) {
      const b = BLOCKS[bi];
      for (let i = 0; i < b.n; i++) {
        const t = b.n > 1 ? i / (b.n - 1) : 0;
        const curve = b.c0 + (b.c1 - b.c0) * smooth(t);
        const dy = b.d0 + (b.d1 - b.d0) * t;
        const y2 = y + dy;
        segs.push({
          index: idx,
          curve: curve,
          y1w: y,
          y2w: y2,
          slope: dy / SEG,
          theme: b.theme,
          zone: b.zone,
          weather: b.theme === 'tunnel' ? 'tunnel' : 'rain',
          roof: b.theme === 'tunnel',
          ring: false, ringMajor: false,
          dash: false, guide: false, pad: false, checker: false, hasLamp: false,
          props: null,
          // ── 프레임마다 채워지는 투영값 ──
          vis: false, sc1: 0, sc2: 0,
          sx1: 0, sy1: 0, sw1: 0, sx2: 0, sy2: 0, sw2: 0,
          shift1: 0, shift2: 0, fog: 0, n: 0
        });
        y = y2;
        idx++;
      }
    }

    const N = segs.length;
    // 마지막 세그먼트의 끝 높이를 정확히 0으로(미세 오차 보정)
    const drift = segs[N - 1].y2w;
    if (Math.abs(drift) > 0.001) {
      const fix = drift / N;
      for (let i = 0; i < N; i++) { segs[i].y1w -= fix * i; segs[i].y2w -= fix * (i + 1); }
    }

    // ── 터널 링 & 노면 표시 ────────────────────────────────────────
    for (let i = 0; i < N; i++) {
      const s = segs[i];
      s.dash = (i % 8) < 4;
      if (s.roof) {
        const k = i - TUNNEL_START;
        if (k >= 0 && (k % 5) === 0) { s.ring = true; s.ringMajor = (k % 15) === 0; }
      } else {
        s.guide = (i % 2) === 0;                       // 좌 적색 / 우 청색 유도등
      }
      if (i >= PAD_START && i < PAD_END && (i % 4) === 0) s.pad = true;
      if (i < 2) s.checker = true;                     // 스타트/피니시 체커
    }

    function addProp(i, type, offset) {
      const s = segs[((i % N) + N) % N];
      if (!s.props) s.props = [];
      s.props.push({ type: type, offset: offset });
    }

    // ── 사장교 주탑 ──────────────────────────────────────────────
    for (let k = 0; k < PYLONS.length; k++) addProp(PYLONS[k], 'pylon', 0);
    // ── 가로등 (터널 밖: 대교·해안 도로) ─────────────────────────
    for (let i = 0; i < N; i++) {
      if (segs[i].roof) continue;
      if ((i % 16) === 8) {
        addProp(i, 'lampL', -1.085);
        addProp(i, 'lampR', 1.085);
        segs[i].hasLamp = true;
      }
    }
    // ── 등대 ─────────────────────────────────────────────────────
    for (let k = 0; k < LIGHTHOUSES.length; k++) addProp(LIGHTHOUSES[k][0], 'lighthouse', LIGHTHOUSES[k][1]);
    // ── 간판 ─────────────────────────────────────────────────────
    for (let k = 0; k < SIGNS.length; k++) addProp(SIGNS[k][0], SIGNS[k][1], 0);

    let yMin = 0, yMax = 0;
    for (let i = 0; i < N; i++) { yMin = Math.min(yMin, segs[i].y1w); yMax = Math.max(yMax, segs[i].y1w); }

    return {
      segments: segs,
      N: N,
      length: N * SEG,
      segLen: SEG,
      roadWidth: ROAD_WIDTH,
      laps: LAPS,
      tunnelStart: TUNNEL_START,
      tunnelEnd: TUNNEL_END,
      bridgeStart: BRIDGE_START,
      bridgeEnd: BRIDGE_END,
      padStart: PAD_START,
      padEnd: PAD_END,
      pylons: PYLONS,
      yMin: yMin,
      yMax: yMax
    };
  }

  global.RainTrack = {
    SEG: SEG,
    ROAD_WIDTH: ROAD_WIDTH,
    LAPS: LAPS,
    TUNNEL_START: TUNNEL_START,
    TUNNEL_END: TUNNEL_END,
    BRIDGE_START: BRIDGE_START,
    BRIDGE_END: BRIDGE_END,
    build: build
  };
})(typeof window !== 'undefined' ? window : this);
