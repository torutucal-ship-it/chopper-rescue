/* 🏔️ 캐년 런 · 협곡 교량·점프 타임어택 — 메인 엔진
 * 순수 Canvas 2D 의사 3D(OutRun/Lotus 스타일) 세그먼트 레이싱.
 * 롤러코스터 언덕·공중 점프, 초고도 협곡 교량, 바위 산악 터널, 3랩 타임어택, 고스트 대결.
 */
(function () {
  'use strict';

  var T = window.CanyonTrack;
  var Art = window.CanyonArt;
  var Snd = window.CanyonAudio;

  var S = T.S;
  var SEG_LEN = T.SEG_LEN;
  var ROAD_HALF = T.ROAD_HALF;
  var LAPS = T.LAPS;
  var TRACK_LEN = T.trackLength;
  var NSEG = S.length;

  // ------------------------------------------------------------------ 상수
  var CAM_H = 1000;
  var CAM_DEPTH = 0.84;
  var DRAW_DIST = 190;
  var FOG_DENSITY = 3.7;
  var HORIZON_FRAC = 0.35;
  var CAR_Z = 980;
  var CAR_WORLD = 1040;
  var MAX_SPEED = 12000;
  var GRAV = 7000;
  var ACCEL = MAX_SPEED / 4.2;
  var BRAKE = MAX_SPEED * 1.3;
  var BOOST_MULT = 1.22;
  var KMH = 0.02;
  var DIST_M = 0.00555;
  var FOG_STEPS = 24;
  var TARGET_LAP_MS = 34000;

  // ------------------------------------------------------------------ 유틸
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function $(id) { return document.getElementById(id); }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  function css(rgb) { return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; }
  function ramp(rgb, fogRGB) {
    var arr = new Array(FOG_STEPS + 1);
    for (var i = 0; i <= FOG_STEPS; i++) arr[i] = css(mix(rgb, fogRGB, i / FOG_STEPS));
    return arr;
  }
  function buildPal(defs, fogRGB) {
    var out = { L: {}, D: {} };
    ['L', 'D'].forEach(function (k) {
      Object.keys(defs[k]).forEach(function (name) { out[k][name] = ramp(defs[k][name], fogRGB); });
    });
    return out;
  }

  function fmtTime(ms) {
    if (ms === null || ms === undefined || isNaN(ms)) return '-:--.--';
    var total = Math.max(0, Math.round(ms));
    var m = Math.floor(total / 60000);
    var s = Math.floor((total % 60000) / 1000);
    var cs = Math.floor((total % 1000) / 10);
    return m + ':' + (s < 10 ? '0' : '') + s + '.' + (cs < 10 ? '0' : '') + cs;
  }

  // ------------------------------------------------------------------ 색 팔레트
  var FOG_SUNSET = [246, 176, 120];
  var FOG_TUNNEL = [255, 200, 138];
  var PAL = {
    canyon: buildPal({
      L: { road: [74, 72, 84], rumble: [240, 232, 216], lane: [247, 243, 232], ground: [192, 90, 48], shoulder: [168, 74, 40] },
      D: { road: [64, 62, 74], rumble: [212, 58, 46], lane: [247, 243, 232], ground: [174, 78, 43], shoulder: [152, 64, 36] }
    }, FOG_SUNSET),
    bridge: buildPal({
      L: { road: [66, 68, 84], rumble: [244, 232, 198], lane: [253, 240, 186], ground: [128, 34, 30], shoulder: [112, 30, 26] },
      D: { road: [58, 60, 76], rumble: [198, 46, 40], lane: [253, 240, 186], ground: [108, 30, 27], shoulder: [94, 26, 23] }
    }, FOG_SUNSET),
    tunnel: buildPal({
      L: { road: [54, 46, 44], rumble: [228, 178, 48], lane: [252, 218, 92], ground: [30, 21, 19], shoulder: [70, 52, 42] },
      D: { road: [48, 40, 40], rumble: [36, 28, 24], lane: [252, 218, 92], ground: [25, 18, 16], shoulder: [60, 44, 36] }
    }, FOG_TUNNEL),
    tunnelLit: buildPal({
      L: { road: [86, 70, 60], rumble: [242, 198, 62], lane: [255, 228, 112], ground: [30, 21, 19], shoulder: [82, 62, 50] },
      D: { road: [78, 64, 56], rumble: [42, 34, 28], lane: [255, 228, 112], ground: [25, 18, 16], shoulder: [72, 54, 44] }
    }, FOG_TUNNEL)
  };
  var ROCK_L = {
    top: ramp([228, 114, 64], FOG_SUNSET), mid: ramp([184, 76, 46], FOG_SUNSET), bot: ramp([134, 50, 36], FOG_SUNSET),
    rim: ramp([255, 180, 116], FOG_SUNSET), joint: 'rgba(46,15,11,0.3)'
  };
  var ROCK_D = {
    top: ramp([208, 100, 58], FOG_SUNSET), mid: ramp([166, 66, 42], FOG_SUNSET), bot: ramp([120, 44, 34], FOG_SUNSET),
    rim: ramp([255, 164, 102], FOG_SUNSET), joint: 'rgba(46,15,11,0.3)'
  };
  var TRUSS_L = { main: ramp([230, 68, 50], FOG_SUNSET), dark: ramp([166, 40, 34], FOG_SUNSET), lit: ramp([255, 152, 112], FOG_SUNSET) };
  var TRUSS_D = { main: ramp([208, 58, 44], FOG_SUNSET), dark: ramp([148, 36, 32], FOG_SUNSET), lit: ramp([255, 142, 102], FOG_SUNSET) };
  var TUN_L = {
    shell: ramp([54, 35, 29], FOG_TUNNEL), base: ramp([92, 63, 48], FOG_TUNNEL), lamp: ramp([255, 244, 208], FOG_TUNNEL),
    lampGlow: ramp([255, 186, 96], FOG_TUNNEL), yellow: ramp([255, 208, 62], FOG_TUNNEL)
  };
  var TUN_D = {
    shell: ramp([46, 29, 25], FOG_TUNNEL), base: ramp([80, 54, 42], FOG_TUNNEL), lamp: ramp([255, 244, 208], FOG_TUNNEL),
    lampGlow: ramp([255, 186, 96], FOG_TUNNEL), yellow: ramp([255, 202, 54], FOG_TUNNEL)
  };

  // ------------------------------------------------------------------ DOM & 캔버스
  var canvas = $('game');
  var ctx = canvas.getContext('2d');
  var W = 390, H = 844, DPR = 1;
  var horizonBase = 295, horizonY = 295;
  var mmCanvas = $('minimap');
  var mmCtx = mmCanvas.getContext('2d');
  var mmW = 366, mmH = 44, mmDPR = 1;

  function canvasBox() {
    var cw = canvas.clientWidth || window.innerWidth || 390;
    var ch = canvas.clientHeight || window.innerHeight || 844;
    return { w: Math.max(320, cw), h: Math.max(480, ch) };
  }

  function resize() {
    var box = canvasBox();
    W = box.w;
    H = box.h;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    horizonBase = H * HORIZON_FRAC;
    horizonY = horizonBase;
    Art.build(W, H, DPR);
    mmW = Math.max(200, W - 24);
    mmDPR = DPR;
    mmCanvas.width = Math.round(mmW * mmDPR);
    mmCanvas.height = Math.round(mmH * mmDPR);
  }

  // ------------------------------------------------------------------ 상태
  var G = { state: 'boot', now: 0, cdT: 0, cdGoT: 0, cdStep: '3', frame: 0 };
  var cam = { jumpLift: 0, roll: 0, pitch: 0, bgOff: 0, altShift: 0, shake: 0 };
  var fx = { flash: 0, landT: 0, lapT: 0, lapText: '', boostFlash: 0 };
  var particles = [];
  var record = null;
  var ghost = null;
  var ghostNow = null;
  var ghostIdx = 0;
  var ghostRec = [];
  var autoAccel = true;
  var muted = false;
  var debugFreeze = false;
  var resultPrev = {};
  var lastHud = {};
  var input = { left: false, right: false, drift: false, gas: false };

  function newCar() {
    return {
      position: 0, speed: 0, playerX: 0, steer: 0,
      grounded: true, jumpY: 0, vy: 0, airTime: 0, airDist: 0, carAbsY: 0,
      drift: false, driftAmt: 0, offroad: 0,
      boostT: 0, nitro: 0.4, landBoostPct: 0,
      lap: 1, lapTime: 0, totalTime: 0, lapTimes: [], bestLapMs: 0,
      totalDist: 0, longestJumpM: 0, topSpeedKmh: 0,
      landSquash: 0, landSquashV: 0,
      inTunnel: false, tunnelMix: 0, sampleT: 0,
      onBridge: false, finished: false
    };
  }
  var car = newCar();

  // ------------------------------------------------------------------ 저장 어댑터 (1인 로컬 저장 — 파비 오락실 정적판)
  // 서버 없이 이 브라우저의 localStorage 에만 저장한다.
  // 전용 키 toru_canyon_run_v1_{record,meta,prefs,backup,probe} 만 읽고 쓰며,
  // 어떤 데이터도 외부로 보내지 않는다 (네트워크 요청 0건).
  // 저장 공간 부족(QuotaExceededError)·시크릿 모드 차단에도 게임은 멈추지 않고
  // 메모리 폴백으로 이어서 플레이하며, 배지·토스트로 알려 준다.
  // 고스트 샘플까지 저장이 안 되면 고스트만 줄이거나 생략하고 타임 기록을 먼저 지킨다.
  var API = (function () {
    var KEY = 'toru_canyon_run_v1_record';        // 베스트 랩/총 타임 + 3랩 고스트 샘플
    var META_KEY = 'toru_canyon_run_v1_meta';     // 마지막 저장 시각·요약
    var PREF_KEY = 'toru_canyon_run_v1_prefs';    // 자동 가속·음소거 설정
    var BACKUP_KEY = 'toru_canyon_run_v1_backup'; // 직전 정상 기록 (손상 시 안전 복구)
    var PROBE_KEY = 'toru_canyon_run_v1_probe';   // 쓰기 가능 여부 확인용(즉시 삭제)
    var MAX_GHOST = 1400;

    function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
    function num(v, lo, hi, dflt) {
      var n = Number(v);
      if (!isFinite(n)) return dflt;
      return Math.max(lo, Math.min(hi, n));
    }
    function int(v, lo, hi, dflt) { return Math.round(num(v, lo, hi, dflt)); }

    function sanitizeGhost(raw) {
      var out = [];
      if (!Array.isArray(raw)) return out;
      var prevT = -1;
      for (var i = 0; i < raw.length && out.length < MAX_GHOST; i++) {
        var it = raw[i];
        if (!Array.isArray(it) || it.length !== 4) continue;
        var t = Number(it[0]), dist = Number(it[1]), lat = Number(it[2]), jump = Number(it[3]);
        if (!isFinite(t) || !isFinite(dist) || !isFinite(lat) || !isFinite(jump)) continue;
        t = Math.round(Math.max(0, Math.min(3600000, t)));
        if (t < prevT) continue;   // 시간 오름차순 샘플만
        prevT = t;
        out.push([t, Math.round(Math.max(0, Math.min(2000000, dist))),
                  Math.round(Math.max(-2, Math.min(2, lat)) * 100) / 100,
                  Math.round(Math.max(0, Math.min(5000, jump)))]);
      }
      return out;
    }

    function sanitizeRun(run) {
      var r = isObj(run) ? run : {};
      var totalMs = Math.round(num(r.totalMs, 1500, 3600000, 1500));
      var lapMs = Math.round(num(r.lapMs, 500, 600000, 500));
      if (lapMs > totalMs) lapMs = totalMs;
      return {
        totalMs: totalMs,
        lapMs: lapMs,
        longestJumpM: Math.round(num(r.longestJumpM, 0, 999, 0) * 10) / 10,
        topSpeedKmh: Math.round(num(r.topSpeedKmh, 0, 999, 0) * 10) / 10,
        ghost: sanitizeGhost(r.ghost)
      };
    }

    function sanitizeRecord(o) {
      if (!isObj(o)) return null;
      var totalMs = Math.round(num(o.totalMs, 0, 3600000, 0));
      var lapMs = Math.round(num(o.lapMs, 0, 600000, 0));
      if (!(totalMs >= 1500) || !(lapMs >= 500)) return null;
      if (lapMs > totalMs) lapMs = totalMs;
      return {
        totalMs: totalMs,
        lapMs: lapMs,
        longestJumpM: Math.round(num(o.longestJumpM, 0, 999, 0) * 10) / 10,
        topSpeedKmh: Math.round(num(o.topSpeedKmh, 0, 999, 0) * 10) / 10,
        ghost: sanitizeGhost(o.ghost),
        laps: LAPS,
        runs: int(o.runs, 0, 999999, 0),
        updatedAt: int(o.updatedAt, 0, 9000000000000, 0)
      };
    }

    function copyRecord(r) {
      return {
        totalMs: r.totalMs, lapMs: r.lapMs, longestJumpM: r.longestJumpM, topSpeedKmh: r.topSpeedKmh,
        ghost: r.ghost, laps: r.laps, runs: r.runs, updatedAt: r.updatedAt
      };
    }

    // 최고 기록과 이번 주행을 병합한다.
    // - 최고 랩/총 타임은 최소값, 최장 점프/최고 속도는 최대값
    // - 3랩 고스트 샘플은 총 타임이 갱신될 때만 새 고스트로 교체, 기존 고스트가 비었으면 채운다
    function mergeRecord(old, run) {
      var flags = { newBestTotal: false, newBestLap: false, newLongestJump: false, newTopSpeed: false };
      if (!old) {
        flags.newBestTotal = true;
        flags.newBestLap = true;
        flags.newLongestJump = run.longestJumpM > 0;
        flags.newTopSpeed = run.topSpeedKmh > 0;
        return {
          record: {
            totalMs: run.totalMs, lapMs: run.lapMs,
            longestJumpM: run.longestJumpM, topSpeedKmh: run.topSpeedKmh,
            ghost: run.ghost.slice(0, MAX_GHOST), laps: LAPS, runs: 0, updatedAt: 0
          },
          flags: flags
        };
      }
      var rec = copyRecord(old);
      rec.ghost = (old.ghost || []).slice();
      if (run.totalMs < old.totalMs) { rec.totalMs = run.totalMs; flags.newBestTotal = true; }
      if (run.lapMs < old.lapMs) { rec.lapMs = run.lapMs; flags.newBestLap = true; }
      if (run.longestJumpM > (old.longestJumpM || 0)) { rec.longestJumpM = run.longestJumpM; flags.newLongestJump = true; }
      if (run.topSpeedKmh > (old.topSpeedKmh || 0)) { rec.topSpeedKmh = run.topSpeedKmh; flags.newTopSpeed = true; }
      if (flags.newBestTotal && run.ghost.length > 1) rec.ghost = run.ghost.slice(0, MAX_GHOST);
      else if (rec.ghost.length < 2 && run.ghost.length > 1) rec.ghost = run.ghost.slice(0, MAX_GHOST);
      rec.laps = LAPS;
      return { record: rec, flags: flags };
    }

    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) {
      try { localStorage.setItem(k, v); return ''; }
      catch (e) {
        var name = (e && e.name) || '';
        var code = e && e.code;
        var quota = name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014;
        return quota ? 'quota' : 'blocked';
      }
    }
    function lsDel(k) { try { localStorage.removeItem(k); return true; } catch (e) { return false; } }
    function parseRecord(raw) {
      if (!raw || typeof raw !== 'string') return null;
      try { return sanitizeRecord(JSON.parse(raw)); } catch (e) { return null; }
    }

    var api = {
      mode: 'local',
      KEY: KEY,
      META_KEY: META_KEY,
      PREF_KEY: PREF_KEY,
      BACKUP_KEY: BACKUP_KEY,
      PROBE_KEY: PROBE_KEY,
      MAX_GHOST: MAX_GHOST,
      storageOk: true,
      storageError: '',      // '' | 'quota' | 'blocked' | 'encode'
      lastSavedAt: 0,
      lastSaveOk: true,
      recovered: false,
      corrupted: false,
      ghostReduced: false,   // 이번 저장에서 고스트 샘플을 줄여 저장함
      ghostDropped: false,   // 이번 저장에서 고스트를 생략하고 타임 기록만 저장함
      memoryRecord: null,    // localStorage 가 막혔을 때의 세션 내 폴백
      memoryMeta: null,
      memoryPrefs: null,
      onStatusChange: null,  // function(ok, savedAt, meta, err)

      detect: function () {
        var err = lsSet(PROBE_KEY, '1');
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
        var raw = lsGet(META_KEY);
        if (!raw) return null;
        try { var m = JSON.parse(raw); return isObj(m) ? m : null; } catch (e) { return null; }
      },

      readRecord: function () {
        if (api.memoryRecord) return sanitizeRecord(api.memoryRecord);
        return parseRecord(lsGet(KEY)) || parseRecord(lsGet(BACKUP_KEY)) || null;
      },

      loadPrefs: function () {
        var p = api.memoryPrefs;
        if (!p) {
          var raw = lsGet(PREF_KEY);
          if (raw) { try { var o = JSON.parse(raw); if (isObj(o)) p = o; } catch (e) {} }
        }
        return { muted: !!(p && p.muted), autoAccel: !(p && p.autoAccel === false) };
      },

      savePrefs: function (prefs) {
        var clean = { muted: !!(prefs && prefs.muted), autoAccel: !(prefs && prefs.autoAccel === false) };
        api.memoryPrefs = clean;
        var s;
        try { s = JSON.stringify(clean); } catch (e) { return false; }
        var err = lsSet(PREF_KEY, s);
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
        return Promise.resolve({ ready: true, game: 'canyon-run', laps: LAPS, local: true });
      },

      getRecord: function () {
        var raw = lsGet(KEY);
        var rec = parseRecord(raw);
        if (rec) {
          var m = api.getMeta();
          api.lastSavedAt = (m && int(m.savedAt, 0, 9000000000000, 0)) || 0;
          api.lastSaveOk = true;
          return Promise.resolve(rec);
        }
        if (raw !== null && raw !== undefined) {
          // 메인 기록이 손상 → 직전 정상 백업으로 안전 복구
          api.corrupted = true;
          var bak = parseRecord(lsGet(BACKUP_KEY));
          if (bak) {
            api.recovered = true;
            var err = lsSet(KEY, JSON.stringify(bak));
            if (!err) { api.storageOk = true; api.storageError = ''; }
            return Promise.resolve(bak);
          }
        }
        if (api.memoryRecord) return Promise.resolve(sanitizeRecord(api.memoryRecord));
        return Promise.resolve(null);
      },

      postRecord: function (run) {
        var clean = sanitizeRun(run);
        var now = Date.now();
        var base = api.memoryRecord ? sanitizeRecord(api.memoryRecord)
          : (parseRecord(lsGet(KEY)) || parseRecord(lsGet(BACKUP_KEY)) || null);
        var out = mergeRecord(base, clean);
        var rec = out.record;
        var flags = out.flags;
        rec.runs = (base ? base.runs : 0) + 1;
        rec.updatedAt = now;
        api.ghostReduced = false;
        api.ghostDropped = false;

        var meta = {
          savedAt: now, totalMs: rec.totalMs, lapMs: rec.lapMs,
          longestJumpM: rec.longestJumpM, topSpeedKmh: rec.topSpeedKmh,
          hasGhost: rec.ghost.length > 1, ghostSamples: rec.ghost.length,
          runs: rec.runs, bytes: 0
        };

        var prevRaw = lsGet(KEY);
        var chosen = rec;
        var json = null;
        try { json = JSON.stringify(chosen); meta.bytes = json.length; } catch (e) { json = null; }
        api.memoryRecord = chosen;
        api.memoryMeta = meta;
        if (!json) {
          api._fail('encode', now, meta);
          return Promise.resolve({ ok: true, record: chosen, flags: flags, local: true, memory: true });
        }

        var err = lsSet(KEY, json);
        if (err === 'quota' && chosen.ghost.length > 2) {
          // 1) 고스트 샘플만 절반으로 줄여 재시도 (타임 기록 우선 보존)
          var half = [];
          for (var i = 0; i < chosen.ghost.length; i += 2) half.push(chosen.ghost[i]);
          if (half.length > 1) {
            var rec2 = copyRecord(chosen); rec2.ghost = half;
            var json2 = JSON.stringify(rec2);
            err = lsSet(KEY, json2);
            if (!err) { chosen = rec2; json = json2; api.ghostReduced = true; }
          }
        }
        if (err === 'quota' && chosen.ghost.length > 0) {
          // 2) 고스트를 완전히 생략하고 타임 기록만 저장
          var rec3 = copyRecord(chosen); rec3.ghost = [];
          var json3 = JSON.stringify(rec3);
          err = lsSet(KEY, json3);
          if (!err) { chosen = rec3; json = json3; api.ghostDropped = true; api.ghostReduced = false; }
        }
        if (err === 'quota') {
          // 3) 공간 확보: 직전 백업을 비우고 한 번 더 시도한다 (게임은 계속 진행).
          lsDel(BACKUP_KEY);
          err = lsSet(KEY, json);
        }
        if (!err) {
          if (prevRaw && prevRaw !== json && parseRecord(prevRaw)) lsSet(BACKUP_KEY, prevRaw);
          meta.hasGhost = chosen.ghost.length > 1;
          meta.ghostSamples = chosen.ghost.length;
          meta.bytes = json.length;
          api.memoryRecord = chosen;
          api.memoryMeta = meta;
          rec = chosen;
          var e2 = lsSet(META_KEY, JSON.stringify(meta));
          if (e2) err = e2;
        }
        if (err) {
          api.memoryMeta = meta;
          api._fail(err, now, meta);
          return Promise.resolve({ ok: true, record: chosen, flags: flags, local: true, memory: true,
                                   ghostReduced: api.ghostReduced, ghostDropped: api.ghostDropped });
        }
        api.storageOk = true;
        api.storageError = '';
        api.lastSaveOk = true;
        api.lastSavedAt = now;
        api.memoryRecord = chosen;
        api.memoryMeta = meta;
        if (typeof api.onStatusChange === 'function') api.onStatusChange(true, now, meta, '');
        return Promise.resolve({ ok: true, record: chosen, flags: flags, local: true,
                                 ghostReduced: api.ghostReduced, ghostDropped: api.ghostDropped });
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
        api.ghostReduced = false;
        api.ghostDropped = false;
        if (typeof api.onStatusChange === 'function') api.onStatusChange(true, 0, null, '');
        return true;
      }
    };
    return api;
  })();

  // ------------------------------------------------------------------ 고스트
  function buildTargetGhost() {
    var totalMs = TARGET_LAP_MS * LAPS;
    var step = 250;
    var arr = [];
    var totalDist = TRACK_LEN * LAPS;
    for (var t = 0; t <= totalMs; t += step) {
      var u = t / totalMs;
      var dist = totalDist * u;
      var lat = 0.24 * Math.sin(t / 1300) + 0.08 * Math.sin(t / 640 + 1.3);
      arr.push([t, Math.round(dist), Math.round(lat * 100) / 100, 0]);
    }
    return arr;
  }

  function initGhost() {
    if (record && record.ghost && record.ghost.length > 1) {
      ghost = { samples: record.ghost, totalMs: record.totalMs, isTarget: false };
      $('hudGhostLabel').textContent = '고스트: 내 최고 ' + fmtTime(record.totalMs);
      $('recGhost').textContent = '고스트: 내 최고 기록 ' + fmtTime(record.totalMs) + ' 그림자차와 대결';
    } else {
      ghost = { samples: buildTargetGhost(), totalMs: TARGET_LAP_MS * LAPS, isTarget: true };
      $('hudGhostLabel').textContent = '고스트: 목표 ' + (TARGET_LAP_MS / 1000).toFixed(1) + '초 랩';
      $('recGhost').textContent = '고스트: 기본 목표차(' + (TARGET_LAP_MS / 1000).toFixed(1) + '초 랩)와 대결';
    }
    ghostIdx = 0;
  }

  function ghostAt(tMs) {
    if (!ghost || !ghost.samples || ghost.samples.length < 2) return null;
    var smp = ghost.samples;
    if (tMs >= smp[smp.length - 1][0]) return null;
    if (ghostIdx >= smp.length - 2) ghostIdx = Math.max(0, smp.length - 2);
    while (ghostIdx < smp.length - 2 && smp[ghostIdx + 1][0] <= tMs) ghostIdx++;
    while (ghostIdx > 0 && smp[ghostIdx][0] > tMs) ghostIdx--;
    var a = smp[ghostIdx];
    var b = smp[ghostIdx + 1];
    if (!b) return null;
    var span = b[0] - a[0];
    var u = span > 0 ? clamp((tMs - a[0]) / span, 0, 1) : 0;
    return {
      dist: a[1] + (b[1] - a[1]) * u,
      lat: a[2] + (b[2] - a[2]) * u,
      jump: a[3] + (b[3] - a[3]) * u
    };
  }

  // ------------------------------------------------------------------ 화면 전환
  function setState(s) {
    G.state = s;
    $('titleScreen').classList.toggle('hidden', s !== 'title');
    $('hud').classList.toggle('hidden', s === 'title' || s === 'boot');
    $('pauseOverlay').classList.toggle('hidden', s !== 'paused');
    $('resultOverlay').classList.toggle('hidden', s !== 'result');
    if (s !== 'countdown' && s !== 'race' && s !== 'paused') $('countdown').classList.add('hidden');
  }

  function showCountdown(txt, isGo) {
    var node = $('countdown');
    node.textContent = txt;
    node.classList.remove('hidden');
    node.classList.toggle('go', !!isGo);
    node.classList.remove('pop');
    void node.offsetWidth;
    node.classList.add('pop');
  }

  function updateTitleRecord() {
    var r = record;
    $('recLap').textContent = r && r.lapMs ? fmtTime(r.lapMs) : '—';
    $('recTotal').textContent = r && r.totalMs ? fmtTime(r.totalMs) : '—';
    $('recJump').textContent = r && r.longestJumpM ? (Number(r.longestJumpM).toFixed(1) + ' m') : '—';
    if (r && r.ghost && r.ghost.length > 1) {
      $('recGhost').textContent = '고스트: 내 최고 기록 ' + fmtTime(r.totalMs) + ' 그림자차와 대결';
    } else {
      $('recGhost').textContent = '고스트: 기본 목표차(' + (TARGET_LAP_MS / 1000).toFixed(1) + '초 랩)와 대결';
    }
  }

  // ------------------------------------------------------------------ 레이스 흐름
  function startRace() {
    Snd.unlock();
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    if (G.state === 'title' || G.state === 'result') Snd.click();
    car = newCar();
    particles.length = 0;
    cam.jumpLift = 0; cam.roll = 0; cam.pitch = 0; cam.shake = 0; cam.altShift = 0;
    fx.flash = 0; fx.landT = 0; fx.lapT = 0; fx.boostFlash = 0;
    ghostIdx = 0; ghostRec = []; ghostNow = null;
    input.left = input.right = input.drift = input.gas = false;
    releaseAllPressed();
    G.cdT = 0; G.cdGoT = 0; G.cdStep = '3';
    setState('countdown');
    showCountdown('3', false);
    Snd.beep(false);
  }

  function updateCountdown(dt) {
    G.cdT += dt;
    car.position = 0; car.speed = 0; car.playerX = 0; car.steer = 0;
    car.carAbsY = T.groundYAt(0);
    updateCameraEnv(dt);
    if (G.cdT >= 1 && G.cdStep === '3') { G.cdStep = '2'; showCountdown('2', false); Snd.beep(false); }
    else if (G.cdT >= 2 && G.cdStep === '2') { G.cdStep = '1'; showCountdown('1', false); Snd.beep(false); }
    else if (G.cdT >= 3 && G.cdStep === '1') {
      G.cdStep = '0';
      G.cdGoT = 0;
      showCountdown('GO!', true);
      Snd.beep(true);
      G.state = 'race';
    }
  }

  function updateRace(dt) {
    var c = car;
    // GO! 배너 숨김
    if (G.cdStep === '0') {
      G.cdGoT += dt;
      if (G.cdGoT > 0.85) { $('countdown').classList.add('hidden'); G.cdStep = 'done'; }
    }
    c.lapTime += dt;
    c.totalTime += dt;

    // ---- 입력
    var steerInput = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    var thr = autoAccel ? 1 : (input.gas ? 1 : 0);
    var braking = !!input.drift;
    if (braking) thr = 0;
    c.steer += (steerInput - c.steer) * Math.min(1, dt * 9.5);

    var wantDrift = braking && c.speed > 4300 && c.grounded;
    c.drift = wantDrift;
    c.driftAmt += ((wantDrift ? 1 : 0) - c.driftAmt) * Math.min(1, dt * 7);

    // ---- 속도
    var offroad = c.grounded && Math.abs(c.playerX) > 1.04;
    c.offroad += ((offroad ? 1 : 0) - c.offroad) * Math.min(1, dt * 8);
    var maxNow = MAX_SPEED;
    if (c.boostT > 0) maxNow *= BOOST_MULT;
    if (offroad) maxNow *= 0.55;
    if (c.drift) maxNow *= 0.94;

    if (braking) {
      c.speed -= BRAKE * (c.drift ? 0.5 : 0.95) * dt;
    } else if (thr > 0) {
      if (c.speed < maxNow) c.speed += ACCEL * dt;
    } else {
      c.speed -= ACCEL * 0.4 * dt;
    }
    if (c.boostT > 0) {
      if (c.speed < maxNow) c.speed += ACCEL * 1.15 * dt;
      c.boostT -= dt;
      if (c.boostT <= 0) { c.boostT = 0; }
    }
    if (c.speed > maxNow) c.speed -= (c.speed - maxNow) * Math.min(1, dt * 5.5);
    if (c.speed < 0) c.speed = 0;

    // ---- 니트로 충전 (드리프트)
    if (c.drift && c.grounded && c.speed > 5200) c.nitro = Math.min(1, c.nitro + dt * 0.23);

    // ---- 좌우 조향 + 원심력
    var speedFrac = c.speed / MAX_SPEED;
    var curCurve = T.curveAt(c.position);
    var steerPower = 1.95 * (0.4 + 0.6 * Math.min(1.05, speedFrac));
    if (c.drift) steerPower *= 1.65;
    if (!c.grounded) steerPower *= 0.45;
    c.playerX += c.steer * steerPower * dt;
    if (c.grounded) c.playerX -= curCurve * speedFrac * speedFrac * 0.6 * dt;
    if (c.playerX > 1.42) { c.playerX = 1.42; c.speed *= 0.985; }
    if (c.playerX < -1.42) { c.playerX = -1.42; c.speed *= 0.985; }

    // ---- 전진 + 랩
    c.position += c.speed * dt;
    c.totalDist += c.speed * dt;
    c.sampleT += dt;
    if (c.sampleT >= 0.2 && ghostRec.length < 1390) {
      c.sampleT = 0;
      ghostRec.push([Math.round(c.totalTime * 1000), Math.round(c.totalDist), Math.round(c.playerX * 100) / 100, Math.round(c.jumpY)]);
    }
    if (c.position >= TRACK_LEN) {
      c.position -= TRACK_LEN;
      onLapComplete();
      if (G.state !== 'race') return;
    }

    // ---- 높낮이 & 점프
    var groundNew = T.groundYAt(c.position);
    if (c.grounded) {
      var slopeNow = T.slopeAt(c.position);
      var look = 95 + c.speed * dt * 0.5;
      var slopeAhead = T.slopeAt(c.position + look);
      var accelNeeded = (slopeAhead - slopeNow) * c.speed * c.speed / look;
      if (accelNeeded < -GRAV && slopeNow > 0.045 && c.speed > 4200) {
        c.grounded = false;
        c.carAbsY = groundNew;
        c.vy = slopeNow * c.speed;
        c.jumpY = 0;
        c.airTime = 0;
        c.airDist = 0;
        c.landBoostPct = 0;
        Snd.jump();
      } else {
        c.carAbsY = groundNew;
        c.jumpY = 0;
        c.vy = slopeNow * c.speed;
      }
    } else {
      c.airTime += dt;
      c.airDist += c.speed * dt;
      c.vy -= GRAV * dt;
      c.carAbsY += c.vy * dt;
      c.jumpY = c.carAbsY - groundNew;
      if (c.jumpY <= 0) {
        c.jumpY = 0;
        c.carAbsY = groundNew;
        c.grounded = true;
        onLanding();
      }
    }

    // ---- 터널 상태 & 출구 섬광
    var segNow = T.findSegment(c.position);
    var wasTunnel = c.inTunnel;
    c.inTunnel = !!segNow.tunnel;
    c.onBridge = !!segNow.bridge;
    if (wasTunnel && !c.inTunnel) {
      fx.flash = 1;
      cam.shake = Math.max(cam.shake, 0.3);
    }
    c.tunnelMix += ((c.inTunnel ? 1 : 0) - c.tunnelMix) * Math.min(1, dt * 3.2);

    // ---- 통계
    var kmh = c.speed * KMH;
    if (kmh > c.topSpeedKmh) c.topSpeedKmh = kmh;

    updateCameraEnv(dt);
    emitDriveDust(c);
  }

  function updateAttract(dt) {
    var c = car;
    c.speed += (3500 - c.speed) * Math.min(1, dt * 1.1);
    c.position = T.wmod(c.position + c.speed * dt);
    var curve = T.curveAt(c.position);
    var targetX = -curve * 0.26;
    c.playerX += (targetX - c.playerX) * Math.min(1, dt * 1.4);
    c.steer += (clamp((targetX - c.playerX) * 1.4 + targetX * 0.5, -0.5, 0.5) - c.steer) * Math.min(1, dt * 2.5);
    c.grounded = true; c.jumpY = 0; c.vy = 0;
    c.carAbsY = T.groundYAt(c.position);
    c.inTunnel = !!T.findSegment(c.position).tunnel;
    c.tunnelMix += ((c.inTunnel ? 1 : 0) - c.tunnelMix) * Math.min(1, dt * 3.2);
    c.onBridge = !!T.findSegment(c.position).bridge;
    updateCameraEnv(dt);
  }

  function onLapComplete() {
    var c = car;
    var lapMs = Math.round(c.lapTime * 1000);
    c.lapTimes.push(lapMs);
    var isBest = false;
    if (!c.bestLapMs || lapMs < c.bestLapMs) { c.bestLapMs = lapMs; isBest = true; }
    c.lapTime = 0;
    if (c.lap >= LAPS) {
      finishRace();
    } else {
      c.lap++;
      fx.lapT = 2.2;
      fx.lapText = (isBest ? 'BEST LAP! ' : 'LAP ' + c.lap + ' · ') + fmtTime(lapMs);
      Snd.lap();
    }
  }

  function onLanding() {
    var c = car;
    var air = c.airTime;
    var distM = c.airDist * DIST_M;
    if (air > 0.15 && distM > c.longestJumpM) c.longestJumpM = distM;
    if (air >= 0.24 && c.speed > 4000) {
      var bonusPct = Math.round(Math.min(0.26, 0.08 + air * 0.17) * 100);
      c.landBoostPct = bonusPct;
      c.speed = Math.min(MAX_SPEED * BOOST_MULT, Math.max(c.speed, c.speed + MAX_SPEED * (0.05 + air * 0.1)));
      c.nitro = Math.min(1, c.nitro + 0.13 + air * 0.11);
      fx.landT = 1.8;
      cam.shake = Math.min(1.25, 0.32 + air * 0.75);
      c.landSquash = 1;
      c.landSquashV = 0;
      Snd.land(0.42 + air * 0.75);
      emitLanding(air);
    } else {
      c.landSquash = 0.35;
      c.landSquashV = 0;
      cam.shake = Math.max(cam.shake, 0.14);
      Snd.land(0.22);
    }
    c.airTime = 0;
    c.airDist = 0;
  }

  function activateBoost() {
    if (G.state !== 'race') return;
    var c = car;
    if (c.nitro < 0.25 || c.boostT > 0.15) return;
    c.nitro -= 0.25;
    c.boostT = 2.3;
    fx.boostFlash = 1;
    cam.shake = Math.max(cam.shake, 0.55);
    Snd.boost();
    emitBoostFx();
  }

  function finishRace() {
    var c = car;
    c.finished = true;
    ghostRec.push([Math.round(c.totalTime * 1000), Math.round(c.totalDist), Math.round(c.playerX * 100) / 100, Math.round(c.jumpY)]);
    resultPrev = record ? {
      totalMs: record.totalMs, lapMs: record.lapMs,
      longestJumpM: record.longestJumpM, topSpeedKmh: record.topSpeedKmh
    } : {};
    setState('result');
    Snd.finish();
    fillResult(c, null);
    $('resGhostNote').textContent = '기록 저장 중…';
    var payload = {
      totalMs: Math.max(1500, Math.round(c.totalTime * 1000)),
      lapMs: Math.max(500, c.bestLapMs),
      longestJumpM: Math.round(c.longestJumpM * 10) / 10,
      topSpeedKmh: Math.round(c.topSpeedKmh * 10) / 10,
      ghost: ghostRec.slice(0, 1400)
    };
    API.postRecord(payload).then(function (res) {
      if (res && res.record) {
        record = res.record;
        var flags = res.flags || {};
        fillResult(c, { saved: true, flags: flags });
        var note;
        if (!API.lastSaveOk) {
          note = '⚠ 저장 차단 — 이번 완주는 이 화면에서만 유지됩니다.';
        } else if (res.ghostDropped) {
          note = '💾 타임 기록은 저장했어요 · 저장 공간이 부족해 고스트는 생략했습니다.';
        } else if (res.ghostReduced) {
          note = '💾 기록 저장 완료 · 저장 공간이 부족해 고스트 샘플을 줄여 저장했어요.';
        } else if (flags.newBestTotal) {
          note = '🏁 새 고스트가 저장되었습니다! 다음 레이스에서 함께 달립니다.';
        } else {
          note = '기록 저장 완료 · 최고 기록은 그대로입니다.';
        }
        $('resGhostNote').textContent = note;
        initGhost();
        updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
      } else {
        fillResult(c, { saved: false });
        $('resGhostNote').textContent = '기록을 저장하지 못했어요 — 이번 완주만 유지됩니다.';
      }
      updateTitleRecord();
    });
  }

  function fillResult(c, post) {
    var prev = resultPrev || {};
    var totalMs = Math.round(c.totalTime * 1000);
    var lapMs = c.bestLapMs;
    $('resTotal').textContent = fmtTime(totalMs);
    $('resLap').textContent = fmtTime(lapMs);
    $('resJump').textContent = c.longestJumpM.toFixed(1) + ' m';
    $('resSpeed').textContent = Math.round(c.topSpeedKmh) + ' km/h';
    setDiff('resTotalDiff', prev.totalMs ? totalMs - prev.totalMs : null, 'time');
    setDiff('resLapDiff', prev.lapMs ? lapMs - prev.lapMs : null, 'time');
    setDiff('resJumpDiff', prev.longestJumpM ? c.longestJumpM - prev.longestJumpM : null, 'jump');
    setDiff('resSpeedDiff', prev.topSpeedKmh ? c.topSpeedKmh - prev.topSpeedKmh : null, 'speed');
    var isNew = !!(post && post.saved && post.flags && (post.flags.newBestTotal || post.flags.newBestLap));
    var newEl = $('resultNew');
    newEl.classList.toggle('hidden', !isNew);
    if (isNew) newEl.textContent = post.flags.newBestTotal ? '🏆 NEW TOTAL RECORD!' : '🏆 NEW BEST LAP!';
    $('resultTitle').textContent = post && post.saved === false ? '완주!' : '완주!';
  }

  function setDiff(id, diff, kind) {
    var n = $(id);
    if (diff === null || diff === undefined) { n.textContent = ''; n.className = ''; return; }
    if (kind === 'jump') {
      n.textContent = (diff > 0.05 ? '+' : '') + diff.toFixed(1) + ' m';
      n.className = diff > 0.05 ? 'down' : '';
    } else if (kind === 'speed') {
      n.textContent = (diff > 0.05 ? '+' : '') + Math.round(diff) + ' km/h';
      n.className = diff > 0.05 ? 'down' : '';
    } else {
      var ds = diff / 1000;
      if (Math.abs(ds) < 0.005) { n.textContent = '±0.00 s'; n.className = ''; return; }
      n.textContent = (ds > 0 ? '+' : '') + ds.toFixed(2) + ' s';
      n.className = ds < 0 ? 'down' : '';
    }
  }

  function togglePause() {
    if (G.state === 'race' || G.state === 'countdown') {
      G.pausedFrom = G.state;
      setState('paused');
      updateAutoLabels();
      Snd.click();
    } else if (G.state === 'paused') {
      var back = G.pausedFrom || 'race';
      setState(back);
      Snd.click();
    }
  }

  function gotoTitle() {
    car = newCar();
    car.speed = 3400;
    car.position = 0;
    particles.length = 0;
    ghostNow = null;
    fx.flash = 0; fx.landT = 0; fx.lapT = 0;
    cam.jumpLift = 0; cam.roll = 0; cam.pitch = 0; cam.shake = 0; cam.altShift = 0;
    releaseAllPressed();
    input.left = input.right = input.drift = input.gas = false;
    setState('title');
    updateTitleRecord();
    updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
  }

  function updateAutoLabels() {
    $('autoState').textContent = autoAccel ? 'ON' : 'OFF';
    $('btnAutoToggle').classList.toggle('on', autoAccel);
    $('btnPauseAuto').textContent = '자동 가속: ' + (autoAccel ? 'ON' : 'OFF');
    $('btnGas').classList.toggle('hidden', autoAccel);
  }

  function toggleAuto() {
    autoAccel = !autoAccel;
    updateAutoLabels();
    persistPrefs();
    Snd.click();
  }

  function updateMuteLabels() {
    $('btnMute').textContent = muted ? '🔇' : '🔊';
    $('titleMuteState').textContent = muted ? 'OFF' : 'ON';
    $('btnTitleMute').classList.toggle('on', !muted);
  }

  function persistPrefs() {
    API.savePrefs({ muted: muted, autoAccel: autoAccel });
  }

  function toggleMute() {
    muted = !muted;
    Snd.ensure();
    Snd.setMuted(muted);
    updateMuteLabels();
    persistPrefs();
  }

  // ------------------------------------------------------------------ 카메라 환경
  function updateCameraEnv(dt) {
    var c = car;
    var speedFrac = clamp(c.speed / MAX_SPEED, 0, 1.3);
    var curveNow = T.curveAt(c.position);
    cam.bgOff += curveNow * c.speed * dt * 0.0026;
    var rollTarget = curveNow * Math.min(1, speedFrac) * 0.028 + c.steer * 0.012 + (c.drift ? c.steer * 0.02 : 0);
    cam.roll += (clamp(rollTarget, -0.05, 0.05) - cam.roll) * Math.min(1, dt * 5);
    var pitchTarget = c.grounded ? 0 : clamp(c.vy * 0.005, -16, 16);
    cam.pitch += (pitchTarget - cam.pitch) * Math.min(1, dt * 6);
    var liftTarget = c.jumpY * 0.35;
    cam.jumpLift += (liftTarget - cam.jumpLift) * Math.min(1, dt * 9);
    var altTarget = clamp(c.carAbsY * 0.03, -12, 78);
    cam.altShift += (altTarget - cam.altShift) * Math.min(1, dt * 4);
  }

  function updateFx(dt) {
    fx.flash = Math.max(0, fx.flash - dt * 1.35);
    if (fx.landT > 0) fx.landT = Math.max(0, fx.landT - dt);
    if (fx.lapT > 0) fx.lapT = Math.max(0, fx.lapT - dt);
    if (fx.boostFlash > 0) fx.boostFlash = Math.max(0, fx.boostFlash - dt * 2.2);
    cam.shake *= Math.exp(-dt * 5.5);
    if (cam.shake < 0.002) cam.shake = 0;
    var c = car;
    c.landSquashV += (-c.landSquash * 120 - c.landSquashV * 13) * dt;
    c.landSquash += c.landSquashV * dt;
    if (Math.abs(c.landSquash) < 0.001 && Math.abs(c.landSquashV) < 0.01) { c.landSquash = 0; c.landSquashV = 0; }
  }

  // ------------------------------------------------------------------ 파티클
  function carAnchor() {
    var sc = CAM_DEPTH / CAR_Z;
    return {
      cx: W * 0.5,
      baseY: horizonBase + sc * CAM_H * H * 0.5,
      carW: sc * CAR_WORLD * W * 0.5
    };
  }

  function emitDust(x, y, vx, vy, life, size, rgb, alpha) {
    if (particles.length > 150) return;
    particles.push({ type: 0, x: x, y: y, vx: vx, vy: vy, life: life, max: life, size: size, rgb: rgb, alpha: alpha });
  }
  function emitSpark(x, y, vx, vy, life, size, rgb) {
    if (particles.length > 170) return;
    particles.push({ type: 1, x: x, y: y, vx: vx, vy: vy, life: life, max: life, size: size, rgb: rgb, alpha: 1 });
  }

  function emitDriveDust(c) {
    if (G.state !== 'race') return;
    var A = carAnchor();
    var i, r;
    if (c.drift && c.grounded && c.speed > 3000) {
      for (i = 0; i < 2; i++) {
        r = Math.random();
        emitDust(A.cx - 52 + Math.random() * 104, A.baseY - 14 + Math.random() * 10,
          (Math.random() - 0.5) * 70 - c.steer * 150 - c.steer * 40, -20 - Math.random() * 80,
          0.55 + Math.random() * 0.45, 11 + Math.random() * 13, [238, 208, 174], 0.5);
      }
    }
    if (c.offroad > 0.4 && c.grounded && c.speed > 1500 && Math.random() < 0.8) {
      emitDust(A.cx + (Math.random() - 0.5) * 120, A.baseY - 8 + Math.random() * 8,
        (Math.random() - 0.5) * 90, -30 - Math.random() * 70, 0.5 + Math.random() * 0.4, 12 + Math.random() * 12, [226, 168, 116], 0.48);
    }
    if (c.boostT > 0 && Math.random() < 0.75) {
      var sx = A.cx + (Math.random() < 0.5 ? -1 : 1) * A.carW * 0.19;
      emitSpark(sx, A.baseY - 10, (Math.random() - 0.5) * 120, 130 + Math.random() * 190, 0.28 + Math.random() * 0.2, 3, Math.random() < 0.5 ? [120, 200, 255] : [255, 190, 90]);
    }
  }

  function emitLanding(air) {
    var A = carAnchor();
    var n = 18;
    for (var i = 0; i < n; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var vx = side * (120 + Math.random() * 320);
      var vy = -(70 + Math.random() * 230);
      emitSpark(A.cx + side * (30 + Math.random() * 40), A.baseY - 6, vx, vy, 0.32 + Math.random() * 0.32, 2.5 + Math.random() * 2.5, Math.random() < 0.5 ? [255, 226, 120] : [255, 150, 60]);
    }
    for (var k = 0; k < 8; k++) {
      emitDust(A.cx + (Math.random() - 0.5) * A.carW * 0.9, A.baseY - 4, (Math.random() - 0.5) * 260, -40 - Math.random() * 120,
        0.5 + Math.random() * 0.4, 14 + Math.random() * 14, [240, 210, 176], 0.55);
    }
  }

  function emitBoostFx() {
    var A = carAnchor();
    for (var i = 0; i < 12; i++) {
      emitSpark(A.cx + (Math.random() - 0.5) * A.carW * 0.5, A.baseY - 10, (Math.random() - 0.5) * 220, 140 + Math.random() * 260,
        0.3 + Math.random() * 0.25, 2.5 + Math.random() * 2.5, Math.random() < 0.5 ? [120, 205, 255] : [255, 196, 96]);
    }
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 0) { p.vx *= 0.96; p.vy -= 20 * dt; p.size += 24 * dt; }
      else { p.vy += 560 * dt; p.vx *= 0.98; }
    }
  }

  // ------------------------------------------------------------------ 배경
  function drawTiled(layer, x, y) {
    ctx.drawImage(layer.c, x, y, layer.w, layer.h);
    ctx.drawImage(layer.c, x + layer.w, y, layer.w, layer.h);
  }

  function drawBackground() {
    var L = Art.layers;
    ctx.drawImage(L.sky.c, 0, 0, W, H);
    var hz = horizonY;
    var par = cam.bgOff + car.steer * 12;
    var alt = cam.altShift;
    drawTiled(L.clouds, -mod(par * 0.14, W * 2), hz - L.clouds.h + 30);
    drawTiled(L.far, -mod(par * 0.30, W * 2), hz - L.far.h + 10);
    drawTiled(L.mid, -mod(par * 0.62, W * 2), hz - L.mid.h + 20 + alt * 0.35);
    // 아래쪽 협곡 절경 (교량 위에서 드러나는 깊은 계곡) — 지평선에 붙어 있어야 틈이 안 생긴다
    var ab = L.abyss;
    var sway = mod(par * 0.08, 60) - 30;
    var abH = ab.h * (1 + alt * 0.0042);
    ctx.drawImage(ab.c, -24 + sway, hz + 2, W + 48, abH);
    drawTiled(L.near, -mod(par * 1.12, W * 2), hz - L.near.h + 28 + alt * 0.7);
  }

  // ------------------------------------------------------------------ 장면 렌더
  var visible = [];
  var maxy = H;
  var frameSeq = 0;

  function project(p, camX, camY, camZ) {
    var cx = p.world.x - camX;
    var cy = p.world.y - camY;
    var cz = p.world.z - camZ;
    var sc = CAM_DEPTH / cz;
    p.camera.x = cx; p.camera.y = cy; p.camera.z = cz;
    p.screen.scale = sc;
    p.screen.x = W * 0.5 + sc * cx * W * 0.5;
    p.screen.y = horizonY - sc * cy * H * 0.5;
    p.screen.w = sc * ROAD_HALF * W * 0.5;
  }

  function poly(x1, y1, x2, y2, x3, y3, x4, y4, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  function drawScene() {
    var pos = car.position;
    var baseIdx = Math.floor(pos / SEG_LEN) % NSEG;
    var baseSeg = S[baseIdx];
    var basePct = (pos % SEG_LEN) / SEG_LEN;
    var baseY = baseSeg.p1.world.y + (baseSeg.p2.world.y - baseSeg.p1.world.y) * basePct;
    var camY = baseY + CAM_H + cam.jumpLift;
    var curX = car.playerX * ROAD_HALF;
    var x = 0;
    var dx = -(baseSeg.curve * basePct);
    maxy = H;
    visible.length = 0;
    frameSeq++;
    for (var n = 0; n < DRAW_DIST; n++) {
      var seg = S[(baseIdx + n) % NSEG];
      var looped = seg.index < baseIdx;
      var zShift = looped ? TRACK_LEN : 0;
      project(seg.p1, curX - x, camY, pos - zShift);
      project(seg.p2, curX - x - dx, camY, pos - zShift);
      x += dx;
      dx += seg.curve;
      seg._f = frameSeq;
      seg._n = n;
      var fog = 1 - Math.exp(-(n / DRAW_DIST) * (n / DRAW_DIST) * FOG_DENSITY);
      seg._fog = fog;
      seg._fs = Math.min(FOG_STEPS, Math.round(fog * FOG_STEPS));
      if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) {
        seg._vis = false;
        continue;
      }
      seg._vis = true;
      seg._clip = maxy;
      maxy = seg.p2.screen.y;
      visible.push(seg);
    }

    // 1) 도로 (가까운 것 → 먼 것)
    for (var i = 0; i < visible.length; i++) drawRoad(visible[i]);

    // 2) 구조물·소품·고스트 (먼 것 → 가까운 것)
    for (var j = visible.length - 1; j >= 0; j--) {
      var s2 = visible[j];
      if (s2.zone === 'canyon' && (s2.wallHL > 0 || s2.wallHR > 0)) drawWall(s2);
      if (s2.bridge) drawBridge(s2);
      if (s2.tunnel) drawTunnel(s2);
      if (s2.tower) drawTower(s2);
      if (s2.portal) drawPortal(s2);
      if (s2.exitGlow) drawExitGlow(s2);
      drawGhost(s2);
      if (s2.sprites.length) drawSprites(s2);
    }
  }

  function drawRoad(seg) {
    var p1 = seg.p1.screen, p2 = seg.p2.screen;
    var fs = seg._fs;
    var light = (Math.floor(seg.index / 3) & 1) === 0;
    var pal;
    if (seg.tunnel) pal = seg.lit ? PAL.tunnelLit : PAL.tunnel;
    else if (seg.bridge) pal = PAL.bridge;
    else pal = PAL.canyon;
    var lt = light ? pal.L : pal.D;
    var y1 = p1.y, y2 = p2.y;
    if (y1 - y2 < 0.02) return;

    if (!seg.bridge) {
      ctx.fillStyle = lt.ground[fs];
      ctx.fillRect(0, y2, W, y1 - y2 + 1);
    }
    var r1 = p1.w / 5.2, r2 = p2.w / 5.2;
    poly(p1.x - p1.w - r1, y1, p1.x - p1.w, y1, p2.x - p2.w, y2, p2.x - p2.w - r2, y2, lt.rumble[fs]);
    poly(p1.x + p1.w + r1, y1, p1.x + p1.w, y1, p2.x + p2.w, y2, p2.x + p2.w + r2, y2, lt.rumble[fs]);
    poly(p1.x - p1.w, y1, p1.x + p1.w, y1, p2.x + p2.w, y2, p2.x - p2.w, y2, lt.road[fs]);
    // 가장자리 선
    var e1 = p1.w * 0.026, e2 = p2.w * 0.026;
    var ex1 = p1.x - p1.w * 0.94, ex2 = p2.x - p2.w * 0.94;
    poly(ex1 - e1, y1, ex1 + e1, y1, ex2 + e2, y2, ex2 - e2, y2, lt.lane[fs]);
    ex1 = p1.x + p1.w * 0.94; ex2 = p2.x + p2.w * 0.94;
    poly(ex1 - e1, y1, ex1 + e1, y1, ex2 + e2, y2, ex2 - e2, y2, lt.lane[fs]);
    // 중앙 점선
    if ((Math.floor(seg.index / 4) & 1) === 0) {
      var l1 = p1.w * 0.034, l2 = p2.w * 0.034;
      poly(p1.x - l1, y1, p1.x + l1, y1, p2.x + l2, y2, p2.x - l2, y2, lt.lane[fs]);
    }
    // 교량 데크 옆 띠
    if (seg.bridge) {
      var d1 = p1.w * 0.07, d2 = p2.w * 0.07;
      poly(p1.x - p1.w - d1, y1, p1.x - p1.w, y1, p2.x - p2.w, y2, p2.x - p2.w - d2, y2, lt.shoulder[fs]);
      poly(p1.x + p1.w + d1, y1, p1.x + p1.w, y1, p2.x + p2.w, y2, p2.x + p2.w + d2, y2, lt.shoulder[fs]);
    }
    // 피니시 체커
    if (seg.finish) {
      var alpha = (1 - seg._fog * 0.9).toFixed(2);
      var cells = 10;
      for (var k = 0; k < cells; k++) {
        var a0 = -1 + 2 * k / cells, a1 = -1 + 2 * (k + 1) / cells;
        var colr = ((k + seg.index) & 1) === 0 ? 'rgba(246,242,232,' + alpha + ')' : 'rgba(24,22,28,' + alpha + ')';
        poly(p1.x + a0 * p1.w, y1, p1.x + a1 * p1.w, y1, p2.x + a1 * p2.w, y2, p2.x + a0 * p2.w, y2, colr);
      }
    }
  }

  function drawWall(seg) {
    var p1 = seg.p1.screen, p2 = seg.p2.screen;
    var fs = seg._fs;
    var rock = (Math.floor(seg.index / 2) & 1) ? ROCK_L : ROCK_D;
    var needClip = seg._clip < H - 1;
    if (needClip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -H, W + 160, seg._clip + H + 4);
      ctx.clip();
    }
    var fr = [0, 0.34, 0.68, 1.0];
    var cols = [rock.bot[fs], rock.mid[fs], rock.top[fs]];
    for (var side = -1; side <= 1; side += 2) {
      var h = side < 0 ? seg.wallHL : seg.wallHR;
      if (h <= 0) continue;
      for (var b = 0; b < 3; b++) {
        var f0 = fr[b], f1 = fr[b + 1];
        var l0 = 1.40 + 0.16 * f0, l1 = 1.40 + 0.16 * f1;
        var a1x = p1.x + side * l0 * p1.w, a1y = p1.y - p1.scale * h * f0 * H * 0.5;
        var a2x = p2.x + side * l0 * p2.w, a2y = p2.y - p2.scale * h * f0 * H * 0.5;
        var c1x = p1.x + side * l1 * p1.w, c1y = p1.y - p1.scale * h * f1 * H * 0.5;
        var c2x = p2.x + side * l1 * p2.w, c2y = p2.y - p2.scale * h * f1 * H * 0.5;
        poly(a1x, a1y, a2x, a2y, c2x, c2y, c1x, c1y, cols[b]);
      }
      var t1x = p1.x + side * 1.56 * p1.w, t1y = p1.y - p1.scale * h * H * 0.5;
      var t2x = p2.x + side * 1.56 * p2.w, t2y = p2.y - p2.scale * h * H * 0.5;
      ctx.strokeStyle = rock.rim[fs];
      ctx.lineWidth = Math.max(1, Math.min(5, p1.scale * 26 * H * 0.5));
      ctx.beginPath(); ctx.moveTo(t1x, t1y); ctx.lineTo(t2x, t2y); ctx.stroke();
      if (seg.index % 3 === 0) {
        ctx.strokeStyle = 'rgba(46,15,11,0.2)';
        ctx.lineWidth = Math.max(1, Math.min(3, p1.scale * 14 * H * 0.5));
        ctx.beginPath();
        ctx.moveTo(p2.x + side * 1.40 * p2.w, p2.y);
        ctx.lineTo(t2x, t2y);
        ctx.stroke();
      }
    }
    if (needClip) ctx.restore();
  }

  function drawBridge(seg) {
    var p1 = seg.p1.screen, p2 = seg.p2.screen;
    var fs = seg._fs;
    var tr = (seg.index & 1) ? TRUSS_L : TRUSS_D;
    var RAIL_H = 360, PAR_H = 96;
    var needClip = seg._clip < H - 1;
    if (needClip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -H, W + 160, seg._clip + H + 4);
      ctx.clip();
    }
    for (var side = -1; side <= 1; side += 2) {
      var lat = 1.045;
      var b1x = p1.x + side * lat * p1.w, b1y = p1.y;
      var b2x = p2.x + side * lat * p2.w, b2y = p2.y;
      var top1y = p1.y - p1.scale * RAIL_H * H * 0.5;
      var top2y = p2.y - p2.scale * RAIL_H * H * 0.5;
      var par1y = p1.y - p1.scale * PAR_H * H * 0.5;
      var par2y = p2.y - p2.scale * PAR_H * H * 0.5;
      poly(b1x, b1y, b2x, b2y, b2x, par2y, b1x, par1y, tr.dark[fs]);
      ctx.strokeStyle = tr.main[fs];
      ctx.lineWidth = Math.max(1.2, Math.min(9, p1.scale * 52 * H * 0.5));
      ctx.beginPath(); ctx.moveTo(b1x, top1y); ctx.lineTo(b2x, top2y); ctx.stroke();
      ctx.strokeStyle = tr.dark[fs];
      ctx.lineWidth = Math.max(0.8, Math.min(5, p1.scale * 26 * H * 0.5));
      var mid1y = p1.y - p1.scale * (RAIL_H * 0.56) * H * 0.5;
      var mid2y = p2.y - p2.scale * (RAIL_H * 0.56) * H * 0.5;
      ctx.beginPath(); ctx.moveTo(b1x, mid1y); ctx.lineTo(b2x, mid2y); ctx.stroke();
      ctx.strokeStyle = tr.main[fs];
      ctx.lineWidth = Math.max(1, Math.min(6, p1.scale * 30 * H * 0.5));
      ctx.beginPath(); ctx.moveTo(b1x, b1y); ctx.lineTo(b1x, top1y); ctx.stroke();
      ctx.strokeStyle = tr.dark[fs];
      ctx.lineWidth = Math.max(0.8, Math.min(4, p1.scale * 18 * H * 0.5));
      ctx.beginPath();
      if ((seg.index & 1) === 0) { ctx.moveTo(b1x, par1y); ctx.lineTo(b2x, top2y); }
      else { ctx.moveTo(b1x, top1y); ctx.lineTo(b2x, par2y); }
      ctx.stroke();
      ctx.strokeStyle = tr.lit[fs];
      ctx.lineWidth = Math.max(0.6, Math.min(2, p1.scale * 8 * H * 0.5));
      ctx.beginPath(); ctx.moveTo(b1x, top1y - 1); ctx.lineTo(b2x, top2y - 1); ctx.stroke();
    }
    if (needClip) ctx.restore();
  }

  function drawTower(seg) {
    var p1 = seg.p1.screen;
    var img = Art.sprites.tower;
    var sw = p1.w * 4.4;
    var sh = sw * img.h / img.w;
    var fog = seg._fog;
    var needClip = seg._clip < H - 1;
    if (needClip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-100, -H, W + 200, seg._clip + H + 4);
      ctx.clip();
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, 1 - fog * 0.8);
    ctx.drawImage(img.c, p1.x - sw / 2, p1.y - sh, sw, sh);
    // 케이블
    var offs = [7, 15, 26, 40, 56];
    for (var s = -1; s <= 1; s += 2) {
      var topX = p1.x + s * 1.72 * p1.w;
      var topY = p1.y - p1.scale * 1560 * H * 0.5;
      ctx.strokeStyle = 'rgba(255,198,152,' + (0.8 * (1 - fog * 0.85)).toFixed(2) + ')';
      ctx.lineWidth = Math.max(0.8, Math.min(3.2, p1.scale * 16 * H * 0.5));
      for (var k = 0; k < offs.length; k++) {
        var a = S[(seg.index + offs[k]) % NSEG];
        if (a._f !== frameSeq || !a._vis) continue;
        var ax = a.p1.screen.x + s * 1.05 * a.p1.screen.w;
        var ay = a.p1.screen.y;
        ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(ax, ay); ctx.stroke();
      }
    }
    ctx.restore();
    if (needClip) ctx.restore();
  }

  function drawPortal(seg) {
    var p1 = seg.p1.screen;
    var img = Art.sprites.portal;
    var sw = p1.w * 5.2;
    var sh = sw * img.h / img.w;
    var fog = seg._fog;
    ctx.save();
    if (seg._clip < H - 1) {
      ctx.beginPath();
      ctx.rect(-100, -H, W + 200, seg._clip + H + 4);
      ctx.clip();
    }
    ctx.globalAlpha = Math.max(0.2, 1 - fog * 0.78);
    ctx.drawImage(img.c, p1.x - sw / 2, p1.y - sh, sw, sh);
    ctx.restore();
  }

  function drawExitGlow(seg) {
    var p1 = seg.p1.screen;
    var gx = p1.x;
    var gy = p1.y - p1.scale * 900 * H * 0.5;
    var r = Math.max(8, p1.w * 3.4);
    var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, 'rgba(255,248,218,0.95)');
    g.addColorStop(0.35, 'rgba(255,208,132,0.78)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
  }

  var ARCH = [[-1.38, 0], [-1.38, 760], [-1.22, 1500], [-0.9, 2050], [-0.48, 2320], [0, 2400], [0.48, 2320], [0.9, 2050], [1.22, 1500], [1.38, 760], [1.38, 0]];
  var a1x = new Float32Array(11), a1y = new Float32Array(11), a2x = new Float32Array(11), a2y = new Float32Array(11);

  function archPt(px, py, pw, psc, lat, h, outX, outY, i) {
    outX[i] = px + lat * pw;
    outY[i] = py - psc * h * H * 0.5;
  }

  function drawTunnel(seg) {
    var p1 = seg.p1.screen, p2 = seg.p2.screen;
    var fs = seg._fs;
    var pal = (seg.index & 1) ? TUN_L : TUN_D;
    for (var i = 0; i < ARCH.length; i++) {
      archPt(p1.x, p1.y, p1.w, p1.scale, ARCH[i][0], ARCH[i][1], a1x, a1y, i);
      archPt(p2.x, p2.y, p2.w, p2.scale, ARCH[i][0], ARCH[i][1], a2x, a2y, i);
    }
    var needClip = seg._clip < H - 1;
    if (needClip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -H, W + 160, seg._clip + H + 4);
      ctx.clip();
    }
    // 출구 너머로 쏟아지는 석양 역광 (터널 출구 개구부를 밝은 빛으로 채운다)
    if (seg.exitGlow) {
      var ex = a2x[5];
      var ey = a2y[5];
      var rr2 = Math.max(26, p2.w * 3.6);
      var eg = ctx.createRadialGradient(ex, ey + rr2 * 0.4, 2, ex, ey + rr2 * 0.4, rr2);
      eg.addColorStop(0, '#fffbe6');
      eg.addColorStop(0.38, '#ffd996');
      eg.addColorStop(0.78, '#ff9c58');
      eg.addColorStop(1, '#ee6a3a');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.moveTo(a2x[0], a2y[0]);
      for (var q = 1; q < ARCH.length; q++) ctx.lineTo(a2x[q], a2y[q]);
      ctx.closePath();
      ctx.fill();
    }
    // 껍질
    ctx.fillStyle = pal.shell[fs];
    ctx.beginPath();
    ctx.moveTo(a2x[0], a2y[0]);
    for (var j = 1; j < ARCH.length; j++) ctx.lineTo(a2x[j], a2y[j]);
    for (var k = ARCH.length - 1; k >= 0; k--) ctx.lineTo(a1x[k], a1y[k]);
    ctx.closePath();
    ctx.fill();
    // 벽 하부 트림
    poly(a1x[0], a1y[0], a2x[0], a2y[0], a2x[1], a2y[1], a1x[1], a1y[1], pal.base[fs]);
    poly(a1x[10], a1y[10], a2x[10], a2y[10], a2x[9], a2y[9], a1x[9], a1y[9], pal.base[fs]);
    // 천장 작업등
    if (seg.lamp) drawTunnelLamp(p1, p2, pal, fs);
    // 벽면 경고 화살표
    if (seg.chevron) drawTunnelChevrons(p1, p2, pal, fs);
    if (needClip) ctx.restore();
  }

  function drawTunnelLamp(p1, p2, pal, fs) {
    function gy(p, lat, h) { return [p.x + lat * p.w, p.y - p.scale * h * H * 0.5]; }
    // 바깥 글로우
    var g1 = gy(p1, -0.5, 2060), g2 = gy(p1, 0.5, 2060), g3 = gy(p2, 0.5, 2060), g4 = gy(p2, -0.5, 2060);
    var g5 = gy(p1, -0.5, 2300), g6 = gy(p1, 0.5, 2300), g7 = gy(p2, 0.5, 2300), g8 = gy(p2, -0.5, 2300);
    poly(g1[0], g1[1], g2[0], g2[1], g3[0], g3[1], g4[0], g4[1], pal.lampGlow[fs]);
    poly(g5[0], g5[1], g6[0], g6[1], g7[0], g7[1], g8[0], g8[1], pal.lampGlow[fs]);
    // 밝은 코어
    var c1 = gy(p1, -0.34, 2120), c2 = gy(p1, 0.34, 2120), c3 = gy(p2, 0.34, 2120), c4 = gy(p2, -0.34, 2120);
    var c5 = gy(p1, -0.34, 2240), c6 = gy(p1, 0.34, 2240), c7 = gy(p2, 0.34, 2240), c8 = gy(p2, -0.34, 2240);
    poly(c1[0], c1[1], c2[0], c2[1], c3[0], c3[1], c4[0], c4[1], pal.lamp[fs]);
    poly(c5[0], c5[1], c6[0], c6[1], c7[0], c7[1], c8[0], c8[1], pal.lamp[fs]);
  }

  function drawTunnelChevrons(p1, p2, pal, fs) {
    function pt(p, lat, h) { return [p.x + lat * p.w, p.y - p.scale * h * H * 0.5]; }
    function L(q1, q2, t) { return [q1[0] + (q2[0] - q1[0]) * t, q1[1] + (q2[1] - q1[1]) * t]; }
    for (var side = -1; side <= 1; side += 2) {
      var latIn = side * 1.2, latOut = side * 1.3;
      var a = pt(p1, latIn, 400), b = pt(p1, latOut, 800), c = pt(p2, latOut, 800), d = pt(p2, latIn, 400);
      poly(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], 'rgba(24,15,12,0.85)');
      for (var k = 0; k < 3; k++) {
        var t = 0.06 + k * 0.28, w = 0.1, dl = 0.14;
        var q1 = L(a, d, t), q2 = L(a, d, t + w), q3 = L(b, c, t + w + dl), q4 = L(b, c, t + dl);
        poly(q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], q4[0], q4[1], pal.yellow[fs]);
      }
    }
  }

  function drawSprites(seg) {
    var p = seg.p1.screen;
    var fog = seg._fog;
    var needClip = seg._clip < H - 1;
    if (needClip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-120, -H, W + 240, seg._clip + H + 4);
      ctx.clip();
    }
    for (var i = 0; i < seg.sprites.length; i++) {
      var sp = seg.sprites[i];
      var img = Art.sprites[sp.img];
      if (!img) continue;
      var sw = p.w * sp.wMul;
      if (sw < 1.5) continue;
      var sh = sw * img.h / img.w;
      var sx = p.x + sp.lat * p.w - sw / 2;
      var sy = p.y - sh - (sp.lift || 0) * p.scale * H * 0.5;
      ctx.globalAlpha = Math.max(0.12, 1 - fog * 0.82);
      ctx.drawImage(img.c, sx, sy, sw, sh);
    }
    ctx.globalAlpha = 1;
    if (needClip) ctx.restore();
  }

  function drawGhost(seg) {
    if (!ghostNow) return;
    var gz = T.wmod(ghostNow.dist);
    var gi = Math.floor(gz / SEG_LEN) % NSEG;
    if (seg.index !== gi) return;
    var u = (gz % SEG_LEN) / SEG_LEN;
    var ps1 = seg.p1.screen, ps2 = seg.p2.screen;
    var sc = ps1.scale + (ps2.scale - ps1.scale) * u;
    var gx = ps1.x + (ps2.x - ps1.x) * u + sc * ghostNow.lat * ROAD_HALF * W * 0.5;
    var gy = ps1.y + (ps2.y - ps1.y) * u;
    var sw = sc * CAR_WORLD * W * 0.5;
    if (sw < 4 || sw > W * 3.5) return;
    var sh = sw * 320 / 480;
    var jy = sc * ghostNow.jump * H * 0.5;
    var fade = 1 - seg._fog * 0.7;
    ctx.save();
    ctx.globalAlpha = 0.34 * fade;
    ctx.drawImage(Art.shadow.c, gx - sw * 0.62, gy - sw * 0.15, sw * 1.24, sw * 0.38);
    ctx.globalAlpha = 0.55 * fade;
    ctx.drawImage(Art.ghostCar.c, gx - sw / 2, gy - sh - jy, sw, sh);
    ctx.restore();
  }

  // ------------------------------------------------------------------ 플레이어 차량
  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = Math.max(0, p.life / p.max);
      if (p.type === 0) {
        ctx.fillStyle = 'rgba(' + p.rgb[0] + ',' + p.rgb[1] + ',' + p.rgb[2] + ',' + (a * p.alpha).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(' + p.rgb[0] + ',' + p.rgb[1] + ',' + p.rgb[2] + ',' + a.toFixed(3) + ')';
        ctx.lineWidth = p.size;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      }
    }
  }

  function drawPlayer() {
    var c = car;
    var sc = CAM_DEPTH / CAR_Z;
    var baseY = horizonY + sc * (CAM_H + cam.jumpLift) * H * 0.5;
    var carY = horizonY + sc * (CAM_H + cam.jumpLift - c.jumpY) * H * 0.5;
    var carW = sc * CAR_WORLD * W * 0.5;
    var cx = W * 0.5 + c.steer * 7 + (c.drift ? c.steer * 6 : 0);

    // 그림자 (도로 위 — 점프 중에는 분리되어 작아지고, 화면 아래로 빠지지 않게 보정)
    var shAlpha = 0.62 / (1 + c.jumpY / 900);
    var shScale = Math.max(0.62, 1 / (1 + c.jumpY / 1100));
    var restY = horizonY + sc * CAM_H * H * 0.5;
    var shadowY = Math.min(baseY, restY + 30);
    ctx.save();
    ctx.globalAlpha = shAlpha;
    ctx.drawImage(Art.shadow.c, cx - carW * 0.62 * shScale, shadowY - carW * 0.16 * shScale, carW * 1.24 * shScale, carW * 0.38 * shScale);
    ctx.restore();

    var k = carW / 480;
    var rot = c.steer * 0.048 + (c.drift ? -c.steer * 0.06 : 0);
    var sq = c.landSquash;
    var sx = k * (1 + 0.06 * sq);
    var sy = k * (1 - 0.12 * sq);
    var lift = 0;
    if (!c.grounded) lift = Math.sin(G.now * 20) * 1.2;
    ctx.save();
    ctx.translate(cx, carY + lift);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.drawImage(Art.car.c, -240, -320, 480, 320);

    // 브레이크등 글로우
    var braking = input.drift && c.speed > 150 && G.state === 'race';
    if (braking) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var t = 0; t < 2; t++) {
        var lx = t === 0 ? 104 : 376;
        var gg = ctx.createRadialGradient(lx, 172, 4, lx, 172, 78);
        gg.addColorStop(0, 'rgba(255,96,52,0.8)');
        gg.addColorStop(0.5, 'rgba(255,60,30,0.3)');
        gg.addColorStop(1, 'rgba(255,60,30,0)');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(lx, 172, 78, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // 부스트 배기 화염
    if (c.boostT > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var tm = G.now * 42;
      for (var e = 0; e < 2; e++) {
        var exx = e === 0 ? 184 : 296;
        var len = 48 + Math.sin(tm + e * 2.1) * 14 + ((tm * 7 + e * 31) % 13);
        var fg = ctx.createLinearGradient(0, 284, 0, 284 + len);
        fg.addColorStop(0, 'rgba(255,250,220,0.95)');
        fg.addColorStop(0.35, 'rgba(255,170,60,0.85)');
        fg.addColorStop(0.7, 'rgba(90,170,255,0.55)');
        fg.addColorStop(1, 'rgba(60,120,255,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(exx - 12, 284); ctx.lineTo(exx + 12, 284);
        ctx.lineTo(exx + 5 + Math.sin(tm * 1.7 + e) * 4, 284 + len);
        ctx.lineTo(exx - 5 + Math.cos(tm * 1.3 + e) * 4, 284 + len);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // 착지 직후 배기 퍼프
    if (fx.landT > 1.45) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var la = (fx.landT - 1.45) / 0.35;
      for (var f = 0; f < 2; f++) {
        var lx2 = f === 0 ? 184 : 296;
        var lg = ctx.createRadialGradient(lx2, 284, 2, lx2, 284, 40);
        lg.addColorStop(0, 'rgba(255,220,140,' + (0.85 * la).toFixed(2) + ')');
        lg.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx2, 284, 40, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawScreenFx() {
    // 터널 출구 역광 플래시
    if (fx.flash > 0.01) {
      var a = Math.min(1, fx.flash);
      var g = ctx.createRadialGradient(W * 0.55, H * 0.34, 12, W * 0.55, H * 0.34, W * 1.05);
      g.addColorStop(0, 'rgba(255,250,236,' + (0.96 * a).toFixed(3) + ')');
      g.addColorStop(0.4, 'rgba(255,214,146,' + (0.72 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    // 부스트 순간 플래시
    if (fx.boostFlash > 0.01) {
      ctx.fillStyle = 'rgba(255,200,120,' + (fx.boostFlash * 0.22).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // 속도감 스피드 라인
    var speedFrac = car.speed / MAX_SPEED;
    var boostOn = car.boostT > 0 ? 1 : 0;
    var intensity = clamp((speedFrac - 0.95) * 2.5, 0, 1) * 0.35 + boostOn * 0.95;
    if (intensity > 0.12 && G.state !== 'title' && G.state !== 'result') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,246,228,' + (0.32 * Math.min(1, intensity)).toFixed(2) + ')';
      var cx0 = W * 0.5, cy0 = H * 0.56;
      var phase = Math.floor(G.now * 14);
      for (var i = 0; i < 18; i++) {
        var ang = (i / 18) * Math.PI * 2 + Math.sin(i * 3.1) * 0.22;
        var rIn = W * (0.46 + ((i * 37 + phase * 13) % 10) * 0.022) * (1.25 - intensity * 0.3);
        var rOut = rIn + (34 + (i % 4) * 24) * (0.5 + intensity);
        ctx.lineWidth = 2 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(cx0 + Math.cos(ang) * rIn, cy0 + Math.sin(ang) * rIn * 1.5);
        ctx.lineTo(cx0 + Math.cos(ang) * rOut, cy0 + Math.sin(ang) * rOut * 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 비네트
    var vg = ctx.createRadialGradient(W * 0.5, H * 0.52, H * 0.34, W * 0.5, H * 0.52, H * 0.8);
    vg.addColorStop(0, 'rgba(18,7,24,0)');
    vg.addColorStop(1, 'rgba(18,7,24,0.44)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var roll = cam.roll + (Math.random() - 0.5) * cam.shake * 0.014;
    var pitchPx = cam.pitch + (Math.random() - 0.5) * cam.shake * 7;
    horizonY = horizonBase + pitchPx;
    ctx.fillStyle = '#221244';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H * 0.54);
    ctx.rotate(roll);
    ctx.translate(-W / 2, -H * 0.54);
    ctx.translate((Math.random() - 0.5) * cam.shake * 12, (Math.random() - 0.5) * cam.shake * 9);
    drawBackground();
    drawScene();
    if (G.state !== 'title') { drawParticles(); drawPlayer(); }
    ctx.restore();
    drawScreenFx();
  }

  // ------------------------------------------------------------------ 미니맵
  var ZONE_RANGES = (function () {
    var out = [];
    var start = 0;
    for (var i = 1; i <= NSEG; i++) {
      if (i === NSEG || S[i].zone !== S[start].zone) {
        out.push({ zone: S[start].zone, start: start, end: i - 1 });
        start = i;
      }
    }
    return out;
  })();

  function rr(x, px, py, pw, ph, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + pw, py, px + pw, py + ph, r);
    x.arcTo(px + pw, py + ph, px, py + ph, r);
    x.arcTo(px, py + ph, px, py, r);
    x.arcTo(px, py, px + pw, py, r);
    x.closePath();
  }

  function drawMinimap() {
    var x = mmCtx;
    x.setTransform(mmDPR, 0, 0, mmDPR, 0, 0);
    x.clearRect(0, 0, mmW, mmH);
    var pad = 8, bw = mmW - pad * 2;
    x.fillStyle = 'rgba(18,8,28,0.6)';
    rr(x, 0, 12, mmW, 20, 10); x.fill();
    x.strokeStyle = 'rgba(255,180,120,0.3)';
    x.lineWidth = 1;
    rr(x, 0.5, 12.5, mmW - 1, 19, 9.5); x.stroke();

    var y0 = 17, bh = 10;
    // 구간 색 (실제 zone 범위대로)
    var secCols = { canyon: '#c9743f', bridge: '#d23a2c', tunnel: '#3c4b58' };
    for (var g = 0; g < ZONE_RANGES.length; g++) {
      var zr = ZONE_RANGES[g];
      var x0 = pad + (zr.start * SEG_LEN / TRACK_LEN) * bw;
      var x1 = pad + ((zr.end + 1) * SEG_LEN / TRACK_LEN) * bw;
      x.fillStyle = secCols[zr.zone] || '#c9743f';
      x.fillRect(x0, y0, Math.max(1, x1 - x0), bh);
    }
    // 점프 지점 (노란 표식)
    var jumpIdx = [T.sec('kicker').start + 38, T.sec('bridge').start + 140, T.sec('bigair').start + 42];
    for (var j = 0; j < jumpIdx.length; j++) {
      var jx = pad + (jumpIdx[j] * SEG_LEN / TRACK_LEN) * bw;
      x.fillStyle = '#ffe27a';
      x.beginPath(); x.moveTo(jx, y0 - 5); x.lineTo(jx - 4, y0 + 1); x.lineTo(jx + 4, y0 + 1); x.closePath(); x.fill();
    }
    // 구간 라벨
    var bR = null, tR = null;
    for (var r2 = 0; r2 < ZONE_RANGES.length; r2++) {
      if (ZONE_RANGES[r2].zone === 'bridge') bR = ZONE_RANGES[r2];
      if (ZONE_RANGES[r2].zone === 'tunnel') tR = ZONE_RANGES[r2];
    }
    x.font = '700 9px Pretendard, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (bR) {
      x.fillStyle = '#ffb09a';
      x.fillText('교량', pad + (((bR.start + bR.end + 1) / 2) * SEG_LEN / TRACK_LEN) * bw, 6);
    }
    if (tR) {
      x.fillStyle = '#a9c6da';
      x.fillText('터널', pad + (((tR.start + tR.end + 1) / 2) * SEG_LEN / TRACK_LEN) * bw, 6);
    }
    // 피니시 선
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.fillRect(pad, y0 - 2, 2, bh + 4);
    // 고스트 마커
    if (ghostNow) {
      var gx = pad + (T.wmod(ghostNow.dist) / TRACK_LEN) * bw;
      x.fillStyle = '#8fe8ff';
      x.beginPath(); x.arc(gx, y0 + bh / 2, 3.4, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(10,40,60,0.8)'; x.lineWidth = 1; x.stroke();
    }
    // 플레이어 마커
    var px = pad + clamp(car.position / TRACK_LEN, 0, 1) * bw;
    x.fillStyle = '#fff7e8';
    x.beginPath(); x.moveTo(px, y0 - 8); x.lineTo(px - 5.5, y0 - 1); x.lineTo(px + 5.5, y0 - 1); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(60,20,10,0.75)'; x.lineWidth = 1.2; x.stroke();
  }

  // ------------------------------------------------------------------ HUD
  function setText(node, txt) {
    if (node._txt !== txt) { node._txt = txt; node.textContent = txt; }
  }
  function rpmInfo(speedFrac, thr) {
    var sf = clamp(speedFrac, 0, 1.25);
    var g = Math.min(4, Math.floor(sf * 5));
    var within = sf * 5 - g;
    var rpm = 0.24 + 0.72 * within;
    if (thr <= 0) rpm *= 0.86;
    return { rpm: clamp(rpm, 0, 1), gear: g + 1 };
  }

  function updateHud() {
    if (G.state === 'title' || G.state === 'boot') return;
    var c = car;
    setText($('hudLap'), c.lap + '/' + LAPS);
    setText($('hudLapTime'), fmtTime(c.lapTime * 1000));
    var best = c.bestLapMs || 0;
    if (record && record.lapMs && (!best || record.lapMs < best)) best = record.lapMs;
    setText($('hudBest'), best ? fmtTime(best) : '-:--.--');
    setText($('hudSpeed'), String(Math.round(c.speed * KMH)));
    var thr = (G.state === 'race') ? (autoAccel ? 1 : (input.gas ? 1 : 0)) : 0;
    if (input.drift) thr = 0;
    var ri = rpmInfo(c.speed / MAX_SPEED, thr);
    $('hudRpm').style.width = Math.round(ri.rpm * 100) + '%';

    // 배지
    var showAir = !c.grounded && (G.state === 'race');
    $('badgeAir').classList.toggle('hidden', !showAir);
    if (showAir) setText($('badgeAirTime'), c.airTime.toFixed(2) + 's');
    var showBoost = fx.landT > 0 && G.state === 'race';
    $('badgeBoost').classList.toggle('hidden', !showBoost);
    if (showBoost) setText($('badgeBoost'), 'LANDING BOOST! +' + c.landBoostPct + '%');
    var showDrift = c.drift && c.grounded && c.speed > 3000 && G.state === 'race';
    $('badgeDrift').classList.toggle('hidden', !showDrift);
    var showLap = fx.lapT > 0 && G.state === 'race';
    $('badgeLap').classList.toggle('hidden', !showLap);
    if (showLap) setText($('badgeLap'), fx.lapText);

    // 니트로
    var pct = Math.round(c.nitro * 100);
    $('nitroFill').style.width = pct + '%';
    setText($('nitroPct'), pct + '%');
    var ready = c.nitro >= 0.25 && c.boostT <= 0.15 && G.state === 'race';
    document.querySelector('.nitro-zone').classList.toggle('ready', c.nitro >= 0.25);
    document.querySelector('.nitro-zone').classList.toggle('active', c.boostT > 0);
    $('btnBoost').classList.toggle('ready', ready);
    $('btnBoost').classList.toggle('dim', !ready && c.boostT <= 0.15);
    drawMinimap();
  }

  // ------------------------------------------------------------------ 오디오 반영
  function updateAudio() {
    if (!Snd || !Snd.update) return;
    if (G.state === 'boot' || G.state === 'paused' || G.state === 'result') {
      Snd.update({ rpm: 0, throttle: 0, speedFrac: 0, air: 0, tunnel: 0, drift: 0, boost: 0, offroad: 0, steer: 0 });
      return;
    }
    var c = car;
    var sf = c.speed / MAX_SPEED;
    var thr = (G.state === 'race') ? (autoAccel ? 1 : (input.gas ? 1 : 0)) : (G.state === 'title' ? 0.35 : (G.state === 'countdown' ? 0 : 0));
    if (input.drift) thr = 0;
    var ri = rpmInfo(sf, thr);
    var air = (G.state === 'race' && !c.grounded) ? clamp(c.airTime * 1.6 + 0.4, 0.4, 1.2) : 0;
    Snd.update({
      rpm: ri.rpm * (0.55 + 0.45 * Math.min(1, sf + 0.15)),
      throttle: thr,
      speedFrac: clamp(sf, 0, 1.25),
      air: air,
      tunnel: c.tunnelMix,
      drift: (c.drift && c.grounded) ? clamp(0.4 + Math.abs(c.steer) * 0.7, 0, 1) : c.offroad * 0.35 * Math.min(1, sf * 1.5),
      boost: c.boostT > 0 ? 1 : 0,
      offroad: c.offroad,
      steer: c.steer
    });
  }

  // ------------------------------------------------------------------ 입력
  function releaseAllPressed() {
    var btns = document.querySelectorAll('.ctrl-btn.pressed');
    for (var i = 0; i < btns.length; i++) btns[i].classList.remove('pressed');
  }

  function bindHold(id, key) {
    var node = $(id);
    node.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { node.setPointerCapture(e.pointerId); } catch (err) {}
      node.classList.add('pressed');
      if (key) input[key] = true;
    });
    function up(e) {
      node.classList.remove('pressed');
      if (key) input[key] = false;
    }
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    node.addEventListener('lostpointercapture', up);
    node.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function bindInput() {
    bindHold('btnLeft', 'left');
    bindHold('btnRight', 'right');
    bindHold('btnDrift', 'drift');
    bindHold('btnGas', 'gas');

    var boostBtn = $('btnBoost');
    boostBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      boostBtn.classList.add('pressed');
      activateBoost();
    });
    function bup() { boostBtn.classList.remove('pressed'); }
    boostBtn.addEventListener('pointerup', bup);
    boostBtn.addEventListener('pointercancel', bup);
    boostBtn.addEventListener('lostpointercapture', bup);
    boostBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    $('btnStart').addEventListener('click', function () { startRace(); });
    $('btnRetry').addEventListener('click', function () { startRace(); });
    $('btnResultTitle').addEventListener('click', function () { Snd.click(); gotoTitle(); });
    $('btnPause').addEventListener('click', function () { togglePause(); });
    $('btnResume').addEventListener('click', function () { togglePause(); });
    $('btnRestart').addEventListener('click', function () { startRace(); });
    $('btnQuitTitle').addEventListener('click', function () { Snd.click(); gotoTitle(); });
    $('btnPauseAuto').addEventListener('click', function () { toggleAuto(); });
    $('btnAutoToggle').addEventListener('click', function () { toggleAuto(); });
    $('btnMute').addEventListener('click', function () { toggleMute(); });
    $('btnTitleMute').addEventListener('click', function () { toggleMute(); });

    // 1인 로컬 저장 관리 패널
    $('btnTitleSave').addEventListener('click', function () { openSave(); });
    $('btnSaveHud').addEventListener('click', function () { openSave(); });
    $('btnSaveClose').addEventListener('click', function () { closeSave(); });
    $('btnSaveClose2').addEventListener('click', function () { closeSave(); });
    $('saveOverlay').addEventListener('click', function (e) { if (e.target === $('saveOverlay')) closeSave(); });
    $('btnResetSave').addEventListener('click', function () { resetSaveFlow(); });
    $('btnResetYes').addEventListener('click', function () { doResetSave(); });
    $('btnResetNo').addEventListener('click', function () { cancelResetSave(); });

    window.addEventListener('keydown', function (e) {
      var k = e.key;
      if (saveOpen) {
        if (k === 'Escape') { closeSave(); e.preventDefault(); }
        return;
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { input.left = true; e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { input.right = true; e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === ' ') { input.drift = true; e.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') { input.gas = true; e.preventDefault(); }
      else if (k === 'Shift') activateBoost();
      else if (k === 'p' || k === 'P' || k === 'Escape') togglePause();
      else if (k === 'm' || k === 'M') toggleMute();
      else if (k === 'Enter' && G.state === 'title') startRace();
    });
    window.addEventListener('keyup', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') input.left = false;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') input.right = false;
      else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === ' ') input.drift = false;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') input.gas = false;
    });
  }

  // ------------------------------------------------------------------ 메인 루프
  var lastT = 0;
  function loop(ts) {
    if (!lastT) lastT = ts;
    var dt = Math.min(0.05, Math.max(0.001, (ts - lastT) / 1000));
    lastT = ts;
    G.now += dt;
    G.frame++;

    if (!debugFreeze) {
      if (G.state === 'title') updateAttract(dt);
      else if (G.state === 'countdown') updateCountdown(dt);
      else if (G.state === 'race') updateRace(dt);
      updateFx(dt);
      updateParticles(dt);
    }

    if (G.state === 'race' || G.state === 'paused') ghostNow = ghostAt(car.totalTime * 1000);
    else ghostNow = null;

    draw();
    updateHud();
    updateAudio();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ 1인 로컬 저장 UI (배지 · 토스트 · 저장 관리 패널)
  var saveOpen = false, savePausedFrom = null, saveToastTimer = 0;

  function fmtClock(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + (m < 10 ? '0' + m : m);
  }

  function showSaveToast(msg, sticky) {
    var el = $('saveToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (saveToastTimer) clearTimeout(saveToastTimer);
    saveToastTimer = 0;
    if (!sticky) {
      saveToastTimer = setTimeout(function () {
        var t = $('saveToast'); if (t) t.classList.add('hidden');
        saveToastTimer = 0;
      }, 2800);
    }
  }

  function hideSaveToast() {
    if (saveToastTimer) clearTimeout(saveToastTimer);
    saveToastTimer = 0;
    var el = $('saveToast'); if (el) el.classList.add('hidden');
  }

  function updateSaveBadge(ok, ts, err) {
    var badge = $('titleSaveBadge'), st = $('saveState');
    if (badge) {
      if (ok) {
        badge.textContent = ts ? ('💾 1인 로컬 저장 · ' + fmtClock(ts) + ' 저장') : '💾 1인 로컬 저장 · 자동 기록';
        badge.classList.toggle('has-save', !!(record && record.totalMs));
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
    var toastEl = $('saveToast');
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
    var ov = $('saveOverlay');
    if (!ov || saveOpen) return;
    saveOpen = true;
    savePausedFrom = null;
    if (G.state === 'race' || G.state === 'countdown') {
      // 레이스 중 저장 패널을 열면 일시정지한다
      savePausedFrom = G.state;
      G.pausedFrom = G.state;
      setState('paused');
      $('pauseOverlay').classList.add('hidden');
      updateAutoLabels();
    }
    ov.classList.remove('hidden');
    $('saveConfirm').classList.add('hidden');
    refreshSavePanel();
    Snd.click();
  }

  function closeSave() {
    var ov = $('saveOverlay');
    if (!ov || !saveOpen) return;
    saveOpen = false;
    ov.classList.add('hidden');
    if (savePausedFrom) {
      var back = savePausedFrom;
      savePausedFrom = null;
      if (G.state === 'paused') setState(back);
    }
    Snd.click();
  }

  function refreshSavePanel() {
    var info = $('saveInfo');
    if (!info) return;
    var rec = API.readRecord();
    var meta = API.getMeta();
    var lines = [];
    lines.push('방식 · 💾 1인 로컬 저장 (이 브라우저에만 · 어디에도 전송 안 함)');
    if (rec && rec.totalMs) {
      lines.push('베스트 랩 · ' + fmtTime(rec.lapMs) + '  /  최고 총 타임 · ' + fmtTime(rec.totalMs));
      lines.push('최장 점프 · ' + Number(rec.longestJumpM || 0).toFixed(1) + ' m  /  최고 속도 · ' + Math.round(rec.topSpeedKmh || 0) + ' km/h');
      lines.push('고스트 · ' + ((rec.ghost && rec.ghost.length > 1)
        ? ('내 최고 기록 3랩 그림자차 저장됨 (샘플 ' + rec.ghost.length + '개)')
        : '없음 (기본 목표차와 대결)'));
      lines.push('완주 · ' + (rec.runs || 0) + '판');
    } else {
      lines.push('베스트 랩 · 아직 없음  /  최고 총 타임 · 아직 없음');
      lines.push('고스트 · 없음 (기본 목표차와 대결)');
    }
    if (meta && meta.savedAt) lines.push('마지막 저장 · ' + fmtClock(meta.savedAt));
    var pf = API.loadPrefs();
    lines.push('설정 · 자동 가속 ' + (pf.autoAccel ? 'ON' : 'OFF') + ' · 소리 ' + (pf.muted ? 'OFF' : 'ON'));
    if (!API.storageOk && API.storageError) {
      lines.push('⚠ 브라우저 저장 ' + (API.storageError === 'quota' ? '공간 부족' : '차단') + ' — 이번 주행 동안만 메모리 유지');
    }
    info.textContent = lines.join('\n');
  }

  function resetSaveFlow() {
    var cf = $('saveConfirm'); if (cf) cf.classList.remove('hidden');
  }
  function cancelResetSave() {
    var cf = $('saveConfirm'); if (cf) cf.classList.add('hidden');
  }
  function doResetSave() {
    API.resetAll();
    record = null;
    autoAccel = true;
    muted = false;
    Snd.setMuted(false);
    updateAutoLabels();
    updateMuteLabels();
    initGhost();
    updateTitleRecord();
    updateSaveBadge(API.storageOk && API.lastSaveOk, 0, API.storageError);
    var cf = $('saveConfirm'); if (cf) cf.classList.add('hidden');
    refreshSavePanel();
    showSaveToast('저장 기록을 초기화했어요 (1인 로컬 저장)', false);
  }

  // ------------------------------------------------------------------ 초기화
  function bootData() {
    API.onStatusChange = function (ok, ts, meta, err) {
      updateSaveBadge(ok, ts, err);
      if (saveOpen) refreshSavePanel();
    };
    API.detect();
    var prefs = API.loadPrefs();
    muted = !!prefs.muted;
    autoAccel = prefs.autoAccel !== false;
    Snd.setMuted(muted);
    updateAutoLabels();
    updateMuteLabels();
    API.load().then(function () {
      return API.getRecord();
    }).then(function (rec) {
      record = rec || null;
      initGhost();
      updateTitleRecord();
      updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
      $('btnStart').disabled = false;
      $('bootMsg').classList.add('hidden');
    }).catch(function () {
      record = null;
      initGhost();
      updateTitleRecord();
      updateSaveBadge(API.storageOk && API.lastSaveOk, API.lastSavedAt, API.storageError);
      $('btnStart').disabled = false;
      $('bootMsg').classList.add('hidden');
    });
  }

  function onResize() {
    var box = canvasBox();
    if (W === box.w && H === box.h && DPR === Math.min(2, window.devicePixelRatio || 1)) return;
    resize();
  }

  function init() {
    resize();
    bindInput();
    car = newCar();
    car.speed = 3400;
    updateAutoLabels();
    $('btnStart').disabled = true;
    updateTitleRecord();
    initGhost();
    setState('title');
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', function () { setTimeout(onResize, 200); });
    requestAnimationFrame(loop);
    bootData();
  }

  // ------------------------------------------------------------------ 디버그/테스트 훅
  window.__canyon = {
    isReady: function () { return G.state !== 'boot'; },
    state: function () { return G.state; },
    car: function () {
      var c = car;
      return {
        position: c.position, speed: c.speed, playerX: c.playerX, steer: c.steer,
        grounded: c.grounded, jumpY: c.jumpY, vy: c.vy, airTime: c.airTime,
        lap: c.lap, lapTime: c.lapTime, totalTime: c.totalTime, nitro: c.nitro, boostT: c.boostT,
        inTunnel: c.inTunnel, tunnelMix: c.tunnelMix, onBridge: c.onBridge,
        longestJumpM: c.longestJumpM, topSpeedKmh: c.topSpeedKmh, drift: c.drift,
        landBoostPct: c.landBoostPct, bestLapMs: c.bestLapMs, finished: c.finished
      };
    },
    marks: T.marks,
    trackInfo: function () {
      return {
        segs: NSEG, trackLength: TRACK_LEN, laps: LAPS,
        startY: S[0].p1.world.y, endY: S[NSEG - 1].p2.world.y,
        minY: (function () { var m = 1e9; for (var i = 0; i < NSEG; i++) m = Math.min(m, S[i].p1.world.y); return m; })(),
        maxY: (function () { var m = -1e9; for (var i = 0; i < NSEG; i++) m = Math.max(m, S[i].p1.world.y); return m; })(),
        sections: T.sections.map(function (s) { return { name: s.name, start: s.start, end: s.end }; })
      };
    },
    freeze: function (v) { debugFreeze = !!v; },
    teleport: function (markOrZ, opts) {
      opts = opts || {};
      var z = typeof markOrZ === 'string' ? T.marks[markOrZ] : markOrZ;
      if (z === undefined || z === null) return false;
      z += (opts.offset || 0);
      car.position = T.wmod(z);
      car.speed = opts.speed !== undefined ? opts.speed : MAX_SPEED * 0.98;
      car.playerX = opts.x !== undefined ? opts.x : 0;
      car.steer = 0; car.grounded = true; car.jumpY = 0; car.vy = 0; car.airTime = 0; car.airDist = 0; car.landSquash = 0;
      cam.jumpLift = 0; cam.roll = 0; cam.pitch = 0; cam.shake = 0;
      cam.altShift = clamp(T.groundYAt(car.position) * 0.03, -12, 78);
      fx.flash = 0; fx.landT = 0; fx.lapT = 0; fx.boostFlash = 0;
      car.inTunnel = !!T.findSegment(car.position).tunnel;
      car.tunnelMix = car.inTunnel ? 1 : 0;
      car.onBridge = !!T.findSegment(car.position).bridge;
      particles.length = 0;
      return true;
    },
    startRace: function () { startRace(); },
    skipCountdown: function () {
      if (G.state === 'countdown') { G.state = 'race'; G.cdStep = 'done'; $('countdown').classList.add('hidden'); }
    },
    forceLap: function (lap) { car.lap = lap; },
    setInput: function (k, v) { input[k] = !!v; },
    setNitro: function (v) { car.nitro = clamp(v, 0, 1); },
    setAuto: function (v) { autoAccel = !!v; updateAutoLabels(); },
    ghostPos: function () { return ghostNow ? { dist: ghostNow.dist, lat: ghostNow.lat, jump: ghostNow.jump } : null; },
    record: function () { return record; },
    API: API,
    openSave: function () { openSave(); },
    closeSave: function () { closeSave(); },
    refreshSavePanel: function () { refreshSavePanel(); },
    save: function () {
      return {
        mode: API.mode, storageOk: API.storageOk, storageError: API.storageError,
        lastSavedAt: API.lastSavedAt, lastSaveOk: API.lastSaveOk, recovered: API.recovered,
        corrupted: API.corrupted, ghostReduced: API.ghostReduced, ghostDropped: API.ghostDropped,
        record: record, prefs: API.loadPrefs(), meta: API.getMeta()
      };
    },
    ghost: function () { return ghost ? { totalMs: ghost.totalMs, n: ghost.samples.length, isTarget: ghost.isTarget } : null; },
    audio: function () { return Snd._debug(); },
    fx: function () { return { flash: fx.flash, landT: fx.landT, lapT: fx.lapT, boostFlash: fx.boostFlash, shake: cam.shake, alt: cam.altShift, jumpLift: cam.jumpLift }; },
    near: function () { var o = []; for (var i = 0; i < Math.min(visible.length, 8); i++) { var s = visible[i]; o.push([s.index, s.zone, s.tunnel, s._fs, Math.round(s._clip)]); } return o; },
    touchTunnelExit: function () { fx.flash = 1; },
    canvasSize: function () { return { W: W, H: H, DPR: DPR }; }
  };

  init();
})();
