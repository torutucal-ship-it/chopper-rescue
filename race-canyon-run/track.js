/* 🏔️ 캐년 런 · 협곡 교량·점프 타임어택 — 트랙 데이터 (의사 3D 세그먼트)
 * 세그먼트 길이 200, 도로 반폭 1000 단위. 1랩 = 약 294,000 단위 (1470 세그먼트).
 * 구성: 출발 직선 → 협곡 S커브 → 점프 언덕 #1 → 교량 오르막 → 초고도 협곡 교량
 *       → 바위 산악 터널 → 낙하 스트레이트 → 빅에어 점프 #2 → 협곡 스위퍼 → 피니시.
 */
(function () {
  'use strict';

  var SEG_LEN = 200;
  var ROAD_HALF = 1000;
  var LAPS = 3;

  var S = [];
  var sections = [];
  var curY = 0;
  var idx = 0;

  function block(name, n, opt) {
    opt = opt || {};
    var start = S.length;
    var s0 = opt.s !== undefined ? opt.s : (opt.s0 !== undefined ? opt.s0 : 0);
    var s1 = opt.s !== undefined ? opt.s : (opt.s1 !== undefined ? opt.s1 : s0);
    var c0 = opt.c !== undefined ? opt.c : (opt.c0 !== undefined ? opt.c0 : 0);
    var c1 = opt.c !== undefined ? opt.c : (opt.c1 !== undefined ? opt.c1 : c0);
    var zone = opt.zone || 'canyon';
    var bridge = !!opt.bridge;
    var tunnel = !!opt.tunnel;
    for (var i = 0; i < n; i++) {
      var tm = (i + 0.5) / n;
      var slope = s0 + (s1 - s0) * tm;
      var curve = c0 + (c1 - c0) * tm;
      var y0 = curY;
      var y1 = curY + slope * SEG_LEN;
      S.push({
        index: S.length,
        p1: { world: { x: 0, y: y0, z: idx * SEG_LEN }, screen: {}, camera: {} },
        p2: { world: { x: 0, y: y1, z: (idx + 1) * SEG_LEN }, screen: {}, camera: {} },
        curve: curve,
        slope: slope,
        zone: zone,
        bridge: bridge,
        tunnel: tunnel,
        wallHL: 0,
        wallHR: 0,
        tower: false,
        lamp: false,
        lit: false,
        chevron: false,
        portal: false,
        exitGlow: false,
        finish: false,
        sprites: [],
        _vis: false,
        _clip: 0,
        _n: 0,
        _fs: 0,
        _fog: 0,
        _f: 0
      });
      curY = y1;
      idx++;
    }
    if (name) sections.push({ name: name, start: start, end: S.length - 1, from: start * SEG_LEN, to: S.length * SEG_LEN });
    return { start: start, end: S.length - 1 };
  }

  // ---------------------------------------------------------------- 트랙 구성
  // 0) 출발 직선 (협곡 바닥)
  block('start', 70, { zone: 'canyon' });
  // 1) 협곡 S커브: 오른쪽 → 왼쪽
  block('canyon1', 30, { zone: 'canyon', c0: 0, c1: 0.9 });
  block(null, 55, { zone: 'canyon', c: 0.9 });
  block(null, 30, { zone: 'canyon', c0: 0.9, c1: 0 });
  block(null, 20, { zone: 'canyon', c0: 0, c1: -0.8 });
  block(null, 45, { zone: 'canyon', c: -0.8 });
  block(null, 20, { zone: 'canyon', c0: -0.8, c1: 0 });
  // 2) 점프 언덕 #1 (CANYON KICKER)
  block('kicker', 22, { zone: 'canyon', s0: 0, s1: 0.20 });
  block(null, 16, { zone: 'canyon', s: 0.20 });
  block(null, 8, { zone: 'canyon', s0: 0.20, s1: -0.22 });
  block(null, 26, { zone: 'canyon', s: -0.22 });
  block(null, 14, { zone: 'canyon', s0: -0.22, s1: 0 });
  block(null, 10, { zone: 'canyon', s: 0 });
  // 3) 교량으로 오르는 길 (왼쪽 스위프 + 상승)
  block('climb', 24, { zone: 'canyon', s0: 0, s1: 0.12, c0: 0, c1: -0.7 });
  block(null, 30, { zone: 'canyon', s: 0.12, c: -0.7 });
  block(null, 24, { zone: 'canyon', s: 0.12, c0: -0.7, c1: 0 });
  block(null, 26, { zone: 'canyon', s: 0.12, c: 0 });
  // 4) 교량 진입로
  block('approach', 30, { zone: 'canyon', s0: 0.12, s1: 0.06, c: 0 });
  // 5) 초고도 협곡 교량 (BRIDGE)
  block('bridge', 20, { zone: 'bridge', bridge: true, s0: 0.06, s1: 0.02, c: 0 });
  block(null, 16, { zone: 'bridge', bridge: true, s: 0.02, c0: 0, c1: 1.0 });
  block(null, 50, { zone: 'bridge', bridge: true, s: 0.02, c: 1.0 });
  block(null, 16, { zone: 'bridge', bridge: true, s: 0.02, c0: 1.0, c1: 0 });
  // 교량 위 롤러 언덕 (작은 점프)
  block(null, 20, { zone: 'bridge', bridge: true, s0: 0.02, s1: 0.11, c: 0 });
  block(null, 18, { zone: 'bridge', bridge: true, s: 0.11, c: 0 });
  block(null, 8, { zone: 'bridge', bridge: true, s0: 0.11, s1: -0.12, c: 0 });
  block(null, 18, { zone: 'bridge', bridge: true, s: -0.12, c: 0 });
  block(null, 12, { zone: 'bridge', bridge: true, s0: -0.12, s1: 0, c: 0 });
  block(null, 10, { zone: 'bridge', bridge: true, s: 0, c: 0 });
  // 교량 위 왼쪽 스위프
  block(null, 18, { zone: 'bridge', bridge: true, s: 0, c0: 0, c1: -1.1 });
  block(null, 55, { zone: 'bridge', bridge: true, s: 0, c: -1.1 });
  block(null, 18, { zone: 'bridge', bridge: true, s: 0, c0: -1.1, c1: 0 });
  // 교량 위 오른쪽 완만 + 터널 입구로 내려가는 램프
  block(null, 20, { zone: 'bridge', bridge: true, s: 0, c0: 0, c1: 0.6 });
  block(null, 30, { zone: 'bridge', bridge: true, s: 0, c: 0.6 });
  block(null, 20, { zone: 'bridge', bridge: true, s: 0, c0: 0.6, c1: 0 });
  block(null, 30, { zone: 'bridge', bridge: true, s0: 0, s1: -0.10, c: 0 });
  // 6) 바위 산악 터널 (TUNNEL)
  block('tunnel', 30, { zone: 'tunnel', tunnel: true, s0: -0.02, s1: 0, c: 0 });
  block(null, 16, { zone: 'tunnel', tunnel: true, s: 0, c0: 0, c1: -0.7 });
  block(null, 44, { zone: 'tunnel', tunnel: true, s: 0, c: -0.7 });
  block(null, 16, { zone: 'tunnel', tunnel: true, s: 0, c0: -0.7, c1: 0 });
  block(null, 34, { zone: 'tunnel', tunnel: true, s: 0, c: 0 });
  // 7) 터널 출구 자유낙하
  block('freefall', 14, { zone: 'canyon', s0: 0, s1: -0.12, c: 0 });
  block(null, 16, { zone: 'canyon', s0: -0.12, s1: -0.26, c: 0 });
  block(null, 20, { zone: 'canyon', s: -0.26, c0: 0, c1: 0.5 });
  block(null, 12, { zone: 'canyon', s0: -0.26, s1: -0.06, c: 0.5 });
  block(null, 10, { zone: 'canyon', s0: -0.06, s1: 0, c0: 0.5, c1: 0 });
  // 8) 협곡 스위퍼 2
  block('sweep2', 14, { zone: 'canyon', c0: 0, c1: 0.7 });
  block(null, 30, { zone: 'canyon', c: 0.7 });
  block(null, 14, { zone: 'canyon', c0: 0.7, c1: 0 });
  // 9) 빅에어 점프 #2 (BIG AIR)
  block('bigair', 24, { zone: 'canyon', s0: 0, s1: 0.24 });
  block(null, 18, { zone: 'canyon', s: 0.24 });
  block(null, 7, { zone: 'canyon', s0: 0.24, s1: -0.24 });
  block(null, 24, { zone: 'canyon', s: -0.24 });
  block(null, 12, { zone: 'canyon', s0: -0.24, s1: 0 });
  block(null, 10, { zone: 'canyon', s: 0 });
  // 10) 마지막 왼쪽 스위퍼
  block('sweep3', 16, { zone: 'canyon', c0: 0, c1: -0.9 });
  block(null, 40, { zone: 'canyon', c: -0.9 });
  block(null, 16, { zone: 'canyon', c0: -0.9, c1: 0 });
  // 11) 마무리 오르막 + 피니시 직선
  block('final', 30, { zone: 'canyon', s0: 0, s1: 0.05, c0: 0, c1: 0.5 });
  block(null, 20, { zone: 'canyon', s: 0.05, c: 0.5 });
  block(null, 20, { zone: 'canyon', s0: 0.05, s1: 0, c0: 0.5, c1: 0 });
  block(null, 84, { zone: 'canyon', s: 0, c: 0 });

  // ---------------------------------------------------------------- 마감: 높이를 0으로 매끄럽게 되돌림
  (function closeTrack() {
    var N = 70;
    var st = S.length - N;
    var err = curY;
    var lastY = S[st].p1.world.y;
    for (var i = st; i < S.length; i++) {
      var t1 = (i - st + 1) / N;
      var off1 = -err * (t1 * t1 * (3 - 2 * t1));
      var y1 = S[i].p2.world.y + off1;
      S[i].p1.world.y = lastY;
      S[i].p2.world.y = y1;
      S[i].slope = (y1 - lastY) / SEG_LEN;
      lastY = y1;
      curY = y1;
    }
  })();

  // ---------------------------------------------------------------- 구간 찾기
  function sec(name) {
    for (var i = 0; i < sections.length; i++) if (sections[i].name === name) return sections[i];
    return null;
  }
  var sKicker = sec('kicker');
  var sBridge = sec('bridge');
  var sTunnel = sec('tunnel');
  var sBigair = sec('bigair');

  // zone 기준 실제 구간 범위 (터널·교량은 여러 블록으로 이어져 있음)
  function zoneRange(zone) {
    var first = -1, last = -1;
    for (var k = 0; k < S.length; k++) {
      if (S[k].zone === zone) { if (first < 0) first = k; last = k; }
    }
    return { first: first, last: last };
  }
  var tunnelRange = zoneRange('tunnel');
  var bridgeRange = zoneRange('bridge');

  // ---------------------------------------------------------------- 장식 배치 (결정적 난수)
  function mulberry(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry(20270102);
  var i;

  // 협곡 바위 벽 높이 (노이즈로 기복 + 곳곳에 열린 틈)
  for (i = 0; i < S.length; i++) {
    var sg = S[i];
    if (sg.zone !== 'canyon') continue;
    var nl = 0.5 + 0.5 * Math.sin(i * 0.047 + 0.8) * Math.sin(i * 0.013 + 2.1);
    var nr = 0.5 + 0.5 * Math.sin(i * 0.043 + 3.3) * Math.sin(i * 0.011 + 0.4);
    var hl = 620 + 980 * nl;
    var hr = 620 + 980 * nr;
    if (Math.sin(i * 0.019 + 1.1) > 0.82) hl = 0;      // 왼쪽 벽 틈
    if (Math.sin(i * 0.017 + 4.0) > 0.82) hr = 0;      // 오른쪽 벽 틈
    // 시작 직선과 피니시 부근은 벽을 낮춰 시야 확보
    if (i < 26 || i > S.length - 40) { hl = Math.min(hl, 360); hr = Math.min(hr, 360); }
    sg.wallHL = Math.round(hl);
    sg.wallHR = Math.round(hr);
  }

  // 교량: 타워(케이블 교각) 위치
  var towerOffsets = [42, 128, 214, 300, 356];
  for (i = 0; i < towerOffsets.length; i++) {
    var ti = bridgeRange.first + towerOffsets[i];
    if (S[ti]) S[ti].tower = true;
  }

  // 터널: 입구 포탈, 천장 작업등, 벽면 경고 화살표, 출구 글로우
  S[tunnelRange.first].portal = true;
  S[tunnelRange.last].exitGlow = true;
  for (i = tunnelRange.first + 3; i <= tunnelRange.last - 3; i++) {
    var rel = i - tunnelRange.first;
    if (rel % 6 === 3) { S[i].lamp = true; S[i].lit = true; S[i + 1].lit = true; }
    if (rel % 5 === 1) S[i].chevron = true;
  }

  // 피니시 체커 라인 + 게이터
  var finishStart = S.length - 14;
  for (i = finishStart; i < finishStart + 6; i++) S[i].finish = true;
  S[finishStart - 2].sprites.push({ img: 'gantry', lat: 0, wMul: 3.4, lift: 0 });
  // 출발 배너
  S[34].sprites.push({ img: 'startBanner', lat: 0, wMul: 3.3, lift: 0 });

  // 점프 직전 경고 표지판
  function jumpSigns(crestIdx) {
    var places = [crestIdx - 40, crestIdx - 22];
    for (var k = 0; k < places.length; k++) {
      if (S[places[k]]) S[places[k]].sprites.push({ img: 'signJump', lat: -1.24, wMul: 0.5, lift: 0 });
    }
  }
  jumpSigns(sKicker.start + 22 + 16);                         // 킥커 정상 시작
  jumpSigns(sBridge.start + 102 + 20 + 18);                   // 교량 롤러 정상
  jumpSigns(sBigair.start + 24 + 18);                         // 빅에어 정상

  // 협곡 길가 소품 (바위·선인장·돌기둥)
  for (i = 0; i < S.length; i++) {
    var g = S[i];
    if (g.bridge || g.tunnel || g.portal) continue;
    if (g.sprites.length > 0 && g.sprites[0].lat === 0) continue;
    if (rnd() < 0.16) {
      var side = rnd() < 0.5 ? -1 : 1;
      var r = rnd();
      var img = r < 0.4 ? 'rock1' : r < 0.7 ? 'rock2' : r < 0.88 ? 'cactus' : 'pillar';
      var wMul = img === 'pillar' ? 0.5 : img === 'cactus' ? 0.46 : (0.55 + rnd() * 0.4);
      var lat = side * (1.22 + rnd() * 0.14);
      g.sprites.push({ img: img, lat: lat, wMul: wMul, lift: 0 });
    } else if (rnd() < 0.05) {
      // 벽 뒤쪽 바위 기둥 실루엣
      var side2 = rnd() < 0.5 ? -1 : 1;
      g.sprites.push({ img: 'pillar', lat: side2 * (1.95 + rnd() * 0.5), wMul: 0.7 + rnd() * 0.35, lift: 0 });
    }
  }

  // ---------------------------------------------------------------- 조회 도우미
  var trackLength = S.length * SEG_LEN;

  function wmod(z) {
    z = z % trackLength;
    return z < 0 ? z + trackLength : z;
  }

  function findSegment(z) {
    var zz = wmod(z);
    var i = Math.floor(zz / SEG_LEN) % S.length;
    return S[i];
  }

  function groundYAt(z) {
    var zz = wmod(z);
    var i = Math.floor(zz / SEG_LEN) % S.length;
    var u = (zz - i * SEG_LEN) / SEG_LEN;
    var s = S[i];
    return s.p1.world.y + (s.p2.world.y - s.p1.world.y) * u;
  }

  function slopeAt(z) {
    return findSegment(z).slope;
  }

  function curveAt(z) {
    return findSegment(z).curve;
  }

  function sectionAt(z) {
    var zz = wmod(z);
    for (var k = 0; k < sections.length; k++) {
      if (zz >= sections[k].from && zz < sections[k].to) return sections[k];
    }
    return sections[0];
  }

  window.CanyonTrack = {
    SEG_LEN: SEG_LEN,
    ROAD_HALF: ROAD_HALF,
    LAPS: LAPS,
    S: S,
    sections: sections,
    trackLength: trackLength,
    sec: sec,
    findSegment: findSegment,
    groundYAt: groundYAt,
    slopeAt: slopeAt,
    curveAt: curveAt,
    sectionAt: sectionAt,
    wmod: wmod,
    // 테스트·디버그용 주요 지점
    marks: {
      start: 0,
      kickerCrest: (sKicker.start + 22 + 16) * SEG_LEN,
      bridge: (bridgeRange.first + 8) * SEG_LEN,
      bridgeTower: (bridgeRange.first + 42) * SEG_LEN,
      bridgeCrest: (bridgeRange.first + 102 + 20 + 18) * SEG_LEN,
      tunnel: (tunnelRange.first + 20) * SEG_LEN,
      tunnelStart: tunnelRange.first * SEG_LEN,
      tunnelExit: tunnelRange.last * SEG_LEN,
      freefall: (sec('freefall').start + 18) * SEG_LEN,
      bigairCrest: (sBigair.start + 24 + 18) * SEG_LEN,
      finish: finishStart * SEG_LEN
    },
    tunnelRange: tunnelRange,
    bridgeRange: bridgeRange
  };
})();
