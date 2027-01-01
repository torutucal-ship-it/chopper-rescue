/* 🌃 터보 하이웨이 · 야간 고가·터널 질주 — game.js
   순수 Canvas 2D 의사 3D(Pseudo-3D) 세그먼트 레이싱 엔진 (WebGL 없음) */
(function () {
  'use strict';

  // ============================================================
  // 상수
  // ============================================================
  const SEG_LEN = 200;
  const ROAD_HALF = 2100;
  const CAM_HEIGHT = 1000;
  const FOV = 100;
  const CAM_DEPTH = 1 / Math.tan((FOV / 2) * Math.PI / 180); // ≈ 0.8391
  const DRAW_DIST = 190;
  const MAX_SPEED = SEG_LEN * 60;         // 12000 units/s
  const ACCEL = MAX_SPEED / 4.4;
  const BRAKE_DECEL = -MAX_SPEED / 1.45;
  const COAST_DECEL = -MAX_SPEED / 6.2;
  const CENTRIFUGAL = 0.16;
  const KMH_MAX = 320;
  const HORIZON = 0.452;
  const FOG_STEPS = 12;
  const PLAYER_DZ = 565;                   // 플레이어 차량이 화면에 그려지는 카메라 앞 거리(투영 단위)
  const LANES_X = [-0.66, 0, 0.66];
  const CAR_HALF = { sedan: 0.255, suv: 0.265, bus: 0.305, truck: 0.315 };
  const STAGE_NAMES = ['도심 고가', '야간 터널', '고가 분기점'];
  const STAGE_SUBS = ['CITY ELEVATED', 'GANGBYEON TUNNEL', 'HIGHWAY JUNCTION'];

  // 터널 단면
  const TW = ROAD_HALF + 400;   // 터널 벽면 x (2500)
  const TW_R = TW / ROAD_HALF;
  const TUN_WALL_TOP = 1450;
  const TUN_ARCH_H = 1150;
  const TUN_ARCH_N = 8;
  const PROFILE = (function () {
    const p = [];
    p.push({ x: -TW, y: 0 });
    for (let k = 0; k <= TUN_ARCH_N; k++) {
      const t = (k / TUN_ARCH_N) * Math.PI;
      p.push({ x: -TW * Math.cos(t), y: TUN_WALL_TOP + TUN_ARCH_H * Math.sin(t) });
    }
    p.push({ x: TW, y: 0 });
    return p;
  })();

  // ============================================================
  // 색 팔레트 (거리 안개 단계별 12단계)
  // ============================================================
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  function buildPalette(base, fog) {
    const out = [];
    for (let i = 0; i < FOG_STEPS; i++) {
      const t = Math.pow(i / (FOG_STEPS - 1), 1.55) * 0.93;
      const o = {};
      for (const k in base) o[k] = css(mix(base[k], fog, t));
      out.push(o);
    }
    return out;
  }

  const CITY_PAL = buildPalette({
    roadA: [40, 46, 68], roadB: [32, 37, 56],
    lane: [214, 226, 255], edge: [238, 244, 255],
    curb: [62, 70, 98],
    wallA: [76, 88, 128], wallB: [62, 72, 108],
    wallTop: [172, 188, 236], wallShade: [22, 28, 48],
  }, [11, 17, 42]);

  const TUN_PAL = buildPalette({
    roadA: [54, 43, 31], roadB: [44, 34, 24],
    lane: [244, 222, 168], edge: [255, 232, 186],
    curb: [88, 68, 44], floor: [42, 33, 23],
    wallA: [82, 62, 40], wallB: [66, 50, 32],
    archA: [100, 79, 51], archB: [84, 65, 42],
    archC: [112, 89, 58],
    rib: [140, 110, 70],
    bandA: [255, 172, 66], bandB: [236, 232, 216],
    strip: [255, 220, 148],
    wallTop: [128, 102, 64],
  }, [15, 9, 5]);

  // ============================================================
  // 트랙 생성
  // ============================================================
  function buildTrack() {
    const segs = [];
    let lastY = 0;
    const ctx = { stage: 1, tunnel: false };

    function addSegment(curve, y) {
      const i = segs.length;
      segs.push({
        i, curve, y1: lastY, y2: y,
        z1: i * SEG_LEN, z2: (i + 1) * SEG_LEN,
        tunnel: ctx.tunnel, stage: ctx.stage,
        sprites: [],
        rs: {
          bx1: 0, bx2: 0, s1: 0, s2: 0, sx1: 0, sy1: 0, sx2: 0, sy2: 0,
          w1: 0, w2: 0, dz1: 0, valid: false,
        },
      });
      lastY = y;
    }
    const easeIn = (a, b, p) => a + (b - a) * p * p;
    const easeOut = (a, b, p) => a + (b - a) * (1 - (1 - p) * (1 - p));
    const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);

    function addRoad(enter, hold, leave, curve, dy) {
      const startY = lastY;
      const endY = startY + (dy || 0) * SEG_LEN;
      const total = enter + hold + leave;
      let n;
      for (n = 0; n < enter; n++) addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
      for (n = 0; n < hold; n++) addSegment(curve, easeInOut(startY, endY, (enter + n) / total));
      for (n = 0; n < leave; n++) addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
    }
    function straight(n, dy) { addRoad(0, n, 0, 0, dy || 0); }

    // ---------- STAGE 1 · 도심 고가 ----------
    ctx.stage = 1; ctx.tunnel = false;
    straight(40);
    addRoad(30, 60, 30, 1.5, 14);
    addRoad(40, 80, 40, 2.6, 26);        // 긴 오르막 + 우커브 → 언덕 꼭대기
    addRoad(36, 54, 36, -2.4, -34);      // 급내리막 좌커브
    addRoad(30, 60, 30, 3.2, 6);
    addRoad(30, 60, 30, -3.2, 12);       // 연속 S커브
    addRoad(40, 80, 40, 2.8, 30);        // 오르막 우커브
    addRoad(36, 56, 36, -2.8, -36);      // 심장 철렁 급내리막
    straight(36, 16);
    addRoad(36, 70, 36, 3.4, 0);         // 고속 우스윕
    addRoad(30, 60, 30, -3.4, 14);
    addRoad(36, 64, 36, 2.2, -28);       // 내리막
    addRoad(30, 50, 30, -2.2, 18);
    addRoad(40, 80, 40, -2.6, 28);       // 시야 탁 트이는 언덕 꼭대기
    addRoad(40, 70, 40, 2.6, -32);       // 터널로 향하는 급내리막
    straight(50);
    const cp1 = segs.length - 1;         // STAGE 1 종료 = 터널 진입 직전

    // ---------- STAGE 2 · 장대 야간 터널 ----------
    ctx.stage = 2; ctx.tunnel = true;
    const tunnelStart = segs.length;
    straight(46);                        // 포털 진입 직선
    addRoad(36, 80, 36, 2.4, 10);
    addRoad(36, 60, 36, -3.0, -16);
    straight(40, 12);
    addRoad(40, 70, 40, 3.4, 6);
    addRoad(30, 56, 30, -3.4, 14);
    addRoad(36, 84, 36, -2.6, -18);
    addRoad(36, 70, 36, 3.0, 18);
    addRoad(40, 78, 40, -2.2, -24);
    addRoad(36, 70, 36, 2.6, 20);
    straight(20, -8);
    addRoad(24, 40, 24, -1.5, 0);
    straight(40);
    const tunnelEnd = segs.length - 1;
    const cp2 = tunnelEnd;

    // ---------- STAGE 3 · 고가 분기점 → 결승 ----------
    ctx.stage = 3; ctx.tunnel = false;
    straight(34);
    addRoad(36, 72, 36, 3.0, -14);
    addRoad(30, 56, 30, -3.0, 10);
    addRoad(40, 76, 40, 2.6, 22);        // 분기점 오르막
    addRoad(36, 62, 36, -2.6, -26);      // 꼭대기 → 내리막
    addRoad(30, 56, 30, 3.4, 4);
    addRoad(30, 56, 30, -3.4, 0);
    addRoad(40, 80, 40, 2.0, 16);
    addRoad(40, 70, 40, -2.0, -18);
    straight(26, -12);
    straight(72);
    const total = segs.length;
    const finish = total - 34;

    // ---------- 스프라이트 배치 ----------
    const stage3Start = tunnelEnd + 1;
    // 가로등: 고가 구간에 좌우 교차 배치
    for (let i = 0; i < total; i++) {
      const s = segs[i];
      if (s.tunnel) continue;
      if (i % 14 === 7) {
        s.sprites.push({ key: 'lamp', left: true, offset: -1.37 });
      } else if (i % 14 === 0) {
        s.sprites.push({ key: 'lamp', left: false, offset: 1.37 });
      }
    }
    // 간판 게이트
    const putGantry = (idx, key) => { if (segs[idx]) segs[idx].sprites.push({ key: 'gantry', g: key, offset: 0 }); };
    putGantry(16, 'enter');
    putGantry(Math.max(40, cp1 - 96), 'tunnelFar');
    putGantry(cp1 - 36, 'checkpoint1');
    segs[tunnelStart].sprites.push({ key: 'gantry', g: 'portal', offset: 0, oy: 2720 });
    putGantry(tunnelEnd + 30, 'checkpoint2');
    putGantry(stage3Start + 120, 'junction');
    putGantry(Math.max(stage3Start + 40, finish - 110), 'finishFar');
    putGantry(finish, 'finish');

    // 스테이지별 시간 예산
    const avg = MAX_SPEED * 0.66;
    const budget = (a, b) => Math.max(14, ((b - a) * SEG_LEN) / avg);

    const track = {
      segs, cp1, cp2, tunnelStart, tunnelEnd, finish, total,
      cp1Z: cp1 * SEG_LEN, cp2Z: cp2 * SEG_LEN, finishZ: finish * SEG_LEN, totalZ: total * SEG_LEN,
      stages: [
        { id: 1, name: STAGE_NAMES[0], sub: STAGE_SUBS[0], start: 0, end: cp1, budget: budget(0, cp1) + 3 },
        { id: 2, name: STAGE_NAMES[1], sub: STAGE_SUBS[1], start: cp1, end: cp2, budget: budget(cp1, cp2) + 4 },
        { id: 3, name: STAGE_NAMES[2], sub: STAGE_SUBS[2], start: cp2, end: finish, budget: budget(cp2, finish) + 4 },
      ],
    };
    track.startTime = track.stages[0].budget;
    track.cpBonus = [Math.round(track.stages[1].budget), Math.round(track.stages[2].budget)];
    return track;
  }

  // ============================================================
  // 게임 상태
  // ============================================================
  const game = {
    mode: 'title', // title | countdown | racing | finished | timeup | result
    S: null, track: null, segs: null, audio: null,
    autoAccel: true, muted: false,
    now: 0, W: 390, H: 844,
    // view/run state
    camZ: 0, playerX: 0, speed: 0, steer: 0, braking: false, throttle: true,
    bgScroll: 0, tunnelMix: 0, shake: 0, hitFlash: 0,
    boost: 0, boostKind: 0, boostVis: 0, nitro: 0,
    slipstream: 0,
    // run
    stage: 1, timeLeft: 0, score: 0, overtakes: 0, nearMisses: 0, topSpeed: 0,
    elapsed: 0, finished: false, finishMs: 0, resultDelay: 0, resultOpen: false,
    collisionCool: 0, scrapeCool: 0,
    countdown: 0, countShown: 0,
    traffic: [], particles: [], carBuckets: [],
    viewW: 390, viewH: 844,
    starSeed: 1,
  };

  // DOM
  const dom = {};
  function $(id) { return document.getElementById(id); }

  // ============================================================
  // 공용 드로잉 유틸 · 글로우 텍스처
  // ============================================================
  const GLOW = {};
  function makeGlowTex(stops) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, col] of stops) g.addColorStop(p, col);
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  }
  function initGlow() {
    GLOW.orange = makeGlowTex([
      [0, 'rgba(255,250,232,1)'], [0.16, 'rgba(255,224,160,0.98)'], [0.38, 'rgba(255,158,70,0.62)'],
      [0.7, 'rgba(255,120,40,0.16)'], [1, 'rgba(255,110,30,0)'],
    ]);
    GLOW.red = makeGlowTex([
      [0, 'rgba(255,225,228,0.98)'], [0.2, 'rgba(255,96,112,0.9)'], [0.5, 'rgba(255,40,70,0.42)'], [1, 'rgba(255,20,50,0)'],
    ]);
    GLOW.cyan = makeGlowTex([
      [0, 'rgba(240,252,255,0.98)'], [0.22, 'rgba(120,225,255,0.9)'], [0.52, 'rgba(40,140,255,0.4)'], [1, 'rgba(30,110,255,0)'],
    ]);
    GLOW.gold = makeGlowTex([
      [0, 'rgba(255,250,225,0.98)'], [0.22, 'rgba(255,200,90,0.92)'], [0.52, 'rgba(255,120,25,0.44)'], [1, 'rgba(255,90,10,0)'],
    ]);
    GLOW.white = makeGlowTex([
      [0, 'rgba(255,255,255,0.85)'], [0.3, 'rgba(230,240,255,0.35)'], [1, 'rgba(200,220,255,0)'],
    ]);
  }
  function drawGlow(ctx, tex, x, y, r, alpha) {
    if (r <= 0.5 || alpha <= 0.004) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(tex, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function fmtNum(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ============================================================
  // 배경 (스카이 · 스카이라인 패럴랙스 · 강물)
  // ============================================================
  function drawLayer(ctx, img, topY, height, scroll, W) {
    const ratio = img.height / img.width;
    const tileW = height / ratio;
    let off = scroll % tileW;
    if (off < 0) off += tileW;
    let x = -off;
    while (x < W) {
      ctx.drawImage(img, x, topY, tileW + 0.6, height);
      x += tileW;
    }
  }

  function drawBackground(ctx, W, H, v, S, horizonY) {
    const sc = clamp(W / 390, 0.8, 1.5);
    // 하늘
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 30);
    sky.addColorStop(0, '#02040f');
    sky.addColorStop(0.35, '#060d2a');
    sky.addColorStop(0.68, '#121a4a');
    sky.addColorStop(0.88, '#2e2560');
    sky.addColorStop(1, '#6a3058');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 32);

    // 별
    const stars = S.stars;
    ctx.fillStyle = '#dcecff';
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(v.t * (0.7 + st.ph * 0.12) + st.ph * 6));
      ctx.globalAlpha = st.a * tw;
      const r = st.r * sc;
      ctx.fillRect(st.x * W, st.y * horizonY, r, r);
    }
    ctx.globalAlpha = 1;

    // 달 + 후광
    const mx = W * 0.79, my = horizonY * 0.27, mr = 17 * sc;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawGlow(ctx, GLOW.white, mx, my, mr * 6.5, 0.34);
    ctx.restore();
    const mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    mg.addColorStop(0, '#fffdf2');
    mg.addColorStop(0.6, '#ffeec4');
    mg.addColorStop(1, '#e8c98e');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(190,160,110,0.35)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.3, my + mr * 0.2, mr * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx - mr * 0.35, my + mr * 0.35, mr * 0.14, 0, Math.PI * 2); ctx.fill();

    // 지평선 도시 광채
    const glow = ctx.createLinearGradient(0, horizonY - 120 * sc, 0, horizonY + 26 * sc);
    glow.addColorStop(0, 'rgba(255,120,60,0)');
    glow.addColorStop(0.72, 'rgba(255,128,70,0.2)');
    glow.addColorStop(1, 'rgba(255,168,96,0.34)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizonY - 120 * sc, W, 148 * sc);

    // 원경 스카이라인
    drawLayer(ctx, S.skyFar, horizonY - 180 * sc, 190 * sc, v.bgScroll * 0.16 + v.playerX * 16, W);
    // 중경 스카이라인
    drawLayer(ctx, S.skyMid, horizonY - 196 * sc, 230 * sc, v.bgScroll * 0.34 + v.playerX * 28, W);

    // 지면 베이스
    const gg = ctx.createLinearGradient(0, horizonY + 18 * sc, 0, H);
    gg.addColorStop(0, 'rgba(9,16,38,0.86)');
    gg.addColorStop(0.35, 'rgba(5,9,24,0.97)');
    gg.addColorStop(1, 'rgba(3,5,14,1)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, horizonY + 18 * sc, W, H - horizonY);

    // 강물 반사
    drawLayer(ctx, S.river, horizonY + 22 * sc, 84 * sc, v.bgScroll * 0.5 + v.playerX * 42, W);
    // 근경 빌딩 숲
    drawLayer(ctx, S.skyNear, horizonY + 58 * sc, 260 * sc, v.bgScroll * 0.84 + v.playerX * 64, W);

    // 하단 어둠 그라데이션 (근경 건물 아래 정리)
    const low = ctx.createLinearGradient(0, horizonY + 250 * sc, 0, H);
    low.addColorStop(0, 'rgba(4,7,20,0)');
    low.addColorStop(1, 'rgba(3,5,14,0.95)');
    ctx.fillStyle = low;
    ctx.fillRect(0, horizonY + 250 * sc, W, H - horizonY - 250 * sc);
  }

  // ============================================================
  // 도로 세그먼트 그리기
  // ============================================================
  function quadLane(ctx, x1, y1, w1, o, hw, x2, y2, w2) {
    ctx.beginPath();
    ctx.moveTo(x1 + (o - hw) * w1, y1);
    ctx.lineTo(x1 + (o + hw) * w1, y1);
    ctx.lineTo(x2 + (o + hw) * w2, y2);
    ctx.lineTo(x2 + (o - hw) * w2, y2);
    ctx.closePath();
    ctx.fill();
  }

  function drawRoad(ctx, seg, n, pal) {
    const rs = seg.rs;
    const w1 = rs.w1, w2 = rs.w2, x1 = rs.sx1, x2 = rs.sx2, y1 = rs.sy1, y2 = rs.sy2;
    const even = (seg.i & 1) === 0;

    // 아스팔트
    ctx.fillStyle = even ? pal.roadA : pal.roadB;
    ctx.beginPath();
    ctx.moveTo(x1 - w1 * 0.90, y1); ctx.lineTo(x1 + w1 * 0.90, y1);
    ctx.lineTo(x2 + w2 * 0.90, y2); ctx.lineTo(x2 - w2 * 0.90, y2);
    ctx.closePath(); ctx.fill();

    // 숄더 (콘크리트 커브)
    ctx.fillStyle = pal.curb;
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(x1 + s * w1 * 0.90, y1); ctx.lineTo(x1 + s * w1 * 1.03, y1);
      ctx.lineTo(x2 + s * w2 * 1.03, y2); ctx.lineTo(x2 + s * w2 * 0.90, y2);
      ctx.closePath(); ctx.fill();
    }

    // 가장자리 실선
    ctx.fillStyle = pal.edge;
    quadLane(ctx, x1, y1, w1, -0.862, 0.016, x2, y2, w2);
    quadLane(ctx, x1, y1, w1, 0.862, 0.016, x2, y2, w2);

    // 차선 점선 (3차선) — 카메라 바로 앞 거대한 점선은 생략
    if (seg.i % 8 < 4 && n >= 3) {
      ctx.fillStyle = pal.lane;
      quadLane(ctx, x1, y1, w1, -1 / 3, 0.011, x2, y2, w2);
      quadLane(ctx, x1, y1, w1, 1 / 3, 0.011, x2, y2, w2);
    }

    // 고가 콘크리트 방음벽 + 철제 가드레일 (터널 제외)
    if (!seg.tunnel) {
      const BH = 420;
      for (let s = -1; s <= 1; s += 2) {
        const bx1 = x1 + s * w1 * 1.03, bx2 = x2 + s * w2 * 1.03;
        const ty1 = y1 - rs.s1 * BH, ty2 = y2 - rs.s2 * BH;
        ctx.fillStyle = even ? pal.wallA : pal.wallB;
        ctx.beginPath();
        ctx.moveTo(bx1, y1); ctx.lineTo(bx1, ty1); ctx.lineTo(bx2, ty2); ctx.lineTo(bx2, y2);
        ctx.closePath(); ctx.fill();
        // 상단 가드레일
        ctx.fillStyle = pal.wallTop;
        ctx.beginPath();
        ctx.moveTo(bx1, ty1); ctx.lineTo(bx1, ty1 - rs.s1 * 52); ctx.lineTo(bx2, ty2 - rs.s2 * 52); ctx.lineTo(bx2, ty2);
        ctx.closePath(); ctx.fill();
        // 하단 어두운 받침
        ctx.fillStyle = pal.wallShade;
        ctx.beginPath();
        ctx.moveTo(bx1, y1); ctx.lineTo(bx1, y1 - rs.s1 * 56); ctx.lineTo(bx2, y2 - rs.s2 * 56); ctx.lineTo(bx2, y2);
        ctx.closePath(); ctx.fill();
        // 세로 이음매
        if (seg.i % 6 === 0) {
          ctx.strokeStyle = pal.wallShade;
          ctx.lineWidth = Math.max(0.6, rs.s1 * 14);
          ctx.beginPath(); ctx.moveTo(bx1, y1); ctx.lineTo(bx1, ty1); ctx.stroke();
        }
      }
    }
  }

  // ============================================================
  // 터널 단면 (아치 벽면 · 천장 · 조명 · 반사 스트립)
  // ============================================================
  function drawTunnel(ctx, seg, n, pal, v, W) {
    const rs = seg.rs;
    const s1 = rs.s1, s2 = rs.s2, x1 = rs.sx1, x2 = rs.sx2, y1 = rs.sy1, y2 = rs.sy2;
    const even = (seg.i & 1) === 0;
    const N = PROFILE.length;

    // 터널 바닥 (벽면까지)
    ctx.fillStyle = pal.floor;
    ctx.beginPath();
    ctx.moveTo(x1 - rs.w1 * TW_R, y1); ctx.lineTo(x1 + rs.w1 * TW_R, y1);
    ctx.lineTo(x2 + rs.w2 * TW_R, y2); ctx.lineTo(x2 - rs.w2 * TW_R, y2);
    ctx.closePath(); ctx.fill();

    // 단면 스트립 (벽 + 아치)
    for (let k = 0; k < N - 1; k++) {
      const a = PROFILE[k], b = PROFILE[k + 1];
      const ax1 = x1 + s1 * a.x, ay1 = y1 - s1 * a.y;
      const bx1 = x1 + s1 * b.x, by1 = y1 - s1 * b.y;
      const ax2 = x2 + s2 * a.x, ay2 = y2 - s2 * a.y;
      const bx2 = x2 + s2 * b.x, by2 = y2 - s2 * b.y;
      if (k === 0 || k === N - 2) ctx.fillStyle = even ? pal.wallA : pal.wallB;
      else ctx.fillStyle = (k % 2 === 0) ? (even ? pal.archA : pal.archB) : (even ? pal.archB : pal.archA);
      ctx.beginPath();
      ctx.moveTo(ax1, ay1); ctx.lineTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.lineTo(ax2, ay2);
      ctx.closePath(); ctx.fill();
    }

    // 벽면 하단 안전 반사띠 (주황/백색 교차)
    ctx.fillStyle = (seg.i % 4 < 2) ? pal.bandA : pal.bandB;
    for (let s = -1; s <= 1; s += 2) {
      const wxp = s * TW;
      const nx = x1 + s1 * wxp, fx = x2 + s2 * wxp;
      ctx.beginPath();
      ctx.moveTo(nx, y1 - s1 * 110); ctx.lineTo(nx, y1 - s1 * 270);
      ctx.lineTo(fx, y2 - s2 * 270); ctx.lineTo(fx, y2 - s2 * 110);
      ctx.closePath(); ctx.fill();
    }

    // 아치 리브 (일정 간격 콘크리트 이음)
    if (seg.i % 3 === 0 && n < 120) {
      ctx.strokeStyle = pal.rib;
      ctx.lineWidth = Math.max(0.7, s1 * 22);
      ctx.beginPath();
      for (let k = 1; k <= TUN_ARCH_N + 1; k++) {
        const p = PROFILE[k];
        const px = x1 + s1 * p.x, py = y1 - s1 * p.y;
        if (k === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // 천장 LED 라인 스트립 (아치 45° / 135°)
    const sa = PROFILE[3], sb = PROFILE[7];
    for (const p of [sa, sb]) {
      const hw = 30;
      const ax1 = x1 + s1 * (p.x - hw), ay1 = y1 - s1 * p.y;
      const bx1 = x1 + s1 * (p.x + hw), by1 = y1 - s1 * p.y;
      const ax2 = x2 + s2 * (p.x - hw), ay2 = y2 - s2 * p.y;
      const bx2 = x2 + s2 * (p.x + hw), by2 = y2 - s2 * p.y;
      ctx.fillStyle = pal.strip;
      ctx.beginPath();
      ctx.moveTo(ax1, ay1); ctx.lineTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.lineTo(ax2, ay2);
      ctx.closePath(); ctx.fill();
    }

    // 나트륨 천장등 (3세그먼트 간격)
    if (seg.i % 3 === 0 && n < 140) {
      const fade = clamp(1 - n / DRAW_DIST, 0.15, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ks = [3, 5, 7];
      for (let i = 0; i < ks.length; i++) {
        const p = PROFILE[ks[i]];
        const px = x1 + s1 * p.x, py = y1 - s1 * p.y;
        const baseR = ks[i] === 5 ? 330 : 235;
        const r = Math.max(2.2, s1 * baseR);
        drawGlow(ctx, GLOW.orange, px, py, r * 2.4, 0.9 * fade);
        drawGlow(ctx, GLOW.orange, px, py, r * 0.7, 0.95);
      }
      ctx.restore();
    }

    // 진입 포털 링 (콘크리트 테두리)
    if (seg.i === game.track.tunnelStart) {
      ctx.strokeStyle = pal.wallTop;
      ctx.lineWidth = Math.max(2, s1 * 320);
      ctx.beginPath();
      for (let k = 1; k <= TUN_ARCH_N + 1; k++) {
        const p = PROFILE[k];
        const px = x1 + s1 * p.x, py = y1 - s1 * p.y;
        if (k === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // 포털 라인 라이트
      ctx.strokeStyle = pal.strip;
      ctx.lineWidth = Math.max(1, s1 * 46);
      ctx.beginPath();
      for (let k = 1; k <= TUN_ARCH_N + 1; k++) {
        const p = PROFILE[k];
        const px = x1 + s1 * p.x * 0.965, py = y1 - s1 * p.y * 0.965;
        if (k === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  // ============================================================
  // 스프라이트 · 차량 렌더
  // ============================================================
  function drawSprite(ctx, sp, rs, W, H) {
    const S = game.S;
    let obj;
    if (sp.key === 'lamp') obj = sp.left ? S.lampL : S.lampR;
    else if (sp.key === 'gantry') obj = S.gantries[sp.g];
    else return;
    if (!obj) return;
    const s = rs.s1;
    if (s <= 0) return;
    const dw = obj.worldW * s;
    const dh = dw * (obj.img.height / obj.img.width);
    const cxr = rs.sx1 + s * (sp.offset * ROAD_HALF);
    const destX = cxr - dw / 2;
    const destY = rs.sy1 - dh - s * (sp.oy || 0);
    if (destX > W + 40 || destX + dw < -40) return;
    if (destY > H + 20 || destY + dh < -20) return;
    ctx.drawImage(obj.img, destX, destY, dw, dh);
  }

  function drawTrafficCar(ctx, car, W, H) {
    const segs = game.segs;
    const i = Math.max(0, Math.min(segs.length - 2, Math.floor(car.z / SEG_LEN)));
    const a = segs[i].rs, b = segs[i + 1].rs;
    const dz = car.z - game._camZ;
    if (dz < 40) return;
    const f = (car.z - segs[i].z1) / SEG_LEN;
    const bx = a.bx1 + (a.bx2 - a.bx1) * f;
    const wy = segs[i].y1 + (segs[i].y2 - segs[i].y1) * f;
    const s = game._camHalfW * game._camDepth / dz;
    const cxr = game._halfW + s * (bx - game._camposX);
    const cyr = game._horizonY - s * (wy - game._camY);
    const obj = car.sp;
    const dw = obj.worldW * s;
    const dh = dw * (obj.img.height / obj.img.width);
    const destX = cxr + car.offset * ROAD_HALF * s - dw / 2;
    const destY = cyr - dh;
    if (destX > W + 60 || destX + dw < -60) return;
    if (destY > H + 40) return;
    ctx.drawImage(obj.img, destX, destY, dw, dh);

    // 테일램프 야간 글로우
    if (dw > 14) {
      const gx = destX + dw * 0.5, gy = destY + dh * (car.kind === 'bus' ? 0.76 : car.kind === 'truck' ? 0.79 : 0.62);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawGlow(ctx, GLOW.red, destX + dw * 0.14, gy, dw * 0.34, 0.55);
      drawGlow(ctx, GLOW.red, destX + dw * 0.86, gy, dw * 0.34, 0.55);
      if (car.kind === 'bus') drawGlow(ctx, GLOW.gold, gx, destY + dh * 0.34, dw * 0.75, 0.3);
      ctx.restore();
    }
  }

  // ============================================================
  // 배경 별 초기화
  // ============================================================
  function makeStars() {
    const out = [];
    let s = 1234567;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 80; i++) {
      out.push({ x: rnd(), y: rnd() * 0.86, r: 0.8 + rnd() * 1.5, a: 0.35 + rnd() * 0.6, ph: rnd() });
    }
    return out;
  }

  // ============================================================
  // 씬 렌더링
  // ============================================================
  function renderScene(ctx, W, H, v) {
    const S = game.S, segs = game.segs;
    const halfW = W / 2;
    const horizonY = H * HORIZON;
    const baseIdx = Math.max(0, Math.min(segs.length - 1, Math.floor(v.camZ / SEG_LEN)));
    const baseSeg = segs[baseIdx];
    const basePercent = clamp((v.camZ - baseSeg.z1) / SEG_LEN, 0, 1);
    const camBaseY = baseSeg.y1 + (baseSeg.y2 - baseSeg.y1) * basePercent;
    const camY = camBaseY + CAM_HEIGHT;
    const zoom = 1 + v.boostVis * 0.11;
    const camDepth = CAM_DEPTH / zoom;
    const camposX = v.playerX * ROAD_HALF;

    // 카메라 셰이크 + 엔진 진동
    let shx = 0, shy = 0;
    if (v.shake > 0.002) {
      shx = (Math.random() * 2 - 1) * v.shake * 10;
      shy = (Math.random() * 2 - 1) * v.shake * 8;
    }
    if (!v.demo) {
      shx += Math.sin(v.t * 57) * v.speedPct * 0.9;
      shy += Math.cos(v.t * 61) * v.speedPct * 0.6;
    }

    game._camZ = v.camZ; game._camY = camY; game._camDepth = camDepth;
    game._camposX = camposX; game._halfW = halfW; game._horizonY = horizonY;
    game._camHalfW = halfW;

    ctx.save();
    ctx.translate(shx, shy);

    drawBackground(ctx, W, H, v, S, horizonY);

    // ---------- 1차: 투영 (near → far) ----------
    let x = 0, dx = -(baseSeg.curve * basePercent);
    for (let n = 0; n < DRAW_DIST; n++) {
      const idx = baseIdx + n;
      if (idx >= segs.length) break;
      const seg = segs[idx];
      const rs = seg.rs;
      const dz1 = seg.z1 - v.camZ;
      const dz2 = seg.z2 - v.camZ;
      const s1 = dz1 > 1 ? camDepth * halfW / dz1 : 0;
      const s2 = dz2 > 1 ? camDepth * halfW / dz2 : 0;
      rs.dz1 = dz1;
      rs.bx1 = x; rs.bx2 = x + dx;
      rs.s1 = s1; rs.s2 = s2;
      rs.sx1 = halfW + s1 * (x - camposX);
      rs.sy1 = horizonY - s1 * (seg.y1 - camY);
      rs.sx2 = halfW + s2 * (x + dx - camposX);
      rs.sy2 = horizonY - s2 * (seg.y2 - camY);
      rs.w1 = s1 * ROAD_HALF; rs.w2 = s2 * ROAD_HALF;
      rs.valid = dz1 > 1 && dz2 > 1 && rs.sy2 < rs.sy1;
      x += dx;
      dx += seg.curve;
    }

    // 차량 버킷
    const buckets = game.carBuckets;
    for (let n = 0; n < DRAW_DIST; n++) { if (buckets[n]) buckets[n].length = 0; }
    for (let ci = 0; ci < game.traffic.length; ci++) {
      const c = game.traffic[ci];
      const n = Math.floor(c.z / SEG_LEN) - baseIdx;
      if (n >= 0 && n < DRAW_DIST) {
        if (!buckets[n]) buckets[n] = [];
        buckets[n].push(c);
      }
    }

    // ---------- 2차: 그리기 (far → near, 화가 알고리즘) ----------
    const lampFadeStart = 0.0;
    for (let n = DRAW_DIST - 1; n >= 0; n--) {
      const idx = baseIdx + n;
      if (idx >= segs.length) continue;
      const seg = segs[idx];
      const rs = seg.rs;
      if (!rs.valid) continue;

      const fi = Math.min(FOG_STEPS - 1, (n * FOG_STEPS / DRAW_DIST) | 0);
      const pal = seg.tunnel ? TUN_PAL[fi] : CITY_PAL[fi];

      if (seg.tunnel) drawTunnel(ctx, seg, n, pal, v, W);
      drawRoad(ctx, seg, n, pal);

      if (seg.sprites.length) {
        for (let k = 0; k < seg.sprites.length; k++) drawSprite(ctx, seg.sprites[k], rs, W, H);
      }
      const bk = buckets[n];
      if (bk) {
        for (let k = 0; k < bk.length; k++) drawTrafficCar(ctx, bk[k], W, H);
      }
    }

    // 헤드라이트 빛 웅덩이
    drawHeadlight(ctx, W, H, v);

    // 속도선
    drawSpeedLines(ctx, W, H, v);

    // 입자 (연기·스파크)
    drawParticles(ctx);

    // 플레이어 차량
    drawPlayer(ctx, W, H, v);

    ctx.restore();

    // ---------- 오버레이 (터널 색온도 · 비네트 · 부스트) ----------
    drawOverlays(ctx, W, H, v, horizonY);
  }

  function drawHeadlight(ctx, W, H, v) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const a = 0.075 + v.tunnelMix * 0.11;
    const cx = W / 2, cy = H * 0.705;
    ctx.translate(cx, cy);
    ctx.scale(1, 0.32);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.66);
    g.addColorStop(0, 'rgba(255,244,216,' + a.toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(255,230,190,' + (a * 0.42).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, W * 0.66, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSpeedLines(ctx, W, H, v) {
    const inten = Math.max(0, (v.speedPct - 0.8) / 0.22) * 0.55 + v.boostVis * 0.95;
    if (inten <= 0.03) return;
    const cx = W / 2, cy = H * HORIZON;
    const scale = W / 390;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const n = 24;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r0 = (0.36 + Math.random() * 0.5) * Math.max(W, H) * 0.52;
      const len = (36 + Math.random() * 86) * inten * scale;
      const x0 = cx + Math.cos(ang) * r0;
      const y0 = cy + Math.sin(ang) * r0 * 1.35;
      const x1 = cx + Math.cos(ang) * (r0 + len);
      const y1 = cy + Math.sin(ang) * (r0 + len) * 1.35;
      ctx.strokeStyle = v.boostKind === 2
        ? 'rgba(255,208,130,' + (0.2 * inten).toFixed(3) + ')'
        : (v.boostKind === 1 ? 'rgba(150,232,255,' + (0.24 * inten).toFixed(3) + ')' : 'rgba(215,238,255,' + (0.16 * inten).toFixed(3) + ')');
      ctx.lineWidth = 1 + Math.random() * 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlayer(ctx, W, H, v) {
    const p = game.S.player;
    const carW = clamp(W * 0.30, 98, 140);
    const carH = carW * (p.img.height / p.img.width);
    const cx = W / 2 + v.steer * W * 0.032;
    const bounce = Math.sin(v.t * 23) * v.speedPct * 1.5 + Math.sin(v.t * 39 + 1) * v.speedPct * 0.7;
    const baseY = H * 0.795 + bounce;

    // 그림자
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#01030a';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - carH * 0.07, carW * 0.54, carH * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 부스트 오라
    if (v.boostVis > 0.03 && !v.demo) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tex = v.boostKind === 2 ? GLOW.gold : GLOW.cyan;
      drawGlow(ctx, tex, cx, baseY - carH * 0.55, carW * 1.25, 0.5 * v.boostVis);
      ctx.restore();
    }

    // 차체
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.rotate(v.steer * 0.055 + Math.sin(v.t * 19) * v.speedPct * 0.004);
    ctx.transform(1, 0, -v.steer * 0.05, 1, 0, 0);
    ctx.drawImage(p.img, -carW / 2, -carH, carW, carH);
    ctx.restore();

    // 브레이크등 글로우
    const bright = v.braking || v.demo === 'brake';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lampY = baseY - carH * (1 - 73 / 140);
    const lx1 = cx + (40 / 240 - 0.5) * carW, lx2 = cx + (200 / 240 - 0.5) * carW;
    drawGlow(ctx, GLOW.red, lx1, lampY, carW * (bright ? 0.46 : 0.24), bright ? 0.95 : 0.45);
    drawGlow(ctx, GLOW.red, lx2, lampY, carW * (bright ? 0.46 : 0.24), bright ? 0.95 : 0.45);
    ctx.restore();

    // 니트로 불꽃 2줄
    if (!v.demo && v.boostVis > 0.04) {
      const kind = v.boostKind;
      const exs = [86, 154];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const fx = cx + (exs[i] / 240 - 0.5) * carW;
        const fy = baseY - carH * (1 - 115 / 140);
        const flick = 0.72 + Math.random() * 0.55;
        const len = carH * (0.3 + 0.46 * v.boostVis) * flick * (kind === 2 ? 1.3 : 1);
        const wid = carW * (kind === 2 ? 0.11 : 0.095);
        const g = ctx.createLinearGradient(0, fy - 2, 0, fy + len);
        if (kind === 2) {
          g.addColorStop(0, 'rgba(255,252,225,0.98)');
          g.addColorStop(0.28, 'rgba(255,205,90,0.92)');
          g.addColorStop(0.62, 'rgba(255,120,26,0.6)');
          g.addColorStop(1, 'rgba(255,70,10,0)');
        } else {
          g.addColorStop(0, 'rgba(235,252,255,0.98)');
          g.addColorStop(0.28, 'rgba(110,220,255,0.92)');
          g.addColorStop(0.62, 'rgba(40,120,255,0.6)');
          g.addColorStop(1, 'rgba(30,80,255,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(fx - wid, fy - 2);
        ctx.quadraticCurveTo(fx - wid * 1.5, fy + len * 0.55, fx, fy + len);
        ctx.quadraticCurveTo(fx + wid * 1.5, fy + len * 0.55, fx + wid, fy - 2);
        ctx.closePath();
        ctx.fill();
        drawGlow(ctx, kind === 2 ? GLOW.gold : GLOW.cyan, fx, fy + 2, carW * 0.3, 0.75 * v.boostVis);
      }
      ctx.restore();
    }
  }

  function drawOverlays(ctx, W, H, v, horizonY) {
    // 터널 색온도 (따뜻하고 어둡게)
    const tm = v.tunnelMix;
    if (tm > 0.01) {
      ctx.fillStyle = 'rgba(255,120,40,' + (0.055 * tm).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      const rg = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.18, W / 2, H * 0.52, H * 0.7);
      rg.addColorStop(0, 'rgba(10,4,0,0)');
      rg.addColorStop(1, 'rgba(8,3,0,' + (0.62 * tm).toFixed(3) + ')');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    // 기본 비네트
    const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.48, H * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // 니트로 / 충돌 색 테두리
    if (v.boostVis > 0.03) {
      const col = v.boostKind === 2 ? '255,150,50' : '60,190,255';
      const eg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.24, W / 2, H * 0.5, H * 0.72);
      eg.addColorStop(0, 'rgba(' + col + ',0)');
      eg.addColorStop(1, 'rgba(' + col + ',' + (0.26 * v.boostVis).toFixed(3) + ')');
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W, H);
    }
    if (v.hitFlash > 0.02) {
      const eg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.2, W / 2, H * 0.5, H * 0.72);
      eg.addColorStop(0, 'rgba(255,40,60,0)');
      eg.addColorStop(1, 'rgba(255,40,60,' + (0.5 * v.hitFlash).toFixed(3) + ')');
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ============================================================
  // 입자
  // ============================================================
  function addParticle(p) {
    if (game.particles.length < 130) game.particles.push(p);
  }
  function updateParticles(dt) {
    const ps = game.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) { ps.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'spark') { p.vy += 1100 * dt; p.vx *= (1 - dt * 1.4); }
      else { p.size += dt * 46; p.vy -= 26 * dt; p.vx *= (1 - dt * 0.8); }
    }
  }
  function drawParticles(ctx) {
    const ps = game.particles;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const a = clamp(p.life / p.max, 0, 1);
      if (p.type === 'spark') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,' + (170 + (p.tone || 0)) + ',80,' + (a * 0.95).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(190,200,220,' + (a * 0.22).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function spawnSmoke() {
    const W = game.viewW, H = game.viewH;
    const side = Math.random() < 0.5 ? -1 : 1;
    addParticle({
      type: 'smoke', x: W / 2 + side * W * 0.11 + (Math.random() - 0.5) * 8,
      y: H * 0.795 - 8 + Math.random() * 6,
      vx: -game.steer * 90 + (Math.random() - 0.5) * 40,
      vy: -18 - Math.random() * 26,
      life: 0.55 + Math.random() * 0.25, max: 0.8, size: 8 + Math.random() * 8,
    });
  }
  function spawnSparks(n, x, y, dirX, tone) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 120 + Math.random() * 320;
      addParticle({
        type: 'spark', x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * sp + dirX * 140, vy: Math.sin(ang) * sp - 120,
        life: 0.25 + Math.random() * 0.3, max: 0.55, size: 1.4 + Math.random() * 2, tone: tone || 0,
      });
    }
  }

  // ============================================================
  // 사운드
  // ============================================================
  function syncAudio() {
    const g = game;
    if (!g.audio) return;
    const gRatio = Math.min(0.999, g.speed / (MAX_SPEED * 1.32));
    const gear = Math.floor(gRatio * 6) + 1;
    const rpm = 0.18 + ((gRatio * 6) % 1) * 0.82;
    g.gear = gear; g.rpm = rpm;
    g.audio.update({
      rpm, gear,
      speedPct: Math.min(1.1, g.speed / MAX_SPEED),
      tunnel: g.tunnelMix,
      boost: g.boostVis,
      load: (g.mode === 'countdown') ? 0.35 : (g.braking ? 0 : 1),
    });
    if (g.mode === 'countdown') {
      // 공회전 리브
      g.audio.update({ rpm: 0.45 + 0.4 * Math.abs(Math.sin(g.now * 6)), gear: 1, speedPct: 0.05, tunnel: 0, boost: 0, load: 0.3 });
    }
  }

  // ============================================================
  // HUD
  // ============================================================
  const hudCache = {};
  function setText(key, el, val) {
    if (hudCache[key] !== val) { hudCache[key] = val; el.textContent = val; }
  }
  function updateHud() {
    const g = game;
    const kmh = Math.round(g.speed / MAX_SPEED * KMH_MAX);
    setText('spd', dom.hudSpeed, String(kmh));
    const gRatio = Math.min(0.999, g.speed / (MAX_SPEED * 1.32));
    setText('gear', dom.hudGear, String(Math.floor(gRatio * 6) + 1));

    const t = Math.max(0, g.timeLeft);
    const tt = (t >= 100 ? t.toFixed(0) : t.toFixed(1));
    setText('time', dom.hudTime, tt);
    const warn = t <= 10 && g.mode === 'racing';
    if (hudCache.warn !== warn) { hudCache.warn = warn; dom.timeCell.classList.toggle('warn', warn); }

    setText('score', dom.hudScore, fmtNum(g.score));
    setText('ot', dom.hudOvertakes, '추월 ' + g.overtakes);
    setText('nm', dom.hudNear, '니어 ' + g.nearMisses);

    // 진행률
    const pct = clamp(g.camZ / g.track.finishZ * 100, 0, 100);
    const pctS = pct.toFixed(1) + '%';
    if (hudCache.pct !== pctS) {
      hudCache.pct = pctS;
      dom.progressFill.style.width = pctS;
    }

    // 니트로
    const nv = Math.round(g.nitro);
    const nvS = nv + '%';
    if (hudCache.nv !== nvS) {
      hudCache.nv = nvS;
      dom.nitroFill.style.width = clamp(nv, 0, 100) + '%';
      dom.nitroVal.textContent = nvS;
    }
    const state = g.nitro >= 100 ? 2 : (g.nitro >= 30 ? 1 : 0);
    if (hudCache.nState !== state) {
      hudCache.nState = state;
      dom.nitroBar.classList.toggle('full', state === 2);
      dom.btnNitro.classList.toggle('maxready', state === 2);
      dom.btnNitro.classList.toggle('ready', state === 1);
      dom.btnNitro.classList.toggle('empty', state === 0);
      dom.nitroBtnSub.textContent = state === 2 ? 'MAX!' : '30%';
    }

    // 태그
    const boostOn = g.boost > 0 && g.mode === 'racing';
    const slipOn = g.slipstream > 0 && g.mode === 'racing' && !boostOn;
    if (hudCache.slip !== slipOn) { hudCache.slip = slipOn; dom.boostTag.classList.toggle('hidden', !slipOn); }
    if (hudCache.boost !== boostOn) { hudCache.boost = boostOn; dom.nitroTag.classList.toggle('hidden', !boostOn); }
  }

  function updateStageHud() {
    const g = game;
    const st = g.track.stages[g.stage - 1];
    setText('stageName', dom.stageName, g.stage + ' · ' + st.name);
    setText('stageCount', dom.stageCount, 'STAGE ' + g.stage + ' / 3');
  }

  let msgTimer = null;
  function showMsg(text, cls, ms, size) {
    if (!dom.centerMsg) return;
    dom.centerMsg.textContent = text;
    dom.centerMsg.className = 'center-msg show' + (cls ? ' ' + cls : '') + (size ? ' ' + size : '');
    if (msgTimer) clearTimeout(msgTimer);
    msgTimer = setTimeout(() => { dom.centerMsg.classList.remove('show'); }, ms || 1200);
  }

  // ============================================================
  // 입력
  // ============================================================
  const input = { left: false, right: false, brake: false, gas: false };
  const keyState = { left: false, right: false, brake: false, gas: false };
  function bindHold(el, key) {
    if (!el) return;
    const down = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      input[key] = true;
      el.classList.add('pressed');
      try { if (e && e.pointerId !== undefined && el.setPointerCapture) el.setPointerCapture(e.pointerId); } catch (_) {}
      onFirstGesture();
    };
    const up = () => { input[key] = false; el.classList.remove('pressed'); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function onFirstGesture() {
    const g = game;
    if (g.audio) {
      g.audio.init();
      g.audio.resume();
      g.audio.setMuted(g.muted);
    }
  }

  // ============================================================
  // 저장 어댑터 (1인 로컬 저장 — 파비 오락실 정적판)
  // ============================================================
  // 서버 없이 이 브라우저의 localStorage 에만 저장한다.
  // 전용 키 toru_turbo_highway_v1_{best,meta,prefs,backup} 만 읽고 쓰며,
  // 어떤 데이터도 외부로 보내지 않는다 (fetch 0건).
  // 저장 공간 부족(QuotaExceededError)·시크릿 모드 차단에도 게임은 멈추지 않고
  // 메모리 폴백으로 이어서 플레이하며, 배지·토스트로 알려 준다.
  const API = {
    mode: 'local',
    KEY: 'toru_turbo_highway_v1_best',         // 최고 기록 + 최근 5판
    META_KEY: 'toru_turbo_highway_v1_meta',    // 마지막 저장 시각·요약
    PREF_KEY: 'toru_turbo_highway_v1_prefs',   // 음소거·자동 가속 설정
    BACKUP_KEY: 'toru_turbo_highway_v1_backup',// 직전 정상 기록 (손상 시 안전 복구)
    PROBE_KEY: 'toru_turbo_highway_v1_probe',  // 쓰기 가능 여부 확인용(즉시 삭제)
    RECENT_MAX: 5,
    storageOk: true,
    storageError: '',      // '' | 'quota' | 'blocked' | 'encode'
    lastSavedAt: 0,
    lastSaveOk: true,
    recovered: false,
    corrupted: false,
    memoryBest: null,      // localStorage 가 막혔을 때의 세션 내 폴백
    memoryMeta: null,
    memoryPrefs: null,
    onStatusChange: null,  // function(ok, savedAt, meta, err)

    empty() {
      return { bestScore: 0, bestSpeed: 0, bestOvertakes: 0, bestNear: 0, bestTimeMs: 0, bestStage: 0, finished: false, runs: 0, recent: [] };
    },
    _int(v, lo, hi) {
      const n = Number(v);
      if (!Number.isFinite(n)) return 0;
      return Math.max(lo, Math.min(hi, Math.floor(n)));
    },
    sanitizeRun(run) {
      const r = (run && typeof run === 'object') ? run : {};
      return {
        score: this._int(r.score, 0, 999999999),
        topSpeed: this._int(r.topSpeed, 0, 999),
        overtakes: this._int(r.overtakes, 0, 99999),
        nearMisses: this._int(r.nearMisses, 0, 99999),
        timeMs: this._int(r.timeMs, 0, 86400000),
        stage: this._int(r.stage, 0, 3),
        finished: !!r.finished,
      };
    },
    sanitizeRecord(o) {
      const rec = this.empty();
      if (!o || typeof o !== 'object') return rec;
      rec.bestScore = this._int(o.bestScore, 0, 999999999);
      rec.bestSpeed = this._int(o.bestSpeed, 0, 999);
      rec.bestOvertakes = this._int(o.bestOvertakes, 0, 99999);
      rec.bestNear = this._int(o.bestNear, 0, 99999);
      rec.bestTimeMs = this._int(o.bestTimeMs, 0, 86400000);
      rec.bestStage = this._int(o.bestStage, 0, 3);
      rec.finished = !!o.finished;
      rec.runs = this._int(o.runs, 0, 9999999);
      if (Array.isArray(o.recent)) {
        rec.recent = o.recent.slice(0, this.RECENT_MAX).map((r) => {
          const clean = this.sanitizeRun(r);
          clean.at = this._int(r && r.at, 0, 9000000000000);
          if (!clean.finished) clean.timeMs = 0;
          return clean;
        }).filter((r) => r.score > 0 || r.finished || r.at > 0);
      }
      return rec;
    },
    _get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    _set(k, v) {
      try { localStorage.setItem(k, v); return ''; }
      catch (e) {
        const name = (e && e.name) || '';
        const code = e && e.code;
        const quota = name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014;
        return quota ? 'quota' : 'blocked';
      }
    },
    _del(k) { try { localStorage.removeItem(k); return true; } catch (e) { return false; } },
    _parse(raw) {
      if (!raw || typeof raw !== 'string') return null;
      try {
        const o = JSON.parse(raw);
        if (o && typeof o === 'object' && !Array.isArray(o)) return this.sanitizeRecord(o);
      } catch (e) {}
      return null;
    },

    detect() {
      let err = this._set(this.PROBE_KEY, '1');
      if (!err) {
        if (this._get(this.PROBE_KEY) !== '1') err = 'blocked';
        this._del(this.PROBE_KEY);
      }
      this.storageOk = !err;
      this.storageError = err || '';
      this.mode = 'local';
      return this.mode;
    },

    readBest() {
      if (this.memoryBest) return this.sanitizeRecord(this.memoryBest);
      const rec = this._parse(this._get(this.KEY));
      if (rec) return rec;
      return this._parse(this._get(this.BACKUP_KEY)) || null;
    },
    getMeta() {
      if (this.memoryMeta) return this.memoryMeta;
      const raw = this._get(this.META_KEY);
      if (!raw) return null;
      try { const m = JSON.parse(raw); return (m && typeof m === 'object') ? m : null; } catch (e) { return null; }
    },
    loadPrefs() {
      let p = this.memoryPrefs;
      if (!p) {
        const raw = this._get(this.PREF_KEY);
        if (raw) { try { const o = JSON.parse(raw); if (o && typeof o === 'object') p = o; } catch (e) {} }
      }
      return { muted: !!(p && p.muted), autoAccel: !(p && p.autoAccel === false) };
    },

    async getScore() {
      const raw = this._get(this.KEY);
      const rec = this._parse(raw);
      if (rec) {
        const m = this.getMeta();
        this.lastSavedAt = (m && this._int(m.savedAt, 0, 9000000000000)) || 0;
        this.lastSaveOk = true;
        return rec;
      }
      if (raw !== null && raw !== undefined) {
        // 메인 기록이 손상 → 직전 정상 백업으로 안전 복구
        this.corrupted = true;
        const bak = this._parse(this._get(this.BACKUP_KEY));
        if (bak) {
          this.recovered = true;
          const err = this._set(this.KEY, JSON.stringify(bak));
          if (!err) { this.storageOk = true; this.storageError = ''; }
          return bak;
        }
      }
      if (this.memoryBest) return this.sanitizeRecord(this.memoryBest);
      return this.empty();
    },

    _fail(err, now, meta) {
      this.storageOk = false;
      this.storageError = err;
      this.lastSaveOk = false;
      if (typeof this.onStatusChange === 'function') this.onStatusChange(false, now, meta, err);
    },

    async postScore(run) {
      const clean = this.sanitizeRun(run);
      const now = Date.now();
      const base = this.memoryBest ? this.sanitizeRecord(this.memoryBest)
        : (this._parse(this._get(this.KEY)) || this._parse(this._get(this.BACKUP_KEY)) || this.empty());
      const rec = this.sanitizeRecord(base);
      rec.runs += 1;
      rec.bestScore = Math.max(rec.bestScore, clean.score);
      rec.bestSpeed = Math.max(rec.bestSpeed, clean.topSpeed);
      rec.bestOvertakes = Math.max(rec.bestOvertakes, clean.overtakes);
      rec.bestNear = Math.max(rec.bestNear, clean.nearMisses);
      rec.bestStage = Math.max(rec.bestStage, clean.stage);
      if (clean.finished) {
        rec.finished = true;
        if (!rec.bestTimeMs || (clean.timeMs > 0 && clean.timeMs < rec.bestTimeMs)) rec.bestTimeMs = clean.timeMs;
      }
      rec.recent = [{
        score: clean.score, topSpeed: clean.topSpeed, overtakes: clean.overtakes, nearMisses: clean.nearMisses,
        timeMs: clean.finished ? clean.timeMs : 0, stage: clean.stage, finished: clean.finished, at: now,
      }].concat(rec.recent || []).slice(0, this.RECENT_MAX);
      const meta = { savedAt: now, bestScore: rec.bestScore, runs: rec.runs, lastScore: clean.score, bytes: 0 };
      let json;
      try { json = JSON.stringify(rec); meta.bytes = json.length; } catch (e) { json = null; }
      this.memoryBest = rec;
      this.memoryMeta = meta;
      if (!json) { this._fail('encode', now, meta); return rec; }

      const prevRaw = this._get(this.KEY);
      let err = this._set(this.KEY, json);
      if (err === 'quota') {
        // 공간 확보: 직전 백업을 비우고 한 번 더 시도한다 (게임은 계속 진행).
        this._del(this.BACKUP_KEY);
        err = this._set(this.KEY, json);
      }
      if (!err) {
        if (prevRaw && prevRaw !== json && this._parse(prevRaw)) this._set(this.BACKUP_KEY, prevRaw);
        const e2 = this._set(this.META_KEY, JSON.stringify(meta));
        if (e2) err = e2;
      }
      if (err) { this._fail(err, now, meta); return rec; }
      this.storageOk = true;
      this.storageError = '';
      this.lastSaveOk = true;
      this.lastSavedAt = now;
      if (typeof this.onStatusChange === 'function') this.onStatusChange(true, now, meta, '');
      return rec;
    },

    savePrefs(prefs) {
      const clean = { muted: !!(prefs && prefs.muted), autoAccel: !(prefs && prefs.autoAccel === false) };
      this.memoryPrefs = clean;
      let s;
      try { s = JSON.stringify(clean); } catch (e) { return false; }
      const err = this._set(this.PREF_KEY, s);
      if (err) { this._fail(err, this.lastSavedAt || Date.now(), this.getMeta()); return false; }
      if (!this.storageOk || !this.lastSaveOk) {
        this.storageOk = true; this.storageError = ''; this.lastSaveOk = true;
        if (typeof this.onStatusChange === 'function') this.onStatusChange(true, this.lastSavedAt, this.getMeta(), '');
      }
      return true;
    },

    resetAll() {
      this._del(this.KEY);
      this._del(this.META_KEY);
      this._del(this.PREF_KEY);
      this._del(this.BACKUP_KEY);
      this.memoryBest = null;
      this.memoryMeta = null;
      this.memoryPrefs = null;
      this.lastSavedAt = 0;
      this.lastSaveOk = true;
      this.recovered = false;
      this.corrupted = false;
      if (typeof this.onStatusChange === 'function') this.onStatusChange(true, 0, null, '');
      return true;
    },

    /* 1인 플레이: 접속자·서버 기능은 사용하지 않는다 (네트워크 요청 0) */
    presencePost() { return Promise.resolve(null); },
    presenceGet() { return Promise.resolve(null); },
  };
  let cachedBest = null;

  // ============================================================
  // 게임 흐름
  // ============================================================
  function resetRun() {
    const g = game;
    g.camZ = 0; g.playerX = 0; g.speed = 0; g.steer = 0; g.braking = false;
    g.bgScroll = 0; g.tunnelMix = 0; g.shake = 0; g.hitFlash = 0;
    g.boost = 0; g.boostKind = 0; g.boostVis = 0; g.nitro = 12;
    g.slipstream = 0;
    g.stage = 1; g.timeLeft = g.track.startTime; g.score = 0; g.overtakes = 0; g.nearMisses = 0;
    g.topSpeed = 0; g.elapsed = 0; g.finished = false; g.finishMs = 0;
    g.resultDelay = 0; g.resultOpen = false; g.resultSaved = false;
    g.collisionCool = 0; g.scrapeCool = 0;
    g.particles.length = 0;
    g.steer = 0;
    seedTraffic();
    updateStageHud();
    hudCache.pct = null; hudCache.spd = null; hudCache.time = null; hudCache.score = null;
    hudCache.ot = null; hudCache.nm = null; hudCache.gear = null; hudCache.nv = null;
    hudCache.nState = null; hudCache.warn = null; hudCache.slip = null; hudCache.boost = null;
    dom.progressFill.style.width = '0%';
    dom.timeCell.classList.remove('warn');
    dom.boostTag.classList.add('hidden');
    dom.nitroTag.classList.add('hidden');
  }

  function pickCarSprite() {
    const r = Math.random();
    const cars = game.S.cars;
    if (r < 0.24) return cars[0];
    if (r < 0.44) return cars[1];
    if (r < 0.68) return cars[2];
    if (r < 0.84) return cars[3];
    return cars[4];
  }
  function speedFactor(kind) {
    return kind === 'sedan' ? 0.5 : kind === 'suv' ? 0.46 : kind === 'bus' ? 0.36 : 0.32;
  }
  function respawnCar(c) {
    const g = game;
    const totalZ = g.track.totalZ;
    let z = g.camZ + 46000 + Math.random() * 32000;
    if (z > totalZ - 900) {
      const lo = g.camZ + 7000, hi = totalZ - 900;
      z = hi > lo ? lo + Math.random() * (hi - lo) : lo;
    }
    const lane = LANES_X[Math.floor(Math.random() * LANES_X.length)];
    c.lane = lane; c.offset = lane; c.z = z;
    c.passed = false; c.collided = false;
    const sp = pickCarSprite();
    c.sp = sp; c.kind = sp.kind;
    c.speed = MAX_SPEED * speedFactor(sp.kind) * (0.93 + Math.random() * 0.14);
  }
  function seedTraffic() {
    const g = game;
    g.traffic.length = 0;
    const N = 16;
    for (let i = 0; i < N; i++) {
      const sp = pickCarSprite();
      const lane = LANES_X[i % LANES_X.length];
      const z = Math.min(g.track.totalZ - 900, g.camZ + 5200 + (i / N) * 64000 + Math.random() * 2200);
      g.traffic.push({
        sp, kind: sp.kind, lane, offset: lane, z,
        speed: MAX_SPEED * speedFactor(sp.kind) * (0.93 + Math.random() * 0.14),
        passed: false, collided: false, phase: Math.random() * 6.28,
      });
    }
  }
  function updateTraffic(dt) {
    const g = game;
    for (let i = 0; i < g.traffic.length; i++) {
      const c = g.traffic[i];
      c.z += c.speed * dt;
      c.offset = c.lane + Math.sin(g.now * 0.7 + c.phase) * 0.03;
      if (c.z < g.camZ - 2600 || c.z > g.camZ + 86000) respawnCar(c);
    }
  }

  function wallHit(dir, dt) {
    const g = game;
    const W = g.viewW, H = g.viewH;
    if (g.collisionCool <= 0) {
      g.collisionCool = 0.35;
      g.speed *= 0.8;
      g.shake = Math.max(g.shake, 0.55);
      g.hitFlash = 0.7;
      if (g.audio) g.audio.crash();
    }
    // 벽 마찰
    g.speed = Math.min(g.speed, MAX_SPEED * 0.82);
    g.speed -= MAX_SPEED * 0.25 * dt;
    if (g.speed < 0) g.speed = 0;
    if (Math.random() < dt * 46) {
      spawnSparks(3, W / 2 + dir * W * 0.2, H * 0.775 + Math.random() * 20, -dir * 1.4, 20);
      if (g.scrapeCool <= 0) { g.scrapeCool = 0.24; if (g.audio) g.audio.scrape(); }
    }
  }

  function tryNitro() {
    const g = game;
    if (g.mode !== 'racing') return;
    if (g.boost > 0) return;
    if (g.nitro >= 100) {
      g.nitro = 0;
      g.boost = 5.6; g.boostKind = 2;
      g.shake = Math.max(g.shake, 0.55);
      showMsg('MAX NITRO!!', 'warm', 1100);
      if (g.audio) g.audio.nitro(true);
    } else if (g.nitro >= 30) {
      g.nitro -= 30;
      g.boost = 3.5; g.boostKind = 1;
      g.shake = Math.max(g.shake, 0.4);
      showMsg('NITRO BOOST!', '', 800, 'small');
      if (g.audio) g.audio.nitro(false);
    } else {
      showMsg('NITRO 30% 필요', '', 700, 'small');
      if (g.audio) g.audio.countBeep(false);
    }
  }

  function onCheckpoint(n) {
    const g = game;
    const bonus = g.track.cpBonus[n - 1];
    g.timeLeft += bonus;
    g.score += 2000;
    g.stage = n + 1;
    updateStageHud();
    showMsg('CHECKPOINT ' + n + '\n+' + bonus + '초', 'warm', 1700);
    if (g.audio) g.audio.checkpoint();
    if (n === 1) {
      setTimeout(() => { if (game.mode === 'racing' && game.stage === 2) showMsg('강변 터널 진입', 'warm', 1200, 'small'); }, 1800);
    } else {
      setTimeout(() => { if (game.mode === 'racing' && game.stage === 3) showMsg('고가 분기점', '', 1200, 'small'); }, 1800);
    }
  }

  function onFinish() {
    const g = game;
    g.mode = 'finished';
    g.finished = true;
    g.finishMs = Math.round(g.elapsed * 1000);
    g.score += Math.floor(g.timeLeft * 120) + 3000;
    g.resultDelay = 1.15;
    if (g.audio) { g.audio.finish(); g.audio.setRunning(false); }
    showMsg('FINISH!', 'green', 1400);
  }
  function onTimeUp() {
    const g = game;
    g.mode = 'timeup';
    g.resultDelay = 1.0;
    if (g.audio) { g.audio.timeUp(); g.audio.setRunning(false); }
    showMsg('TIME UP', 'warm', 1300);
  }

  function submitRun(finished) {
    const run = {
      score: Math.round(game.score),
      topSpeed: Math.round(game.topSpeed / MAX_SPEED * KMH_MAX),
      overtakes: game.overtakes,
      nearMisses: game.nearMisses,
      timeMs: finished ? game.finishMs : 0,
      stage: game.stage,
      finished: !!finished,
    };
    const prevBest = cachedBest ? cachedBest.bestScore : 0;
    dom.resBest.textContent = '기록 저장 중…';
    API.postScore(run).then((rec) => {
      if (!rec) {
        dom.resBest.textContent = '기록을 저장하지 못했어요';
        return;
      }
      cachedBest = rec;
      renderTitleBest(rec);
      if (finished && run.score > prevBest) {
        dom.resBest.innerHTML = '🏆 신기록! 개인 최고 <b>' + fmtNum(rec.bestScore) + '</b>점 · 최고 속도 <b>' + rec.bestSpeed + '</b> km/h';
      } else {
        dom.resBest.innerHTML = '개인 최고 <b>' + fmtNum(rec.bestScore) + '</b>점 · 최고 속도 <b>' + rec.bestSpeed + '</b> km/h · 최다 추월 <b>' + rec.bestOvertakes + '</b>';
      }
      if (!API.lastSaveOk) {
        dom.resBest.textContent += ' · ⚠ 저장 차단 — 이번 플레이만 유지';
      }
    });
  }

  function openResult(finished) {
    const g = game;
    g.resultOpen = true;
    g.mode = 'result';
    dom.resultTitle.textContent = finished ? 'FINISH!' : 'TIME UP';
    dom.resultTitle.classList.toggle('fail', !finished);
    dom.resultSub.textContent = finished
      ? '도심 고가 → 강변 터널 → 고가 분기점 완주'
      : '스테이지 ' + g.stage + ' · ' + STAGE_NAMES[g.stage - 1] + '에서 시간 초과';
    dom.resScore.textContent = fmtNum(g.score);
    dom.resSpeed.textContent = Math.round(g.topSpeed / MAX_SPEED * KMH_MAX) + ' km/h';
    dom.resOvertakes.textContent = String(g.overtakes);
    dom.resNear.textContent = String(g.nearMisses);
    dom.resTime.textContent = finished ? (g.finishMs / 1000).toFixed(1) + '초' : '스테이지 ' + g.stage;
    dom.resultScreen.classList.remove('hidden');
    dom.controls.classList.add('locked');
    submitRun(finished);
  }

  function renderTitleBest(rec) {
    if (!dom.titleBest) return;
    if (rec && rec.runs > 0) {
      dom.titleBest.innerHTML = '최고 <b>' + fmtNum(rec.bestScore || 0) + '</b>점<span class="sep">·</span>최고 속도 <b>' + (rec.bestSpeed || 0) + '</b> km/h<span class="sep">·</span>추월 <b>' + (rec.bestOvertakes || 0) + '</b>';
    } else {
      dom.titleBest.textContent = '아직 기록이 없어요 · 첫 질주를 마치면 자동 저장돼요';
    }
  }

  function showScreen(which) {
    if (which === 'game') {
      dom.titleScreen.classList.add('hidden');
      dom.gameScreen.classList.remove('hidden');
    } else {
      dom.gameScreen.classList.add('hidden');
      dom.titleScreen.classList.remove('hidden');
    }
  }

  function startRace() {
    onFirstGesture();
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    const g = game;
    dom.resultScreen.classList.add('hidden');
    dom.controls.classList.add('locked');
    input.left = input.right = input.brake = input.gas = false;
    keyState.left = keyState.right = keyState.brake = keyState.gas = false;
    resetRun();
    g.mode = 'countdown';
    g.countdown = 3.55;
    g.countShown = -1;
    g.goTimer = 0;
    showScreen('game');
    dom.countOverlay.classList.remove('hidden', 'go');
    dom.countText.textContent = '3';
    g.countShown = 3;
    if (g.audio) { g.audio.setRunning(true); g.audio.countBeep(false); }
  }

  function backToTitle() {
    const g = game;
    g.mode = 'title';
    g.resultOpen = false;
    dom.resultScreen.classList.add('hidden');
    dom.countOverlay.classList.add('hidden');
    if (g.audio) g.audio.setRunning(false);
    showScreen('title');
    updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
    g.camZ = g.camZ > g.track.finishZ - 5000 ? 0 : g.camZ;
    seedTrafficDemo();
    if (g.audio) g.audio.update({ rpm: 0, gear: 1, speedPct: 0, tunnel: g.tunnelMix, boost: 0, load: 0 });
  }

  function seedTrafficDemo() {
    // 데모도 같은 트래픽 배열 사용
    seedTraffic();
  }

  // ============================================================
  // 업데이트
  // ============================================================
  function updateTitle(dt) {
    const g = game;
    g.now += dt;
    g.speed = MAX_SPEED * 0.58;
    g.camZ += g.speed * dt;
    if (g.camZ > g.track.finishZ - 2500) { g.camZ = 0; seedTraffic(); }
    const seg = g.segs[Math.min(g.segs.length - 1, Math.floor(g.camZ / SEG_LEN))];
    const want = 0.24 * Math.sin(g.camZ * 0.00042) + 0.1 * Math.sin(g.camZ * 0.00105);
    g.steer = clamp((want - g.playerX) * 3.2, -1, 1);
    g.playerX += g.steer * dt * 0.45;
    g.playerX -= dt * 1.2 * seg.curve * CENTRIFUGAL * 1.3;
    g.playerX = clamp(g.playerX, -0.8, 0.8);
    g.bgScroll += seg.curve * g.speed * dt * 0.0028;
    const tm = tunnelMixAt(g.camZ);
    g.tunnelMix += (tm - g.tunnelMix) * Math.min(1, dt * 4);
    g.boostVis = 0; g.boostKind = 0; g.shake = 0; g.hitFlash = 0; g.slipstream = 0; g.braking = false;
    g.speedPct = 0.58;
    updateTraffic(dt);
    updateParticles(dt);
    // 데모는 가끔 터널에서 점수에 맞춰 연기 없음
  }

  function updateCountdown(dt) {
    const g = game;
    g.now += dt;
    g.countdown -= dt;
    const v = g.countdown;
    if (v > 2.55 && g.countShown !== 3) { g.countShown = 3; dom.countText.textContent = '3'; if (g.audio) g.audio.countBeep(false); }
    else if (v <= 2.55 && v > 1.55 && g.countShown !== 2) { g.countShown = 2; dom.countText.textContent = '2'; if (g.audio) g.audio.countBeep(false); restyleCount(); }
    else if (v <= 1.55 && v > 0.55 && g.countShown !== 1) { g.countShown = 1; dom.countText.textContent = '1'; if (g.audio) g.audio.countBeep(false); restyleCount(); }
    else if (v <= 0.55 && v > 0 && g.countShown !== 0) {
      g.countShown = 0; dom.countText.textContent = 'GO!';
      dom.countOverlay.classList.add('go');
      if (g.audio) g.audio.countBeep(true);
      restyleCount();
    }
    if (v <= 0) {
      g.mode = 'racing';
      g.goFlash = 0.55;
      dom.controls.classList.remove('locked');
      g.elapsed = 0;
    }
    const tm = tunnelMixAt(g.camZ);
    g.tunnelMix += (tm - g.tunnelMix) * Math.min(1, dt * 4);
    updateParticles(dt);
    updateHud();
    syncAudio();
  }
  function restyleCount() {
    const sp = dom.countText;
    sp.style.animation = 'none';
    void sp.offsetWidth;
    sp.style.animation = '';
  }

  function tunnelMixAt(z) {
    const t = game.track;
    const i = z / SEG_LEN;
    if (i < t.tunnelStart) return 0;
    if (i <= t.tunnelEnd) return Math.min(1, (i - t.tunnelStart + 0.4) / 13);
    return Math.max(0, 1 - (i - t.tunnelEnd) / 9);
  }

  function updateRacing(dt) {
    const g = game;
    g.now += dt;
    g.elapsed += dt;
    const segIdx = Math.min(g.segs.length - 1, Math.floor(g.camZ / SEG_LEN));
    const seg = g.segs[segIdx];
    const speedPct = g.speed / MAX_SPEED;
    g.speedPct = speedPct;

    // 조향 입력
    const sL = input.left || keyState.left;
    const sR = input.right || keyState.right;
    const steerTarget = (sR ? 1 : 0) - (sL ? 1 : 0);
    g.steer += (steerTarget - g.steer) * Math.min(1, dt * 10);
    if (Math.abs(g.steer) < 0.004) g.steer = 0;

    // 부스트
    if (g.boost > 0) {
      g.boost -= dt;
      if (g.boost <= 0) { g.boost = 0; g.boostKind = 0; }
    }
    g.boostVis += ((g.boost > 0 ? 1 : 0) - g.boostVis) * Math.min(1, dt * 6);

    const boostOn = g.boost > 0;
    const boostMul = boostOn ? (g.boostKind === 2 ? 1.34 : 1.24) : 1;
    const slipOn = g.slipstream > 0;
    const maxNow = MAX_SPEED * boostMul * (slipOn ? 1.05 : 1);

    const braking = input.brake || keyState.brake;
    const gasHeld = input.gas || keyState.gas;
    const throttle = g.autoAccel ? !braking : (gasHeld && !braking);
    g.braking = braking;

    let accel;
    if (braking) accel = BRAKE_DECEL;
    else if (boostOn) accel = ACCEL * (g.boostKind === 2 ? 3.0 : 2.4);
    else if (throttle) accel = ACCEL * (slipOn ? 1.3 : 1);
    else accel = COAST_DECEL;
    g.speed += accel * dt;
    if (g.speed > maxNow) g.speed = Math.max(maxNow, g.speed - MAX_SPEED * 1.1 * dt);
    if (g.speed < 0) g.speed = 0;

    // 횡이동 + 원심력
    const dx = dt * 2.15 * clamp(speedPct, 0.25, 1.25);
    g.playerX += g.steer * dx * 1.55;
    g.playerX -= dx * speedPct * seg.curve * CENTRIFUGAL;

    // 방음벽 충돌
    const lim = 0.955;
    if (g.playerX < -lim) { g.playerX = -lim; wallHit(-1, dt); }
    else if (g.playerX > lim) { g.playerX = lim; wallHit(1, dt); }

    // 전진
    g.camZ += g.speed * dt;
    g.topSpeed = Math.max(g.topSpeed, g.speed);
    g.bgScroll += seg.curve * g.speed * dt * 0.0028;

    // 체크포인트 / 결승
    if (g.stage === 1 && g.camZ >= g.track.cp1Z) onCheckpoint(1);
    else if (g.stage === 2 && g.camZ >= g.track.cp2Z) onCheckpoint(2);
    if (g.camZ >= g.track.finishZ) { onFinish(); return; }

    // 제한시간
    g.timeLeft -= dt;
    if (g.timeLeft <= 0) { g.timeLeft = 0; onTimeUp(); return; }

    // 교통 & 근접 추월/충돌
    updateTraffic(dt);
    checkTraffic(dt);
    if (g.slipstream > 0) {
      g.nitro = Math.min(100, g.nitro + dt * 9);
      g.score += dt * 26;
    }

    // 쿨다운 · 흔들림
    updateParticles(dt);
    g.shake = Math.max(0, g.shake - dt * 2.6);
    g.hitFlash = Math.max(0, g.hitFlash - dt * 2.8);
    g.collisionCool = Math.max(0, g.collisionCool - dt);
    g.scrapeCool = Math.max(0, g.scrapeCool - dt);
    if (g.goFlash > 0) { g.goFlash -= dt; if (g.goFlash <= 0) dom.countOverlay.classList.add('hidden'); }

    // 니트로 자연 충전
    g.nitro = Math.min(100, g.nitro + dt * (0.7 + speedPct * 1.15));

    // 점수
    const mult = g.boostKind === 2 ? 2 : (g.boostKind === 1 ? 1.5 : 1);
    g.score += g.speed * dt * 0.02 * mult * (slipOn ? 1.2 : 1);

    // 터널 색온도
    const tm = tunnelMixAt(g.camZ);
    g.tunnelMix += (tm - g.tunnelMix) * Math.min(1, dt * 5);

    // 드리프트 연기
    if (Math.abs(g.steer) > 0.72 && speedPct > 0.76 && Math.random() < dt * 34) spawnSmoke();

    updateHud();
    syncAudio();
  }

  function checkTraffic(dt) {
    const g = game;
    let slip = false;
    for (let i = 0; i < g.traffic.length; i++) {
      const c = g.traffic[i];
      const dz = c.z - g.camZ;
      const hw = CAR_HALF[c.kind] || 0.26;

      // 슬립스트림 (앞차 뒤에 붙어 달리기)
      if (dz > PLAYER_DZ + 190 && dz < 8200 && Math.abs(c.offset - g.playerX) < 0.34 && g.speed > MAX_SPEED * 0.55) {
        slip = true;
      }

      // 충돌
      if (!c.collided && dz > PLAYER_DZ - 140 && dz < PLAYER_DZ + 190) {
        if (Math.abs(c.offset - g.playerX) < hw + 0.03 && g.collisionCool <= 0) {
          c.collided = true;
          g.speed = Math.min(g.speed * 0.62, c.speed * 0.92);
          g.shake = 1; g.hitFlash = 1; g.collisionCool = 0.85;
          g.score = Math.max(0, g.score - 200);
          if (g.audio) g.audio.crash();
          spawnSparks(18, g.viewW / 2, g.viewH * 0.72, 0, 30);
          showMsg('충돌!', 'warm', 650, 'small');
        }
      }

      // 추월 / 니어 미스 판정
      if (!c.passed && dz <= PLAYER_DZ - 20) {
        c.passed = true;
        if (!c.collided) {
          const gap = Math.abs(g.playerX - c.offset);
          if (gap < hw + 0.30) {
            g.nearMisses++;
            const pts = g.boostKind ? 1000 : 500;
            g.score += pts;
            g.nitro = Math.min(100, g.nitro + 22);
            g.shake = Math.max(g.shake, 0.24);
            showMsg('NEAR MISS!\n+' + pts, 'green', 700, 'small');
            if (g.audio) g.audio.nearMiss();
            spawnSparks(5, g.viewW / 2 + (c.offset < g.playerX ? -1 : 1) * g.viewW * 0.16, g.viewH * 0.75, 0, 10);
          } else {
            g.overtakes++;
            g.score += 100;
            g.nitro = Math.min(100, g.nitro + 5);
            if (g.audio) g.audio.overtake();
          }
        } else {
          g.overtakes++;
        }
      }
    }
    g.slipstream = slip ? Math.min(1, g.slipstream + dt * 3.5) : Math.max(0, g.slipstream - dt * 6);
  }

  function updateFinished(dt) {
    const g = game;
    g.now += dt;
    // 완주 후 감속 런오프
    g.speed = Math.max(0, g.speed - MAX_SPEED * 0.55 * dt);
    g.camZ = Math.min(g.track.totalZ - 400, g.camZ + g.speed * dt);
    g.steer += (0 - g.steer) * Math.min(1, dt * 4);
    g.playerX += (clamp(g.playerX, -0.4, 0.4) - g.playerX) * Math.min(1, dt * 2.5);
    g.boostVis += (0 - g.boostVis) * Math.min(1, dt * 5);
    g.shake = Math.max(0, g.shake - dt * 2.6);
    g.hitFlash = Math.max(0, g.hitFlash - dt * 2.8);
    g.speedPct = g.speed / MAX_SPEED;
    updateTraffic(dt);
    updateParticles(dt);
    const tm = tunnelMixAt(g.camZ);
    g.tunnelMix += (tm - g.tunnelMix) * Math.min(1, dt * 5);
    if (g.audio) g.audio.update({ rpm: 0.2, gear: 1, speedPct: g.speedPct, tunnel: g.tunnelMix, boost: 0, load: 0 });
    if (g.finished) g.finishMs = g.finishMs; // 유지
    g.resultDelay -= dt;
    if (g.resultDelay <= 0 && !g.resultOpen) openResult(g.mode === 'finished');
  }
  function updateTimeup(dt) {
    const g = game;
    g.now += dt;
    g.speed = Math.max(0, g.speed - MAX_SPEED * 0.8 * dt);
    g.camZ = Math.min(g.track.totalZ - 400, g.camZ + g.speed * dt);
    g.steer += (0 - g.steer) * Math.min(1, dt * 4);
    g.boostVis += (0 - g.boostVis) * Math.min(1, dt * 5);
    g.shake = Math.max(0, g.shake - dt * 2.6);
    g.hitFlash = Math.max(0, g.hitFlash - dt * 2.8);
    g.speedPct = g.speed / MAX_SPEED;
    updateTraffic(dt);
    updateParticles(dt);
    g.resultDelay -= dt;
    if (g.resultDelay <= 0 && !g.resultOpen) openResult(false);
  }
  function updateResult(dt) {
    const g = game;
    g.now += dt;
    g.speed = Math.max(0, g.speed - MAX_SPEED * 1.2 * dt);
    g.camZ = Math.min(g.track.totalZ - 400, g.camZ + g.speed * dt);
    g.boostVis += (0 - g.boostVis) * Math.min(1, dt * 6);
    g.shake = Math.max(0, g.shake - dt * 2.6);
    g.hitFlash = Math.max(0, g.hitFlash - dt * 2.8);
    g.speedPct = g.speed / MAX_SPEED;
    updateParticles(dt);
    updateTraffic(dt);
  }

  function currentView() {
    const g = game;
    return {
      camZ: g.camZ, playerX: g.playerX, speedPct: g.speedPct || 0, steer: g.steer,
      braking: g.braking, boostVis: g.boostVis, boostKind: g.boostKind,
      tunnelMix: g.tunnelMix, shake: g.shake, hitFlash: g.hitFlash, bgScroll: g.bgScroll,
      t: g.now, demo: g.mode === 'title',
      slip: g.slipstream > 0,
    };
  }

  // ============================================================
  // 캔버스 · 메인 루프
  // ============================================================
  const canvasRefs = { title: null, game: null };
  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { W: rect.width || 390, H: rect.height || 844, dpr };
  }

  let lastTs = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const g = game;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!(dt > 0)) dt = 1 / 60;
    if (dt > 0.05) dt = 0.05;

    // 테스트/연출용 정지 프레임 (외부에서 g.frozen = true 설정 시)
    if (g.frozen && g.mode !== 'title') {
      updateHud();
      const c = canvasRefs.game;
      if (c) {
        const f = fitCanvas(c);
        const ctx = c.getContext('2d');
        ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
        g.viewW = f.W; g.viewH = f.H;
        renderScene(ctx, f.W, f.H, currentView());
      }
      return;
    }

    if (g.mode === 'title') {
      updateTitle(dt);
      const c = canvasRefs.title;
      if (c && !dom.titleScreen.classList.contains('hidden')) {
        const f = fitCanvas(c);
        const ctx = c.getContext('2d');
        ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
        g.viewW = f.W; g.viewH = f.H;
        renderScene(ctx, f.W, f.H, currentView());
      }
      return;
    }

    // 게임 모드
    if (g.mode === 'countdown') updateCountdown(dt);
    else if (g.mode === 'racing') updateRacing(dt);
    else if (g.mode === 'finished' || g.mode === 'timeup') updateFinished(dt);
    else if (g.mode === 'result') updateResult(dt);

    const c = canvasRefs.game;
    if (c && g.mode !== 'countdown') {
      const f = fitCanvas(c);
      const ctx = c.getContext('2d');
      ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
      g.viewW = f.W; g.viewH = f.H;
      renderScene(ctx, f.W, f.H, currentView());
    } else if (c && g.mode === 'countdown') {
      // 카운트다운 중에도 정지 화면 렌더
      const f = fitCanvas(c);
      const ctx = c.getContext('2d');
      ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
      g.viewW = f.W; g.viewH = f.H;
      g.speedPct = 0;
      renderScene(ctx, f.W, f.H, currentView());
    }
  }

  // ============================================================
  // 1인 로컬 저장 UI (배지 · 토스트 · 저장 관리 패널)
  // ============================================================
  let saveOpen = false, saveWasFrozen = false, saveToastTimer = 0;

  function fmtClock(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const h = d.getHours(), m = d.getMinutes();
    const ap = h < 12 ? '오전' : '오후';
    let hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + (m < 10 ? '0' + m : m);
  }

  function showSaveToast(msg, sticky) {
    if (!dom.saveToast) return;
    dom.saveToast.textContent = msg;
    dom.saveToast.classList.remove('hidden');
    if (saveToastTimer) clearTimeout(saveToastTimer);
    if (!sticky) saveToastTimer = setTimeout(() => { if (dom.saveToast) dom.saveToast.classList.add('hidden'); }, 2600);
  }
  function hideSaveToast() {
    if (saveToastTimer) clearTimeout(saveToastTimer);
    saveToastTimer = 0;
    if (dom.saveToast) dom.saveToast.classList.add('hidden');
  }

  function updateSaveBadge(ok, ts, err) {
    if (dom.titleSaveBadge) {
      if (ok) {
        dom.titleSaveBadge.textContent = ts ? ('💾 1인 로컬 저장 · ' + fmtClock(ts) + ' 저장') : '💾 1인 로컬 저장 · 자동 기록';
        dom.titleSaveBadge.classList.toggle('has-save', !!(cachedBest && cachedBest.runs > 0));
        dom.titleSaveBadge.classList.remove('bad');
      } else {
        dom.titleSaveBadge.textContent = '⚠ 저장 차단 — 이번 플레이만 유지';
        dom.titleSaveBadge.classList.add('bad');
      }
    }
    if (dom.saveState) {
      if (ok) {
        dom.saveState.textContent = ts ? ('💾 1인 로컬 저장 · ' + fmtClock(ts) + ' 저장') : '💾 1인 로컬 저장';
        dom.saveState.classList.remove('bad');
      } else {
        dom.saveState.textContent = '⚠ 저장 차단 — 이번 플레이만 유지';
        dom.saveState.classList.add('bad');
      }
    }
    if (ok) {
      if (saveToastTimer) { clearTimeout(saveToastTimer); saveToastTimer = 0; }
      if (dom.saveToast && dom.saveToast.dataset.kind === 'block') dom.saveToast.classList.add('hidden');
    } else if (err) {
      if (dom.saveToast) dom.saveToast.dataset.kind = 'block';
      showSaveToast(err === 'quota'
        ? '저장 공간이 부족해 기록을 저장하지 못했어요. 게임은 계속 진행돼요.'
        : '이 브라우저에서는 저장이 차단돼 이번 플레이 동안만 기록이 유지돼요.', true);
    }
  }

  function applyPrefsUi() {
    const g = game;
    if (dom.btnAuto) {
      dom.btnAuto.classList.toggle('on', g.autoAccel);
      dom.btnAuto.setAttribute('aria-pressed', String(g.autoAccel));
    }
    if (dom.autoState) dom.autoState.textContent = g.autoAccel ? 'ON' : 'OFF';
    if (dom.btnGas) dom.btnGas.classList.toggle('hidden', g.autoAccel);
    if (dom.btnMute) {
      dom.btnMute.textContent = g.muted ? '🔇' : '🔊';
      dom.btnMute.classList.toggle('off', g.muted);
    }
    if (dom.titleSoundState) dom.titleSoundState.textContent = g.muted ? 'OFF' : 'ON';
    if (dom.btnTitleSound) {
      dom.btnTitleSound.classList.toggle('on', !g.muted);
      dom.btnTitleSound.setAttribute('aria-pressed', String(!g.muted));
    }
  }
  function persistPrefs() {
    API.savePrefs({ muted: game.muted, autoAccel: game.autoAccel });
  }

  function openSave() {
    if (!dom.saveOverlay) return;
    saveOpen = true;
    saveWasFrozen = !!game.frozen;
    if (game.mode !== 'title') game.frozen = true;
    dom.saveOverlay.classList.remove('hidden');
    dom.saveConfirm.classList.add('hidden');
    refreshSavePanel();
  }
  function closeSave() {
    if (!dom.saveOverlay) return;
    saveOpen = false;
    dom.saveOverlay.classList.add('hidden');
    if (!saveWasFrozen) game.frozen = false;
    saveWasFrozen = false;
  }

  function refreshSavePanel() {
    if (!dom.saveInfo) return;
    const rec = API.readBest() || cachedBest || API.empty();
    const meta = API.getMeta();
    const lines = [];
    lines.push('방식 · 💾 1인 로컬 저장 (이 브라우저에만 · 어디에도 전송 안 함)');
    if (rec && rec.runs > 0) {
      lines.push('최고 기록 · ' + fmtNum(rec.bestScore) + '점 · 최고 속도 ' + rec.bestSpeed + ' km/h · 최다 추월 ' + rec.bestOvertakes + '회 · 주행 ' + rec.runs + '판' +
        (rec.finished ? ' · 최고 완주 ' + (rec.bestTimeMs / 1000).toFixed(1) + '초' : ''));
    } else {
      lines.push('최고 기록 · 아직 없음');
    }
    if (meta && meta.savedAt) lines.push('마지막 저장 · ' + fmtClock(meta.savedAt));
    const recent = (rec && rec.recent) || [];
    if (recent.length) {
      lines.push('최근 기록 · ' + recent.map((r, i) => (i + 1) + ') ' + fmtNum(r.score) + '점' +
        (r.finished ? ' (완주)' : ' (' + (STAGE_NAMES[(r.stage || 1) - 1] || '') + ' 시간초과)')).join(' / '));
    } else {
      lines.push('최근 기록 · 없음');
    }
    const pf = API.loadPrefs();
    lines.push('설정 · 음소거 ' + (pf.muted ? 'ON' : 'OFF') + ' · 자동 가속 ' + (pf.autoAccel ? 'ON' : 'OFF'));
    if (!API.storageOk && API.storageError) {
      lines.push('⚠ 브라우저 저장 ' + (API.storageError === 'quota' ? '공간 부족' : '차단') + ' — 이번 플레이 동안만 메모리 유지');
    }
    dom.saveInfo.textContent = lines.join('\n');
  }

  function resetSaveFlow() {
    if (dom.saveConfirm) dom.saveConfirm.classList.remove('hidden');
  }
  function cancelResetSave() {
    if (dom.saveConfirm) dom.saveConfirm.classList.add('hidden');
  }
  function doResetSave() {
    API.resetAll();
    cachedBest = API.empty();
    renderTitleBest(cachedBest);
    game.muted = false;
    game.autoAccel = true;
    if (game.audio) game.audio.setMuted(false);
    applyPrefsUi();
    if (dom.saveConfirm) dom.saveConfirm.classList.add('hidden');
    refreshSavePanel();
    showSaveToast('저장 기록을 초기화했어요 (1인 로컬 저장)', false);
  }

  // ============================================================
  // 초기화
  // ============================================================
  function init() {
    dom.titleScreen = $('titleScreen');
    dom.gameScreen = $('gameScreen');
    dom.titleCanvas = $('titleCanvas');
    dom.gameCanvas = $('gameCanvas');
    dom.titleBest = $('titleBest');
    dom.btnStart = $('btnStart');
    dom.btnAuto = $('btnAuto');
    dom.autoState = $('autoState');
    dom.btnTitleSound = $('btnTitleSound');
    dom.titleSoundState = $('titleSoundState');
    dom.hudSpeed = $('hudSpeed');
    dom.hudGear = $('hudGear');
    dom.hudTime = $('hudTime');
    dom.timeCell = $('timeCell');
    dom.hudScore = $('hudScore');
    dom.hudOvertakes = $('hudOvertakes');
    dom.hudNear = $('hudNear');
    dom.progressFill = $('progressFill');
    dom.nitroFill = $('nitroFill');
    dom.nitroVal = $('nitroVal');
    dom.nitroBar = document.querySelector('.nitro-bar');
    dom.stageName = $('stageName');
    dom.stageCount = $('stageCount');
    dom.boostTag = $('boostTag');
    dom.nitroTag = $('nitroTag');
    dom.centerMsg = $('centerMsg');
    dom.countOverlay = $('countOverlay');
    dom.countText = $('countText');
    dom.controls = $('controls');
    dom.btnLeft = $('btnLeft');
    dom.btnRight = $('btnRight');
    dom.btnBrake = $('btnBrake');
    dom.btnNitro = $('btnNitro');
    dom.btnGas = $('btnGas');
    dom.nitroBtnSub = $('nitroBtnSub');
    dom.btnMute = $('btnMute');
    dom.resultScreen = $('resultScreen');
    dom.resultTitle = $('resultTitle');
    dom.resultSub = $('resultSub');
    dom.resScore = $('resScore');
    dom.resSpeed = $('resSpeed');
    dom.resOvertakes = $('resOvertakes');
    dom.resNear = $('resNear');
    dom.resTime = $('resTime');
    dom.resBest = $('resBest');
    dom.btnRetry = $('btnRetry');
    dom.btnToTitle = $('btnToTitle');
    dom.titleSaveBadge = $('titleSaveBadge');
    dom.btnTitleSave = $('btnTitleSave');
    dom.btnSaveHud = $('btnSaveHud');
    dom.saveState = $('saveState');
    dom.saveOverlay = $('saveOverlay');
    dom.btnSaveClose = $('btnSaveClose');
    dom.btnSaveClose2 = $('btnSaveClose2');
    dom.saveInfo = $('saveInfo');
    dom.saveConfirm = $('saveConfirm');
    dom.btnResetSave = $('btnResetSave');
    dom.btnResetYes = $('btnResetYes');
    dom.btnResetNo = $('btnResetNo');
    dom.saveToast = $('saveToast');
    canvasRefs.title = dom.titleCanvas;
    canvasRefs.game = dom.gameCanvas;

    initGlow();
    game.S = window.TurboSprites.build();
    game.S.stars = makeStars();
    // 월드 폭 지정
    const S = game.S;
    S.cars.forEach((c) => { c.worldW = c.w; });
    S.lampL.worldW = 800;
    S.lampR.worldW = 800;
    Object.keys(S.gantries).forEach((k) => { S.gantries[k].worldW = 6400; });
    S.gantries.portal.worldW = 4200;

    game.track = buildTrack();
    game.segs = game.track.segs;
    game.audio = window.TurboAudio ? new window.TurboAudio() : null;

    // 체크포인트 마커 위치
    const t = game.track;
    $('cp1').style.left = (t.cp1Z / t.finishZ * 100).toFixed(2) + '%';
    $('cp2').style.left = (t.cp2Z / t.finishZ * 100).toFixed(2) + '%';
    $('cp3').style.left = '100%';
    dom.countOverlay.classList.add('hidden');
    updateStageHud();
    seedTraffic();

    // ---- 버튼 바인딩 ----
    bindHold(dom.btnLeft, 'left');
    bindHold(dom.btnRight, 'right');
    bindHold(dom.btnBrake, 'brake');
    bindHold(dom.btnGas, 'gas');
    if (dom.btnNitro) {
      dom.btnNitro.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dom.btnNitro.classList.add('pressed');
        onFirstGesture();
        tryNitro();
      });
      const nup = () => dom.btnNitro.classList.remove('pressed');
      dom.btnNitro.addEventListener('pointerup', nup);
      dom.btnNitro.addEventListener('pointercancel', nup);
      dom.btnNitro.addEventListener('lostpointercapture', nup);
      dom.btnNitro.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    dom.btnStart.addEventListener('click', () => { onFirstGesture(); startRace(); });

    dom.btnAuto.addEventListener('click', () => {
      onFirstGesture();
      game.autoAccel = !game.autoAccel;
      applyPrefsUi();
      persistPrefs();
    });

    const setMuted = (m) => {
      game.muted = m;
      if (game.audio) game.audio.setMuted(m);
      applyPrefsUi();
      persistPrefs();
    };
    dom.btnTitleSound.addEventListener('click', () => { onFirstGesture(); setMuted(!game.muted); });
    dom.btnMute.addEventListener('click', () => { onFirstGesture(); setMuted(!game.muted); });

    dom.btnRetry.addEventListener('click', () => { onFirstGesture(); startRace(); });
    dom.btnToTitle.addEventListener('click', () => backToTitle());

    // 1인 로컬 저장 관리 패널
    dom.btnTitleSave.addEventListener('click', () => { onFirstGesture(); openSave(); });
    dom.btnSaveHud.addEventListener('click', () => { onFirstGesture(); openSave(); });
    dom.btnSaveClose.addEventListener('click', () => closeSave());
    dom.btnSaveClose2.addEventListener('click', () => closeSave());
    dom.saveOverlay.addEventListener('click', (e) => { if (e.target === dom.saveOverlay) closeSave(); });
    dom.btnResetSave.addEventListener('click', () => resetSaveFlow());
    dom.btnResetYes.addEventListener('click', () => doResetSave());
    dom.btnResetNo.addEventListener('click', () => cancelResetSave());

    // 키보드
    window.addEventListener('keydown', (e) => {
      const k = e.key;
      if (saveOpen) {
        if (k === 'Escape') { closeSave(); e.preventDefault(); }
        return;
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keyState.left = true; e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keyState.right = true; e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === ' ') { keyState.brake = true; e.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') { keyState.gas = true; e.preventDefault(); }
      else if (k === 'Shift' || k === 'n' || k === 'N') { tryNitro(); e.preventDefault(); }
      else if (k === 'Enter') {
        if (game.mode === 'title' || game.mode === 'result') { onFirstGesture(); startRace(); }
      } else if (k === 'm' || k === 'M') { setMuted(!game.muted); }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') keyState.left = false;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') keyState.right = false;
      else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === ' ') keyState.brake = false;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') keyState.gas = false;
    });

    // 탭 숨김 시 오디오 스스프렌드
    document.addEventListener('visibilitychange', () => {
      if (!game.audio || !game.audio.ctx) return;
      try {
        if (document.hidden) game.audio.ctx.suspend();
        else if (game.mode === 'racing' || game.mode === 'countdown') game.audio.ctx.resume();
      } catch (e) {}
    });

    // 1인 로컬 저장 부팅: 쓰기 가능 여부 확인 → 설정 → 최고 기록
    API.onStatusChange = (ok, ts, meta, err) => { updateSaveBadge(ok, ts, err); if (saveOpen) refreshSavePanel(); };
    API.detect();
    const bootPrefs = API.loadPrefs();
    game.muted = !!bootPrefs.muted;
    game.autoAccel = bootPrefs.autoAccel !== false;
    applyPrefsUi();
    API.getScore().then((rec) => {
      cachedBest = rec;
      renderTitleBest(rec);
      updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
      if (!API.storageOk && API.storageError) {
        if (dom.saveToast) dom.saveToast.dataset.kind = 'block';
        showSaveToast(API.storageError === 'quota'
          ? '저장 공간이 부족해 이번 플레이 동안만 기록이 유지돼요.'
          : '이 브라우저에서는 저장이 차단돼 이번 플레이 동안만 기록이 유지돼요.', true);
      }
    });

    // 테스트/디버그 훅
    window.__turbo = {
      game, API, startRace, tryNitro, buildTrack, renderScene, updateHud, updateStageHud,
      openResult, submitRun, openSave, closeSave, refreshSavePanel,
      freeze(v) { game.frozen = !!v; },
      save() {
        return { mode: API.mode, storageOk: API.storageOk, storageError: API.storageError,
                 lastSavedAt: API.lastSavedAt, lastSaveOk: API.lastSaveOk, recovered: API.recovered,
                 corrupted: API.corrupted, cached: cachedBest, meta: API.getMeta(), prefs: API.loadPrefs() };
      },
    };

    lastTs = 0;
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
