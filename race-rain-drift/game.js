/* ============================================================================
 * 🌧️ 레인 드리프트 · 해안 대교·해저 터널 배틀 — game.js
 *   · 순수 Canvas 2D 의사 3D(OutRun/Lotus 스타일) 세그먼트 레이싱 엔진
 *   · 해안 대교(사장교·케이블·등대·빗길 반사) ↔ 해저 터널(시안 LED 링·빗줄기 정지)
 *   · 8대 순위 배틀(라이벌 7대 AI), 드리프트 게이지 → BOOST
 *   · 기록은 이 브라우저의 1인 로컬 저장(localStorage)에만 저장
 * ========================================================================== */
(function () {
  'use strict';

  /* ────────────────────────────── 상수 ────────────────────────────── */
  const TRACK = RainTrack.build();
  const SEGS = TRACK.segments;
  const N = TRACK.N;
  const SEG = TRACK.segLen;             // 200
  const LEN = TRACK.length;             // 370,000
  const ROAD_WIDTH = TRACK.roadWidth;   // 2200
  const LAPS = TRACK.laps;              // 3
  const TUNNEL_START = TRACK.tunnelStart;
  const TUNNEL_END = TRACK.tunnelEnd;

  const CAMERA_HEIGHT = 950;
  const FOV_BASE = 100;
  const CAM_DEPTH_BASE = 1 / Math.tan((FOV_BASE * 0.5) * Math.PI / 180);
  const PLAYER_Z = CAMERA_HEIGHT * CAM_DEPTH_BASE;
  const HORIZON_RATIO = 0.452;
  const DRAW_DISTANCE = 150;
  const FOG_DENSITY = 4.3;
  const SPEED_UNIT = 40;                // 1 km/h = 40 world units/s
  const MAX_KMH = 280;
  const MAX_SPEED = MAX_KMH * SPEED_UNIT;
  const BOOST_MULT = 1.30;
  const CENTRIFUGAL = 0.26;
  const CAR_WORLD_W = 780;
  const PLAYER_SCALE = 1.30;
  const TITLE_SEG = 232;

  const THEMES = {
    bridge: {
      fog: '#15263c', roadA: '#242e3f', roadB: '#1e2737', rumbleA: '#dbe6f3', rumbleB: '#2f4059',
      lane: '#e9f2fb', barrierFace: '#34496a', barrierTop: '#c8dcf2', barrierDark: '#172741', post: '#8fb0d0', barrierRatio: 0.19
    },
    coast: {
      fog: '#14283f', roadA: '#262e3b', roadB: '#202733', rumbleA: '#e8c94c', rumbleB: '#2a3345',
      lane: '#f0f4fa', barrierFace: '#42556f', barrierTop: '#d6e0ec', barrierDark: '#1b2a3f', post: '#93a9c0', barrierRatio: 0.14
    },
    tunnel: {
      fog: '#05152a', roadA: '#1d3350', roadB: '#182b44', rumbleA: '#3fe6ff', rumbleB: '#0c3d5a',
      lane: '#9fe9ff', wallA: '#0e3055', wallB: '#0c2a4b', ceilA: '#08203c', ceilB: '#071b34', neon: '#4ae8ff'
    }
  };

  /* ────────────────────────────── 유틸 ────────────────────────────── */
  function mod(a, n) { return a - Math.floor(a / n) * n; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  const mixCache = new Map();
  function fogged(hex, fog, fogHex) {
    const step = Math.round(clamp(fog, 0, 1) * 44);
    const key = hex + '|' + fogHex + '|' + step;
    let v = mixCache.get(key);
    if (v) return v;
    const a = hexToRgb(hex), b = hexToRgb(fogHex);
    const t = 1 - step / 44;
    v = 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
    if (mixCache.size > 9000) mixCache.clear();
    mixCache.set(key, v);
    return v;
  }
  function makeCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ────────────────────────────── 캔버스 ────────────────────────────── */
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  let W = 390, H = 844, K = 195, HORIZON = 381, dpr = 1;
  let skyCanvas = null, cloudA = null, cloudB = null, tunnelBg = null;

  /* ────────────────────────────── DOM ────────────────────────────── */
  const $ = function (id) { return document.getElementById(id); };
  const elTitle = $('title'), elHud = $('hud'), elControls = $('controls'), elCountdown = $('countdown');
  const elPause = $('pause'), elResult = $('result'), elHow = $('howModal'), elFx = $('fx');
  const elPosNow = $('posNow'), elSpd = $('spdVal'), elLapNow = $('lapNow'), elZoneIcon = $('zoneIcon'), elZoneName = $('zoneName');
  const elGaugeBox = $('gaugeBox'), elGaugeFill = $('gaugeFill'), elGaugePct = $('gaugePct');
  const elProgDots = $('progDots'), elProgFill = $('progFill'), elSpeedBox = document.querySelector('.hud-speed');
  const elZoneBox = document.querySelector('.hud-zone');
  const elCountNum = $('countNum');
  const btnLeft = $('btnLeft'), btnRight = $('btnRight'), btnDrift = $('btnDrift'), btnBoost = $('btnBoost'), btnGas = $('btnGas');
  const btnAuto = $('btnAuto'), btnMute = $('btnMute'), titleAuto = $('titleAuto'), titleSound = $('titleSound'), pauseAuto = $('pauseAuto'), pauseSound = $('pauseSound');
  const elRecRank = $('recRank'), elRecTime = $('recTime'), elRecDrift = $('recDrift'), elRecordNote = $('recordNote');
  const elResRank = $('resRank'), elResTime = $('resTime'), elResLap = $('resLap'), elResDrift = $('resDrift'), elResBoosts = $('resBoosts'), elResRecord = $('resRecord');
  const elResTimeNew = $('resTimeNew'), elResDriftNew = $('resDriftNew');

  /* ────────────────────────────── 오디오 ────────────────────────────── */
  const audio = new RainAudio();

  /* ────────────────────────────── 스프라이트 ────────────────────────────── */
  const SPR = RainSprites.build();
  const RACER_SPECS = SPR.racers;

  /* ────────────────────────────── 게임 상태 ────────────────────────────── */
  const G = {
    state: 'title',
    t: 0,
    raceTime: 0,
    countdownT: 0,
    lastCount: 99,
    goFlash: 0,
    gauge: 0,
    boostTimer: 0,
    boosting: false,
    drifting: false,
    driftDir: 1,
    slip: 0,
    steerVis: 0,
    driftAccum: 0,
    driftBonus: 0,
    combo: 0,
    comboTimer: 0,
    boostsUsed: 0,
    shake: 0,
    shakeTimer: 0,
    collideCd: 0,
    collisionCount: 0,
    fov: FOV_BASE,
    rainAlpha: 1,
    inTunnel: false,
    lightning: { timer: 4.2, flash: 0, bolt: null, branch: null, boltLife: 0 },
    bgOffset: 0,
    rank: 8,
    prevRank: 8,
    lap: 1,
    lapStart: 0,
    bestLap: Infinity,
    lapTimes: [],
    lastLapShown: 1,
    pendingFinish: false,
    input: { left: false, right: false, drift: false, boost: false, gas: false },
    prevBoost: false,
    settings: { autoGas: true, muted: false },
    record: null,
    recordLoaded: false,
    lastResult: null,
    parts: [],
    rain: [],
    rainNear: [],
    splashes: [],
    carsByN: [],
    speedSeed: [],
    viz: { dw: 200, dh: 135, cx: 195, cy: 600 },
    bodyState: ''
  };

  function makeRacer(idx, spec) {
    return {
      idx: idx, spec: spec, isPlayer: idx === 0,
      dist: 0, speed: 0, offset: 0, targetOffset: 0, lap: 1, rank: idx + 1,
      top: MAX_SPEED, bias: 0, laneTimer: 0, hitTimer: 0, wobble: 0, tilt: 0, brake: 0,
      boostTimer: 0, finished: false, skill: 1
    };
  }
  const player = makeRacer(0, RACER_SPECS[0]);
  const rivals = [];
  const RIVAL_KMH = [271, 267, 263, 259, 255, 251, 247];
  const RIVAL_BIAS = [0.30, -0.34, 0.04, 0.36, -0.30, -0.02, 0.28];
  const RIVAL_SKILL = [1.05, 1.0, 0.98, 0.95, 0.93, 0.9, 0.88];
  for (let i = 1; i < RACER_SPECS.length; i++) {
    const r = makeRacer(i, RACER_SPECS[i]);
    r.top = RIVAL_KMH[i - 1] * SPEED_UNIT;
    r.bias = RIVAL_BIAS[i - 1];
    r.skill = RIVAL_SKILL[i - 1];
    rivals.push(r);
  }
  const racers = [player].concat(rivals);

  /* ────────────────────────────── 진행률 점 ────────────────────────────── */
  const dotEls = [];
  for (let i = 0; i < racers.length; i++) {
    const d = document.createElement('span');
    d.className = 'pdot' + (racers[i].isPlayer ? ' me' : '');
    d.style.setProperty('--c', racers[i].spec.color);
    elProgDots.appendChild(d);
    dotEls.push(d);
  }

  /* ────────────────────────────── 기록 저장 어댑터 (1인 로컬 저장 — 파비 오락실 정적판) ──────────────────────────────
   * 서버 없이 이 브라우저의 localStorage 에만 저장한다.
   * 전용 키 toru_rain_drift_v1_{record,meta,prefs,backup,probe} 만 읽고 쓰며,
   * 어떤 데이터도 외부로 보내지 않는다 (네트워크 요청 0건).
   * 저장 공간 부족(QuotaExceededError)·시크릿 모드 차단에도 게임은 멈추지 않고
   * 메모리 폴백으로 이어서 플레이하며, 배지·토스트로 알려 준다.
   */
  const API = (function () {
    const KEY = 'toru_rain_drift_v1_record';        // 최고 순위·최고 기록·베스트 랩·드리프트 보너스·완주 수
    const META_KEY = 'toru_rain_drift_v1_meta';     // 마지막 저장 시각·요약
    const PREF_KEY = 'toru_rain_drift_v1_prefs';    // 자동 가속·음소거 설정
    const BACKUP_KEY = 'toru_rain_drift_v1_backup'; // 직전 정상 기록 (손상 시 안전 복구)
    const PROBE_KEY = 'toru_rain_drift_v1_probe';   // 쓰기 가능 여부 확인용(즉시 삭제)

    function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
    function num(v, lo, hi, dflt) { const n = Number(v); if (!isFinite(n)) return dflt; return Math.max(lo, Math.min(hi, n)); }
    function int(v, lo, hi, dflt) { return Math.round(num(v, lo, hi, dflt)); }

    function emptyRecord() { return { best_rank: null, best_time_ms: null, best_lap_ms: null, best_drift_bonus: null, races: 0 }; }

    function sanitizeRun(run) {
      const r = isObj(run) ? run : {};
      return {
        rank: int(r.rank, 1, 8, 8),
        time_ms: Math.round(num(r.time_ms, 1000, 3600000, 1000)),
        best_lap_ms: Math.round(num(r.best_lap_ms, 0, 1200000, 0)),
        drift_bonus: int(r.drift_bonus, 0, 50000000, 0)
      };
    }

    function sanitizeRecord(o) {
      if (!isObj(o)) return null;
      const rec = emptyRecord();
      if (o.best_rank != null && isFinite(Number(o.best_rank))) rec.best_rank = int(o.best_rank, 1, 8, 8);
      if (o.best_time_ms != null && isFinite(Number(o.best_time_ms))) rec.best_time_ms = int(o.best_time_ms, 1000, 3600000, 1000);
      if (o.best_lap_ms != null && isFinite(Number(o.best_lap_ms))) rec.best_lap_ms = int(o.best_lap_ms, 0, 1200000, 0);
      if (o.best_drift_bonus != null && isFinite(Number(o.best_drift_bonus))) rec.best_drift_bonus = int(o.best_drift_bonus, 0, 50000000, 0);
      rec.races = int(o.races, 0, 999999, 0);
      rec.updatedAt = int(o.updatedAt, 0, 9000000000000, 0);
      if (rec.best_rank == null && rec.best_time_ms == null && rec.best_drift_bonus == null) return null;
      return rec;
    }

    function copyRecord(r) {
      return {
        best_rank: r.best_rank, best_time_ms: r.best_time_ms, best_lap_ms: r.best_lap_ms,
        best_drift_bonus: r.best_drift_bonus, races: r.races, updatedAt: r.updatedAt
      };
    }

    // 최고 기록과 이번 주행을 병합한다 (원래 규칙 그대로).
    // - 최고 순위·최고 기록·베스트 랩은 최솟값, 드리프트 보너스는 최댓값, 완주 수는 +1
    function mergeRecord(old, run) {
      const flags = { newBestRank: false, newBestTime: false, newBestLap: false, newBestDrift: false };
      const rec = Object.assign(emptyRecord(), old || {});
      if (rec.best_rank == null || run.rank < rec.best_rank) { rec.best_rank = run.rank; flags.newBestRank = true; }
      if (rec.best_time_ms == null || run.time_ms < rec.best_time_ms) { rec.best_time_ms = run.time_ms; flags.newBestTime = true; }
      if (run.best_lap_ms && (rec.best_lap_ms == null || run.best_lap_ms < rec.best_lap_ms)) { rec.best_lap_ms = run.best_lap_ms; flags.newBestLap = true; }
      if (rec.best_drift_bonus == null || run.drift_bonus > rec.best_drift_bonus) { rec.best_drift_bonus = run.drift_bonus; flags.newBestDrift = true; }
      rec.races = ((old && old.races) || 0) + 1;
      rec.updatedAt = 0;
      return { record: rec, flags: flags };
    }

    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) {
      try { localStorage.setItem(k, v); return ''; }
      catch (e) {
        const name = (e && e.name) || '';
        const code = e && e.code;
        const quota = name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014;
        return quota ? 'quota' : 'blocked';
      }
    }
    function lsDel(k) { try { localStorage.removeItem(k); return true; } catch (e) { return false; } }
    function parseRecord(raw) {
      if (!raw || typeof raw !== 'string') return null;
      try { return sanitizeRecord(JSON.parse(raw)); } catch (e) { return null; }
    }

    const api = {
      mode: 'local',
      KEY: KEY,
      META_KEY: META_KEY,
      PREF_KEY: PREF_KEY,
      BACKUP_KEY: BACKUP_KEY,
      PROBE_KEY: PROBE_KEY,
      storageOk: true,
      storageError: '',      // '' | 'quota' | 'blocked' | 'encode'
      lastSavedAt: 0,
      lastSaveOk: true,
      recovered: false,
      corrupted: false,
      memoryRecord: null,    // localStorage 가 막혔을 때의 세션 내 폴백
      memoryMeta: null,
      memoryPrefs: null,
      onStatusChange: null,  // function(ok, savedAt, meta, err)

      detect: function () {
        let err = lsSet(PROBE_KEY, '1');
        if (!err) {
          if (lsGet(PROBE_KEY) !== '1') err = 'blocked';
          lsDel(PROBE_KEY);
        }
        api.storageOk = !err;
        api.storageError = err || '';
        api.mode = 'local';
        return api.mode;
      },

      getMeta: function () {
        if (api.memoryMeta) return api.memoryMeta;
        const raw = lsGet(META_KEY);
        if (!raw) return null;
        try { const m = JSON.parse(raw); return isObj(m) ? m : null; } catch (e) { return null; }
      },

      readRecord: function () {
        if (api.memoryRecord) return sanitizeRecord(api.memoryRecord);
        return parseRecord(lsGet(KEY)) || parseRecord(lsGet(BACKUP_KEY)) || null;
      },

      loadPrefs: function () {
        let p = api.memoryPrefs;
        if (!p) {
          const raw = lsGet(PREF_KEY);
          if (raw) { try { const o = JSON.parse(raw); if (isObj(o)) p = o; } catch (e) { /* ignore */ } }
        }
        return { muted: !!(p && p.muted), autoGas: !(p && p.autoGas === false) };
      },

      savePrefs: function (prefs) {
        const clean = { muted: !!(prefs && prefs.muted), autoGas: !(prefs && prefs.autoGas === false) };
        api.memoryPrefs = clean;
        let s;
        try { s = JSON.stringify(clean); } catch (e) { return false; }
        const err = lsSet(PREF_KEY, s);
        if (err) { api._fail(err, api.lastSavedAt || Date.now(), api.getMeta()); return false; }
        if (!api.storageOk || !api.lastSaveOk) {
          api.storageOk = true; api.storageError = ''; api.lastSaveOk = true;
          if (typeof api.onStatusChange === 'function') api.onStatusChange(true, api.lastSavedAt, api.getMeta(), '');
        }
        return true;
      },

      _fail: function (err, now, meta) {
        api.storageOk = false;
        api.storageError = err;
        api.lastSaveOk = false;
        if (typeof api.onStatusChange === 'function') api.onStatusChange(false, now, meta, err);
      },

      load: function () {
        return Promise.resolve({ ready: true, game: 'rain-drift', laps: LAPS, rivals: 7, local: true });
      },

      getRecord: function () {
        const raw = lsGet(KEY);
        const rec = parseRecord(raw);
        if (rec) {
          const m = api.getMeta();
          api.lastSavedAt = (m && int(m.savedAt, 0, 9000000000000, 0)) || 0;
          api.lastSaveOk = true;
          return Promise.resolve(rec);
        }
        if (raw !== null && raw !== undefined) {
          // 메인 기록이 손상 → 직전 정상 백업으로 안전 복구
          api.corrupted = true;
          const bak = parseRecord(lsGet(BACKUP_KEY));
          if (bak) {
            api.recovered = true;
            const err = lsSet(KEY, JSON.stringify(bak));
            if (!err) { api.storageOk = true; api.storageError = ''; }
            return Promise.resolve(bak);
          }
        }
        if (api.memoryRecord) return Promise.resolve(sanitizeRecord(api.memoryRecord));
        return Promise.resolve(null);
      },

      postRecord: function (run) {
        const clean = sanitizeRun(run);
        const now = Date.now();
        const base = api.memoryRecord ? sanitizeRecord(api.memoryRecord)
          : (parseRecord(lsGet(KEY)) || parseRecord(lsGet(BACKUP_KEY)) || null);
        const out = mergeRecord(base, clean);
        const rec = out.record;
        const flags = out.flags;
        rec.updatedAt = now;
        const meta = {
          savedAt: now, bestRank: rec.best_rank, bestTimeMs: rec.best_time_ms,
          bestLapMs: rec.best_lap_ms, bestDriftBonus: rec.best_drift_bonus,
          races: rec.races, bytes: 0
        };
        const prevRaw = lsGet(KEY);
        let json = null;
        try { json = JSON.stringify(rec); meta.bytes = json.length; } catch (e) { json = null; }
        api.memoryRecord = rec;
        api.memoryMeta = meta;
        if (!json) {
          api._fail('encode', now, meta);
          return Promise.resolve({ ok: true, record: copyRecord(rec), flags: flags, local: true, memory: true });
        }
        let err = lsSet(KEY, json);
        if (err === 'quota') {
          // 공간 확보: 직전 백업을 비우고 한 번 더 시도한다 (게임은 계속 진행).
          lsDel(BACKUP_KEY);
          err = lsSet(KEY, json);
        }
        if (!err) {
          if (prevRaw && prevRaw !== json && parseRecord(prevRaw)) lsSet(BACKUP_KEY, prevRaw);
          api.memoryRecord = rec;
          api.memoryMeta = meta;
          const e2 = lsSet(META_KEY, JSON.stringify(meta));
          if (e2) err = e2;
        }
        if (err) {
          api.memoryMeta = meta;
          api._fail(err, now, meta);
          return Promise.resolve({ ok: true, record: copyRecord(rec), flags: flags, local: true, memory: true });
        }
        api.storageOk = true;
        api.storageError = '';
        api.lastSaveOk = true;
        api.lastSavedAt = now;
        api.memoryRecord = rec;
        api.memoryMeta = meta;
        if (typeof api.onStatusChange === 'function') api.onStatusChange(true, now, meta, '');
        return Promise.resolve({ ok: true, record: copyRecord(rec), flags: flags, local: true });
      },

      resetAll: function () {
        lsDel(KEY);
        lsDel(META_KEY);
        lsDel(PREF_KEY);
        lsDel(BACKUP_KEY);
        lsDel(PROBE_KEY);
        api.memoryRecord = null;
        api.memoryMeta = null;
        api.memoryPrefs = null;
        api.lastSavedAt = 0;
        api.lastSaveOk = true;
        api.recovered = false;
        api.corrupted = false;
        if (typeof api.onStatusChange === 'function') api.onStatusChange(true, 0, null, '');
        return true;
      }
    };
    return api;
  })();

  /* ────────────────────────────── 배경 자산 (하늘·구름·터널 배경) ────────────────────────────── */
  function seededRandom(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function paintCloudLayer(w, h, seed, count, sizeK, alphaK) {
    const cv = makeCv(w, h), x = cv.getContext('2d');
    const rndF = seededRandom(seed);
    for (let i = 0; i < count; i++) {
      const cx = rndF() * w, cy = h * (0.28 + rndF() * 0.44), cw = (0.18 + rndF() * 0.26) * w * sizeK;
      const ch = cw * (0.22 + rndF() * 0.12);
      const puffs = 9 + Math.floor(rndF() * 6);
      for (let off = -1; off <= 1; off++) {
        const ox = cx + off * w;
        for (let k = 0; k < puffs; k++) {
          const u = (k / (puffs - 1)) - 0.5;
          const px = ox + u * cw + (rndF() - 0.5) * cw * 0.1;
          const py = cy - Math.cos(u * Math.PI) * ch * 0.55 + (rndF() - 0.5) * ch * 0.3;
          const r = ch * (0.55 + rndF() * 0.5) * (1 - Math.abs(u) * 0.5);
          const g = x.createRadialGradient(px, py - r * 0.25, r * 0.1, px, py, r);
          g.addColorStop(0, 'rgba(52,82,120,' + (0.50 * alphaK).toFixed(3) + ')');
          g.addColorStop(0.55, 'rgba(26,46,76,' + (0.34 * alphaK).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(10,22,42,0)');
          x.fillStyle = g;
          x.beginPath(); x.ellipse(px, py, r * 1.25, r * 0.72, 0, 0, Math.PI * 2); x.fill();
        }
      }
    }
    return cv;
  }

  function buildBackdrop() {
    // ── 하늘 (고정 레이어: 그라데이션 + 폭풍 구름 + 달빛 헤일로) ──
    const sw = Math.round(W), sh = Math.round(HORIZON + 14);
    skyCanvas = makeCv(sw, sh);
    const sx = skyCanvas.getContext('2d');
    const g = sx.createLinearGradient(0, 0, 0, sh);
    g.addColorStop(0.00, '#030710');
    g.addColorStop(0.28, '#08152b');
    g.addColorStop(0.58, '#122a49');
    g.addColorStop(0.82, '#21456c');
    g.addColorStop(1.00, '#31577d');
    sx.fillStyle = g; sx.fillRect(0, 0, sw, sh);
    // 달빛 헤일로 (구름 뒤 푸른 빛)
    const hx = sw * 0.72, hy = sh * 0.30;
    const halo = sx.createRadialGradient(hx, hy, 4, hx, hy, sh * 0.62);
    halo.addColorStop(0, 'rgba(140,180,235,0.42)');
    halo.addColorStop(0.35, 'rgba(90,130,190,0.18)');
    halo.addColorStop(1, 'rgba(60,100,160,0)');
    sx.fillStyle = halo; sx.fillRect(0, 0, sw, sh);

    // 고정 폭풍 구름층 (먼 배경)
    const rndF = seededRandom(20270102);
    for (let i = 0; i < 16; i++) {
      const cx = rndF() * sw, cy = sh * (0.06 + rndF() * 0.52), cw = (0.35 + rndF() * 0.4) * sw, ch = cw * (0.18 + rndF() * 0.13);
      const dark = rndF();
      for (let k = 0; k < 7; k++) {
        const u = (k / 6) - 0.5;
        const px = cx + u * cw, py = cy - Math.cos(u * Math.PI) * ch * 0.4;
        const r = ch * (0.7 + rndF() * 0.6) * (1 - Math.abs(u) * 0.45);
        const cg = sx.createRadialGradient(px, py - r * 0.3, r * 0.1, px, py, r);
        if (dark > 0.45) {
          cg.addColorStop(0, 'rgba(44,72,108,0.55)'); cg.addColorStop(0.55, 'rgba(18,34,58,0.42)'); cg.addColorStop(1, 'rgba(8,18,36,0)');
        } else {
          cg.addColorStop(0, 'rgba(70,102,140,0.5)'); cg.addColorStop(0.5, 'rgba(24,44,72,0.36)'); cg.addColorStop(1, 'rgba(10,22,40,0)');
        }
        sx.fillStyle = cg; sx.beginPath(); sx.ellipse(px, py, r * 1.3, r * 0.68, 0, 0, Math.PI * 2); sx.fill();
      }
    }
    // 수평선 근처 옅은 안개 띠
    const mist = sx.createLinearGradient(0, sh * 0.72, 0, sh);
    mist.addColorStop(0, 'rgba(70,110,150,0)'); mist.addColorStop(0.7, 'rgba(88,130,170,0.35)'); mist.addColorStop(1, 'rgba(120,160,195,0.55)');
    sx.fillStyle = mist; sx.fillRect(0, sh * 0.72, sw, sh * 0.28);

    // ── 움직이는 구름 레이어 2장 (가로 타일) ──
    cloudA = paintCloudLayer(Math.round(W * 2), Math.round(HORIZON * 0.8), 7711, 7, 0.62, 0.9);
    cloudB = paintCloudLayer(Math.round(W * 2), Math.round(HORIZON * 0.95), 9917, 5, 0.9, 1.0);

    // ── 터널 내부 배경 ──
    tunnelBg = makeCv(Math.round(W), Math.round(H));
    const tx = tunnelBg.getContext('2d');
    const tg = tx.createLinearGradient(0, 0, 0, H);
    tg.addColorStop(0, '#01060e'); tg.addColorStop(0.45, '#031120'); tg.addColorStop(0.7, '#05182c'); tg.addColorStop(1, '#020a14');
    tx.fillStyle = tg; tx.fillRect(0, 0, W, H);
    const vg = tx.createRadialGradient(W / 2, HORIZON + 40, 10, W / 2, HORIZON + 40, W * 0.9);
    vg.addColorStop(0, 'rgba(30,120,190,0.42)'); vg.addColorStop(0.4, 'rgba(16,70,120,0.18)'); vg.addColorStop(1, 'rgba(4,16,30,0)');
    tx.fillStyle = vg; tx.fillRect(0, 0, W, H);
  }

  /* ────────────────────────────── 리사이즈 / 초기화 ────────────────────────────── */
  function resize() {
    const appBox = document.getElementById('app');
    W = Math.max(300, (appBox && appBox.clientWidth) || window.innerWidth || 390);
    H = Math.max(480, (appBox && appBox.clientHeight) || window.innerHeight || 844);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    K = W / 2;
    HORIZON = Math.round(H * HORIZON_RATIO);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    buildBackdrop();
    initRain();
    initSplashes();
    refreshViz();
  }

  function refreshViz() {
    const dw = CAR_WORLD_W * (1 / CAMERA_HEIGHT) * K * PLAYER_SCALE;
    const dh = dw * SPR.carH / SPR.carW;
    G.viz = { dw: dw, dh: dh, cx: W / 2, cy: HORIZON + K + Math.round(H * 0.028) };
  }

  function initRain() {
    G.rain.length = 0; G.rainNear.length = 0;
    for (let i = 0; i < 150; i++) {
      G.rain.push({ x: rnd(-W * 0.25, W * 1.1), y: rnd(-H, H), len: rnd(9, 22), sp: rnd(900, 1500), a: rnd(0.10, 0.30), w: rnd(0.9, 1.6) });
    }
    for (let i = 0; i < 26; i++) {
      G.rainNear.push({ x: rnd(-W * 0.3, W * 1.1), y: rnd(-H, H), len: rnd(30, 62), sp: rnd(1900, 2800), a: rnd(0.22, 0.45), w: rnd(1.6, 2.8) });
    }
  }
  function initSplashes() {
    G.splashes.length = 0;
    for (let i = 0; i < 16; i++) {
      G.splashes.push({ x: rnd(0, W), y: HORIZON + rnd(H * 0.15, H * 0.55), life: rnd(0, 0.5), max: rnd(0.35, 0.6), r: rnd(4, 12) });
    }
  }

  /* ────────────────────────────── 트랙 좌표 ────────────────────────────── */
  function segmentAt(dist) {
    const z = mod(dist, LEN);
    let idx = Math.floor(z / SEG);
    if (idx >= N) idx = N - 1;
    const pct = (z - idx * SEG) / SEG;
    return { idx: idx, pct: pct, seg: SEGS[idx], z: z };
  }
  function gridDist(slot) {
    const row = Math.floor(slot / 2), col = slot % 2;
    return -(300 + row * 430 + col * 165);
  }
  function gridOffset(slot) { return (slot % 2) === 0 ? -0.34 : 0.34; }

  /* ────────────────────────────── 레이스 초기화 ────────────────────────────── */
  function resetRace() {
    G.raceTime = 0; G.lap = 1; G.lapStart = 0; G.bestLap = Infinity; G.lapTimes = []; G.lastLapShown = 1;
    G.gauge = 0; G.boostTimer = 0; G.boosting = false; G.boostsUsed = 0;
    G.driftBonus = 0; G.driftAccum = 0; G.combo = 0; G.comboTimer = 0;
    G.drifting = false; G.driftDir = 1; G.slip = 0; G.steerVis = 0;
    G.shake = 0; G.shakeTimer = 0; G.collideCd = 0; G.fov = FOV_BASE;
    G.collisionCount = 0;
    G.parts.length = 0; G.pendingFinish = false;
    G.rainAlpha = 1; G.rank = 8; G.prevRank = 8;
    G.lightning.timer = 3.4 + Math.random() * 2.5; G.lightning.flash = 0; G.lightning.boltLife = 0;
    G.prevBoost = false;
    G.lastResult = null;

    player.dist = gridDist(7); player.offset = gridOffset(7); player.targetOffset = player.offset; player.speed = 0;
    player.lap = 1; player.finished = false; player.hitTimer = 0;
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      r.dist = gridDist(i); r.offset = gridOffset(i); r.targetOffset = r.offset; r.speed = 0;
      r.lap = 1; r.finished = false; r.hitTimer = 0; r.wobble = 0; r.tilt = 0; r.brake = 0; r.boostTimer = -2 - i * 0.7; r.laneTimer = 0.3 + i * 0.12;
    }
    updateRanking(true);
    G.prevRank = G.rank;
  }

  function setupTitleScene() {
    player.dist = TITLE_SEG * SEG + SEG * 0.3; player.offset = 0.14; player.targetOffset = 0.14; player.speed = 0;
    player.lap = 1; player.finished = false;
    const deco = [[5.2, 0.52, 5], [9.6, -0.30, 2], [15.5, 0.30, 6], [21.0, -0.52, 3], [30.0, 0.06, 4], [41.0, 0.44, 7], [54.0, -0.2, 1]];
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const d = deco[i];
      r.dist = player.dist + d[0] * SEG; r.offset = d[1]; r.targetOffset = d[1]; r.speed = 0; r.laneTimer = 99;
      r.hitTimer = 0; r.wobble = 0; r.tilt = 0; r.brake = 0; r.boostTimer = -99; r.lap = 1; r.finished = false; r.rank = d[2];
    }
    player.rank = 3;
    G.gauge = 0; G.boostTimer = 0; G.boosting = false; G.drifting = false; G.driftDir = 1; G.slip = 0; G.steerVis = 0;
    G.shake = 0; G.fov = FOV_BASE; G.parts.length = 0;
    G.rainAlpha = 1; G.inTunnel = false;
    updateRanking(true);
  }

  /* ────────────────────────────── UI 상태 ────────────────────────────── */
  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }

  function setBodyState() {
    const s = 'state-' + G.state + (G.inTunnel ? ' in-tunnel' : '');
    if (s !== G.bodyState) { G.bodyState = s; document.body.className = s; }
  }

  function setCount(text, isGo) {
    elCountNum.textContent = text;
    elCountNum.classList.toggle('go', !!isGo);
    elCountdown.classList.remove('hidden');
    elCountdown.classList.remove('pop');
    void elCountdown.offsetWidth;
    elCountdown.classList.add('pop');
  }

  function popup(text, kind) {
    // 같은 종류가 이미 떠 있으면 겹치지 않게 교체
    const kids = Array.prototype.slice.call(elFx.children);
    for (let i = 0; i < kids.length; i++) {
      if (kids[i].dataset.kind === kind && kind !== 'drift') elFx.removeChild(kids[i]);
      else if (kind === 'drift' && kids[i].dataset.kind === 'drift') elFx.removeChild(kids[i]);
    }
    while (elFx.children.length >= 3) elFx.removeChild(elFx.firstChild);
    const d = document.createElement('div');
    d.className = 'pop ' + (kind || '');
    d.dataset.kind = kind || '';
    d.textContent = text;
    elFx.appendChild(d);
    const kill = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    d.addEventListener('animationend', kill);
    setTimeout(kill, 1400);
  }

  /* ────────────────────────────── 설정 토글 ────────────────────────────── */
  function applyToggles() {
    const auto = G.settings.autoGas, muted = G.settings.muted;
    titleAuto.textContent = auto ? '자동 가속 ON' : '자동 가속 OFF';
    titleAuto.classList.toggle('on', auto); titleAuto.classList.toggle('off', !auto);
    pauseAuto.textContent = auto ? '자동 가속 ON' : '자동 가속 OFF';
    pauseAuto.classList.toggle('on', auto); pauseAuto.classList.toggle('off', !auto);
    btnAuto.textContent = auto ? 'AUTO' : 'MANUAL';
    btnAuto.classList.toggle('on', auto); btnAuto.classList.toggle('off', !auto);
    btnGas.classList.toggle('hidden', auto);
    if (auto) G.input.gas = false;

    titleSound.textContent = muted ? '🔇 소리' : '🔊 소리';
    titleSound.classList.toggle('on', !muted); titleSound.classList.toggle('off', muted);
    pauseSound.textContent = muted ? '🔇 소리' : '🔊 소리';
    pauseSound.classList.toggle('on', !muted); pauseSound.classList.toggle('off', muted);
    btnMute.textContent = muted ? '🔇' : '🔊';
    btnMute.classList.toggle('muted', muted);
  }
  function setAuto(v) { G.settings.autoGas = !!v; applyToggles(); API.savePrefs({ autoGas: G.settings.autoGas, muted: G.settings.muted }); audio.click(); }
  function setMuted(v) { G.settings.muted = !!v; audio.setMuted(G.settings.muted); applyToggles(); API.savePrefs({ autoGas: G.settings.autoGas, muted: G.settings.muted }); }

  /* ────────────────────────────── 기록 UI ────────────────────────────── */
  function fmtTime(ms) {
    if (ms == null || !isFinite(ms)) return '—';
    ms = Math.max(0, Math.round(ms));
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000), c = Math.floor((ms % 1000) / 10);
    return m + ':' + String(s).padStart(2, '0') + '.' + String(c).padStart(2, '0');
  }
  function fmtNum(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }

  function renderRecordCard() {
    const r = G.record;
    elRecRank.textContent = r && r.best_rank ? r.best_rank + '위' : '—';
    elRecTime.textContent = r && r.best_time_ms ? fmtTime(r.best_time_ms) : '—';
    elRecDrift.textContent = r && r.best_drift_bonus != null ? fmtNum(r.best_drift_bonus) + '점' : '—';
    elRecordNote.textContent = r && r.races ? ('완주 ' + r.races + '회') : (G.recordLoaded ? '첫 레이스에 도전!' : '기록 불러오는 중…');
  }

  async function loadRecord() {
    try {
      const r = await API.getRecord();
      G.record = r || null;
    } catch (e) { G.record = null; }
    G.recordLoaded = true;
    renderRecordCard();
  }

  /* ────────────────────────────── 1인 로컬 저장 UI (배지 · 토스트 · 저장 관리 패널) ────────────────────────────── */
  let saveOpen = false, savePausedFrom = null, saveToastTimer = 0;

  function fmtClock(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const h = d.getHours(), m = d.getMinutes();
    const ap = h < 12 ? '오전' : '오후';
    let hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + (m < 10 ? '0' + m : m);
  }

  function showSaveToast(msg, sticky) {
    const el = $('saveToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (saveToastTimer) clearTimeout(saveToastTimer);
    saveToastTimer = 0;
    if (!sticky) {
      saveToastTimer = setTimeout(function () {
        const t = $('saveToast'); if (t) t.classList.add('hidden');
        saveToastTimer = 0;
      }, 2800);
    }
  }

  function hideSaveToast() {
    if (saveToastTimer) clearTimeout(saveToastTimer);
    saveToastTimer = 0;
    const el = $('saveToast'); if (el) el.classList.add('hidden');
  }

  function updateSaveBadge(ok, ts, err) {
    const badge = $('titleSaveBadge'), st = $('saveState');
    if (badge) {
      if (ok) {
        badge.textContent = ts ? ('💾 1인 로컬 저장 · ' + fmtClock(ts) + ' 저장') : '💾 1인 로컬 저장 · 자동 기록';
        badge.classList.toggle('has-save', !!(G.record && G.record.best_time_ms));
        badge.classList.remove('bad');
      } else {
        badge.textContent = '⚠ 저장 차단 — 이번 주행만 유지';
        badge.classList.add('bad');
      }
    }
    if (st) {
      if (ok) {
        st.textContent = ts ? ('💾 1인 로컬 저장 · ' + fmtClock(ts) + ' 저장') : '💾 1인 로컬 저장';
        st.classList.remove('bad');
      } else {
        st.textContent = '⚠ 저장 차단 — 이번 주행만 유지';
        st.classList.add('bad');
      }
    }
    const toastEl = $('saveToast');
    if (!ok && err) {
      if (toastEl) toastEl.dataset.kind = 'block';
      showSaveToast(err === 'quota'
        ? '저장 공간이 부족해 이번 주행은 메모리에만 유지돼요. 게임은 계속 진행돼요.'
        : '이 브라우저에서는 저장이 차단돼 이번 주행 동안만 기록이 유지돼요.', true);
    } else if (ok && toastEl && toastEl.dataset.kind === 'block') {
      hideSaveToast();
      toastEl.dataset.kind = '';
    }
  }

  function openSave() {
    const ov = $('saveOverlay');
    if (!ov || saveOpen) return;
    saveOpen = true;
    savePausedFrom = null;
    if (G.state === 'racing' || G.state === 'countdown') {
      // 레이스 중 저장 패널을 열면 일시정지한다
      savePausedFrom = G.state;
      if (G.state === 'racing') pauseRace();
      else G.state = 'paused';
      hide(elPause);
      setBodyState();
    }
    releaseAllInputs();
    ov.classList.remove('hidden');
    $('saveConfirm').classList.add('hidden');
    refreshSavePanel();
    audio.click();
  }

  function closeSave() {
    const ov = $('saveOverlay');
    if (!ov || !saveOpen) return;
    saveOpen = false;
    ov.classList.add('hidden');
    if (savePausedFrom) {
      const back = savePausedFrom;
      savePausedFrom = null;
      if (G.state === 'paused') {
        G.state = back;
        lastFrame = performance.now();
        setBodyState();
      }
    }
    audio.click();
  }

  function refreshSavePanel() {
    const info = $('saveInfo');
    if (!info) return;
    const rec = API.readRecord();
    const meta = API.getMeta();
    const lines = [];
    lines.push('방식 · 💾 1인 로컬 저장 (이 브라우저에만 · 어디에도 전송 안 함)');
    if (rec && rec.best_time_ms) {
      lines.push('최고 순위 · ' + rec.best_rank + '위  /  최고 기록 · ' + fmtTime(rec.best_time_ms));
      lines.push('베스트 랩 · ' + (rec.best_lap_ms ? fmtTime(rec.best_lap_ms) : '—') + '  /  드리프트 보너스 · ' + fmtNum(rec.best_drift_bonus) + '점');
      lines.push('완주 · ' + (rec.races || 0) + '판');
    } else {
      lines.push('최고 순위 · 아직 없음  /  최고 기록 · 아직 없음');
      lines.push('베스트 랩 · 아직 없음  /  드리프트 보너스 · 아직 없음');
    }
    if (meta && meta.savedAt) lines.push('마지막 저장 · ' + fmtClock(meta.savedAt));
    const pf = API.loadPrefs();
    lines.push('설정 · 자동 가속 ' + (pf.autoGas ? 'ON' : 'OFF') + ' · 소리 ' + (pf.muted ? 'OFF' : 'ON'));
    if (!API.storageOk && API.storageError) {
      lines.push('⚠ 브라우저 저장 ' + (API.storageError === 'quota' ? '공간 부족' : '차단') + ' — 이번 주행 동안만 메모리 유지');
    }
    info.textContent = lines.join('\n');
  }

  function resetSaveFlow() {
    const cf = $('saveConfirm'); if (cf) cf.classList.remove('hidden');
  }
  function cancelResetSave() {
    const cf = $('saveConfirm'); if (cf) cf.classList.add('hidden');
  }
  function doResetSave() {
    API.resetAll();
    G.record = null;
    G.settings.autoGas = true;
    G.settings.muted = false;
    audio.setMuted(false);
    applyToggles();
    renderRecordCard();
    updateSaveBadge(API.storageOk && API.lastSaveOk, 0, API.storageError);
    const cf = $('saveConfirm'); if (cf) cf.classList.add('hidden');
    refreshSavePanel();
    showSaveToast('저장 기록을 초기화했어요 (1인 로컬 저장)', false);
  }

  function bootData() {
    API.onStatusChange = function (ok, ts) {
      updateSaveBadge(ok, ts, API.storageError);
      if (saveOpen) refreshSavePanel();
    };
    API.detect();
    const pf = API.loadPrefs();
    G.settings.autoGas = pf.autoGas !== false;
    G.settings.muted = !!pf.muted;
    audio.setMuted(G.settings.muted);
    applyToggles();
    loadRecord().then(function () {
      updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
    });
  }

  /* ────────────────────────────── 흐름 ────────────────────────────── */
  function startRace() {
    audio.init(); audio.resume(); audio.click();
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    resetRace();
    hide(elTitle); hide(elResult); hide(elPause); hide(elHow);
    show(elHud); show(elControls);
    G.state = 'countdown'; G.countdownT = 3.0; G.lastCount = 99; G.goFlash = 0;
    setCount('3', false); G.lastCount = 3;
    audio.setDrift(false, 0);
    setBodyState();
  }

  function goTitle() {
    G.state = 'title';
    hide(elHud); hide(elControls); hide(elCountdown); hide(elPause); hide(elResult); hide(elHow);
    show(elTitle);
    setupTitleScene();
    audio.setEngine(false, 0, false, false);
    audio.setDrift(false, 0);
    audio.setRain(0.6, false);
    setBodyState();
  }

  function pauseRace() {
    if (G.state !== 'racing') return;
    G.state = 'paused';
    show(elPause);
    audio.setEngine(false, 0, false, G.inTunnel); audio.setDrift(false, 0);
    setBodyState();
  }
  function resumeRace() {
    if (G.state !== 'paused') return;
    G.state = 'racing';
    hide(elPause);
    lastFrame = performance.now();
    setBodyState();
  }

  function finishRace() {
    G.state = 'finished';
    G.drifting = false;
    updateRanking(true);
    const rank = G.rank;
    const totalMs = Math.round(G.raceTime * 1000);
    const bestLapMs = isFinite(G.bestLap) ? Math.round(G.bestLap * 1000) : 0;
    const driftBonus = Math.round(G.driftBonus);
    G.lastResult = { rank: rank, totalMs: totalMs, bestLapMs: bestLapMs, driftBonus: driftBonus, boosts: G.boostsUsed };

    hide(elControls); hide(elCountdown);
    elResRank.textContent = String(rank);
    elResTime.textContent = fmtTime(totalMs);
    elResLap.textContent = bestLapMs ? fmtTime(bestLapMs) : '—';
    elResDrift.textContent = fmtNum(driftBonus) + '점';
    elResBoosts.textContent = G.boostsUsed + '회';
    elResTimeNew.classList.add('hidden'); elResDriftNew.classList.add('hidden');
    elResRecord.textContent = '기록 저장 중…';
    show(elResult);
    audio.finish(rank); audio.setEngine(false, 0, false, false); audio.setDrift(false, 0);
    setBodyState();

    const run = { rank: rank, time_ms: totalMs, best_lap_ms: bestLapMs, drift_bonus: driftBonus };
    API.postRecord(run).then(function (res) {
      if (!res || !res.record) {
        elResRecord.textContent = '기록을 저장하지 못했어요 — 이번 완주만 유지됩니다.';
        return;
      }
      G.record = res.record;
      renderRecordCard();
      const u = res.flags || {};
      let msg = '';
      if (!API.lastSaveOk) {
        msg = '⚠ 저장 차단 — 이번 완주는 이 화면에서만 유지됩니다.';
      } else if (u.newBestRank || u.newBestTime || u.newBestLap || u.newBestDrift) {
        const parts = [];
        if (u.newBestRank) parts.push('최고 순위');
        if (u.newBestTime) parts.push('최고 기록');
        if (u.newBestLap) parts.push('베스트 랩');
        if (u.newBestDrift) parts.push('드리프트 보너스');
        msg = '🎉 개인 최고 기록 갱신! (' + parts.join(' · ') + ') · 💾 1인 로컬 저장';
      } else {
        msg = '💾 1인 로컬 저장 완료 · 개인 최고 기록은 ' + (res.record && res.record.best_rank ? res.record.best_rank + '위 · ' + fmtTime(res.record.best_time_ms) : '아직 없음');
      }
      elResRecord.textContent = msg;
      elResTimeNew.classList.toggle('hidden', !u.newBestTime);
      elResDriftNew.classList.toggle('hidden', !u.newBestDrift);
      updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
    }).catch(function () {
      elResRecord.textContent = '기록을 저장하지 못했어요 — 이번 완주만 유지됩니다.';
    });
  }

  /* ────────────────────────────── 레이스 업데이트 ────────────────────────────── */
  function updateRanking(silent) {
    const arr = racers.slice().sort(function (a, b) { return b.dist - a.dist; });
    for (let i = 0; i < arr.length; i++) arr[i].rank = i + 1;
    G.rank = player.rank;
    if (!silent && G.state === 'racing' && G.raceTime > 1.0) {
      if (G.rank !== G.prevRank) {
        if (G.rank < G.prevRank) { popup('추월! ' + G.rank + '위 ▲', 'overtake'); audio.overtake(true); }
        else { popup('추월당함 ' + G.rank + '위 ▼', 'overtaken'); audio.overtake(false); }
        G.prevRank = G.rank;
      }
    }
  }

  function updatePlayer(dt) {
    const p = player;
    const info = segmentAt(p.dist);
    const seg = info.seg;
    const st = G.input;
    const steer = (st.right ? 1 : 0) - (st.left ? 1 : 0);
    const gasOn = G.settings.autoGas || st.gas;
    const sp = p.speed / MAX_SPEED;
    const slope = seg.slope;

    let maxNow = MAX_SPEED * (1 - clamp(slope * 0.45, -0.035, 0.055));
    if (G.boostTimer > 0) {
      maxNow *= BOOST_MULT;
      G.boostTimer -= dt;
      if (G.boostTimer <= 0) { G.boostTimer = 0; G.boosting = false; }
    }

    // 가속 / 감속
    if (G.boosting) p.speed += 10500 * (1 - Math.min(1, p.speed / maxNow) * 0.72) * dt;
    else if (gasOn) p.speed += 4500 * (1 - Math.min(1, p.speed / maxNow) * 0.78) * dt;
    else p.speed -= 2500 * dt;
    if (p.speed > maxNow) p.speed = Math.max(maxNow, p.speed - 6000 * dt);
    if (p.speed < 0) p.speed = 0;

    // 조향 + 드리프트
    //  DRIFT 버튼을 누르고 조향하면 미끄러짐 시작(방향 고정). 버튼을 누르는 동안 유지되며,
    //  조향으로 각도·위치를 조절한다(카운터 스티어로 차체 세우기). 버튼을 떼면 종료.
    const dx = dt * 2.15 * (0.4 + 0.6 * Math.min(1, p.speed / MAX_SPEED));
    let drifting = false;
    if (st.drift && p.speed > MAX_SPEED * 0.4) {
      if (!G.drifting) {
        if (steer !== 0) { G.drifting = true; G.driftDir = steer; }
      }
      drifting = G.drifting;
    } else {
      G.drifting = false;
    }
    const centri = drifting ? 0.12 : CENTRIFUGAL;
    p.offset += steer * dx * (drifting ? 1.35 : 1.0);
    p.offset -= dx * Math.min(1, p.speed / MAX_SPEED) * seg.curve * centri;

    // 벽 긁힘
    const lim = 0.93;
    if (Math.abs(p.offset) > lim) {
      const side = p.offset > 0 ? 1 : -1;
      p.offset = side * lim;
      if (p.speed > MAX_SPEED * 0.22) {
        p.speed *= (1 - 1.9 * dt);
        G.shake = Math.max(G.shake, 5.5);
        if (G.shakeTimer <= 0) { audio.scrape(); G.shakeTimer = 0.14; }
        spawnSparks(side, 3, 0.9);
      }
    } else if (G.shakeTimer > 0) G.shakeTimer -= dt;
    if (G.shakeTimer < 0) G.shakeTimer = 0;

    // 드리프트 게이지
    if (drifting) {
      const gain = dt * (22 + Math.abs(seg.curve) * 6.5 + Math.abs(steer) * 8) * Math.min(1.15, sp * 1.15);
      const before = G.gauge;
      G.gauge = Math.min(100, G.gauge + gain);
      const real = G.gauge - before;
      G.driftAccum += real;
      G.driftBonus += real * 9;
      G.comboTimer = 2.3;
      if (G.driftAccum >= 25) {
        G.driftAccum -= 25; G.combo++;
        popup('DRIFT +' + Math.round(25 * 9) + (G.combo > 1 ? '  ×' + G.combo : ''), 'drift');
        audio.driftPing(G.combo);
      }
    }
    if (G.comboTimer > 0) { G.comboTimer -= dt; if (G.comboTimer <= 0) G.combo = 0; }

    // 부스트 (누르는 순간 판정)
    if (st.boost && !G.prevBoost) {
      if (G.boostTimer <= 0 && G.gauge >= 25) {
        G.boostTimer = 1.0 + (G.gauge / 100) * 2.1;
        G.gauge = 0; G.boosting = true; G.boostsUsed++;
        G.shake = Math.max(G.shake, 8.5);
        audio.boostBurst(); popup('BOOST!', 'boost');
      } else if (G.boostTimer <= 0) {
        popup('게이지 25% 이상 충전 필요', 'dim'); audio.click();
      }
    }
    G.prevBoost = st.boost;

    // 시각용 슬립 / 조향
    G.steerVis += (steer - G.steerVis) * Math.min(1, dt * 10);
    const slipTarget = drifting ? clamp(G.driftDir * 0.58 + steer * 0.42, -1, 1) : clamp(-seg.curve * 0.055 * Math.min(1, sp), -0.3, 0.3);
    G.slip += (slipTarget - G.slip) * Math.min(1, dt * 7);

    // 전진
    p.dist += p.speed * dt;

    // 랩 카운트
    const lapIdx = Math.floor(p.dist / LEN);
    if (lapIdx + 1 > G.lap) {
      const lt = G.raceTime - G.lapStart;
      if (lt > 2) {
        G.lapTimes.push(lt);
        if (lt < G.bestLap) G.bestLap = lt;
      }
      G.lapStart = G.raceTime;
      G.lap = lapIdx + 1;
      if (G.lap > LAPS) { G.pendingFinish = true; return; }
      popup('LAP ' + G.lap + ' / ' + LAPS + (lt > 2 ? '   ' + fmtTime(lt * 1000) : ''), 'lap');
      audio.overtake(true);
    }

    // 물보라 / 스파크
    if (G.drifting) {
      spawnSpray(-1, 3, 1.15); spawnSpray(1, 3, 1.15);
      if (Math.random() < 0.6) spawnSparks(G.driftDir >= 0 ? -1 : 1, 1, 0.85);
    } else if (sp > 0.72) {
      if (Math.random() < 0.65) spawnSpray(Math.random() < 0.5 ? -1 : 1, 1, 0.4);
    }
    if (G.boosting) { if (Math.random() < 0.7) spawnSpray(Math.random() < 0.5 ? -1 : 1, 1, 0.7); }
  }

  function updateRivals(dt) {
    const p = player;
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const info = segmentAt(r.dist);
      const seg = info.seg;
      const curve = seg.curve;

      let top = r.top * (1 - Math.min(0.17, Math.abs(curve) * 0.026 * (1.2 - r.skill)));
      top *= 1 - clamp(seg.slope * 0.45, -0.035, 0.055);

      // 러버밴딩 — 배틀이 팽팽하도록
      const gap = r.dist - p.dist;
      if (gap < -3500) top *= 1 + Math.min(0.095, (-gap - 3500) / 52000);
      else if (gap > 5200) top *= 1 - Math.min(0.085, (gap - 5200) / 50000);

      // 라이벌 미니 니트로 (직선에서 가끔)
      r.boostTimer -= dt;
      if (r.boostTimer <= -7 - (i % 3) * 1.3) {
        if (Math.abs(curve) < 0.7 && r.speed > MAX_SPEED * 0.68) r.boostTimer = 1.3;
        else r.boostTimer = -2.5;
      }
      if (r.boostTimer > 0) top *= 1.16;

      const acc = top > r.speed ? 2.6 : 3.0;
      r.speed += (top - r.speed) * Math.min(1, dt * acc);
      if (r.speed < 0) r.speed = 0;
      r.dist += r.speed * dt;

      // 차선 / 추월 AI
      r.laneTimer -= dt;
      if (r.laneTimer <= 0) {
        r.laneTimer = 0.65 + Math.random() * 0.8;
        let want = r.bias - Math.sign(curve) * Math.min(0.40, Math.abs(curve) * 0.115);
        let ahead = null, minD = 3600;
        for (let k = 0; k < racers.length; k++) {
          const o = racers[k];
          if (o === r) continue;
          const dz = o.dist - r.dist;
          if (dz > 40 && dz < minD && Math.abs(o.offset - r.offset) < 0.30) {
            if (o === p || o.speed < r.speed + 500) { minD = dz; ahead = o; }
          }
        }
        if (ahead) {
          let dir = ahead.offset > r.offset ? -1 : (ahead.offset < r.offset ? 1 : (curve > 0 ? -1 : 1));
          want = ahead.offset + dir * 0.62;
          if (Math.abs(want) > 0.85) want = ahead.offset - dir * 0.62;
        }
        r.targetOffset = clamp(want, -0.86, 0.86);
      }
      const move = 0.95 * dt;
      const dOff = r.targetOffset - r.offset;
      if (Math.abs(dOff) > move) r.offset += Math.sign(dOff) * move; else r.offset = r.targetOffset;
      r.offset = clamp(r.offset, -0.9, 0.9);

      if (r.hitTimer > 0) { r.hitTimer -= dt; r.wobble = Math.sin(G.t * 34 + i) * Math.max(0, r.hitTimer) * 1.6; }
      else r.wobble *= Math.max(0, 1 - dt * 6);

      r.brake = top < r.speed - 350 ? 1 : Math.max(0, r.brake - dt * 4);
      r.tilt += ((-curve * 0.018 * Math.min(1, r.speed / MAX_SPEED)) - r.tilt) * Math.min(1, dt * 5);
      const li = Math.floor(r.dist / LEN) + 1;
      r.finished = li > LAPS;
      r.lap = clamp(li, 1, LAPS);
    }
  }

  function resolveCollisions(dt) {
    G.collideCd = Math.max(0, G.collideCd - dt);
    if (G.collideCd > 0) return;
    const p = player;
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const dz = r.dist - p.dist;
      if (Math.abs(dz) < 300 && Math.abs(r.offset - p.offset) < 0.235) {
        const dir = p.offset >= r.offset ? 1 : -1;
        p.offset = clamp(p.offset + dir * 0.07, -0.93, 0.93);
        r.offset = clamp(r.offset - dir * 0.06, -0.9, 0.9); r.targetOffset = r.offset;
        p.speed *= 0.86; r.speed *= 0.88;
        r.hitTimer = 0.55; r.wobble = 0.8;
        G.shake = Math.max(G.shake, 10); G.collideCd = 0.55;
        G.collisionCount++;
        audio.collision(0.9); burstSparks();
        popup('충돌!', 'hit');
        break;
      }
    }
  }

  function updateRacing(dt) {
    G.raceTime += dt;
    updatePlayer(dt);
    if (G.pendingFinish) { G.pendingFinish = false; finishRace(); return; }
    updateRivals(dt);
    resolveCollisions(dt);
    updateRanking(false);
    if (G.rank < G.prevRank) audio.driftPing(0);
    G.bgOffset += (segmentAt(player.dist).seg.curve * (player.speed / MAX_SPEED)) * dt * 26;
    if (G.bgOffset > 1e6 || G.bgOffset < -1e6) G.bgOffset = 0;
  }

  function triggerLightning(xFrac) {
    const L = G.lightning;
    L.flash = 1; L.boltLife = 0.34;
    // HUD 아래 보이는 하늘 영역에 번개가 치도록
    const x0 = W * (xFrac != null ? xFrac : (0.14 + Math.random() * 0.72));
    const y0 = HORIZON * (0.44 + Math.random() * 0.07);
    const pts = [[x0, y0]];
    let x = x0, y = y0;
    const yEnd = HORIZON * (0.93 + Math.random() * 0.06);
    while (y < yEnd) {
      y += (yEnd - y0) * (0.1 + Math.random() * 0.15);
      x += (Math.random() - 0.5) * W * 0.2;
      pts.push([x, Math.min(y, HORIZON)]);
    }
    // 곁가지 하나
    if (pts.length > 3) {
      const bi = 2 + Math.floor(Math.random() * (pts.length - 3));
      const bx = pts[bi][0], by = pts[bi][1];
      const dir = bx > W * 0.5 ? -1 : 1;
      L.branch = [[bx, by], [bx + dir * W * 0.06, by + HORIZON * 0.08], [bx + dir * W * 0.09, by + HORIZON * 0.16], [bx + dir * W * 0.15, by + HORIZON * 0.22]];
    } else L.branch = null;
    L.bolt = pts;
    L.timer = 5.2 + Math.random() * 6.5;
    audio.thunder(0.22 + Math.random() * 0.5, 0.72 + Math.random() * 0.28);
  }

  function updateAmbient(dt) {
    const L = G.lightning;
    if (L.flash > 0) L.flash = Math.max(0, L.flash - dt * 2.1);
    if (L.boltLife > 0) L.boltLife -= dt;
    if (!G.inTunnel && L.timer > 0) {
      L.timer -= dt;
      if (L.timer <= 0) triggerLightning();
    } else if (G.inTunnel) {
      L.timer = Math.max(L.timer, 1.6);
    }

    const targetRain = G.inTunnel ? 0 : 1;
    G.rainAlpha += (targetRain - G.rainAlpha) * Math.min(1, dt * (G.inTunnel ? 7.5 : 4.5));
    if (G.rainAlpha < 0.004) G.rainAlpha = 0;
    if (!G.inTunnel && G.rainAlpha > 0.996) G.rainAlpha = 1;

    G.shake *= Math.max(0, 1 - dt * 7);
    if (G.shake < 0.05) G.shake = 0;

    const fovTarget = G.boosting ? FOV_BASE + 13 : FOV_BASE;
    G.fov += (fovTarget - G.fov) * Math.min(1, dt * 4.5);

    // 빗줄기
    const wind = -0.26 + Math.sin(G.t * 0.7) * 0.04;
    for (let i = 0; i < G.rain.length; i++) {
      const d = G.rain[i];
      d.y += d.sp * dt; d.x += wind * d.sp * dt;
      if (d.y > H + 30) { d.y = rnd(-60, -10); d.x = rnd(-W * 0.2, W * 1.15); }
      if (d.x < -W * 0.35) d.x += W * 1.5;
    }
    for (let i = 0; i < G.rainNear.length; i++) {
      const d = G.rainNear[i];
      d.y += d.sp * dt; d.x += wind * 1.1 * d.sp * dt;
      if (d.y > H + 40) { d.y = rnd(-90, -20); d.x = rnd(-W * 0.2, W * 1.2); }
      if (d.x < -W * 0.4) d.x += W * 1.6;
    }
    // 노면 물튀김
    for (let i = 0; i < G.splashes.length; i++) {
      const s = G.splashes[i];
      s.life += dt;
      if (s.life > s.max) {
        s.life = 0; s.max = rnd(0.3, 0.55);
        s.x = rnd(0, W); s.y = HORIZON + rnd(H * 0.12, H * 0.55); s.r = rnd(4, 12);
      }
    }
    // 파티클
    for (let i = G.parts.length - 1; i >= 0; i--) {
      const p = G.parts[i];
      p.life += dt;
      if (p.life >= p.max) { G.parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'spark') p.vy += 640 * dt;
      else p.vy += 40 * dt;
    }
  }

  /* ────────────────────────────── 파티클 ────────────────────────────── */
  function spawnSpray(side, n, power) {
    const v = G.viz;
    for (let i = 0; i < n; i++) {
      G.parts.push({
        kind: 'spray',
        x: v.cx + side * v.dw * 0.335 + rnd(-7, 7) + G.steerVis * 4,
        y: v.cy - v.dh * 0.03 + rnd(-4, 4),
        vx: side * rnd(26, 120) * power + rnd(-30, 30) - G.steerVis * 46,
        vy: rnd(24, 96) * power,
        life: 0, max: rnd(0.32, 0.6), r: rnd(3, 6), grow: rnd(26, 48)
      });
    }
  }
  function spawnSparks(side, n, power) {
    const v = G.viz;
    for (let i = 0; i < n; i++) {
      G.parts.push({
        kind: 'spark',
        x: v.cx + side * v.dw * (0.30 + Math.random() * 0.14), y: v.cy - v.dh * rnd(0.04, 0.3),
        vx: side * rnd(90, 300) * power + rnd(-60, 60), vy: -rnd(60, 250) * power,
        life: 0, max: rnd(0.2, 0.42), r: 1.5, grow: 0
      });
    }
  }
  function burstSparks() {
    const v = G.viz;
    for (let i = 0; i < 18; i++) {
      const a = rnd(-Math.PI, 0);
      G.parts.push({
        kind: 'spark', x: v.cx + rnd(-v.dw * 0.3, v.dw * 0.3), y: v.cy - v.dh * rnd(0.1, 0.45),
        vx: Math.cos(a) * rnd(80, 360), vy: Math.sin(a) * rnd(120, 420),
        life: 0, max: rnd(0.25, 0.52), r: 1.8, grow: 0
      });
    }
  }

  /* ============================================================================
   * 렌더링
   * ========================================================================== */
  function quad(c, ax, ay, bx, by, cx, cy, dx, dy) {
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(cx, cy); c.lineTo(dx, dy); c.closePath(); c.fill();
  }
  function archPath(c, cx, floorY, sw, wh, ah) {
    c.beginPath();
    c.moveTo(cx - sw, floorY);
    c.lineTo(cx - sw, floorY - wh);
    c.bezierCurveTo(cx - sw * 0.6, floorY - wh - ah * 1.3, cx + sw * 0.6, floorY - wh - ah * 1.3, cx + sw, floorY - wh);
    c.lineTo(cx + sw, floorY);
  }

  function drawSea(c) {
    const y0 = HORIZON, gh = H - y0;
    const grad = c.createLinearGradient(0, y0, 0, H);
    grad.addColorStop(0, '#31597f'); grad.addColorStop(0.1, '#1e4267'); grad.addColorStop(0.42, '#0f2a48'); grad.addColorStop(1, '#05111f');
    c.fillStyle = grad; c.fillRect(0, y0, W, gh);

    const hz = c.createLinearGradient(0, y0 - 4, 0, y0 + 30);
    hz.addColorStop(0, 'rgba(150,200,240,0)'); hz.addColorStop(0.25, 'rgba(165,208,246,0.45)'); hz.addColorStop(1, 'rgba(80,140,200,0)');
    c.fillStyle = hz; c.fillRect(0, y0 - 4, W, 34);

    const t = G.t;
    c.save();
    c.lineCap = 'round';
    for (let r = 0; r < 16; r++) {
      const tt = r / 15;
      const y = y0 + 5 + Math.pow(tt, 2.1) * (gh * 0.95);
      const amp = 1.2 + tt * 8.5;
      const wl = 34 + tt * 132;
      const alpha = 0.055 + tt * 0.22;
      const phase = t * (0.25 + tt * 0.9) + r * 1.37;
      c.strokeStyle = 'rgba(178,216,246,' + alpha.toFixed(3) + ')';
      c.lineWidth = 0.7 + tt * 2.3;
      const cnt = Math.ceil(W / wl) + 2;
      for (let k = -1; k < cnt; k++) {
        const bx = mod(k * wl + phase * wl * 0.4, W + wl) - wl * 0.5;
        c.beginPath();
        c.moveTo(bx, y);
        c.quadraticCurveTo(bx + wl * 0.25, y - amp, bx + wl * 0.5, y);
        c.stroke();
      }
    }
    // 가까운 큰 너울
    for (let s = 0; s < 4; s++) {
      const yy = y0 + gh * (0.5 + s * 0.14);
      const a = 6 + s * 3.4;
      c.strokeStyle = 'rgba(190,224,250,' + (0.10 + s * 0.035).toFixed(3) + ')';
      c.lineWidth = 1.6 + s * 1.0;
      c.beginPath();
      for (let px = -20; px <= W + 20; px += 14) {
        const py = yy + Math.sin(px * 0.028 + t * (1.1 + s * 0.25) + s * 1.7) * a + Math.sin(px * 0.011 - t * 0.6) * a * 0.6;
        if (px === -20) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
    c.restore();
  }

  function drawWrapped(c, img, x, y, h) {
    const sc = h / img.height, dw = img.width * sc;
    let px = mod(x, dw) - dw;
    let guard = 0;
    while (px < W && guard < 8) { c.drawImage(img, px, y, dw, h); px += dw; guard++; }
  }

  function drawBackdrop(c, inTun) {
    if (inTun) { c.drawImage(tunnelBg, 0, 0, W, H); return; }
    c.drawImage(skyCanvas, 0, 0, W, HORIZON + 8);
    const offA = mod(G.bgOffset * 0.5, 1) * cloudA.width;
    drawWrapped(c, cloudA, -offA, -HORIZON * 0.06, HORIZON * 0.66);
    const offB = mod(G.bgOffset * 0.9 + 220, cloudB.width);
    drawWrapped(c, cloudB, -offB, HORIZON * 0.16, HORIZON * 0.78);
    const L = G.lightning;
    if (L.flash > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(0, 0, 0, HORIZON);
      g.addColorStop(0, 'rgba(150,190,255,' + (0.36 * L.flash).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(120,170,240,' + (0.10 * L.flash).toFixed(3) + ')');
      c.fillStyle = g; c.fillRect(0, 0, W, HORIZON + 2);
      c.restore();
    }
    drawSea(c);
    // 수평선 안개 (바다와 하늘 경계)
    const mg = c.createLinearGradient(0, HORIZON - 12, 0, HORIZON + 14);
    mg.addColorStop(0, 'rgba(110,150,190,0)'); mg.addColorStop(0.45, 'rgba(120,160,200,0.32)'); mg.addColorStop(1, 'rgba(60,100,150,0)');
    c.fillStyle = mg; c.fillRect(0, HORIZON - 12, W, 28);
  }

  function drawChecker(c, seg, fog, fogHex) {
    const sx1 = seg.sx1, sy1 = seg.sy1, sw1 = seg.sw1, sx2 = seg.sx2, sy2 = seg.sy2, sw2 = seg.sw2;
    const cols = 16;
    c.fillStyle = fogged('#eef4fa', fog, fogHex);
    const row = seg.index % 2;
    for (let i = 0; i < cols; i++) {
      if ((i + row) % 2 === 0) {
        const a1 = -1 + (2 * i) / cols, b1 = -1 + (2 * (i + 1)) / cols;
        quad(c, sx1 + a1 * sw1, sy1, sx1 + b1 * sw1, sy1, sx2 + b1 * sw2, sy2, sx2 + a1 * sw2, sy2);
      }
    }
  }

  function drawOutdoorEnv(c, seg) {
    const th = THEMES[seg.theme], fog = seg.fog, fogHex = th.fog;
    const sx1 = seg.sx1, sy1 = seg.sy1, sw1 = seg.sw1, sx2 = seg.sx2, sy2 = seg.sy2, sw2 = seg.sw2;
    const altR = ((seg.index / 3) | 0) % 2 === 0;

    // 노면
    c.fillStyle = fogged(altR ? th.roadA : th.roadB, fog, fogHex);
    quad(c, sx1 - sw1, sy1, sx1 + sw1, sy1, sx2 + sw2, sy2, sx2 - sw2, sy2);
    if (seg.checker) drawChecker(c, seg, fog, fogHex);

    // 럼블 스트립
    const r1 = sw1 * 0.115, r2 = sw2 * 0.115;
    c.fillStyle = fogged(altR ? th.rumbleA : th.rumbleB, fog, fogHex);
    quad(c, sx1 - sw1, sy1, sx1 - sw1 + r1, sy1, sx2 - sw2 + r2, sy2, sx2 - sw2, sy2);
    quad(c, sx1 + sw1 - r1, sy1, sx1 + sw1, sy1, sx2 + sw2, sy2, sx2 + sw2 - r2, sy2);

    // 차선 점선
    if (seg.dash) {
      c.fillStyle = fogged(th.lane, fog, fogHex);
      for (let k = -1; k <= 1; k += 2) {
        const o = k / 3;
        const c1 = sx1 + o * sw1, c2 = sx2 + o * sw2;
        const h1 = sw1 * 0.022, h2 = sw2 * 0.022;
        quad(c, c1 - h1, sy1, c1 + h1, sy1, c2 + h2, sy2, c2 - h2, sy2);
      }
    }

    // 높은 난간 (배리어)
    const bh1 = sw1 * th.barrierRatio, bh2 = sw2 * th.barrierRatio;
    const e1 = sw1 * 1.045, e2 = sw2 * 1.045;
    c.fillStyle = fogged(th.barrierFace, fog, fogHex);
    quad(c, sx1 - e1, sy1, sx1 - e1, sy1 - bh1, sx2 - e2, sy2 - bh2, sx2 - e2, sy2);
    quad(c, sx1 + e1, sy1, sx1 + e1, sy1 - bh1, sx2 + e2, sy2 - bh2, sx2 + e2, sy2);
    // 안쪽 그늘
    c.fillStyle = fogged(th.barrierDark, fog, fogHex);
    const d1 = sw1 * 0.055, d2 = sw2 * 0.055;
    quad(c, sx1 - e1 + d1, sy1, sx1 - e1 + d1, sy1 - bh1 * 0.84, sx2 - e2 + d2, sy2 - bh2 * 0.84, sx2 - e2 + d2, sy2);
    quad(c, sx1 + e1 - d1, sy1, sx1 + e1 - d1, sy1 - bh1 * 0.84, sx2 + e2 - d2, sy2 - bh2 * 0.84, sx2 + e2 - d2, sy2);
    // 상단 레일 하이라이트
    c.strokeStyle = fogged(th.barrierTop, fog, fogHex);
    c.lineWidth = Math.max(0.8, sw1 * 0.036);
    c.beginPath(); c.moveTo(sx1 - e1, sy1 - bh1); c.lineTo(sx2 - e2, sy2 - bh2); c.stroke();
    c.beginPath(); c.moveTo(sx1 + e1, sy1 - bh1); c.lineTo(sx2 + e2, sy2 - bh2); c.stroke();
    // 대교 난간: 중간 가로 레일 하나 더 (높은 이중 난간)
    if (seg.theme === 'bridge') {
      c.strokeStyle = fogged(th.barrierTop, fog * 0.86, fogHex);
      c.lineWidth = Math.max(0.6, sw1 * 0.02);
      c.beginPath(); c.moveTo(sx1 - e1, sy1 - bh1 * 0.55); c.lineTo(sx2 - e2, sy2 - bh2 * 0.55); c.stroke();
      c.beginPath(); c.moveTo(sx1 + e1, sy1 - bh1 * 0.55); c.lineTo(sx2 + e2, sy2 - bh2 * 0.55); c.stroke();
    }
    // 난간 기둥
    if (seg.index % 4 === 0 && sw1 > 5) {
      c.fillStyle = fogged(th.post, fog, fogHex);
      const ph = bh1 * 1.3, pw = sw1 * 0.035;
      quad(c, sx1 - e1 - pw, sy1, sx1 - e1 - pw, sy1 - ph, sx1 - e1 + pw, sy1 - ph, sx1 - e1 + pw, sy1);
      quad(c, sx1 + e1 - pw, sy1, sx1 + e1 - pw, sy1 - ph, sx1 + e1 + pw, sy1 - ph, sx1 + e1 + pw, sy1);
    }

    // 터널 출구 (안에서 볼 때 빛나는 개구부)
    if (seg.index === TUNNEL_END && G.inTunnel) drawExitPortal(c, seg);
  }

  function drawTunnelEnv(c, seg) {
    const th = THEMES.tunnel, fog = seg.fog, fogHex = th.fog;
    const sx1 = seg.sx1, sy1 = seg.sy1, sw1 = seg.sw1, sx2 = seg.sx2, sy2 = seg.sy2, sw2 = seg.sw2;
    const altR = ((seg.index / 3) | 0) % 2 === 0;
    const altW = seg.index % 2 === 0;

    // 노면
    c.fillStyle = fogged(altR ? th.roadA : th.roadB, fog, fogHex);
    quad(c, sx1 - sw1, sy1, sx1 + sw1, sy1, sx2 + sw2, sy2, sx2 - sw2, sy2);
    // 럼블 (시안 발광 경계)
    const r1 = sw1 * 0.105, r2 = sw2 * 0.105;
    c.fillStyle = fogged(altR ? th.rumbleA : th.rumbleB, fog, fogHex);
    quad(c, sx1 - sw1, sy1, sx1 - sw1 + r1, sy1, sx2 - sw2 + r2, sy2, sx2 - sw2, sy2);
    quad(c, sx1 + sw1 - r1, sy1, sx1 + sw1, sy1, sx2 + sw2, sy2, sx2 + sw2 - r2, sy2);
    // 차선
    if (seg.dash) {
      c.fillStyle = fogged(th.lane, fog, fogHex);
      for (let k = -1; k <= 1; k += 2) {
        const o = k / 3;
        const c1 = sx1 + o * sw1, c2 = sx2 + o * sw2;
        const h1 = sw1 * 0.02, h2 = sw2 * 0.02;
        quad(c, c1 - h1, sy1, c1 + h1, sy1, c2 + h2, sy2, c2 - h2, sy2);
      }
    }
    if (seg.pad) drawPadChevrons(c, seg);

    // 벽 · 아치 천장
    const e1 = sw1 * 1.03, e2 = sw2 * 1.03;
    const wh1 = sw1 * 0.60, wh2 = sw2 * 0.60;
    const ah1 = sw1 * 0.50, ah2 = sw2 * 0.50;
    c.fillStyle = fogged(altW ? th.wallA : th.wallB, fog, fogHex);
    quad(c, sx1 - e1, sy1, sx1 - e1, sy1 - wh1, sx2 - e2, sy2 - wh2, sx2 - e2, sy2);
    quad(c, sx1 + e1, sy1, sx1 + e1, sy1 - wh1, sx2 + e2, sy2 - wh2, sx2 + e2, sy2);
    c.fillStyle = fogged(altW ? th.ceilA : th.ceilB, fog, fogHex);
    c.beginPath();
    c.moveTo(sx1 - e1, sy1 - wh1);
    c.bezierCurveTo(sx1 - e1 * 0.6, sy1 - wh1 - ah1 * 1.3, sx1 + e1 * 0.6, sy1 - wh1 - ah1 * 1.3, sx1 + e1, sy1 - wh1);
    c.lineTo(sx2 + e2, sy2 - wh2);
    c.bezierCurveTo(sx2 + e2 * 0.6, sy2 - wh2 - ah2 * 1.3, sx2 - e2 * 0.6, sy2 - wh2 - ah2 * 1.3, sx2 - e2, sy2 - wh2);
    c.closePath(); c.fill();

    // 벽면 네온 스트립
    const n1 = sw1 * 0.026, n2 = sw2 * 0.026;
    const ny1 = sy1 - wh1 * 0.44, ny2 = sy2 - wh2 * 0.44;
    c.fillStyle = fogged(th.neon, fog, fogHex);
    quad(c, sx1 - e1, ny1 - n1, sx1 - e1, ny1 + n1, sx2 - e2, ny2 + n2, sx2 - e2, ny2 - n2);
    quad(c, sx1 + e1, ny1 - n1, sx1 + e1, ny1 + n1, sx2 + e2, ny2 + n2, sx2 + e2, ny2 - n2);

    // 벽면 상단 패널 구분선 (원근감 보강) — 카메라 바로 앞 거대 세그먼트는 화면 밖으로 지나가므로 생략
    if (sw1 < 620) {
      const py1 = sy1 - wh1 * 0.8, py2 = sy2 - wh2 * 0.8, pw1 = sw1 * 0.008, pw2 = sw2 * 0.008;
      c.fillStyle = fogged('#1c5284', fog, fogHex);
      quad(c, sx1 - e1, py1 - pw1, sx1 - e1, py1 + pw1, sx2 - e2, py2 + pw2, sx2 - e2, py2 - pw2);
      quad(c, sx1 + e1, py1 - pw1, sx1 + e1, py1 + pw1, sx2 + e2, py2 + pw2, sx2 + e2, py2 - pw2);
    }

    if (seg.ring) drawRing(c, seg);
    if (seg.index === TUNNEL_START) drawPortalFrame(c, seg);
  }

  function drawPadChevrons(c, seg) {
    const sx1 = seg.sx1, sy1 = seg.sy1, sw1 = seg.sw1, sx2 = seg.sx2, sy2 = seg.sy2, sw2 = seg.sw2;
    const f = seg.fog;
    const pulse = 0.62 + 0.34 * Math.sin(G.t * 4.2 - seg.index * 0.35);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(70,230,255,' + (pulse * (0.22 + 0.78 * f)).toFixed(3) + ')';
    for (let li = -1; li <= 1; li++) {
      const o = li * 0.63;
      const cx1 = sx1 + o * sw1, cx2 = sx2 + o * sw2;
      const hw1 = sw1 * 0.14, hw2 = sw2 * 0.14;
      const my = (sy1 + sy2) / 2, mx = (cx1 + cx2) / 2, mhw = (hw1 + hw2) / 2;
      quad(c, cx1 - hw1, sy1, cx1 - hw1 * 0.3, sy1, mx - mhw * 0.3, my, mx - mhw, my);
      quad(c, cx1 + hw1, sy1, cx1 + hw1 * 0.3, sy1, mx + mhw * 0.3, my, mx + mhw, my);
    }
    c.restore();
  }

  function drawRing(c, seg) {
    const sw = seg.sw1;
    if (sw < 1.2 || sw > 1600) return;
    const e = sw * 1.03, wh = sw * 0.60, ah = sw * 0.50;
    const cx = seg.sx1, fy = seg.sy1, f = seg.fog;
    c.save();
    c.lineCap = 'round';
    // 블룸
    c.strokeStyle = 'rgba(36,130,255,' + (0.17 * f).toFixed(3) + ')';
    c.lineWidth = Math.max(2, sw * 0.10);
    archPath(c, cx, fy, e, wh, ah); c.stroke();
    // 글로우
    if (sw > 8) { c.shadowColor = 'rgba(45,215,255,0.95)'; c.shadowBlur = Math.min(26, sw * 0.16); }
    c.strokeStyle = 'rgba(54,214,255,' + (0.86 * f).toFixed(3) + ')';
    c.lineWidth = Math.max(1.2, sw * 0.045);
    archPath(c, cx, fy, e, wh, ah); c.stroke();
    c.shadowBlur = 0;
    // 코어
    c.strokeStyle = 'rgba(232,252,255,' + (0.95 * f).toFixed(3) + ')';
    c.lineWidth = Math.max(0.8, sw * 0.014);
    archPath(c, cx, fy, e, wh, ah); c.stroke();
    // 메이저 링: 마젠타 액센트 점
    if (seg.ringMajor && sw > 16) {
      const gs = Math.max(3, sw * 0.09);
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = Math.min(1, 0.9 * f);
      const gy = fy - wh * 0.08;
      c.drawImage(SPR.glows.magenta, cx - e - gs / 2, gy - gs / 2, gs, gs);
      c.drawImage(SPR.glows.magenta, cx + e - gs / 2, gy - gs / 2, gs, gs);
    }
    c.restore();
  }

  function drawPortalFrame(c, seg) {
    const sw = seg.sw1;
    if (sw < 2 || sw > 1400) return;
    const e = sw * 1.03, wh = sw * 0.60, ah = sw * 0.50;
    const cx = seg.sx1, fy = seg.sy1, f = seg.fog;
    c.save();
    // 콘크리트 프레임
    c.strokeStyle = fogged('#17324f', f, THEMES.tunnel.fog);
    c.lineWidth = Math.max(3, sw * 0.15);
    archPath(c, cx, fy, e + sw * 0.05, wh + sw * 0.04, ah + sw * 0.02); c.stroke();
    c.lineCap = 'round';
    if (sw > 8) { c.shadowColor = 'rgba(60,220,255,0.95)'; c.shadowBlur = Math.min(30, sw * 0.22); }
    c.strokeStyle = 'rgba(150,245,255,' + (0.92 * f).toFixed(3) + ')';
    c.lineWidth = Math.max(2, sw * 0.05);
    archPath(c, cx, fy, e, wh, ah); c.stroke();
    c.restore();
  }

  function drawExitPortal(c, seg) {
    const sw = seg.sw1;
    if (sw < 2 || sw > 520) return;
    const k = clamp(1 - (sw - 130) / 390, 0, 1);   // 가까울수록 약하게(화면이 하얘지지 않도록)
    const ak = 0.16 + 0.84 * k;
    const e = sw * 1.03, wh = sw * 0.60, ah = sw * 0.50;
    const cx = seg.sx1, fy = seg.sy1, f = seg.fog;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    c.moveTo(cx - e, fy);
    c.lineTo(cx - e, fy - wh);
    c.bezierCurveTo(cx - e * 0.6, fy - wh - ah * 1.3, cx + e * 0.6, fy - wh - ah * 1.3, cx + e, fy - wh);
    c.lineTo(cx + e, fy);
    c.closePath();
    const g = c.createLinearGradient(0, fy - wh - ah, 0, fy);
    g.addColorStop(0, 'rgba(175,215,255,' + (0.85 * (0.3 + 0.7 * f) * ak).toFixed(3) + ')');
    g.addColorStop(0.6, 'rgba(120,180,240,' + (0.5 * (0.3 + 0.7 * f) * ak).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(90,150,220,' + (0.14 * f * ak).toFixed(3) + ')');
    c.fillStyle = g; c.fill();
    c.restore();
    c.save();
    c.strokeStyle = 'rgba(220,244,255,' + (0.9 * f * (0.35 + 0.65 * k)).toFixed(3) + ')';
    c.lineWidth = Math.max(2, sw * 0.05);
    archPath(c, cx, fy, e, wh, ah); c.stroke();
    c.restore();
  }

  function drawReflections(c, baseIdx) {
    const S = SPR.streaks, GL = SPR.glows;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let n = DRAW_DISTANCE - 1; n >= 1; n--) {
      const seg = SEGS[(baseIdx + n) % N];
      if (!seg.vis) continue;
      const f = seg.fog, fs = 0.2 + 0.8 * f;
      const sx = seg.sx1, sy = seg.sy1, sw = seg.sw1;
      if (sw < 1.5) continue;
      // 가까운 세그먼트의 거대한 반사 얼룩을 줄이는 감쇠
      const att = 1 / (1 + Math.max(0, sw - 70) / 150);
      if (seg.theme === 'tunnel') {
        if (seg.ring) {
          const w = sw * 1.78, h = sw * (seg.ringMajor ? 0.84 : 0.64);
          c.globalAlpha = Math.min(1, (seg.ringMajor ? 0.60 : 0.44) * fs * att);
          c.drawImage(S.cyan, sx - w / 2, sy - h * 0.05, w, h);
        }
        if ((seg.index & 1) === 0) {
          const w2 = sw * 0.26, h2 = sw * 0.78;
          c.globalAlpha = Math.min(1, 0.24 * fs * att);
          c.drawImage(S.cyan, sx - sw * 0.86 - w2 / 2, sy, w2, h2);
          c.drawImage(S.cyan, sx + sw * 0.86 - w2 / 2, sy, w2, h2);
        }
      } else {
        if (seg.guide) {
          const w = sw * 0.18, h = sw * 0.88;
          c.globalAlpha = Math.min(1, 0.5 * fs * att);
          c.drawImage(S.red, sx - sw * 0.9 - w / 2, sy, w, h);
          c.drawImage(S.blue, sx + sw * 0.9 - w / 2, sy, w, h);
          const gs = Math.max(2.5, sw * 0.15);
          c.globalAlpha = Math.min(1, 0.95 * fs);
          c.drawImage(GL.red, sx - sw * 1.045 - gs / 2, sy - sw * 0.19 - gs / 2, gs, gs);
          c.drawImage(GL.blue, sx + sw * 1.045 - gs / 2, sy - sw * 0.19 - gs / 2, gs, gs);
        }
        if (seg.hasLamp) {
          const w = sw * 0.34, h = sw * 1.15;
          c.globalAlpha = Math.min(1, 0.30 * fs * att);
          c.drawImage(S.amber, sx - sw * 0.86 - w / 2, sy, w, h);
          c.drawImage(S.white, sx + sw * 0.86 - w / 2, sy, w, h);
        }
      }
    }
    c.restore();
    c.globalAlpha = 1;
  }

  function drawClipped(c, img, dx, dy, dw, dh, clipY, alpha) {
    const clipH = dy + dh - clipY;
    if (clipH >= dh) return;
    c.globalAlpha = Math.max(0, Math.min(1, alpha === undefined ? 1 : alpha));
    if (clipH <= 0) c.drawImage(img, dx, dy, dw, dh);
    else {
      const keep = dh - clipH;
      if (keep > 0.5) c.drawImage(img, 0, 0, img.width, img.height * keep / dh, dx, dy, dw, keep);
    }
    c.globalAlpha = 1;
  }

  function drawProp(c, seg, prop) {
    const f = seg.fog;
    if (f < 0.015) return;
    const sc = seg.sc1;
    let img, worldW, ax = 0.5, ay = 1, alpha = 0.2 + 0.8 * f;
    switch (prop.type) {
      case 'pylon': img = SPR.pylon; worldW = SPR.pylonWorldW; ay = SPR.pylonAnchorY; alpha = 0.68 + 0.32 * f; break;
      case 'lampR': img = SPR.lampR; worldW = SPR.lampWorldW; ax = SPR.lampAnchorR; ay = SPR.lampAnchorY; break;
      case 'lampL': img = SPR.lampL; worldW = SPR.lampWorldW; ax = SPR.lampAnchorL; ay = SPR.lampAnchorY; break;
      case 'lighthouse': img = SPR.lighthouse; worldW = SPR.lighthouseWorldW; ax = 0.5; ay = 1; alpha = 0.45 + 0.55 * f; break;
      default: img = SPR.signs[prop.type]; worldW = SPR.signWorldW; ax = 0.5; ay = 1; alpha = 0.35 + 0.65 * f;
    }
    if (!img) return;
    const dw = worldW * sc * K, dh = dw * img.height / img.width;
    if (dw < 1.2) return;
    const baseX = seg.sx1 + prop.offset * seg.sw1;
    const dx = baseX - ax * dw, dy = seg.sy1 - ay * dh;
    // 화면 밖은 건너뛴다
    if (dx > W + 60 || dx + dw < -60 || dy > H + 40) return;
    drawClipped(c, img, dx, dy, dw, dh, seg.clip, alpha);
    if (prop.type === 'lighthouse') drawLighthouseBeam(c, dx + dw * 0.5, dy + dh * 0.27, dw, f);
  }

  function drawLighthouseBeam(c, lx, ly, dw, fog) {
    const a = Math.sin(G.t * 0.85 + lx * 0.01) * 0.62;
    const len = Math.min(W * 1.6, dw * 9);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 2; s++) {
      const ang = a + s * Math.PI;
      const spread = 0.24;
      c.fillStyle = 'rgba(255,224,150,' + ((0.11 + 0.05 * Math.sin(G.t * 3)) * (0.3 + 0.7 * fog)).toFixed(3) + ')';
      c.beginPath(); c.moveTo(lx, ly);
      c.lineTo(lx + Math.cos(ang - spread) * len, ly + Math.sin(ang - spread) * len * 0.32);
      c.lineTo(lx + Math.cos(ang + spread) * len, ly + Math.sin(ang + spread) * len * 0.32);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  function drawRival(c, r, seg, pct, d, camDepth) {
    const sc = camDepth / d;
    const swL = lerp(seg.sw1, seg.sw2, pct);
    const rx = lerp(seg.sx1, seg.sx2, pct) + r.offset * swL;
    const ry = lerp(seg.sy1, seg.sy2, pct);
    const dw = CAR_WORLD_W * sc * K;
    if (dw < 1.5 || dw > 2600) return;
    if (rx < -dw || rx > W + dw) return;
    const dh = dw * SPR.carH / SPR.carW;
    const dy = ry - dh * 0.925;
    const clipH = dy + dh - seg.clip;
    if (clipH >= dh * 0.9) return;
    const sp = Math.min(1, r.speed / MAX_SPEED);
    const f = seg.fog;

    // 꼬리등 노면 반사 (젖은 아스팔트)
    c.save();
    c.globalCompositeOperation = 'lighter';
    const rw = dw * 0.92, rh = dw * 0.82;
    c.globalAlpha = Math.min(1, 0.44 * (0.3 + 0.7 * f));
    c.drawImage(SPR.streaks.red, rx - rw / 2, ry - rh * 0.03, rw, rh);
    if (r.brake > 0.25 || r.hitTimer > 0) {
      const gs = dw * 1.2;
      c.globalAlpha = Math.min(1, 0.5 * f);
      c.drawImage(SPR.glows.red, rx - gs / 2, ry - dh * 0.58 - gs / 2, gs, gs);
    }
    // 타이어 물보라
    if (sp > 0.5) {
      for (let s = -1; s <= 1; s += 2) {
        const px = rx + s * dw * 0.30, py = ry - dh * 0.02;
        const rr2 = dw * (0.15 + 0.04 * Math.sin(G.t * 11 + r.idx + s));
        c.globalAlpha = Math.min(1, (0.10 + 0.12 * sp) * (0.4 + 0.6 * f));
        c.drawImage(SPR.glows.white, px - rr2, py - rr2 * 0.85, rr2 * 2, rr2 * 1.6);
      }
    }
    c.restore();

    const img = SPR.cars[r.idx];
    if (clipH > 0) {
      const keep = dh - clipH;
      if (keep > 1) {
        c.globalAlpha = 0.3 + 0.7 * f;
        c.drawImage(img, 0, 0, img.width, img.height * keep / dh, rx - dw / 2, dy, dw, keep);
        c.globalAlpha = 1;
      }
    } else {
      c.save();
      c.globalAlpha = 0.3 + 0.7 * f;
      c.translate(rx, ry);
      const roll = (r.wobble || 0) * 0.06 + r.tilt;
      if (Math.abs(roll) > 0.0008) c.rotate(roll);
      c.drawImage(img, -dw / 2, -dh * 0.925, dw, dh);
      c.restore();
    }
  }

  function drawPlayer(c) {
    const v = G.viz;
    const dw = v.dw, dh = v.dh;
    const sp = Math.min(1, player.speed / MAX_SPEED);
    const bob = Math.sin(G.t * 19) * 1.3 * sp + Math.sin(G.t * 7.3) * 0.5;
    const cx = v.cx + G.steerVis * 5;
    const cy = v.cy + bob;

    // (1) 꼬리등 · 부스트 노면 반사
    c.save();
    c.globalCompositeOperation = 'lighter';
    const rw = dw * 0.98, rh = dw * 0.92;
    c.globalAlpha = G.boosting ? 0.55 : 0.42;
    c.drawImage(SPR.streaks.red, cx - rw / 2, cy - dh * 0.02, rw, rh);
    if (G.boosting) {
      c.globalAlpha = 0.6;
      c.drawImage(SPR.streaks.amber, cx - dw * 0.34, cy, dw * 0.68, dh * 1.2);
      c.drawImage(SPR.glows.magenta, cx - dw * 0.5, cy - dh * 0.1, dw, dh * 0.9);
    }
    c.restore();

    // (2) 차체
    c.save();
    c.translate(cx, cy);
    const roll = -G.steerVis * 0.035 - G.slip * 0.075;
    const skew = G.slip * 0.40 * (G.drifting ? 1 : 0.45);
    c.rotate(roll);
    c.transform(1, 0, skew, 1, 0, 0);
    c.drawImage(SPR.cars[0], -dw / 2, -dh * 0.93, dw, dh);
    c.restore();

    // (3) 부스트 화염
    if (G.boosting) {
      const k = dw / 208;
      const fxs = [-34, -12, 12, 34];
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < fxs.length; i++) {
        const fx = cx + fxs[i] * k + G.steerVis * 2;
        const fy = cy - dh * 0.135;
        const fl = (0.55 + Math.random() * 0.45) * dh * 0.52 * (0.7 + sp * 0.5);
        const fg = c.createLinearGradient(fx, fy, fx, fy + fl);
        fg.addColorStop(0, 'rgba(255,252,225,0.95)');
        fg.addColorStop(0.22, 'rgba(255,196,70,0.9)');
        fg.addColorStop(0.55, 'rgba(255,96,24,0.55)');
        fg.addColorStop(1, 'rgba(255,60,0,0)');
        c.fillStyle = fg;
        c.beginPath();
        c.moveTo(fx - 7.5 * k, fy); c.lineTo(fx + 7.5 * k, fy);
        c.quadraticCurveTo(fx + 5 * k, fy + fl * 0.55, fx + 1.6 * k, fy + fl);
        c.quadraticCurveTo(fx - 5 * k, fy + fl * 0.55, fx - 7.5 * k, fy);
        c.closePath(); c.fill();
        c.fillStyle = 'rgba(150,225,255,0.85)';
        c.beginPath(); c.ellipse(fx, fy + fl * 0.14, 3.6 * k, 7.5 * k, 0, 0, Math.PI * 2); c.fill();
      }
      // 배기구 주변 불꽃 헤일로
      c.globalAlpha = 0.55 + Math.random() * 0.2;
      c.drawImage(SPR.glows.amber, cx - dw * 0.30, cy - dh * 0.30, dw * 0.60, dh * 0.50);
      c.restore();
    }
  }

  function drawParticles(c) {
    if (!G.parts.length) return;
    c.save();
    for (let i = 0; i < G.parts.length; i++) {
      const p = G.parts[i];
      const t = p.life / p.max;
      if (p.kind === 'spray') {
        const r = p.r + p.grow * p.life;
        // 빛이 아니라 물보라 안개처럼: 가산 합성 대신 반투명 흰뿌연 안개
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = Math.max(0, (1 - t) * 0.5);
        c.drawImage(SPR.glows.white, p.x - r, p.y - r, r * 2, r * 2);
      } else if (p.kind === 'spark') {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.max(0, 1 - t);
        c.strokeStyle = '#ffd27a';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022);
        c.stroke();
      }
    }
    c.restore();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  function drawSpeedLines(c) {
    const sp = Math.min(1.2, player.speed / MAX_SPEED);
    const intensity = (G.boosting ? 0.85 : Math.max(0, sp - 0.995) * 3);
    if (intensity < 0.06) return;
    const vx = W / 2, vy = HORIZON + 46;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (let i = 0; i < G.speedSeed.length; i++) {
      const s = G.speedSeed[i];
      const phase = mod(s.phase + G.t * s.speed * (G.boosting ? 1.7 : 1), 1);
      const r0 = 120 + phase * 400;
      const len = (26 + s.len) * (G.boosting ? 1.5 : 1);
      const x0 = vx + Math.cos(s.ang) * r0, y0 = vy + Math.sin(s.ang) * r0 * 1.25;
      const x1 = vx + Math.cos(s.ang) * (r0 + len), y1 = vy + Math.sin(s.ang) * (r0 + len) * 1.25;
      c.globalAlpha = Math.min(1, (0.10 + 0.2 * (1 - phase)) * intensity);
      c.strokeStyle = G.boosting ? 'rgba(255,210,250,1)' : 'rgba(200,235,255,1)';
      c.lineWidth = 1 + s.w;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;
  }

  function drawLightning(c) {
    const L = G.lightning;
    if (L.boltLife > 0 && L.bolt) {
      const a = Math.min(1, L.boltLife / 0.34);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.lineJoin = 'round'; c.lineCap = 'round';
      const draws = [L.bolt];
      if (L.branch) draws.push(L.branch);
      for (let d = 0; d < draws.length; d++) {
        const pts = draws[d];
        const main = d === 0;
        for (let pass = 0; pass < 2; pass++) {
          c.strokeStyle = pass === 0 ? 'rgba(120,180,255,' + ((main ? 0.6 : 0.35) * a).toFixed(3) + ')' : 'rgba(238,248,255,' + ((main ? 0.98 : 0.7) * a).toFixed(3) + ')';
          c.lineWidth = pass === 0 ? (main ? 11 : 6) : (main ? 3.4 : 2);
          if (pass === 0) { c.shadowColor = 'rgba(120,180,255,0.95)'; c.shadowBlur = 22; } else c.shadowBlur = 0;
          c.beginPath();
          for (let i = 0; i < pts.length; i++) {
            if (i === 0) c.moveTo(pts[i][0], pts[i][1]); else c.lineTo(pts[i][0], pts[i][1]);
          }
          c.stroke();
        }
      }
      c.restore();
    }
    if (L.flash > 0.02) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(160,200,255,' + (0.10 * L.flash).toFixed(3) + ')';
      c.fillRect(0, 0, W, H);
      c.restore();
    }
  }

  function drawRain(c) {
    const ra = G.rainAlpha;
    if (ra > 0.004) {
      c.save();
      c.lineCap = 'round';
      const wind = -0.26 + Math.sin(G.t * 0.7) * 0.04;
      c.strokeStyle = 'rgba(182,216,246,1)';
      for (let i = 0; i < G.rain.length; i++) {
        const d = G.rain[i];
        c.globalAlpha = d.a * ra;
        c.lineWidth = d.w;
        c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + wind * d.len, d.y + d.len); c.stroke();
      }
      c.strokeStyle = 'rgba(205,232,252,1)';
      for (let i = 0; i < G.rainNear.length; i++) {
        const d = G.rainNear[i];
        c.globalAlpha = d.a * ra * 0.8;
        c.lineWidth = d.w;
        c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + wind * d.len, d.y + d.len); c.stroke();
      }
      // 노면 물튀김
      c.lineWidth = 1.2;
      for (let i = 0; i < G.splashes.length; i++) {
        const s = G.splashes[i];
        const t = s.life / s.max;
        c.globalAlpha = (1 - t) * 0.35 * ra;
        c.strokeStyle = 'rgba(200,228,250,1)';
        c.beginPath(); c.ellipse(s.x, s.y, s.r * (0.5 + t), s.r * (0.16 + t * 0.2), 0, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    }
    // 터널 안쪽 공기감 (옅은 청색 광막)
    if (G.inTunnel) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(W / 2, HORIZON + 60, 10, W / 2, HORIZON + 60, W * 0.85);
      g.addColorStop(0, 'rgba(40,150,220,0.10)'); g.addColorStop(1, 'rgba(10,60,110,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.restore();
    }
  }

  /* ────────────────────────────── 메인 렌더 ────────────────────────────── */
  function render() {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    const camDepth = 1 / Math.tan((G.fov * 0.5) * Math.PI / 180);

    c.save();
    if (G.shake > 0.05) c.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake * 0.7);

    const camDistRaw = player.dist - PLAYER_Z;
    const camMod = mod(camDistRaw, LEN);
    const baseFl = Math.floor(camMod / SEG);
    const baseIdx = baseFl % N;
    const baseOff = camMod - baseFl * SEG;
    const pInfo = segmentAt(player.dist);
    const playerY = lerp(pInfo.seg.y1w, pInfo.seg.y2w, pInfo.pct);
    const camY = playerY + CAMERA_HEIGHT;
    const camX = player.offset * ROAD_WIDTH;
    const inTun = pInfo.seg.roof;

    drawBackdrop(c, inTun);

    // ── 투영 (가까운 → 먼) ──
    let x = 0;
    let dx = -(SEGS[baseIdx].curve * (baseOff / SEG));
    let maxy = H;
    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const seg = SEGS[(baseIdx + n) % N];
      seg.n = n;
      seg.fog = Math.exp(-Math.pow(n / DRAW_DISTANCE, 2) * FOG_DENSITY);
      const z1 = n * SEG - baseOff;
      const z2 = (n + 1) * SEG - baseOff;
      seg.sc1 = 0; seg.sc2 = 0;
      if (z1 > 12) {
        const s = camDepth / z1;
        seg.sc1 = s;
        seg.sx1 = W / 2 + s * (x - camX) * K;
        seg.sy1 = HORIZON - s * (seg.y1w - camY) * K;
        seg.sw1 = s * ROAD_WIDTH * K;
      }
      if (z2 > 12) {
        const s = camDepth / z2;
        seg.sc2 = s;
        seg.sx2 = W / 2 + s * (x + dx - camX) * K;
        seg.sy2 = HORIZON - s * (seg.y2w - camY) * K;
        seg.sw2 = s * ROAD_WIDTH * K;
      }
      seg.clip = maxy;
      seg.vis = false;
      if (seg.sc1 > 0 && seg.sc2 > 0 && seg.sy2 < seg.sy1 && seg.sy2 < maxy) {
        seg.vis = true;
        maxy = seg.sy2;
      }
      x += dx; dx += seg.curve;
    }

    // ── 도로 + 환경 (먼 → 가까운) ──
    for (let n = DRAW_DISTANCE - 1; n >= 1; n--) {
      const seg = SEGS[(baseIdx + n) % N];
      if (!seg.vis) continue;
      if (seg.theme === 'tunnel') drawTunnelEnv(c, seg); else drawOutdoorEnv(c, seg);
    }

    // ── 젖은 노면 반사 (가산 합성) ──
    drawReflections(c, baseIdx);

    // ── 스프라이트 + 라이벌 (먼 → 가까운) ──
    c.globalCompositeOperation = 'source-over';
    const carsByN = G.carsByN;
    for (let n = 0; n < DRAW_DISTANCE; n++) carsByN[n].length = 0;
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const d = mod(r.dist - camDistRaw, LEN);
      if (d > PLAYER_Z + 90 && d < (DRAW_DISTANCE - 0.05) * SEG) {
        const n = Math.floor((d + baseOff) / SEG);
        if (n >= 1 && n < DRAW_DISTANCE) carsByN[n].push({ r: r, pct: clamp((d + baseOff - n * SEG) / SEG, 0, 1), d: d });
      }
    }
    for (let n = DRAW_DISTANCE - 1; n >= 1; n--) {
      const seg = SEGS[(baseIdx + n) % N];
      if (!seg.vis) continue;
      if (seg.props) {
        for (let k = 0; k < seg.props.length; k++) drawProp(c, seg, seg.props[k]);
      }
      const list = carsByN[n];
      for (let k = 0; k < list.length; k++) drawRival(c, list[k].r, seg, list[k].pct, list[k].d, camDepth);
    }

    // ── 플레이어 · 파티클 ──
    drawPlayer(c);
    drawParticles(c);
    drawSpeedLines(c);
    drawLightning(c);
    drawRain(c);

    c.restore();
  }

  /* ────────────────────────────── HUD 갱신 ────────────────────────────── */
  const hudCache = { spd: -1, pos: -1, lap: -1, gauge: -1, zone: '', tun: null, ready: null, boosting: null, pct: -1 };
  function setTxt(el, v) { if (el.textContent !== v) el.textContent = v; }

  function updateHud() {
    const speedKmh = Math.round(player.speed / SPEED_UNIT);
    if (speedKmh !== hudCache.spd) { hudCache.spd = speedKmh; elSpd.textContent = String(speedKmh); }
    if (G.rank !== hudCache.pos) { hudCache.pos = G.rank; elPosNow.textContent = String(G.rank); }
    const lapShow = Math.min(LAPS, Math.max(1, G.lap));
    if (lapShow !== hudCache.lap) { hudCache.lap = lapShow; elLapNow.textContent = String(lapShow); }

    const gInt = Math.round(G.gauge);
    if (gInt !== hudCache.gauge) {
      hudCache.gauge = gInt;
      elGaugeFill.style.width = G.gauge.toFixed(1) + '%';
      elGaugePct.textContent = gInt + '%';
    }
    const ready = G.gauge >= 25 && G.boostTimer <= 0;
    if (ready !== hudCache.ready) {
      hudCache.ready = ready;
      elGaugeBox.classList.toggle('ready', ready);
      btnBoost.classList.toggle('ready', ready);
      btnBoost.classList.toggle('no', !ready);
    }
    if (G.boosting !== hudCache.boosting) {
      hudCache.boosting = G.boosting;
      elSpeedBox.classList.toggle('boosting', G.boosting);
    }

    const seg = segmentAt(player.dist).seg;
    if (seg.zone !== hudCache.zone) { hudCache.zone = seg.zone; elZoneName.textContent = seg.zone; }
    if (seg.roof !== hudCache.tun) {
      hudCache.tun = seg.roof;
      elZoneIcon.textContent = seg.roof ? '💠' : '🌧️';
      elZoneBox.classList.toggle('tunnel', !!seg.roof);
    }

    const prog = clamp(player.dist / (LEN * LAPS), 0, 1);
    if (Math.abs(prog - hudCache.pct) > 0.0008) {
      hudCache.pct = prog;
      elProgFill.style.width = (prog * 100).toFixed(2) + '%';
    }
    for (let i = 0; i < racers.length; i++) {
      const pr = clamp(racers[i].dist / (LEN * LAPS), 0, 1);
      dotEls[i].style.left = (pr * 100).toFixed(2) + '%';
    }
  }

  /* ────────────────────────────── 틱 ────────────────────────────── */
  let lastFrame = performance.now();

  function tick(dt) {
    G.t += dt;
    const pinfo = segmentAt(player.dist);
    G.inTunnel = !!pinfo.seg.roof;
    updateAmbient(dt);

    switch (G.state) {
      case 'title':
        // 타이틀 배경: 바다·구름·번개만 살아 움직인다
        break;
      case 'countdown': {
        G.countdownT -= dt;
        const n = Math.max(0, Math.ceil(G.countdownT));
        if (n !== G.lastCount && n > 0) { G.lastCount = n; setCount(String(n), false); audio.beep(false); }
        if (G.countdownT <= 0) {
          G.state = 'racing'; G.raceTime = 0; G.lapStart = 0; G.prevBoost = G.input.boost; G.prevRank = G.rank;
          setCount('GO!', true); audio.beep(true); G.goFlash = 0.85;
          setBodyState();
        }
        break;
      }
      case 'racing':
        if (G.goFlash > 0) { G.goFlash -= dt; if (G.goFlash <= 0) hide(elCountdown); }
        updateRacing(dt);
        break;
      case 'finished':
        if (G.goFlash > 0) { G.goFlash -= dt; if (G.goFlash <= 0) hide(elCountdown); }
        // 느리게 미끄러지듯 정지
        player.speed *= Math.max(0, 1 - dt * 1.5);
        player.dist += player.speed * dt * 0.4;
        for (let i = 0; i < rivals.length; i++) { rivals[i].speed *= Math.max(0, 1 - dt * 1.2); rivals[i].dist += rivals[i].speed * dt * 0.4; }
        break;
      default: break;
    }

    // 오디오 갱신
    if (G.state === 'racing') {
      const sp = player.speed / MAX_SPEED;
      audio.setEngine(true, sp, G.boosting, G.inTunnel, G.settings.autoGas ? 1 : (G.input.gas ? 1 : 0));
      audio.setDrift(G.drifting, G.drifting ? Math.min(1, Math.abs(G.slip)) : 0);
      audio.setRain(1, G.inTunnel);
    } else if (G.state === 'countdown') {
      audio.setEngine(true, 0.12 + 0.25 * Math.abs(Math.sin(G.t * 6)), false, G.inTunnel, 1);
      audio.setDrift(false, 0);
      audio.setRain(1, false);
    } else if (G.state === 'title') {
      audio.setRain(0.6, false);
    }
    setBodyState();
  }

  function frame(now) {
    let dt = (now - lastFrame) / 1000;
    lastFrame = now;
    if (!(dt > 0)) dt = 0.016;
    if (dt > 0.05) dt = 0.05;
    tick(dt);
    render();
    if (G.state !== 'title') updateHud();
    requestAnimationFrame(frame);
  }

  /* ────────────────────────────── 입력 ────────────────────────────── */
  function bindHold(el, key) {
    if (!el) return;
    const down = function (e) {
      e.preventDefault();
      G.input[key] = true;
      el.classList.add('pressed');
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (G.state === 'countdown' || G.state === 'title') { /* no-op */ }
    };
    const up = function () { G.input[key] = false; el.classList.remove('pressed'); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  bindHold(btnLeft, 'left');
  bindHold(btnRight, 'right');
  bindHold(btnDrift, 'drift');
  bindHold(btnBoost, 'boost');
  bindHold(btnGas, 'gas');

  function releaseAllInputs() {
    G.input.left = false; G.input.right = false; G.input.drift = false; G.input.boost = false; G.input.gas = false;
    const els = [btnLeft, btnRight, btnDrift, btnBoost, btnGas];
    for (let i = 0; i < els.length; i++) els[i].classList.remove('pressed');
  }

  // 버튼 클릭
  $('btnStart').addEventListener('click', function () { startRace(); });
  $('btnHow').addEventListener('click', function () { audio.init(); audio.resume(); audio.click(); show(elHow); });
  $('btnHowClose').addEventListener('click', function () { audio.click(); hide(elHow); });
  $('btnPause').addEventListener('click', function () { pauseRace(); });
  $('btnResume').addEventListener('click', function () { audio.click(); resumeRace(); });
  $('btnRestart').addEventListener('click', function () { releaseAllInputs(); hide(elPause); startRace(); });
  $('btnQuit').addEventListener('click', function () { releaseAllInputs(); goTitle(); });
  $('btnAgain').addEventListener('click', function () { releaseAllInputs(); startRace(); });
  $('btnTitle').addEventListener('click', function () { releaseAllInputs(); goTitle(); });
  $('btnTitleSave').addEventListener('click', function () { audio.init(); audio.resume(); openSave(); });
  $('btnSaveHud').addEventListener('click', function () { openSave(); });
  $('btnSaveClose').addEventListener('click', function () { closeSave(); });
  $('btnSaveClose2').addEventListener('click', function () { closeSave(); });
  $('saveOverlay').addEventListener('click', function (e) { if (e.target === $('saveOverlay')) closeSave(); });
  $('btnResetSave').addEventListener('click', function () { resetSaveFlow(); });
  $('btnResetYes').addEventListener('click', function () { doResetSave(); });
  $('btnResetNo').addEventListener('click', function () { cancelResetSave(); });
  btnAuto.addEventListener('click', function () { setAuto(!G.settings.autoGas); });
  titleAuto.addEventListener('click', function () { audio.init(); audio.resume(); setAuto(!G.settings.autoGas); });
  pauseAuto.addEventListener('click', function () { setAuto(!G.settings.autoGas); });
  btnMute.addEventListener('click', function () { audio.init(); audio.resume(); setMuted(!G.settings.muted); });
  titleSound.addEventListener('click', function () { audio.init(); audio.resume(); setMuted(!G.settings.muted); });
  pauseSound.addEventListener('click', function () { setMuted(!G.settings.muted); });

  // 키보드 (데스크톱 테스트/플레이용)
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'drift', ShiftRight: 'drift', KeyZ: 'drift', KeyJ: 'drift',
    Space: 'boost', KeyX: 'boost', KeyK: 'boost',
    ArrowUp: 'gas', KeyW: 'gas'
  };
  window.addEventListener('keydown', function (e) {
    if (saveOpen) {
      if (e.code === 'Escape') { e.preventDefault(); closeSave(); }
      return;
    }
    if (KEYMAP[e.code]) {
      if (e.code === 'Space') e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (G.settings.autoGas) return;   // 수동 모드에서만 GAS
      }
      G.input[KEYMAP[e.code]] = true;
      if (KEYMAP[e.code] === 'left') btnLeft.classList.add('pressed');
      if (KEYMAP[e.code] === 'right') btnRight.classList.add('pressed');
      if (KEYMAP[e.code] === 'drift') btnDrift.classList.add('pressed');
      if (KEYMAP[e.code] === 'boost') btnBoost.classList.add('pressed');
      if (KEYMAP[e.code] === 'gas') btnGas.classList.add('pressed');
      return;
    }
    if (e.code === 'KeyM') { audio.init(); setMuted(!G.settings.muted); }
    else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (G.state === 'racing') pauseRace(); else if (G.state === 'paused') resumeRace();
    } else if (e.code === 'Enter' && G.state === 'title') { startRace(); }
  });
  window.addEventListener('keyup', function (e) {
    const k = KEYMAP[e.code];
    if (!k) return;
    if ((e.code === 'ArrowUp' || e.code === 'KeyW') && G.settings.autoGas) return;
    G.input[k] = false;
    if (k === 'left') btnLeft.classList.remove('pressed');
    if (k === 'right') btnRight.classList.remove('pressed');
    if (k === 'drift') btnDrift.classList.remove('pressed');
    if (k === 'boost') btnBoost.classList.remove('pressed');
    if (k === 'gas') btnGas.classList.remove('pressed');
  });

  // 화면 가려지면 자동 일시정지
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && G.state === 'racing') pauseRace();
    if (!document.hidden) lastFrame = performance.now();
  });
  window.addEventListener('blur', releaseAllInputs);
  window.addEventListener('resize', function () { resize(); });
  window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });

  /* ────────────────────────────── QA 훅 (자동 테스트용) ────────────────────────────── */
  window.__rainQA = {
    state: function () {
      const seg = segmentAt(player.dist).seg;
      return {
        state: G.state, rank: G.rank, lap: G.lap, dist: player.dist, segIndex: seg.index,
        speedKmh: Math.round(player.speed / SPEED_UNIT), gauge: G.gauge, boosting: G.boosting, boostTimer: G.boostTimer,
        drifting: G.drifting, driftDir: G.driftDir, driftBonus: Math.round(G.driftBonus), raceTime: G.raceTime, offset: player.offset,
        zone: seg.zone, theme: seg.theme, inTunnel: seg.roof, rainAlpha: G.rainAlpha, curve: seg.curve, collisions: G.collisionCount,
        rivals: rivals.map(function (r) { return { i: r.idx, dist: r.dist, offset: r.offset, speedKmh: Math.round(r.speed / SPEED_UNIT), rank: r.rank }; }),
        record: G.record, result: G.lastResult, recordLoaded: G.recordLoaded, autoGas: G.settings.autoGas, muted: G.settings.muted
      };
    },
    startRace: startRace,
    skipCountdown: function () { if (G.state === 'countdown') G.countdownT = 0.0001; },
    goTitle: goTitle,
    pause: pauseRace, resume: resumeRace,
    input: function (obj) { Object.assign(G.input, obj); },
    lightning: function (x) { triggerLightning(x); },
    setGauge: function (v) { G.gauge = clamp(v, 0, 100); },
    setAuto: setAuto, setMuted: setMuted,
    place: function (opts) {
      opts = opts || {};
      const lap = opts.lap || 1;
      player.dist = (lap - 1) * LEN + opts.seg * SEG + (opts.frac != null ? opts.frac : 0.3) * SEG;
      player.offset = opts.offset != null ? opts.offset : 0;
      player.speed = (opts.speedKmh != null ? opts.speedKmh : 250) * SPEED_UNIT;
      G.gauge = opts.gauge != null ? opts.gauge : 0;
      G.boostTimer = opts.boost ? (opts.boostTime || 2.4) : 0;
      G.boosting = !!opts.boost;
      G.slip = 0; G.steerVis = 0; G.drifting = false; G.driftDir = 1; G.driftAccum = 0; G.combo = 0;
      G.shake = 0; G.fov = opts.boost ? FOV_BASE + 13 : FOV_BASE;
      G.parts.length = 0; G.pendingFinish = false;
      G.lap = lap; G.lapStart = G.raceTime - 12;
      if (opts.raceTime != null) { G.raceTime = opts.raceTime; G.lapStart = G.raceTime - (opts.lapTime != null ? opts.lapTime : 38); }
      if (opts.driftBonus != null) G.driftBonus = opts.driftBonus;
      if (opts.rainAlpha != null) G.rainAlpha = opts.rainAlpha;
      const list = opts.rivals || [];
      for (let i = 0; i < rivals.length; i++) {
        const r = rivals[i];
        const spec = list.find(function (x) { return x.i === r.idx; });
        if (spec) {
          r.dist = player.dist + spec.seg * SEG + (spec.frac || 0) * SEG;
          r.offset = spec.offset; r.targetOffset = spec.offset;
          r.speed = (spec.speedKmh != null ? spec.speedKmh : player.speed / SPEED_UNIT * 0.95) * SPEED_UNIT;
          r.laneTimer = spec.hold ? 8 : 0.5; r.hitTimer = 0; r.wobble = 0; r.brake = spec.brake || 0; r.boostTimer = -9;
        } else {
          r.dist = player.dist - LEN * 0.5 - i * 400; r.offset = (i % 2 ? 0.3 : -0.3); r.targetOffset = r.offset; r.speed = 0; r.laneTimer = 5;
        }
      }
      G.collideCd = 0.6;
      G.prevBoost = G.input.boost;
      updateRanking(true);
      G.prevRank = G.rank;
      return this.state();
    },
    api: API,
    openSave: openSave,
    closeSave: closeSave,
    refreshSavePanel: refreshSavePanel,
    countPlay: function () { if (window.ArcadeStats && window.ArcadeStats.countPlay) window.ArcadeStats.countPlay(); },
    save: function () {
      return {
        mode: API.mode, storageOk: API.storageOk, storageError: API.storageError,
        lastSavedAt: API.lastSavedAt, lastSaveOk: API.lastSaveOk, recovered: API.recovered,
        corrupted: API.corrupted, record: G.record, prefs: API.loadPrefs(), meta: API.getMeta()
      };
    }
  };

  /* ────────────────────────────── 부팅 ────────────────────────────── */
  for (let i = 0; i < DRAW_DISTANCE + 2; i++) G.carsByN.push([]);
  for (let i = 0; i < 34; i++) {
    G.speedSeed.push({ ang: rnd(0, Math.PI * 2), phase: Math.random(), len: rnd(10, 46), speed: rnd(1.4, 2.6), w: rnd(0.4, 1.4) });
  }
  resize();
  setupTitleScene();
  applyToggles();
  setBodyState();
  renderRecordCard();
  bootData();
  requestAnimationFrame(function (now) { lastFrame = now; requestAnimationFrame(frame); });
})();
