/* 🏝️ 표류기 · 무인도 생존 — 게임 본체 (Canvas 2D 픽셀, 순수 JS) */
(function () {
  "use strict";

  var MAPS = window.ISLAND_MAPS;
  var DATA = window.ISLAND_DATA;
  var SPR = window.ISLAND_SPRITES;
  var AU = window.ISLAND_AUDIO;

  var ITEMS = DATA.ITEMS, RECIPES = DATA.RECIPES, RECIPE_MAP = DATA.RECIPE_MAP,
    RESOURCES = DATA.RESOURCES, ENEMIES = DATA.ENEMIES, BOSSES = DATA.BOSSES,
    SURV = DATA.SURVIVAL, ZONES = DATA.ZONES, ENDINGS = DATA.ENDINGS,
    CHEST_LOOT = DATA.CHEST_LOOT, ITEM_ORDER = DATA.ITEM_ORDER, ZONE_ORDER = DATA.ZONE_ORDER;

  var TILE = 32;
  var WALK = "sgpfrmb";
  /* 파비 오락실 정적 1인판: 전용 localStorage 키 네임스페이스 (다른 게임 키는 건드리지 않는다) */
  var LS_PREFIX = "toru_island_survival_save_v1_";
  var LS_SLOT = LS_PREFIX + "slot";       // 현재 세이브 슬롯 {player, inv, camp, world, progress, nick, sound, audio}
  var LS_BACKUP = LS_PREFIX + "backup";   // 직전 정상 세이브 (손상 시 안전 복구)
  var LS_META = LS_PREFIX + "meta";       // 마지막 저장 시각·Day·구역·크기
  var LS_PREFS = LS_PREFIX + "prefs";     // 닉네임·음향 설정
  var SAVE_FIELDS = ["player", "inv", "camp", "world", "progress", "nick", "sound", "audio"];

  /* ------------------------------------------------------------ helpers */
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function irnd(a, b) { return Math.floor(rnd(a, b + 1)); }
  function dist(x1, y1, x2, y2) { var dx = x1 - x2, dy = y1 - y2; return Math.sqrt(dx * dx + dy * dy); }
  function nowSec() { return performance.now() / 1000; }
  function withJosa(word, withBatchim, withoutBatchim) {
    var w = String(word || "");
    if (!w) return "";
    var code = w.charCodeAt(w.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      return w + ((code - 0xAC00) % 28 > 0 ? withBatchim : withoutBatchim);
    }
    return w + withoutBatchim;
  }
  function dirVec(dir) {
    if (dir === "up") return { x: 0, y: -1 };
    if (dir === "down") return { x: 0, y: 1 };
    if (dir === "left") return { x: -1, y: 0 };
    return { x: 1, y: 0 };
  }

  /* ============================================================== 저장 어댑터 (1인 로컬 저장)
   * 파비 오락실 통합 로비용 정적 1인 버전: 서버 없이 이 브라우저의 localStorage 에만 저장한다.
   * 전용 키 toru_island_survival_save_v1_* (slot/backup/meta/prefs) 만 읽고 쓰며,
   * 어떤 데이터도 외부로 보내지 않는다.
   * 저장 공간 부족(QuotaExceededError)·시크릿 모드 차단에도 게임은 멈추지 않고
   * 메모리 폴백으로 이어서 플레이하며, 상태 배지와 안내로 알려 준다.
   */
  var API = {
    mode: "pending",        // local (정적 1인 저장)
    role: "owner",
    storageOk: true,        // localStorage 쓰기 가능 여부
    storageError: "",       // "" | "quota" | "blocked"
    lastSavedAt: 0,
    lastSaveOk: true,
    memorySave: null,       // localStorage 가 막혔을 때의 세션 내 폴백
    memoryMeta: null,
    recovered: false,       // 이번 부팅에서 백업으로 복구했는지
    corrupted: false,       // 메인 슬롯이 손상되었는지
    onStatusChange: null,   // function(ok, savedAt, meta, err)

    _get: function (k) {
      try { return localStorage.getItem(k); } catch (e) { return null; }
    },
    _set: function (k, v) {
      try { localStorage.setItem(k, v); return ""; }
      catch (e) {
        var name = (e && e.name) || "";
        var code = e && e.code;
        var quota = name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" || code === 22 || code === 1014;
        return quota ? "quota" : "blocked";
      }
    },
    _del: function (k) {
      try { localStorage.removeItem(k); return true; } catch (e) { return false; }
    },
    _parse: function (raw) {
      if (!raw || typeof raw !== "string") return null;
      try {
        var d = JSON.parse(raw);
        if (d && typeof d === "object" && d.player && typeof d.player === "object" &&
            d.progress && typeof d.progress === "object") return d;
      } catch (e) {}
      return null;
    },
    _readMeta: function () {
      var raw = this._get(LS_META);
      if (!raw) return null;
      try { var m = JSON.parse(raw); return (m && typeof m === "object") ? m : null; } catch (e) { return null; }
    },

    detect: function () {
      var self = this;
      self.mode = "local";
      self.role = "owner";
      var probeKey = LS_PREFIX + "probe";
      var err = self._set(probeKey, "1");
      if (!err) {
        if (self._get(probeKey) !== "1") err = "blocked";
        self._del(probeKey);
      }
      self.storageOk = !err;
      self.storageError = err || "";
      return Promise.resolve(self.mode);
    },

    _result: function (save, extra) {
      var out = { role: "owner", hasSave: !!save, save: save || null, savedAt: 0, recovered: false, corrupted: false };
      if (extra) {
        for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) out[k] = extra[k];
      }
      return out;
    },

    getSave: function () {
      var self = this;
      if (self.mode !== "local") return Promise.resolve(null);
      var meta = self._readMeta();
      var savedAt = (meta && meta.savedAt) || 0;
      var raw = self._get(LS_SLOT);
      var main = self._parse(raw);
      if (main) {
        self.lastSavedAt = savedAt;
        self.lastSaveOk = true;
        return Promise.resolve(self._result(main, { savedAt: savedAt }));
      }
      // 메인 슬롯이 없거나 손상 → 직전 백업 슬롯으로 안전 복구
      var bak = self._parse(self._get(LS_BACKUP));
      if (bak) {
        self.recovered = true;
        self.corrupted = !!raw;
        self.lastSavedAt = savedAt;
        return Promise.resolve(self._result(bak, { savedAt: savedAt, recovered: true, corrupted: !!raw }));
      }
      // localStorage 가 막힌 환경: 세션 내 메모리 폴백
      if (self.memorySave) {
        return Promise.resolve(self._result(self.memorySave, { savedAt: (self.memoryMeta && self.memoryMeta.savedAt) || 0 }));
      }
      return Promise.resolve(self._result(null, { corrupted: !!raw }));
    },

    postSave: function (payload, opts) {
      var self = this;
      if (self.mode !== "local") return Promise.resolve({ ok: false, error: "not-ready" });
      var json;
      try { json = JSON.stringify(payload); } catch (e) { return Promise.resolve({ ok: false, error: "encode" }); }
      var now = Date.now();
      var meta = {
        savedAt: now,
        day: (payload && payload.player && payload.player.day) || 1,
        map: (payload && payload.player && payload.player.map) || "beach",
        playTime: Math.round(((payload && payload.progress && payload.progress.playTime) || 0) * 10) / 10,
        bytes: json.length
      };
      self.memorySave = payload;
      self.memoryMeta = meta;

      var prevRaw = self._get(LS_SLOT);
      var err = self._set(LS_SLOT, json);
      if (err === "quota") {
        // 공간이 부족하면 직전 백업을 비우고 한 번 더 시도한다 (게임은 계속 진행).
        self._del(LS_BACKUP);
        err = self._set(LS_SLOT, json);
      }
      if (!err) {
        var prevParsed = self._parse(prevRaw);
        if (prevParsed && prevRaw !== json) self._set(LS_BACKUP, prevRaw);
        self._set(LS_META, JSON.stringify(meta));
        self._set(LS_PREFS, JSON.stringify({ nick: (payload && payload.nick) || "표류자", audio: (payload && payload.audio) || null }));
        self.storageOk = true;
        self.storageError = "";
        self.lastSavedAt = now;
        self.lastSaveOk = true;
        if (typeof self.onStatusChange === "function") self.onStatusChange(true, now, meta, "");
        return Promise.resolve({ ok: true, savedAt: now, bytes: json.length });
      }
      self.storageError = err;
      self.lastSaveOk = false;
      if (typeof self.onStatusChange === "function") self.onStatusChange(false, now, meta, err);
      return Promise.resolve({ ok: false, error: err, savedAt: now });
    },

    deleteSave: function () {
      var self = this;
      if (self.mode !== "local") return Promise.resolve({ ok: false });
      self._del(LS_SLOT);
      self._del(LS_BACKUP);
      self._del(LS_META);
      self.memorySave = null;
      self.memoryMeta = null;
      self.lastSavedAt = 0;
      self.lastSaveOk = true;
      self.recovered = false;
      self.corrupted = false;
      if (typeof self.onStatusChange === "function") self.onStatusChange(true, 0, null, "");
      return Promise.resolve({ ok: true, deleted: true });
    },

    /* JSON 가져오기/백업 복구: 검증된 세이브를 슬롯에 직접 기록 (타이틀에서 사용) */
    importSave: function (saveObj) {
      var self = this;
      if (self.mode !== "local") return { ok: false, error: "not-ready" };
      var json;
      try { json = JSON.stringify(saveObj); } catch (e) { return { ok: false, error: "encode" }; }
      var now = Date.now();
      var err = self._set(LS_SLOT, json);
      if (err === "quota") { self._del(LS_BACKUP); err = self._set(LS_SLOT, json); }
      if (err) { self.storageError = err; self.lastSaveOk = false; return { ok: false, error: err }; }
      var meta = {
        savedAt: now,
        day: (saveObj.player && saveObj.player.day) || 1,
        map: (saveObj.player && saveObj.player.map) || "beach",
        bytes: json.length
      };
      self._set(LS_META, JSON.stringify(meta));
      self.memorySave = saveObj;
      self.memoryMeta = meta;
      self.lastSavedAt = now;
      self.lastSaveOk = true;
      self.storageError = "";
      if (typeof self.onStatusChange === "function") self.onStatusChange(true, now, meta, "");
      return { ok: true, savedAt: now };
    },

    readBackup: function () {
      if (this.mode !== "local") return null;
      return this._parse(this._get(LS_BACKUP));
    },
    readRawSlot: function () {
      if (this.mode !== "local") return null;
      return this._parse(this._get(LS_SLOT)) || this.memorySave || null;
    },
    getMeta: function () {
      return this._readMeta() || this.memoryMeta || null;
    },

    /* 1인 플레이: 접속자 기능은 사용하지 않는다 (네트워크 요청 0) */
    presencePost: function () { return Promise.resolve(null); },
    presenceGet: function () { return Promise.resolve(null); }
  };

  /* ============================================================== 상태 */
  function freshPlayer(mapId, px, py) {
    return {
      map: mapId || "beach", x: Math.round(px || 0), y: Math.round(py || 0), dir: "down",
      hp: 100, maxHp: 100, hunger: 78, thirst: 78, warmth: 100, day: 1, time: SURV.DAY_START_HOUR, steps: 0
    };
  }

  function freshSave(prefs) {
    var m = MAPS.beach;
    var sp = m.spawn;
    var px = sp.x * TILE + 16, py = sp.y * TILE + 20;
    var camp = m.startCamp;
    var s = {
      player: freshPlayer("beach", px, py),
      inv: {},
      camp: {
        fires: camp ? [{ map: "beach", x: camp.x * TILE + 16, y: camp.y * TILE + 20, fuel: SURV.FIRE_FUEL_START }] : [],
        catchers: [],
        shelters: [],
        beacon: { built: false, lit: false }
      },
      world: { bosses: {}, chests: {}, weather: { type: "clear", timer: 90 } },
      progress: {
        endingA: false, endingB: false, visited: { beach: true },
        stats: { gathered: 0, crafted: 0, kills: 0, bosses: 0, fainted: 0, eaten: 0 },
        playTime: 0
      },
      nick: "표류자",
      sound: true,
      audio: { bgm: 0.6, sfx: 0.7, muted: false }
    };
    if (prefs) {
      if (typeof prefs.nick === "string" && prefs.nick) s.nick = prefs.nick;
      if (prefs.audio && typeof prefs.audio === "object") {
        s.audio = {
          bgm: clamp(Number(prefs.audio.bgm), 0, 1) || 0,
          sfx: clamp(Number(prefs.audio.sfx), 0, 1) || 0,
          muted: !!prefs.audio.muted
        };
        if (typeof prefs.audio.bgm !== "number") s.audio.bgm = 0.6;
        if (typeof prefs.audio.sfx !== "number") s.audio.sfx = 0.7;
      }
      s.sound = !s.audio.muted;
    }
    return s;
  }

  function num(v, lo, hi, def) {
    var n = Number(v);
    if (!isFinite(n)) return def;
    return clamp(n, lo, hi);
  }

  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") return null;
    var s = freshSave();
    var rp = raw.player;
    if (rp && typeof rp === "object") {
      s.player = {
        map: MAPS[rp.map] ? rp.map : "beach",
        x: num(rp.x, 0, 9999, s.player.x), y: num(rp.y, 0, 9999, s.player.y),
        dir: (rp.dir === "up" || rp.dir === "down" || rp.dir === "left" || rp.dir === "right") ? rp.dir : "down",
        hp: num(rp.hp, 0, 999, 100), maxHp: num(rp.maxHp, 1, 999, 100),
        hunger: num(rp.hunger, 0, 100, 78), thirst: num(rp.thirst, 0, 100, 78),
        warmth: num(rp.warmth, 0, 100, 100),
        day: Math.round(num(rp.day, 1, 9999, 1)), time: num(rp.time, 0, 24, 7),
        steps: num(rp.steps, 0, 99999999, 0)
      };
      if (s.player.time >= 24) s.player.time = 23.99;
    }
    if (raw.inv && typeof raw.inv === "object") {
      var inv = {};
      Object.keys(raw.inv).forEach(function (k) {
        if (ITEMS[k]) {
          var c = Math.floor(num(raw.inv[k], 0, 99999, 0));
          if (c > 0) inv[k] = c;
        }
      });
      s.inv = inv;
    }
    if (raw.camp && typeof raw.camp === "object") {
      var cc = raw.camp;
      function structs(arr) {
        if (!Array.isArray(arr)) return [];
        return arr.filter(function (o) { return o && MAPS[o.map]; }).map(function (o) {
          var rec = { map: o.map, x: num(o.x, 0, 9999, 0), y: num(o.y, 0, 9999, 0) };
          if (o.fuel != null) rec.fuel = num(o.fuel, 0, 100000, 0);
          if (o.water != null) rec.water = num(o.water, 0, 100, 0);
          return rec;
        });
      }
      s.camp.fires = structs(cc.fires).slice(0, 40);
      s.camp.catchers = structs(cc.catchers).slice(0, 40);
      s.camp.shelters = structs(cc.shelters).slice(0, 20);
      if (cc.beacon && typeof cc.beacon === "object") {
        s.camp.beacon = { built: !!cc.beacon.built, lit: !!cc.beacon.lit };
      }
    }
    if (raw.world && typeof raw.world === "object") {
      var w = raw.world;
      if (w.bosses && typeof w.bosses === "object") {
        s.world.bosses = {};
        Object.keys(w.bosses).forEach(function (bid) {
          if (BOSSES[bid] && w.bosses[bid]) {
            s.world.bosses[bid] = {
              state: w.bosses[bid].state === "defeated" ? "defeated" : "alive",
              wins: Math.round(num(w.bosses[bid].wins, 0, 9999, 0))
            };
          }
        });
      }
      if (w.chests && typeof w.chests === "object") s.world.chests = w.chests;
      if (w.weather && typeof w.weather === "object") {
        s.world.weather = {
          type: (w.weather.type === "rain" || w.weather.type === "storm") ? w.weather.type : "clear",
          timer: num(w.weather.timer, 0, 100000, 60)
        };
      }
    }
    if (raw.progress && typeof raw.progress === "object") {
      var pr = raw.progress;
      s.progress.endingA = !!pr.endingA;
      s.progress.endingB = !!pr.endingB;
      s.progress.visited = { beach: true };
      if (pr.visited) ZONE_ORDER.forEach(function (z) { if (pr.visited[z]) s.progress.visited[z] = true; });
      if (pr.stats) {
        ["gathered", "crafted", "kills", "bosses", "fainted", "eaten"].forEach(function (k) {
          s.progress.stats[k] = Math.round(num(pr.stats[k], 0, 99999999, 0));
        });
      }
      s.progress.playTime = num(pr.playTime, 0, 100000000, 0);
    }
    if (typeof raw.nick === "string" && raw.nick.trim()) s.nick = raw.nick.trim().slice(0, 20);
    if (raw.audio && typeof raw.audio === "object") {
      s.audio = {
        bgm: num(raw.audio.bgm, 0, 1, 0.6), sfx: num(raw.audio.sfx, 0, 1, 0.7), muted: !!raw.audio.muted
      };
    }
    if (typeof raw.sound === "boolean") s.sound = raw.sound && !s.audio.muted;
    return s;
  }

  /* 런타임 상태 */
  var S = null;                    // 현재 세이브 (라이브)
  var mode = "title";              // title | playing | ending
  var apiReady = false;
  var prefs = { nick: "표류자", audio: { bgm: 0.6, sfx: 0.7, muted: false } };
  var hasServerSave = false;
  var titleSaveInfo = null;

  var P = { x: 0, y: 0, dir: "down", moving: false, walkAnim: 0, atkAnim: 0, hurtFlash: 0, invuln: 0, swingDir: null };
  var cur = null;                  // 현재 맵 런타임
  var cam = { x: 0, y: 0 };
  var fade = 0;                    // 화면 페이드
  var shake = 0;
  var paused = false;              // UI 오버레이 열림
  var keys = {};
  var dpad = { up: false, down: false, left: false, right: false };
  var actionCooldown = 0;
  var attackCooldown = 0;
  var dirty = false;
  var saveTimer = 0;
  var lastSaveAt = 0;
  var ctxName = "";
  var lastPrompt = "";
  var particles = [];
  var floats = [];
  var rainDrops = [];
  var flash = 0;
  var lightningTimer = 6;
  var bossBarBoss = null;
  var presence = { online: 1, others: [], myId: null, seen: {}, lastPost: -999, inflight: false };
  var sheetOpen = false, sheetTab = "craft";
  var modalOpen = false, modalCb = null;
  var soundOpen = false, onlineOpen = false, saveOpen = false;
  var ended = false;
  var endingKind = null;
  var titleT = 0, endingT = 0;

  var cv = $("game"), cx2 = null;
  var mmCv = $("minimap"), mmCtx = null;
  var lightCv = document.createElement("canvas"), lightCtx = lightCv.getContext("2d");
  var terrainCache = {};
  var W = 390, H = 500;

  /* ============================================================== DOM refs */
  var el = {};

  /* ============================================================== 초기화 */
  function initDom() {
    [
      "titleScreen", "titleCanvas", "btnNewGame", "btnContinue", "titleLoading", "titleStatus", "btnTitleSound",
      "gameScreen", "hudDay", "hudClock", "hudWeather", "hudZone", "btnOnline", "btnSound",
      "barHp", "numHp", "barHunger", "numHunger", "barThirst", "numThirst", "barWarmth", "numWarmth",
      "stage", "game", "minimap", "zoneBanner", "zoneBannerName", "zoneBannerSub",
      "bossBar", "bossName", "bossHpNum", "bossFill", "toasts", "dpad", "btnCraft", "btnA", "aPrompt",
      "sheetOverlay", "sheet", "btnSheetClose", "sheetHint", "sheetBody",
      "modalOverlay", "modalTitle", "modalText", "modalCancel", "modalOk",
      "endingScreen", "endingCanvas", "endingTag", "endingTitle", "endingText", "endingStats",
      "btnKeepPlaying", "btnEndingNew", "soundOverlay", "btnSoundClose", "volBgm", "volBgmNum",
      "volSfx", "volSfxNum", "chkMute", "muteState", "audioState", "onlineOverlay", "btnOnlineClose",
      "onlineList", "blockNotice",
      "titleSaveBadge", "btnTitleSave", "btnSaveHud", "saveState", "saveOverlay", "btnSaveClose",
      "saveInfo", "btnSaveNow", "btnExport", "btnImport", "btnRestoreBackup", "btnResetSave", "importFile"
    ].forEach(function (id) { el[id] = $(id); });
    cx2 = cv.getContext("2d");
    mmCtx = mmCv.getContext("2d");
    cx2.imageSmoothingEnabled = false;
    mmCtx.imageSmoothingEnabled = false;
  }

  function resize() {
    var st = el.stage;
    W = Math.max(200, Math.floor(st.clientWidth));
    H = Math.max(200, Math.floor(st.clientHeight));
    cv.width = W; cv.height = H;
    lightCv.width = W; lightCv.height = H;
    cx2.imageSmoothingEnabled = false;
    resizeTitle();
  }

  function resizeTitle() {
    var c = el.titleCanvas;
    if (!c) return;
    var r = c.parentElement.getBoundingClientRect();
    c.width = Math.max(200, Math.floor(r.width));
    c.height = Math.max(200, Math.floor(r.height));
  }

  /* ============================================================== 토스트/모달/알림 */
  var toastCount = 0;
  function showToast(text, kind, dur) {
    var box = el.toasts;
    if (!box) return;
    var d = document.createElement("div");
    d.className = "toast" + (kind ? " " + kind : "");
    d.textContent = text;
    box.appendChild(d);
    toastCount++;
    while (box.children.length > 4) box.removeChild(box.firstChild);
    var ms = dur || 2200;
    setTimeout(function () {
      d.classList.add("out");
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 360);
    }, ms);
  }

  var blockNoticeTimer = 0;
  function showBlockNotice(msg) {
    if (!el.blockNotice) return;
    el.blockNotice.textContent = msg;
    el.blockNotice.classList.remove("hidden");
    if (blockNoticeTimer) clearTimeout(blockNoticeTimer);
    blockNoticeTimer = setTimeout(function () {
      blockNoticeTimer = 0;
      if (el.blockNotice) el.blockNotice.classList.add("hidden");
    }, 7000);
  }

  function showModal(title, text, okLabel, cancelLabel, onOk, onCancel) {
    el.modalTitle.textContent = title;
    el.modalText.textContent = text;
    el.modalOk.textContent = okLabel || "확인";
    el.modalCancel.textContent = cancelLabel || "취소";
    modalCb = { ok: onOk, cancel: onCancel };
    modalOpen = true;
    el.modalOverlay.classList.remove("hidden");
    refreshPaused();
  }
  function closeModal(ok) {
    modalOpen = false;
    el.modalOverlay.classList.add("hidden");
    refreshPaused();
    var cb = modalCb; modalCb = null;
    if (cb) { if (ok && cb.ok) cb.ok(); else if (!ok && cb.cancel) cb.cancel(); }
  }

  function refreshPaused() {
    paused = sheetOpen || modalOpen || soundOpen || onlineOpen || saveOpen;
  }

  /* ============================================================== 음향 UI */
  function applyAudio() {
    if (!S) return;
    AU.setVolumes(S.audio.bgm, S.audio.sfx, S.audio.muted || !S.sound);
    syncSoundUI();
  }
  function syncSoundUI() {
    var a = S ? S.audio : prefs.audio;
    var muted = !!(a.muted || (S && !S.sound));
    el.volBgm.value = Math.round(a.bgm * 100);
    el.volBgmNum.textContent = Math.round(a.bgm * 100);
    el.volSfx.value = Math.round(a.sfx * 100);
    el.volSfxNum.textContent = Math.round(a.sfx * 100);
    el.chkMute.checked = muted;
    el.muteState.textContent = muted ? "켜짐" : "꺼짐";
    el.btnSound.textContent = muted ? "🔇" : "🔊";
    el.btnTitleSound.textContent = muted ? "🔇" : "🔊";
    var st = AU.state();
    el.audioState.textContent = st.supported
      ? ("Web Audio 준비됨 · BGM " + Math.round(a.bgm * 100) + "% · SFX " + Math.round(a.sfx * 100) + "%" + (st.running ? " · 재생 중" : " · 탭하면 소리가 켜져요") + " · lowpass 1600Hz")
      : "이 기기에서는 소리를 낼 수 없어요 (AudioContext 없음)";
  }
  function openSound() {
    soundOpen = true;
    el.soundOverlay.classList.remove("hidden");
    syncSoundUI();
    refreshPaused();
  }
  function closeSound() {
    soundOpen = false;
    el.soundOverlay.classList.add("hidden");
    refreshPaused();
  }

  /* ============================================================== 1인 로컬 저장 UI */
  function fmtClock(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? "오전" : "오후";
    var hh = h % 12; if (hh === 0) hh = 12;
    return ap + " " + hh + ":" + (m < 10 ? "0" + m : m);
  }

  function updateSaveBadge(ok, ts, err) {
    if (!el.saveState) return;
    if (ok) {
      el.saveState.textContent = ts ? "💾 1인 로컬 저장 · " + fmtClock(ts) + " 저장" : "💾 1인 로컬 저장";
      el.saveState.classList.remove("bad");
    } else {
      el.saveState.textContent = "⚠ 저장 차단 — 이번 플레이만 유지";
      el.saveState.classList.add("bad");
      showBlockNotice(err === "quota"
        ? "저장 공간이 부족해 저장하지 못했어요. 브라우저 저장 공간을 비워 주세요. 게임은 계속 진행할 수 있어요."
        : "이 브라우저에서는 저장이 차단돼 이번 플레이 동안만 기록이 유지돼요.");
    }
  }

  function openSave() {
    saveOpen = true;
    el.saveOverlay.classList.remove("hidden");
    refreshSavePanel();
    refreshPaused();
  }
  function closeSave() {
    saveOpen = false;
    el.saveOverlay.classList.add("hidden");
    refreshPaused();
  }

  function refreshSavePanel() {
    if (!el.saveInfo) return;
    var meta = API.getMeta();
    var slot = API.readRawSlot();
    var bak = API.readBackup();
    var lines = [];
    lines.push("방식 · 💾 1인 로컬 저장 (이 브라우저에만)");
    if (S) {
      lines.push("지금 플레이 · Day " + S.player.day + " · " + (ZONES[S.player.map] ? ZONES[S.player.map].name : S.player.map) + " · 체력 " + Math.round(S.player.hp));
    }
    if (meta && meta.savedAt) {
      lines.push("마지막 저장 · " + fmtClock(meta.savedAt) + " · Day " + (meta.day || 1) +
        (meta.bytes ? " · " + (Math.round(meta.bytes / 10) / 100) + "KB" : ""));
    } else {
      lines.push(slot ? "마지막 저장 · 기록 있음" : "저장된 기록 · 없음");
    }
    lines.push("백업 슬롯 · " + (bak ? "있음 (Day " + ((bak.player && bak.player.day) || 1) + ")" : "없음"));
    if (!API.storageOk && API.storageError) {
      lines.push("⚠ 브라우저 저장 " + (API.storageError === "quota" ? "공간 부족" : "차단") + " — 이번 플레이 동안만 메모리 유지");
    }
    el.saveInfo.textContent = lines.join("\n");
    var hasAnything = !!(S || slot || (meta && meta.savedAt));
    el.btnSaveNow.disabled = !S;
    el.btnExport.disabled = !(S || slot);
    el.btnRestoreBackup.disabled = !bak;
    el.btnResetSave.disabled = !hasAnything;
  }

  function manualSaveFlow() {
    if (!S) { showToast("저장할 플레이가 없어요", "warn", 2000); return; }
    saveNow({}).then(function (res) {
      if (res && res.ok) {
        showToast("저장했어요 · " + fmtClock(res.savedAt) + " · Day " + S.player.day, "good", 2200);
      } else {
        showToast(res && res.error === "quota" ? "저장 공간이 부족해 저장하지 못했어요" : "저장이 차단돼 이번 플레이 동안만 유지돼요", "warn", 2600);
      }
      refreshSavePanel();
    });
  }

  function exportSaveJson() {
    var payload = S ? buildSavePayload() : API.readRawSlot();
    if (!payload) { showToast("내보낼 저장이 없어요", "warn", 2000); return; }
    var env = {
      app: "island-survival", title: "표류기 · 무인도 생존", credit: "제작: 토루",
      version: 1, exportedAt: new Date().toISOString(), save: payload
    };
    var day = (payload.player && payload.player.day) || 1;
    var stamp = fmtClock(Date.now()).replace(/[ :]/g, "");
    var name = "island-survival-Day" + day + "-" + stamp + ".json";
    try {
      var blob = new Blob([JSON.stringify(env, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) {}
        try { URL.revokeObjectURL(url); } catch (e) {}
      }, 800);
      showToast("JSON 백업 파일을 내보냈어요 (" + name + ")", "good", 2400);
    } catch (e) {
      showToast("백업 파일을 만들지 못했어요", "bad", 2400);
    }
  }

  function parseImportedSave(text) {
    var d;
    try { d = JSON.parse(String(text || "")); } catch (e) { return null; }
    if (!d || typeof d !== "object") return null;
    var raw = (d.save && typeof d.save === "object") ? d.save : d;
    if (!raw.player || typeof raw.player !== "object" || !raw.progress || typeof raw.progress !== "object") return null;
    return normalizeSave(raw);
  }

  function applyImportedSave(saveObj) {
    applyPrefsFromSave(saveObj);
    if (mode === "playing" || mode === "ending") {
      closeSave();
      S = saveObj;
      ended = false; endingKind = null;
      el.endingScreen.classList.add("hidden");
      P.dir = S.player.dir || "down"; P.atkAnim = 0; P.hurtFlash = 0; P.invuln = 0;
      enterMap(S.player.map, S.player.x, S.player.y, { silent: true });
      startPlay();
      showBanner(S.player.map);
      saveNow({});
      showToast("가져온 기록으로 이어서 탐험합니다 (Day " + S.player.day + ")", "good", 2600);
      refreshSavePanel();
    } else {
      var w = API.importSave(saveObj);
      if (!w.ok) showBlockNotice(w.error === "quota"
        ? "저장 공간이 부족해 기록을 가져오지 못했어요."
        : "이 브라우저에서는 저장이 차단돼 기록을 가져올 수 없어요.");
      titleSaveInfo = { role: "owner", hasSave: true, save: saveObj, savedAt: w.savedAt || Date.now(), recovered: false, corrupted: false };
      hasServerSave = true;
      refreshTitleUI();
      refreshSavePanel();
    }
  }

  function importSaveFlow(text, srcLabel) {
    var norm = parseImportedSave(text);
    if (!norm) { showToast("백업 JSON을 읽을 수 없어요 (형식이 올바르지 않아요)", "bad", 2600); return; }
    var day = norm.player.day || 1;
    var zn = ZONES[norm.player.map] ? ZONES[norm.player.map].name : "";
    showModal("저장 기록 가져오기", srcLabel + " 기록(Day " + day + " · " + zn + ")으로 지금 기록을 덮어쓸까요?", "가져오기", "취소", function () {
      applyImportedSave(norm);
    });
  }

  function restoreBackupFlow() {
    var bak = API.readBackup();
    if (!bak) { showToast("복구할 백업이 없어요", "warn", 2200); return; }
    var norm = normalizeSave(bak);
    if (!norm) { showToast("백업을 읽을 수 없어요", "warn", 2200); return; }
    var day = norm.player.day || 1;
    showModal("백업에서 복구", "직전 백업(Day " + day + ")으로 되돌릴까요?\n지금 기록은 덮어써집니다.", "복구하기", "취소", function () {
      applyImportedSave(norm);
    });
  }

  function resetSaveFlow() {
    showModal("저장 초기화", "이 브라우저에 저장된 표류 기록과 백업을 모두 지웁니다.\n되돌릴 수 없어요. 계속할까요?", "초기화", "취소", function () {
      API.deleteSave().then(function () {
        hasServerSave = false;
        titleSaveInfo = { role: "owner", hasSave: false, save: null, savedAt: 0, recovered: false, corrupted: false };
        if (mode === "playing" || mode === "ending") {
          closeSave();
          backToTitle();
        }
        refreshTitleUI();
        refreshSavePanel();
      });
    });
  }

  /* ============================================================== 접속자 UI */
  function updateOnlineHud() {
    el.btnOnline.textContent = "● " + Math.max(1, presence.online) + "명";
  }
  function renderOnlineList() {
    var box = el.onlineList;
    box.textContent = "";
    var rows = presence.others || [];
    if (!rows.length) {
      var e = document.createElement("div");
      e.className = "online-empty";
      e.textContent = "지금은 혼자 섬을 지키는 중이에요.";
      box.appendChild(e);
      return;
    }
    rows.forEach(function (p) {
      var row = document.createElement("div");
      row.className = "online-row";
      var left = document.createElement("span");
      left.textContent = (p.nickname || "표류자") + (p.mapId === (S && S.player.map) ? " · 같은 구역" : "");
      var right = document.createElement("span");
      right.className = "where";
      right.textContent = (ZONES[p.mapId] ? ZONES[p.mapId].name : p.mapId) + " · Day " + p.day;
      row.appendChild(left); row.appendChild(right);
      box.appendChild(row);
    });
  }
  function openOnline() {
    onlineOpen = true;
    el.onlineOverlay.classList.remove("hidden");
    renderOnlineList();
    refreshPaused();
    presenceTick(true);
  }
  function closeOnline() {
    onlineOpen = false;
    el.onlineOverlay.classList.add("hidden");
    refreshPaused();
  }

  function presenceTick(force) {
    if (API.mode !== "server") { presence.online = 1; updateOnlineHud(); return; }
    var t = nowSec();
    if (!force && (t - presence.lastPost < 5)) return;
    if (presence.inflight) return;
    presence.inflight = true;
    presence.lastPost = t;
    API.presencePost({
      nickname: (S && S.nick) || "표류자",
      mapId: S ? S.player.map : "beach",
      x: Math.round(P.x), y: Math.round(P.y),
      dir: P.dir, day: S ? S.player.day : 1, hp: S ? Math.round(S.player.hp) : 100
    }).then(function (res) {
      presence.inflight = false;
      if (!res || !res.ok) return;
      if (res.me && res.me.id) presence.myId = res.me.id;
      presence.online = res.online || ((res.players ? res.players.length : 0) + 1);
      presence.others = res.players || [];
      updateOnlineHud();
      if (onlineOpen) renderOnlineList();
      (res.events || []).forEach(function (ev) {
        if (!ev || !ev.userId || ev.userId === presence.myId) return;
        var key = ev.userId + ":" + ev.ts;
        if (presence.seen[key]) return;
        presence.seen[key] = true;
        var zname = ZONES[ev.mapId] ? ZONES[ev.mapId].name : "섬";
        showToast(ev.nickname + " 님이 " + zname + "에 상륙했어요!", "good", 2600);
      });
    });
  }

  /* ============================================================== 맵 진입 */
  function tileIdx(px) { return Math.floor(px / TILE); }

  function buildTerrain(m) {
    var cached = terrainCache[m.id];
    if (cached) return cached;
    var c = document.createElement("canvas");
    c.width = m.w * TILE; c.height = m.h * TILE;
    var g = c.getContext("2d");
    var th = m.theme;
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        var ch = m.rows[y][x];
        drawTile(g, th, ch, x * TILE, y * TILE, x, y);
      }
    }
    terrainCache[m.id] = c;
    return c;
  }

  var TILE_PAL = {
    beach: {
      "~": ["#1b6488", "#24769c", "#155574"], "w": ["#3b9bb5", "#54b4cc", "#2f8aa5"],
      "s": ["#e6cf96", "#d9bf82", "#f0dca8"], "g": ["#6fb660", "#5a9e4e", "#84c775"],
      "p": ["#d8b877", "#c9a768", "#e5c98c"], "c": ["#6c5b4d", "#857364", "#55463b"],
      "b": ["#9a6b3a", "#7a5029", "#b07e48"], "b2": ["#9a6b3a", "#7a5029", "#b07e48"]
    },
    jungle: {
      "g": ["#3e8a52", "#2f7244", "#56a566"], "p": ["#a88a5c", "#967a4f", "#b99b6c"],
      "~": ["#1d6684", "#28779a", "#15556f"], "w": ["#3a98b0", "#55b3c8", "#2d8099"],
      "b": ["#8f6234", "#6f4826", "#a87643"], "c": ["#555a52", "#6b7066", "#40443e"], "s": ["#dcc48c", "#c9ae74", "#e9d5a1"]
    },
    cave: {
      "F": ["#2a2d3c", "#3a4054", "#1d202c"], "f": ["#4b4a57", "#3e3d4a", "#5a5968"],
      "~": ["#1b3b5c", "#27547a", "#122b44"], "w": ["#2a5a84", "#3b74a2", "#1f4669"],
      "c": ["#5a5e6e", "#6f7486", "#454954"], "g": ["#3c6a52", "#2e5642", "#4f8063"], "s": ["#6a6a76", "#5b5b66", "#7c7c8a"]
    },
    ruins: {
      "g": ["#4b8a55", "#3c7448", "#5fa26a"], "r": ["#b9ae90", "#9e9377", "#c9bfa3"],
      "R": ["#7d7868", "#9b9684", "#615d50"], "p": ["#c9b483", "#b7a272", "#dac696"],
      "c": ["#6f6a58", "#858070", "#595545"], "~": ["#1d5f7e", "#2b7394", "#164a63"], "w": ["#3b90a9", "#4fa7be", "#2e7a92"]
    },
    summit: {
      "M": ["#46536b", "#5a6a85", "#374255"], "m": ["#97a3b5", "#8491a5", "#adb8c8"],
      "g": ["#6f9e68", "#5c8757", "#84b47c"], "p": ["#b7bcc4", "#a5abb4", "#c9ced6"],
      "c": ["#5b6579", "#6f7a90", "#4a5366"], "~": ["#2b5f80", "#3a7495", "#214b66"], "w": ["#4a8ba8", "#5da0bc", "#3a7691"]
    }
  };

  function hash2(x, y) {
    var h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }

  function drawTile(g, theme, ch, px, py, tx, ty) {
    var pal = (TILE_PAL[theme] && TILE_PAL[theme][ch]) || ["#333", "#444", "#222"];
    g.fillStyle = pal[0];
    g.fillRect(px, py, TILE, TILE);
    var r = hash2(tx, ty);
    var r2 = hash2(tx + 31, ty + 17);
    // 픽셀 디테일 (4px 격자)
    if (ch === "~" || ch === "w") {
      g.fillStyle = pal[1];
      for (var i = 0; i < 3; i++) {
        var wx = Math.floor(hash2(tx * 3 + i, ty) * 7) * 4;
        var wy = Math.floor(hash2(tx, ty * 3 + i) * 7) * 4;
        g.fillRect(px + wx, py + wy, 4, 2);
      }
      if (r > 0.72) { g.fillStyle = pal[2]; g.fillRect(px + Math.floor(r2 * 6) * 4, py + Math.floor(r * 6) * 4, 6, 2); }
    } else if (ch === "F" || ch === "R" || ch === "M" || ch === "c") {
      // 벽/바위 블록: 위쪽 하이라이트 + 아래 음영
      g.fillStyle = pal[1]; g.fillRect(px, py, TILE, 4);
      g.fillRect(px + (r > 0.5 ? 0 : 12), py + 8, 12, 4);
      g.fillStyle = pal[2]; g.fillRect(px, py + TILE - 5, TILE, 5);
      g.fillRect(px + 14, py + 16, 18, 4);
      if (r2 > 0.6) { g.fillStyle = pal[1]; g.fillRect(px + 8, py + 20, 8, 4); }
      if (ch === "M" && r > 0.7) { g.fillStyle = "#d7e2ef"; g.fillRect(px + 4, py + 4, 10, 3); }
    } else if (ch === "b") {
      g.fillStyle = pal[1];
      for (var b = 0; b < TILE; b += 8) g.fillRect(px + b, py, 2, TILE);
      g.fillStyle = pal[2]; g.fillRect(px, py + 2, TILE, 2); g.fillRect(px, py + 18, TILE, 2);
    } else if (ch === "r") {
      g.fillStyle = pal[1];
      for (var k = 0; k < 3; k++) {
        g.fillRect(px + Math.floor(hash2(tx + k, ty) * 8) * 4, py + Math.floor(hash2(tx, ty + k) * 8) * 4, 8, 2);
      }
      if (r > 0.8) { g.fillStyle = "#7fa26b"; g.fillRect(px + 16, py + 20, 10, 4); }
      g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(px, py, TILE, 1); g.fillRect(px, py, 1, TILE);
    } else {
      // 모래/풀/흙/바닥
      g.fillStyle = pal[1];
      g.fillRect(px + Math.floor(r * 7) * 4, py + Math.floor(r2 * 7) * 4, 4, 4);
      g.fillRect(px + Math.floor(r2 * 7) * 4, py + Math.floor(r * 7) * 4, 2, 2);
      if (theme === "cave" || theme === "summit") {
        g.fillStyle = pal[2];
        if (r > 0.55) g.fillRect(px + 20, py + 8, 6, 2);
        if (r2 > 0.7) g.fillRect(px + 8, py + 22, 4, 2);
      } else if (ch === "g") {
        g.fillStyle = pal[2];
        g.fillRect(px + 6, py + 10, 2, 6); g.fillRect(px + 20, py + 18, 2, 6);
      } else {
        if (r > 0.82) { g.fillStyle = pal[2]; g.fillRect(px + 10, py + 12, 4, 2); }
      }
    }
  }

  function enterMap(mapId, px, py, opts) {
    opts = opts || {};
    var def = MAPS[mapId] || MAPS.beach;
    var blocked = [];
    for (var y = 0; y < def.h; y++) {
      var row = [];
      for (var x = 0; x < def.w; x++) row.push(WALK.indexOf(def.rows[y][x]) < 0);
      blocked.push(row);
    }
    var nodes = [];
    (def.objects.resources || []).forEach(function (r) {
      var rd = RESOURCES[r.kind];
      nodes.push({
        id: r.id, kind: r.kind, x: r.x, y: r.y, px: r.x * TILE + 16, py: r.y * TILE + 20,
        blocked: rd.block, depletedUntil: 0, usesLeft: rd.uses || 1, anim: Math.random() * 6
      });
      if (rd.block) blocked[r.y][r.x] = true;
    });
    var chests = (def.objects.chests || []).map(function (c, i) {
      blocked[c.y][c.x] = true;
      return { id: c.id, x: c.x, y: c.y, px: c.x * TILE + 16, py: c.y * TILE + 20, idx: i };
    });
    var signs = (def.objects.signs || []).map(function (s) {
      return { id: s.id, x: s.x, y: s.y, px: s.x * TILE + 16, py: s.y * TILE + 20, to: s.to, label: s.label };
    });
    // 구조물 (camp) — 현재 맵 것만
    var fires = [], catchers = [], shelters = [];
    S.camp.fires.forEach(function (f) {
      if (f.map === mapId) { fires.push(f); blocked[tileIdx(f.y)][tileIdx(f.x)] = true; }
    });
    S.camp.catchers.forEach(function (c) {
      if (c.map === mapId) { catchers.push(c); blocked[tileIdx(c.y)][tileIdx(c.x)] = true; }
    });
    S.camp.shelters.forEach(function (s) {
      if (s.map === mapId) { shelters.push(s); blocked[tileIdx(s.y)][tileIdx(s.x)] = true; }
    });

    // 적
    var enemies = (def.objects.enemies || []).map(function (e) {
      var ed = ENEMIES[e.kind];
      return {
        id: e.id, kind: e.kind, def: ed, boss: false,
        x: e.x * TILE + 16, y: e.y * TILE + 20, homeX: e.x * TILE + 16, homeY: e.y * TILE + 20,
        hp: ed.hp, maxHp: ed.hp, cooldown: 0, hitFlash: 0, aggro: false, dead: false,
        wanderT: Math.random() * 3, wx: 0, wy: 0, anim: Math.random() * 10, speed: ed.speed
      };
    });
    // 보스 (격파된 보스는 비석만)
    var bosses = [];
    var stones = [];
    (def.objects.bosses || []).forEach(function (b) {
      var bd = BOSSES[b.kind];
      var st = S.world.bosses[b.id] && S.world.bosses[b.id].state === "defeated" ? "defeated" : "alive";
      var bx = b.x * TILE + 16, by = b.y * TILE + 20;
      if (st === "defeated") {
        stones.push({ id: b.id, kind: b.kind, x: b.x, y: b.y, px: bx, py: by, name: bd.name });
      } else {
        bosses.push({
          id: b.id, kind: b.kind, def: bd, boss: true,
          x: bx, y: by, homeX: bx, homeY: by,
          hp: bd.hp, maxHp: bd.hp, cooldown: 0, hitFlash: 0, aggro: false, dead: false,
          wanderT: 0, wx: 0, wy: 0, anim: Math.random() * 10, speed: bd.speed
        });
      }
    });

    cur = {
      id: mapId, def: def, w: def.w, h: def.h,
      blocked: blocked, terrain: buildTerrain(def),
      nodes: nodes, chests: chests, signs: signs,
      fires: fires, catchers: catchers, shelters: shelters,
      enemies: enemies, bosses: bosses, stones: stones,
      pad: def.objects.beaconPad ? {
        x: def.objects.beaconPad.x, y: def.objects.beaconPad.y,
        px: def.objects.beaconPad.x * TILE + 16, py: def.objects.beaconPad.y * TILE + 28
      } : null,
      enemiesKilled: {},
      isNightSeed: Math.random()
    };

    // 도착 좌표 보정
    if (px == null || py == null || !canStand(px, py)) {
      px = def.spawn.x * TILE + 16; py = def.spawn.y * TILE + 20;
    }
    P.x = px; P.y = py;
    S.player.map = mapId;
    S.player.x = Math.round(px); S.player.y = Math.round(py);
    S.progress.visited[mapId] = true;
    cam.x = clamp(P.x - W / 2, 0, Math.max(0, def.w * TILE - W));
    cam.y = clamp(P.y - H / 2, 0, Math.max(0, def.h * TILE - H));
    bossBarBoss = null;
    if (!opts.silent) showBanner(mapId);
    updateHud(true);
    drawMinimap();
  }

  function showBanner(mapId) {
    var z = ZONES[mapId];
    if (!z) return;
    el.zoneBannerName.textContent = z.name;
    el.zoneBannerSub.textContent = z.sub;
    el.zoneBanner.classList.remove("hidden");
    el.zoneBanner.style.animation = "none";
    void el.zoneBanner.offsetWidth;
    el.zoneBanner.style.animation = "";
    clearTimeout(showBanner._t);
    showBanner._t = setTimeout(function () { el.zoneBanner.classList.add("hidden"); }, 2500);
  }

  function tileBlocked(tx, ty) {
    if (!cur || tx < 0 || ty < 0 || tx >= cur.w || ty >= cur.h) return true;
    return cur.blocked[ty][tx];
  }
  function canStand(px, py) {
    var pts = [[px - 7, py - 7], [px + 7, py - 7], [px - 7, py + 2], [px + 7, py + 2]];
    for (var i = 0; i < pts.length; i++) {
      if (tileBlocked(Math.floor(pts[i][0] / TILE), Math.floor(pts[i][1] / TILE))) return false;
    }
    return true;
  }

  /* ============================================================== 인벤토리 */
  function addItem(id, n) {
    if (!ITEMS[id] || !n) return;
    S.inv[id] = clamp((S.inv[id] || 0) + n, 0, 99999);
  }
  function hasItem(id) { return (S.inv[id] || 0) > 0; }
  function consumeItem(id, n) {
    if ((S.inv[id] || 0) < n) return false;
    S.inv[id] -= n;
    if (S.inv[id] <= 0) delete S.inv[id];
    return true;
  }
  function bestWeaponAtk() {
    if (hasItem("tusk_spear")) return 21;
    if (hasItem("spear")) return 14;
    return 6;
  }
  function armorVal() { return hasItem("shell_shield") ? 4 : 0; }

  function markDirty() { dirty = true; }

  function buildSavePayload() {
    S.player.x = Math.round(P.x); S.player.y = Math.round(P.y);
    S.player.map = cur ? cur.id : S.player.map;
    S.sound = !S.audio.muted;
    // 저장 전용 깨끗한 사본 (런타임 임시 필드 제외)
    var out = {
      player: S.player,
      inv: S.inv,
      camp: {
        fires: S.camp.fires.map(function (f) { return { map: f.map, x: f.x, y: f.y, fuel: Math.round((f.fuel || 0) * 10) / 10 }; }),
        catchers: S.camp.catchers.map(function (c) { return { map: c.map, x: c.x, y: c.y, water: Math.round((c.water || 0) * 100) / 100 }; }),
        shelters: S.camp.shelters.map(function (sh) { return { map: sh.map, x: sh.x, y: sh.y }; }),
        beacon: { built: !!S.camp.beacon.built, lit: !!S.camp.beacon.lit }
      },
      world: {
        bosses: S.world.bosses,
        chests: S.world.chests,
        weather: { type: S.world.weather.type, timer: Math.round(S.world.weather.timer * 10) / 10 }
      },
      progress: S.progress,
      nick: S.nick,
      sound: !S.audio.muted,
      audio: S.audio
    };
    return out;
  }

  function saveNow(opts) {
    opts = opts || {};
    if (!S || (API.mode !== "server" && API.mode !== "local")) return Promise.resolve({ ok: false });
    dirty = false;
    lastSaveAt = nowSec();
    var payload = buildSavePayload();
    return API.postSave(payload, opts);
  }

  /* ============================================================== 게임 시작/이어하기 */
  function applyPrefsFromSave(sv) {
    if (!sv) return;
    if (typeof sv.nick === "string" && sv.nick) prefs.nick = sv.nick;
    if (sv.audio && typeof sv.audio === "object") {
      prefs.audio = {
        bgm: num(sv.audio.bgm, 0, 1, 0.6), sfx: num(sv.audio.sfx, 0, 1, 0.7), muted: !!sv.audio.muted
      };
    }
  }

  function doNewGame() {
    var keepPrefs = S ? { nick: S.nick, audio: S.audio } : prefs;
    S = freshSave(keepPrefs);
    ended = false; endingKind = null;
    el.endingScreen.classList.add("hidden");
    var sp = MAPS.beach.spawn;
    P.dir = "down"; P.atkAnim = 0; P.hurtFlash = 0; P.invuln = 0; P.walkAnim = 0;
    var px = sp.x * TILE + 16, py = sp.y * TILE + 20;
    S.player.x = px; S.player.y = py;
    enterMap("beach", px, py, { silent: false });
    // 즉시 슬롯 덮어쓰기 — 빈 슬롯 구간 없이 원자적으로 교체
    lastSaveAt = nowSec();
    dirty = false;
    API.postSave(buildSavePayload(), { keepalive: true }).then(function (res) {
      if (res && res.ok) hasServerSave = true;
    });
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    startPlay();
    showToast("무인도에 표류했다… 살아남아야 한다!", "", 2800);
  }

  function doContinue() {
    API.getSave().then(function (res) {
      if (!res || !res.hasSave || !res.save) {
        showToast("이어할 기록을 찾지 못했어요", "warn");
        return;
      }
      var loaded = normalizeSave(res.save);
      if (!loaded) return;
      S = loaded;
      ended = false; endingKind = null;
      el.endingScreen.classList.add("hidden");
      var st = S.player;
      enterMap(st.map, st.x, st.y, { silent: true });
      P.dir = st.dir || "down";
      P.atkAnim = 0; P.hurtFlash = 0; P.invuln = 0;
      startPlay();
      showBanner(st.map);
      showToast("이어서 탐험을 시작합니다 (Day " + S.player.day + ")", "good", 2200);
      if (window.ArcadeStats) window.ArcadeStats.countPlay();
      if (titleSaveInfo && titleSaveInfo.recovered) {
        // 손상된 메인 슬롯을 백업으로 안전 복구했음을 알리고 정상 슬롯에 다시 기록한다
        showToast("저장 파일이 손상돼 백업에서 안전하게 복구했어요", "good", 3000);
        saveNow({});
      }
    });
  }

  function startPlay() {
    el.titleScreen.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");
    document.body.classList.remove("mode-title");
    mode = "playing";
    paused = false;
    fade = 0.85;
    applyAudio();
    refreshBgm(true);
    updateHud(true);
    presence.lastPost = -999;
    presenceTick(true);
    resize();
  }

  function backToTitle() {
    mode = "title";
    S = null; cur = null;
    el.gameScreen.classList.add("hidden");
    el.titleScreen.classList.remove("hidden");
    document.body.classList.add("mode-title");
    AU.playBgm("title");
    refreshTitleUI();
    resizeTitle();
  }

  function refreshTitleUI() {
    el.titleCanvas.style.display = "block";
    var has = !!(titleSaveInfo && titleSaveInfo.hasSave && titleSaveInfo.save && titleSaveInfo.save.player);
    el.btnContinue.classList.toggle("hidden", !has);
    el.btnNewGame.disabled = false;
    el.titleLoading.classList.add("hidden");
    el.titleSaveBadge.textContent = has ? "💾 1인 로컬 저장 · 이어하기 준비됨" : "💾 1인 로컬 저장 · 자동 저장";
    el.titleSaveBadge.classList.toggle("has-save", has);
    if (has) {
      var p = titleSaveInfo.save.player;
      var zn = ZONES[p.map] ? ZONES[p.map].name : "";
      var stamp = titleSaveInfo.savedAt ? " · " + fmtClock(titleSaveInfo.savedAt) + " 저장" : "";
      var head = titleSaveInfo.recovered ? "백업에서 복구한 기록" : "저장된 기록";
      el.titleStatus.textContent = head + " · Day " + (p.day || 1) + " · " + zn + stamp;
    } else if (titleSaveInfo && titleSaveInfo.corrupted) {
      el.titleStatus.textContent = "저장 파일이 손상돼 새 게임으로 시작해 주세요 (복구할 백업 없음)";
    } else {
      el.titleStatus.textContent = "1인 로컬 저장 · 새 게임을 시작하면 자동 저장돼요";
    }
  }

  /* ============================================================== 타이틀 부트 */
  function boot() {
    el.btnNewGame.disabled = true;
    API.detect().then(function () {
      apiReady = true;
      return API.getSave();
    }).then(function (res) {
      titleSaveInfo = res || { role: "owner", hasSave: false, save: null, savedAt: 0, recovered: false, corrupted: false };
      hasServerSave = !!titleSaveInfo.hasSave;
      if (titleSaveInfo.save) {
        applyPrefsFromSave(titleSaveInfo.save);
        var norm = normalizeSave(titleSaveInfo.save);
        if (norm) applyPrefsFromSave(norm);
      }
      applyAudio();
      refreshTitleUI();
      AU.playBgm("title");
      if (!API.storageOk) {
        showBlockNotice("이 브라우저에서는 저장이 차단돼 이번 플레이 동안만 기록이 유지돼요.");
      }
    });
  }

  function newGameFlow() {
    if (!apiReady || API.mode === "blocked") return;
    var existing = (titleSaveInfo && titleSaveInfo.hasSave) || hasServerSave;
    var txt = existing
      ? "지금 기록을 덮어쓰고 Day 1부터 새로 시작합니다.\n닉네임·음향 설정은 그대로 유지됩니다."
      : "무인도에 표류합니다. 모래사장의 낡은 모닥불 옆에서 시작합니다.";
    showModal("새 게임 시작", txt, "시작하기", "취소", function () {
      doNewGame();
    });
  }

  function continueFlow() {
    if (!apiReady || API.mode === "blocked") return;
    doContinue();
  }

  /* ============================================================== 사운드 테마 */
  function currentHour() { return S ? S.player.time : 12; }
  function nightFactorOf(h) {
    if (h >= 7 && h < SURV.SUNSET_START) return 0;
    if (h >= SURV.SUNSET_START && h < SURV.BLACKOUT_START) return (h - SURV.SUNSET_START) / (SURV.BLACKOUT_START - SURV.SUNSET_START);
    if (h >= SURV.BLACKOUT_START || h < SURV.BLACKOUT_END) return 1;
    return 1 - (h - SURV.BLACKOUT_END) / (SURV.DAWN_END - SURV.BLACKOUT_END);
  }
  function phaseOf(h) {
    if (h >= SURV.BLACKOUT_START || h < SURV.BLACKOUT_END) return "night";
    if (h >= SURV.SUNSET_START) return "sunset";
    if (h < SURV.DAWN_END) return "dawn";
    return "day";
  }
  function isNight() { var p = phaseOf(currentHour()); return p === "night"; }
  function weatherType() { return S ? S.world.weather.type : "clear"; }

  function desiredTheme() {
    if (!S) return "title";
    if (isNight()) return "night";
    return ZONES[S.player.map].music;
  }
  function refreshBgm(force) {
    if (mode === "title") { AU.playBgm("title"); return; }
    if (mode === "ending") { AU.playBgm(endingKind === "B" ? "summit" : "beach"); return; }
    var th = desiredTheme();
    if (force || AU.theme !== th) AU.playBgm(th);
  }

  /* ============================================================== 근처 상호작용 찾기 */
  function litFires() {
    if (!cur) return [];
    return cur.fires.filter(function (f) { return (f.fuel || 0) > 0; });
  }
  function nearFireRadius(px, py, radius) {
    var fs = litFires();
    for (var i = 0; i < fs.length; i++) {
      if (dist(px, py, fs[i].x, fs[i].y) <= radius) return fs[i];
    }
    return null;
  }
  function nearPad(radius) {
    if (!cur || !cur.pad) return false;
    return dist(P.x, P.y, cur.pad.px, cur.pad.py - 10) <= (radius || 58);
  }

  function allEnemies() {
    if (!cur) return [];
    return cur.enemies.filter(function (e) { return !e.dead; }).concat(cur.bosses.filter(function (b) { return !b.dead; }));
  }

  function findContext() {
    if (!cur || mode !== "playing") return null;
    var best = null;
    // 1) 적 우선 (공격)
    var near = null, nd = 62;
    allEnemies().forEach(function (e) {
      var d = dist(P.x, P.y, e.x, e.y);
      if (d < nd) { nd = d; near = e; }
    });
    if (near) return { type: "attack", target: near, label: "공격", dist: nd };

    function consider(d, obj) {
      if (!best || d < best.dist) best = Object.assign({ dist: d }, obj);
    }

    // 2) 재도전 비석
    cur.stones.forEach(function (st) {
      var d = dist(P.x, P.y, st.px, st.py);
      if (d < 60) consider(d, { type: "tomb", target: st, label: "재도전" });
    });

    // 3) 자원 노드
    cur.nodes.forEach(function (n) {
      if (n.depletedUntil > nowSec()) return;
      var d = dist(P.x, P.y, n.px, n.py);
      if (d < 54) consider(d, { type: "resource", target: n, label: RESOURCES[n.kind].verb });
    });

    // 4) 상자
    cur.chests.forEach(function (c) {
      if (S.world.chests[c.id]) return;
      var d = dist(P.x, P.y, c.px, c.py);
      if (d < 56) consider(d - 4, { type: "chest", target: c, label: "열기" });
    });

    // 5) 이정표
    cur.signs.forEach(function (s) {
      var d = dist(P.x, P.y, s.px, s.py);
      if (d < 56) consider(d - 6, { type: "sign", target: s, label: "이동 · " + s.label });
    });

    // 6) 구조물
    cur.fires.forEach(function (f) {
      var d = dist(P.x, P.y, f.x, f.y);
      if (d < 60) consider(d - 2, { type: "fire", target: f, label: (f.fuel || 0) > 0 ? "장작 넣기" : "불 피우기" });
    });
    cur.catchers.forEach(function (c) {
      var d = dist(P.x, P.y, c.x, c.y);
      if (d < 60) consider(d - 2, { type: "catcher", target: c, label: "물 받기" });
    });
    cur.shelters.forEach(function (s) {
      var d = dist(P.x, P.y, s.x, s.y);
      if (d < 64) consider(d - 3, { type: "shelter", target: s, label: "휴식" });
    });
    if (cur.pad) {
      var dp = dist(P.x, P.y, cur.pad.px, cur.pad.py - 10);
      if (dp < 60) {
        if (S.camp.beacon.lit) consider(dp + 20, { type: "beacon", target: cur.pad, label: "봉화대" });
        else if (S.camp.beacon.built) consider(dp - 8, { type: "beacon", target: cur.pad, label: "봉화대 점화" });
        else consider(dp + 4, { type: "pad", target: cur.pad, label: "봉화대 터" });
      }
    }
    return best;
  }

  /* ============================================================== A 버튼 동작 */
  function onA() {
    if (mode !== "playing" || paused) return;
    if (actionCooldown > 0) return;
    var c = findContext();
    if (!c) { P.atkAnim = 0.16; actionCooldown = 0.18; return; }
    switch (c.type) {
      case "attack": doAttack(c.target); break;
      case "resource": gather(c.target); break;
      case "sign": travel(c.target); break;
      case "chest": openChest(c.target); break;
      case "tomb": rematch(c.target); break;
      case "fire": refuelFire(c.target); break;
      case "catcher": collectWater(c.target); break;
      case "shelter": restAtShelter(c.target); break;
      case "beacon":
        if (!S.camp.beacon.lit) lightBeacon();
        else showToast("봉화가 활활 타오르고 있어요", "good");
        break;
      case "pad":
        showToast("제작 → 봉화대 세우기 (고대 석재 4, 나무 6, 로프 2)", "warn", 2400);
        actionCooldown = 0.35;
        break;
    }
  }

  function faceToward(tx, ty) {
    var dx = tx - P.x, dy = ty - P.y;
    if (Math.abs(dx) > Math.abs(dy)) P.dir = dx < 0 ? "left" : "right";
    else P.dir = dy < 0 ? "up" : "down";
  }

  function doAttack(target) {
    if (attackCooldown > 0) return;
    attackCooldown = 0.42;
    actionCooldown = 0.24;
    P.atkAnim = 0.2;
    if (target) faceToward(target.x, target.y);
    P.swingDir = P.dir;
    var atk = bestWeaponAtk();
    var dmg = atk + irnd(0, 3);
    var hitAny = false;
    // 대상 주변 64px 내 적 모두 타격
    allEnemies().forEach(function (e) {
      var d = dist(P.x, P.y, e.x, e.y);
      if (d < 68 && (e === target || d < 44)) {
        hitAny = true;
        damageEnemy(e, dmg);
        var ang = Math.atan2(e.y - P.y, e.x - P.x);
        knockEnemy(e, Math.cos(ang) * 10, Math.sin(ang) * 10);
      }
    });
    if (!target && !hitAny) {
      // 허공 스윙
      var dv = dirVec(P.dir);
      allEnemies().forEach(function (e) {
        var d = dist(P.x + dv.x * 26, P.y + dv.y * 26, e.x, e.y);
        if (d < 34) { damageEnemy(e, dmg); }
      });
    }
    AU.sfx("attack");
  }

  function damageEnemy(e, dmg) {
    if (e.dead) return;
    e.hp -= dmg;
    e.hitFlash = 0.18;
    e.aggro = true;
    floats.push({ x: e.x + rnd(-6, 6), y: e.y - 24, text: "-" + dmg, color: "#ffe08a", life: 0.7, vy: -28 });
    spawnParticles(e.x, e.y - 12, "#ffd27a", 5);
    AU.sfx("hit");
    if (e.hp <= 0) {
      e.hp = 0; e.dead = true;
      onEnemyKilled(e);
    }
  }

  function knockEnemy(e, dx, dy) {
    if (e.boss) { dx *= 0.25; dy *= 0.25; }
    var nx = e.x + dx, ny = e.y + dy;
    if (enemyCanStand(e, nx, ny)) { e.x = nx; e.y = ny; }
  }
  function enemyCanStand(e, px, py) {
    var hw = e.boss ? 10 : 6;
    var pts = [[px - hw, py - 4], [px + hw, py - 4], [px, py + 2]];
    for (var i = 0; i < pts.length; i++) {
      if (tileBlocked(Math.floor(pts[i][0] / TILE), Math.floor(pts[i][1] / TILE))) return false;
    }
    return true;
  }

  function onEnemyKilled(e) {
    if (e.boss) {
      var bd = e.def;
      var prev = S.world.bosses[e.id] || { state: "alive", wins: 0 };
      S.world.bosses[e.id] = { state: "defeated", wins: (prev.wins || 0) + 1 };
      S.progress.stats.bosses++;
      var drops = [];
      Object.keys(bd.drop).forEach(function (k) { addItem(k, bd.drop[k]); drops.push(ITEMS[k].name + " x" + bd.drop[k]); });
      var tileX = tileIdx(e.homeX), tileY = tileIdx(e.homeY);
      cur.stones.push({ id: e.id, kind: e.kind, x: tileX, y: tileY, px: e.homeX, py: e.homeY, name: bd.name });
      showToast(bd.name + " 격파! " + drops.join(", "), "good", 3200);
      AU.sfx("bossdown");
      shake = 8;
      spawnParticles(e.x, e.y - 12, "#ffb25e", 26);
      saveNow({});
    } else {
      S.progress.stats.kills++;
      var drops2 = Object.keys(e.def.drop || {});
      if (drops2.length) {
        var txt = drops2.map(function (k) { addItem(k, e.def.drop[k]); return ITEMS[k].name + " x" + e.def.drop[k]; });
        showToast(e.def.name + " 처치 — " + txt.join(", "), "good", 1800);
      } else {
        showToast(e.def.name + " 처치!", "", 1400);
      }
      AU.sfx("pickup");
      spawnParticles(e.x, e.y - 10, "#bfe3ff", 10);
      markDirty();
    }
  }

  function rematch(st) {
    var bd = BOSSES[st.kind];
    S.world.bosses[st.id] = { state: "alive", wins: (S.world.bosses[st.id] && S.world.bosses[st.id].wins) || 0 };
    // 비석 제거 → 보스 재등장
    cur.stones = cur.stones.filter(function (s) { return s.id !== st.id; });
    cur.bosses.push({
      id: st.id, kind: st.kind, def: bd, boss: true,
      x: st.px, y: st.py, homeX: st.px, homeY: st.py,
      hp: bd.hp, maxHp: bd.hp, cooldown: 0.6, hitFlash: 0, aggro: true, dead: false,
      wanderT: 0, wx: 0, wy: 0, anim: Math.random() * 10, speed: bd.speed
    });
    showToast(bd.name + " 재도전! 비석이 빛나며 녀석이 다시 일어섰다!", "warn", 2600);
    AU.sfx("rematch");
    spawnParticles(st.px, st.py - 20, "#cfe0ff", 18);
    actionCooldown = 0.5;
    markDirty();
  }

  function gather(node) {
    var rd = RESOURCES[node.kind];
    if (node.depletedUntil > nowSec()) return;
    if (rd.need && !hasItem(rd.need)) {
      showToast(withJosa(ITEMS[rd.need].name, "이", "가") + " 필요해요", "warn");
      AU.sfx("error");
      actionCooldown = 0.35;
      return;
    }
    if (node.kind === "fishspot" && !hasItem("fishing_rod")) {
      showToast("낚싯대가 필요해요 (제작: 나무 3, 로프 2)", "warn");
      AU.sfx("error");
      actionCooldown = 0.35;
      return;
    }
    faceToward(node.px, node.py);
    var toolHeld = rd.tool && hasItem(rd.tool);
    var gains = [];
    rd.yields.forEach(function (y, i) {
      var n = y[1];
      if (i === 0 && toolHeld) n = n * 2;   // 도끼/곡괭이: 수확량 업
      addItem(y[0], n);
      gains.push(ITEMS[y[0]].name + " +" + n);
      floats.push({ x: node.px + rnd(-8, 8), y: node.py - 26, text: "+" + n + " " + ITEMS[y[0]].name, color: "#c8f7c5", life: 0.9, vy: -24 });
    });
    S.progress.stats.gathered++;
    node.usesLeft = (node.usesLeft == null ? 1 : node.usesLeft) - 1;
    if (node.usesLeft <= 0) {
      node.depletedUntil = nowSec() + rd.respawn;
      if (rd.block) cur.blocked[node.y][node.x] = false;
    }
    actionCooldown = rd.cooldown * (toolHeld ? 0.55 : 1);
    P.atkAnim = 0.16;
    spawnParticles(node.px, node.py - 14, rd.block ? "#d8c29a" : "#9fe6a8", 7);
    if (node.kind === "rock" || node.kind === "iron" || node.kind === "ancient" || node.kind === "crystal") AU.sfx("mine");
    else if (node.kind === "palm" || node.kind === "tree" || node.kind === "wreck") AU.sfx("chop");
    else AU.sfx("gather");
    if (toolHeld) showToast(ITEMS[rd.tool].name + " 효과! " + gains.join(", "), "good", 1500);
    markDirty();
  }

  function openChest(c) {
    if (S.world.chests[c.id]) return;
    S.world.chests[c.id] = true;
    var loot = CHEST_LOOT[c.idx % CHEST_LOOT.length];
    var txt = [];
    Object.keys(loot).forEach(function (k) { addItem(k, loot[k]); txt.push(ITEMS[k].name + " x" + loot[k]); });
    showToast("숨겨진 보물상자! " + txt.join(", "), "good", 3000);
    spawnParticles(c.px, c.py - 16, "#ffe08a", 18);
    AU.sfx("craft");
    actionCooldown = 0.4;
    S.progress.stats.gathered++;
    markDirty();
  }

  function travel(sign) {
    var to = sign.to;
    if (!MAPS[to]) return;
    var tm = MAPS[to];
    var arr = (tm.arrivals && (tm.arrivals[cur.id] || tm.arrivals.default)) || tm.spawn;
    var px = arr.x * TILE + 16, py = arr.y * TILE + 20;
    AU.sfx("uiopen");
    actionCooldown = 0.5;
    fade = 1;
    enterMap(to, px, py, { silent: false });
    if (cur.nodes) cur.nodes.forEach(function (n) { /* 리셋 */ });
    refreshBgm(true);
    saveNow({});
    presenceTick(true);
  }

  function refuelFire(f) {
    if (!hasItem("wood")) {
      showToast("장작(나무)이 없어요", "warn");
      AU.sfx("error");
      actionCooldown = 0.3;
      return;
    }
    consumeItem("wood", 1);
    f.fuel = Math.min(SURV.FIRE_FUEL_MAX, (f.fuel || 0) + SURV.FIRE_FUEL_PER_WOOD);
    showToast((f.fuel > 0 ? "모닥불에 장작을 넣었다" : "모닥불에 불을 붙였다") + " (나무 -1)", "good", 1600);
    AU.sfx("pickup");
    spawnParticles(f.x, f.y - 12, "#ffb25e", 8);
    actionCooldown = 0.35;
    markDirty();
  }

  function collectWater(c) {
    if (!hasItem("coconut_cup")) {
      showToast("코코넛 물통이 필요해요 (제작: 야자열매 2, 로프 1)", "warn");
      AU.sfx("error");
      actionCooldown = 0.35;
      return;
    }
    if ((c.water || 0) < 1) {
      showToast("아직 빗물이 모이지 않았어요 (비가 올 때 더 빨리 고여요)", "warn");
      AU.sfx("error");
      actionCooldown = 0.35;
      return;
    }
    c.water -= 1;
    addItem("clean_water", 1);
    showToast("맑은 물을 한 통 받았다 (가방에서 마시기)", "good", 1900);
    AU.sfx("drink");
    actionCooldown = 0.35;
    markDirty();
  }

  function restAtShelter(sh) {
    var h = S.player.time;
    if (h >= SURV.DAY_START_HOUR) { S.player.day++; }
    S.player.time = SURV.DAY_START_HOUR;
    S.player.hp = S.player.maxHp;
    S.player.warmth = 100;
    S.player.hunger = clamp(S.player.hunger - SURV.SHELTER_REST_HUNGER, 0, 100);
    S.player.thirst = clamp(S.player.thirst - SURV.SHELTER_REST_THIRST, 0, 100);
    showToast("오두막에서 푹 잤다 — 체력 회복! (자동 저장)", "good", 2600);
    AU.sfx("craft");
    spawnParticles(P.x, P.y - 20, "#ffe6a8", 14);
    actionCooldown = 0.6;
    saveNow({});
    refreshHudBars();
  }

  /* ============================================================== 제작 */
  function recipeState(rc) {
    var costChips = [];
    var afford = true;
    Object.keys(rc.cost).forEach(function (k) {
      var need = rc.cost[k], have = S.inv[k] || 0;
      if (have < need) afford = false;
      costChips.push({ id: k, need: need, have: have, ok: have >= need });
    });
    var reason = "";
    if (rc.ending === "A" && S.player.map !== "beach") reason = "표류 해변에서만 만들 수 있어요";
    if (rc.id === "beacon") {
      if (S.camp.beacon.built) reason = "이미 세웠어요";
      else if (S.player.map !== "summit") reason = "산 정상에서만";
      else if (!nearPad(64)) reason = "봉화대 터 곁에서만";
    }
    if (rc.id === "beacon_light") {
      if (S.camp.beacon.lit) reason = "이미 불이 붙었어요";
      else if (!S.camp.beacon.built) reason = "먼저 봉화대를 세워야 해요";
      else if (S.player.map !== "summit" || !nearPad(72)) reason = "봉화대 곁에서만";
    }
    return { ok: afford && !reason, afford: afford, reason: reason, chips: costChips };
  }

  function findPlaceTile() {
    var dv = dirVec(P.dir);
    var offs = [[dv.x, dv.y], [0, 0], [dv.y, -dv.x], [-dv.y, dv.x], [-dv.x, -dv.y]];
    var ptx = tileIdx(P.x), pty = tileIdx(P.y);
    for (var i = 0; i < offs.length; i++) {
      var tx = ptx + offs[i][0], ty = pty + offs[i][1];
      if (tx < 0 || ty < 0 || tx >= cur.w || ty >= cur.h) continue;
      if (WALK.indexOf(cur.def.rows[ty][tx]) < 0) continue;
      if (cur.blocked[ty][tx]) continue;
      // 적/다른 구조물과 겹치지 않게
      if (tx === ptx && ty === pty && i > 0) continue;
      var cx0 = tx * TILE + 16, cy0 = ty * TILE + 20;
      var occupied = allEnemies().some(function (e) { return dist(e.x, e.y, cx0, cy0) < 30; });
      if (occupied) continue;
      return { x: tx, y: ty, px: cx0, py: cy0 };
    }
    return null;
  }

  function craft(id) {
    var rc = RECIPE_MAP[id];
    if (!rc || mode !== "playing") return false;
    var st = recipeState(rc);
    if (!st.ok) {
      var msg = st.reason || "재료가 부족해요";
      showToast(msg, "warn");
      AU.sfx("error");
      return false;
    }
    var place = null;
    if (rc.place === "fire" || rc.place === "catcher" || rc.place === "shelter") {
      place = findPlaceTile();
      if (!place) {
        showToast("설치할 빈 자리가 없어요", "warn");
        AU.sfx("error");
        return false;
      }
    }
    Object.keys(rc.cost).forEach(function (k) { consumeItem(k, rc.cost[k]); });

    if (rc.give) {
      Object.keys(rc.give).forEach(function (k) { addItem(k, rc.give[k]); });
      showToast(rc.name + " 완성!", "good", 1800);
    } else if (rc.place === "fire") {
      S.camp.fires.push({ map: cur.id, x: place.px, y: place.py, fuel: SURV.FIRE_FUEL_START });
      cur.fires.push(S.camp.fires[S.camp.fires.length - 1]);
      cur.blocked[place.y][place.x] = true;
      showToast("모닥불을 설치했다 — 밤에는 불 곁에서 체온을 지키자", "good", 2400);
      spawnParticles(place.px, place.py - 10, "#ffb25e", 14);
    } else if (rc.place === "catcher") {
      S.camp.catchers.push({ map: cur.id, x: place.px, y: place.py, water: 0 });
      cur.catchers.push(S.camp.catchers[S.camp.catchers.length - 1]);
      cur.blocked[place.y][place.x] = true;
      showToast("빗물 받이를 설치했다", "good", 1900);
    } else if (rc.place === "shelter") {
      S.camp.shelters.push({ map: cur.id, x: place.px, y: place.py });
      cur.shelters.push(S.camp.shelters[S.camp.shelters.length - 1]);
      cur.blocked[place.y][place.x] = true;
      showToast("오두막을 지었다 — A로 휴식하면 체력 회복·자동 저장", "good", 2600);
    } else if (rc.place === "beacon") {
      S.camp.beacon = { built: true, lit: false };
      showToast("봉화대를 세웠다! 이제 '봉화대 점화'로 구조 신호를 보내자", "good", 3000);
      spawnParticles(cur.pad.px, cur.pad.py - 30, "#ffe08a", 22);
    } else if (rc.id === "beacon_light") {
      lightBeacon();
      S.progress.stats.crafted++;
      refreshSheet();
      return true;
    } else if (rc.ending === "A") {
      S.progress.stats.crafted++;
      markDirty();
      triggerEnding("A");
      return true;
    }

    S.progress.stats.crafted++;
    AU.sfx("craft");
    spawnParticles(P.x, P.y - 18, "#ffe08a", 8);
    markDirty();
    refreshSheet();
    updateHud(true);
    return true;
  }

  function lightBeacon() {
    if (!S.camp.beacon.built || S.camp.beacon.lit) return;
    S.camp.beacon.lit = true;
    triggerEnding("B");
  }

  function eatItem(id) {
    var it = ITEMS[id];
    if (!it || !it.eat || !hasItem(id)) return false;
    consumeItem(id, 1);
    var p = S.player;
    if (it.eat.hunger) p.hunger = clamp(p.hunger + it.eat.hunger, 0, 100);
    if (it.eat.thirst) p.thirst = clamp(p.thirst + it.eat.thirst, 0, 100);
    if (it.eat.hp) p.hp = clamp(p.hp + it.eat.hp, 0, p.maxHp);
    S.progress.stats.eaten++;
    var msg = it.name + (it.eat.thirst && !it.eat.hunger ? " 마시기" : " 먹기");
    var parts = [];
    if (it.eat.hunger) parts.push("허기+" + it.eat.hunger);
    if (it.eat.thirst) parts.push("갈증+" + it.eat.thirst);
    if (it.eat.hp) parts.push("HP" + (it.eat.hp > 0 ? "+" : "") + it.eat.hp);
    showToast(msg + " (" + parts.join(" ") + ")", "good", 1600);
    AU.sfx(it.eat.thirst && !it.eat.hunger ? "drink" : "eat");
    markDirty();
    refreshSheet();
    refreshHudBars();
    if (p.hp <= 0) faint();
    return true;
  }

  /* ============================================================== 기절 */
  function faint() {
    if (mode !== "playing") return;
    var p = S.player;
    S.progress.stats.fainted++;
    // 소지 자원 일부만 남기고 (도구·희귀 재료는 유지)
    Object.keys(S.inv).forEach(function (k) {
      var it = ITEMS[k];
      if (!it || it.kind === "tool" || it.kind === "rare") return;
      var left = Math.floor(S.inv[k] / 2);
      if (left > 0) S.inv[k] = left; else delete S.inv[k];
    });
    p.hp = SURV.FAINT_HP;
    p.hunger = Math.max(p.hunger, 40);
    p.thirst = Math.max(p.thirst, 40);
    p.warmth = Math.max(p.warmth, 75);
    var sp = MAPS.beach.spawn;
    fade = 1;
    enterMap("beach", sp.x * TILE + 16, sp.y * TILE + 20, { silent: true });
    showBanner("beach");
    showToast("기절했다… 해변 모닥불 앞에서 간신히 눈을 떴다 (자원 절반 소실)", "bad", 3400);
    AU.sfx("faint");
    shake = 10;
    refreshBgm(true);
    saveNow({});
  }

  /* ============================================================== 엔딩 */
  function triggerEnding(kind) {
    var e = ENDINGS[kind];
    if (!e) return;
    if (kind === "A") S.progress.endingA = true;
    if (kind === "B") S.progress.endingB = true;
    endingKind = kind;
    ended = true;
    mode = "ending";
    sheetOpen = false; el.sheetOverlay.classList.add("hidden");
    paused = false;
    el.endingTag.textContent = e.tag;
    el.endingTitle.textContent = e.title;
    el.endingText.textContent = e.text;
    el.endingStats.textContent = "";
    var st = S.progress.stats;
    var chips = [
      "Day " + S.player.day,
      "생존 " + Math.floor(S.progress.playTime / 60) + "분",
      "채집 " + st.gathered + "회",
      "제작 " + st.crafted + "회",
      "처치 " + st.kills,
      "보스 격파 " + st.bosses,
      "기절 " + st.fainted + "회"
    ];
    chips.forEach(function (t) {
      var sp = document.createElement("span");
      sp.textContent = t;
      el.endingStats.appendChild(sp);
    });
    el.endingScreen.classList.remove("hidden");
    endingT = 0;
    AU.sfx("ending");
    refreshBgm(true);
    saveNow({});
    resizeEnding();
  }

  function keepPlaying() {
    el.endingScreen.classList.add("hidden");
    mode = "playing";
    ended = false;
    refreshBgm(true);
    showToast("계속 생존하기 — 섬은 아직 끝나지 않았다", "good", 2200);
    updateHud(true);
    resize();
    markDirty();
  }

  function endingNewGame() {
    el.endingScreen.classList.add("hidden");
    ended = false;
    showModal("새 게임 시작", "지금 기록을 덮어쓰고 Day 1부터 새로 시작합니다.\n닉네임·음향 설정은 그대로 유지됩니다.", "시작하기", "취소", function () {
      doNewGame();
    }, function () {
      // 취소하면 엔딩 화면으로 복귀
      el.endingScreen.classList.remove("hidden");
      mode = "ending";
    });
  }

  /* ============================================================== 업데이트 */
  function update(dt) {
    var p = S.player;
    S.progress.playTime += dt;
    var hours = dt * 24 / SURV.DAY_SECONDS;

    // 시간 경과
    var prevTime = p.time;
    p.time += hours;
    if (p.time >= 24) {
      p.time -= 24;
      p.day++;
      showToast("Day " + p.day + " — 새로운 아침이 밝았다", "good", 2400);
      markDirty();
    }
    if (prevTime < SURV.BLACKOUT_START && p.time >= SURV.BLACKOUT_START) {
      showToast("밤이 찾아왔다 — 불 곁에서 체온을 지키자", "warn", 2400);
    }
    if (prevTime < SURV.DAWN_END && p.time >= SURV.DAWN_END && p.time < 12) {
      showToast("아침이 밝았다", "", 1500);
    }

    // 날씨
    var w = S.world.weather;
    w.timer -= dt;
    if (w.timer <= 0) {
      var nx = w.type, roll = Math.random();
      if (w.type === "clear") nx = roll < 0.08 ? "storm" : (roll < 0.30 ? "rain" : "clear");
      else if (w.type === "rain") nx = roll < 0.18 ? "storm" : (roll < 0.72 ? "rain" : "clear");
      else nx = roll < 0.4 ? "rain" : "clear";
      if (nx !== w.type) {
        if (nx === "storm") showToast("천둥번개가 치는 폭풍이 몰아친다!", "warn", 2400);
        else if (nx === "rain") showToast("비가 내리기 시작했다", "", 1800);
        else if (w.type !== "clear") showToast("날이 개었다", "", 1500);
      }
      w.type = nx;
      w.timer = 50 + Math.random() * 70;
      markDirty();
    }
    // 폭풍 번개
    if (w.type === "storm") {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningTimer = 4 + Math.random() * 6;
        flash = 1;
        AU.sfx("thunder");
      }
    } else {
      lightningTimer = 5 + Math.random() * 4;
    }
    if (flash > 0) flash = Math.max(0, flash - dt * 2.6);

    // 구조물 업데이트
    var anyFireOut = false;
    cur.fires.forEach(function (f) {
      if ((f.fuel || 0) > 0) {
        f.fuel = Math.max(0, f.fuel - dt);
        if (f.fuel <= 0 && !f._outToast) { f._outToast = true; anyFireOut = true; }
        if (f.fuel > 0) f._outToast = false;
      }
    });
    if (anyFireOut) showToast("모닥불이 꺼졌다 — 장작(나무)을 넣어 다시 피우자", "warn", 2400);
    var raining = (w.type === "rain" || w.type === "storm");
    cur.catchers.forEach(function (c) {
      var rate = raining ? SURV.CATCHER_RATE : SURV.CATCHER_RATE * 0.12;
      c.water = clamp((c.water || 0) + rate * dt, 0, SURV.CATCHER_MAX);
    });

    // 자원 리스폰
    var tn = nowSec();
    cur.nodes.forEach(function (n) {
      if (n.depletedUntil && tn >= n.depletedUntil) {
        n.depletedUntil = 0;
        n.usesLeft = RESOURCES[n.kind].uses || 1;
        if (n.blocked && cur.blocked[n.y] && !cur.blocked[n.y][n.x]) cur.blocked[n.y][n.x] = true;
      }
    });

    // 플레이어 이동
    var mvx = 0, mvy = 0;
    if (keys.left) mvx -= 1;
    if (keys.right) mvx += 1;
    if (keys.up) mvy -= 1;
    if (keys.down) mvy += 1;
    if (dpad.left) mvx -= 1;
    if (dpad.right) mvx += 1;
    if (dpad.up) mvy -= 1;
    if (dpad.down) mvy += 1;
    if (mvx && mvy) { mvx *= 0.7071; mvy *= 0.7071; }
    var moving = !!(mvx || mvy);
    P.moving = moving;
    if (moving) {
      var spd = 112;
      if (p.warmth < 25) spd *= 0.85;
      if (p.hunger <= 0 || p.thirst <= 0) spd *= 0.85;
      var nx = P.x + mvx * spd * dt;
      var ny = P.y + mvy * spd * dt;
      if (canStand(nx, P.y)) P.x = nx;
      if (canStand(P.x, ny)) P.y = ny;
      if (Math.abs(mvx) > Math.abs(mvy)) P.dir = mvx < 0 ? "left" : "right";
      else if (mvy) P.dir = mvy < 0 ? "up" : "down";
      P.walkAnim += dt * 9;
      p.steps = (p.steps || 0) + Math.floor(spd * dt / 8);
    } else {
      P.walkAnim = 0;
    }

    // 스탯 감쇠
    p.hunger = clamp(p.hunger - SURV.HUNGER_PER_HOUR * hours, 0, 100);
    p.thirst = clamp(p.thirst - SURV.THIRST_PER_HOUR * hours, 0, 100);
    var phase = phaseOf(p.time);
    var fireNear = nearFireRadius(P.x, P.y, SURV.FIRE_RADIUS);
    var wDelta = 0;
    if (fireNear) {
      wDelta = SURV.FIRE_WARMTH;
    } else if (phase === "night") {
      wDelta = SURV.NIGHT_WARMTH;
    } else if (phase === "sunset") {
      wDelta = SURV.DAWN_WARMTH;
    } else if (phase === "dawn") {
      wDelta = SURV.DAWN_WARMTH * 0.5;
    } else {
      wDelta = p.warmth < 100 ? SURV.DAY_WARMTH_REGEN : 0;
    }
    if (raining && !fireNear) wDelta += SURV.RAIN_WARMTH;
    if (wDelta < 0 && hasItem("wing_cloak")) wDelta *= 0.5;
    p.warmth = clamp(p.warmth + wDelta * hours, 0, 100);
    var dmg = 0;
    if (p.hunger <= 0) dmg += SURV.STARVE_HP_PER_HOUR * hours;
    if (p.thirst <= 0) dmg += SURV.DEHYDRATE_HP_PER_HOUR * hours;
    if (p.warmth <= 0) dmg += SURV.COLD_HP_PER_HOUR * hours;
    if (dmg > 0) p.hp = clamp(p.hp - dmg, 0, p.maxHp);
    if (p.hp <= 0) { faint(); return; }

    // 전투/행동 쿨다운
    if (actionCooldown > 0) actionCooldown -= dt;
    if (attackCooldown > 0) attackCooldown -= dt;
    if (P.atkAnim > 0) P.atkAnim -= dt;
    if (P.hurtFlash > 0) P.hurtFlash -= dt;
    if (P.invuln > 0) P.invuln -= dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 30);
    if (fade > 0) fade = Math.max(0, fade - dt * 2.6);

    // 적 AI
    updateEnemies(dt);

    // 카메라
    var tx = clamp(P.x - W / 2, 0, Math.max(0, cur.w * TILE - W));
    var ty = clamp(P.y - H / 2, 0, Math.max(0, cur.h * TILE - H));
    cam.x += (tx - cam.x) * Math.min(1, dt * 8);
    cam.y += (ty - cam.y) * Math.min(1, dt * 8);

    // 파티클/플로트
    for (var i = particles.length - 1; i >= 0; i--) {
      var pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 60 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (var j = floats.length - 1; j >= 0; j--) {
      var fl = floats[j];
      fl.y += (fl.vy || -24) * dt; fl.life -= dt;
      if (fl.life <= 0) floats.splice(j, 1);
    }

    // 오프라인/비 오는 날 빗줄기
    updateRain(dt, raining, w.type === "storm");

    // 자동 저장
    saveTimer += dt;
    if ((dirty && saveTimer > 3) || saveTimer > 12) {
      saveTimer = 0;
      if (S && (dirty || nowSec() - lastSaveAt > 11)) saveNow({});
    }

    // 접속자 하트비트
    presenceTick(false);

    // 사운드
    refreshBgm(false);
    var nearAnyFire = !!nearFireRadius(P.x, P.y, SURV.FIRE_RADIUS + 20);
    AU.ambient(dt, {
      waves: cur.id === "beach" || cur.id === "jungle",
      nearFire: nearAnyFire,
      rain: raining,
      storm: w.type === "storm"
    });
  }

  function updateEnemies(dt) {
    var list = allEnemies();
    var fs = litFires();
    var shownBoss = null, bestBossD = 1e9;
    list.forEach(function (e) {
      if (e.dead) return;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.cooldown > 0) e.cooldown -= dt;
      e.anim += dt;
      var d = dist(e.x, e.y, P.x, P.y);
      var dp = e.def;
      var fleeing = false;
      if (!e.boss) {
        for (var i = 0; i < fs.length; i++) {
          if (dist(e.x, e.y, fs[i].x, fs[i].y) < SURV.FIRE_AVOID) { fleeing = true; break; }
        }
      }
      var vx = 0, vy = 0, spd = dp.speed;

      if (fleeing) {
        // 가까운 불에서 도망
        var nf = fs[0], nd = 1e9;
        fs.forEach(function (f) { var dd = dist(e.x, e.y, f.x, f.y); if (dd < nd) { nd = dd; nf = f; } });
        var ax = e.x - nf.x, ay = e.y - nf.y, al = Math.sqrt(ax * ax + ay * ay) || 1;
        vx = ax / al * spd * 1.25; vy = ay / al * spd * 1.25;
        e.aggro = false;
      } else if (d < dp.aggro || e.aggro) {
        e.aggro = true;
        if (d > dp.reach * 0.82) {
          vx = (P.x - e.x) / (d || 1) * spd; vy = (P.y - e.y) / (d || 1) * spd;
        } else if (e.cooldown <= 0) {
          // 공격
          e.cooldown = dp.cooldown;
          enemyAttack(e);
        }
        if (d > dp.aggro * 1.9) e.aggro = false;
      } else {
        // 배회
        e.wanderT -= dt;
        if (e.wanderT <= 0) {
          e.wanderT = 1.4 + Math.random() * 2.4;
          if (Math.random() < 0.45) { e.wx = 0; e.wy = 0; }
          else {
            var ang = Math.random() * Math.PI * 2;
            e.wx = Math.cos(ang) * 0.5; e.wy = Math.sin(ang) * 0.5;
          }
        }
        // 집에서 너무 멀어지면 복귀
        var hd = dist(e.x, e.y, e.homeX, e.homeY);
        if (hd > 110) { e.wx = (e.homeX - e.x) / hd * 0.5; e.wy = (e.homeY - e.y) / hd * 0.5; }
        vx = e.wx * spd; vy = e.wy * spd;
      }
      if (vx || vy) {
        var nx = e.x + vx * dt, ny = e.y + vy * dt;
        if (enemyCanStand(e, nx, e.y)) e.x = nx;
        if (enemyCanStand(e, e.x, ny)) e.y = ny;
      }
      if (e.boss) {
        if (d < 260 || e.aggro) {
          if (d < bestBossD) { bestBossD = d; shownBoss = e; }
        }
      }
    });
    bossBarBoss = shownBoss;
  }

  function enemyAttack(e) {
    if (P.invuln > 0) return;
    if (dist(e.x, e.y, P.x, P.y) > e.def.reach + 14) return;
    var raw = irnd(e.def.atk[0], e.def.atk[1]);
    var final = Math.max(1, raw - armorVal());
    S.player.hp = clamp(S.player.hp - final, 0, S.player.maxHp);
    P.invuln = 0.55;
    P.hurtFlash = 0.3;
    shake = Math.min(9, 4 + final * 0.25);
    floats.push({ x: P.x + rnd(-5, 5), y: P.y - 30, text: "-" + final, color: "#ff9c9c", life: 0.8, vy: -30 });
    AU.sfx("hurt");
    var ang = Math.atan2(P.y - e.y, P.x - e.x);
    var kx = P.x + Math.cos(ang) * 14, ky = P.y + Math.sin(ang) * 14;
    if (canStand(kx, ky)) { P.x = kx; P.y = ky; }
    markDirty();
    if (S.player.hp <= 0) faint();
  }

  /* ============================================================== 비/폭풍 파티클 */
  function updateRain(dt, raining, storm) {
    var want = storm ? 130 : (raining ? 70 : 0);
    if (rainDrops.length > want) rainDrops.length = want;
    while (rainDrops.length < want) {
      rainDrops.push({ x: Math.random() * (W + 120), y: Math.random() * H, len: 8 + Math.random() * 10, spd: 340 + Math.random() * 200 });
    }
    if (want) {
      var slant = storm ? 0.55 : 0.32;
      rainDrops.forEach(function (r) {
        r.y += r.spd * dt; r.x -= r.spd * slant * dt;
        if (r.y > H + 10) { r.y = -10 - Math.random() * 30; r.x = Math.random() * (W + 140); }
        if (r.x < -20) r.x += W + 120;
      });
    }
  }

  function spawnParticles(x, y, color, n) {
    color = color || "#fff";
    for (var i = 0; i < n; i++) {
      particles.push({
        x: x + rnd(-8, 8), y: y + rnd(-8, 8),
        vx: rnd(-45, 45), vy: rnd(-70, -20), life: rnd(0.3, 0.7), color: color, size: 2 + Math.random() * 2
      });
    }
  }

  /* ============================================================== HUD */
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function weatherIcon() {
    var w = weatherType();
    if (w === "storm") return "⛈️";
    if (w === "rain") return "🌧️";
    var ph = phaseOf(currentHour());
    if (ph === "night") return "🌙";
    if (ph === "sunset") return "🌇";
    if (ph === "dawn") return "🌅";
    return "☀️";
  }
  function updateHud(force) {
    if (!S) return;
    var p = S.player;
    el.hudDay.textContent = "Day " + p.day;
    var hh = Math.floor(p.time), mm = Math.floor((p.time - hh) * 60);
    el.hudClock.textContent = pad2(hh) + ":" + pad2(mm);
    el.hudWeather.textContent = weatherIcon();
    el.hudZone.textContent = cur ? cur.def.name : "";
    refreshHudBars();
    updateOnlineHud();
  }
  function refreshHudBars() {
    if (!S) return;
    var p = S.player;
    var stats = [
      ["Hp", p.hp, p.maxHp, 100], ["Hunger", p.hunger, 100, 100],
      ["Thirst", p.thirst, 100, 100], ["Warmth", p.warmth, 100, 100]
    ];
    el.barHp.style.width = clamp(p.hp / p.maxHp * 100, 0, 100) + "%";
    el.numHp.textContent = Math.round(p.hp);
    el.barHunger.style.width = clamp(p.hunger, 0, 100) + "%";
    el.numHunger.textContent = Math.round(p.hunger);
    el.barThirst.style.width = clamp(p.thirst, 0, 100) + "%";
    el.numThirst.textContent = Math.round(p.thirst);
    el.barWarmth.style.width = clamp(p.warmth, 0, 100) + "%";
    el.numWarmth.textContent = Math.round(p.warmth);
    // low 상태 표시
    var statEls = document.querySelectorAll(".hud-stats .stat");
    if (statEls.length === 4) {
      statEls[0].classList.toggle("low", p.hp <= 25);
      statEls[1].classList.toggle("low", p.hunger <= 20);
      statEls[2].classList.toggle("low", p.thirst <= 20);
      statEls[3].classList.toggle("low", p.warmth <= 25);
    }
    // 보스 바
    if (bossBarBoss && !bossBarBoss.dead) {
      el.bossBar.classList.remove("hidden");
      el.bossName.textContent = bossBarBoss.def.name + " · " + bossBarBoss.def.epithet;
      el.bossHpNum.textContent = Math.max(0, Math.round(bossBarBoss.hp)) + "/" + bossBarBoss.maxHp;
      el.bossFill.style.width = clamp(bossBarBoss.hp / bossBarBoss.maxHp * 100, 0, 100) + "%";
    } else {
      el.bossBar.classList.add("hidden");
    }
  }
  function refreshPrompt() {
    if (mode !== "playing" || !cur) return;
    var c = findContext();
    var txt = c ? c.label : "둘러보기";
    if (txt !== lastPrompt) {
      lastPrompt = txt;
      el.aPrompt.textContent = txt;
    }
  }

  /* ============================================================== 렌더링 */
  function render() {
    if (!cur || !S) return;
    var p = S.player;
    var hour = p.time;
    var nf = nightFactorOf(hour);
    var w = weatherType();
    var wx = w === "clear" ? 0 : (w === "storm" ? 0.24 : 0.14);
    var darkness = clamp(nf * 0.66 + wx, 0, 0.84);

    cx2.setTransform(1, 0, 0, 1, 0, 0);
    cx2.clearRect(0, 0, W, H);
    cx2.fillStyle = "#0a1624";
    cx2.fillRect(0, 0, W, H);

    var shx = shake > 0 ? rnd(-shake, shake) * 0.5 : 0;
    var shy = shake > 0 ? rnd(-shake, shake) * 0.5 : 0;
    var camX = Math.round(cam.x + shx), camY = Math.round(cam.y + shy);

    cx2.save();
    cx2.translate(-camX, -camY);

    // 1) 지형
    cx2.drawImage(cur.terrain, 0, 0);

    // 2) 물 반짝임 (보이는 범위만)
    var t = nowSec();
    var tx0 = Math.max(0, Math.floor(camX / TILE)), tx1 = Math.min(cur.w - 1, Math.floor((camX + W) / TILE));
    var ty0 = Math.max(0, Math.floor(camY / TILE)), ty1 = Math.min(cur.h - 1, Math.floor((camY + H) / TILE));
    cx2.fillStyle = "rgba(255,255,255,0.35)";
    for (var ty = ty0; ty <= ty1; ty++) {
      for (var tx = tx0; tx <= tx1; tx++) {
        var ch = cur.def.rows[ty][tx];
        if (ch === "~" || ch === "w") {
          var ph = (t * 0.9 + tx * 0.7 + ty * 1.3);
          var sx = tx * TILE + 4 + (Math.sin(ph) * 0.5 + 0.5) * 20;
          var sy = ty * TILE + 8 + (Math.cos(ph * 0.8) * 0.5 + 0.5) * 16;
          if (Math.sin(ph * 1.7) > 0.3) cx2.fillRect(Math.round(sx), Math.round(sy), 6, 2);
        }
      }
    }

    // 3) 그리기 목록 (y 정렬)
    var list = [];

    // 비석/표지판/상자/구조물/자원
    cur.signs.forEach(function (s) {
      list.push({ y: s.py, draw: function () {
        SPR.draw(cx2, "sign", s.px, s.py + 4, { scale: 2 });
      } });
    });
    cur.chests.forEach(function (c) {
      list.push({ y: c.py, draw: function () {
        SPR.draw(cx2, S.world.chests[c.id] ? "chest_open" : "chest", c.px, c.py + 4, { scale: 2 });
      } });
    });
    cur.stones.forEach(function (st) {
      list.push({ y: st.py, draw: function () {
        SPR.draw(cx2, "tombstone", st.px, st.py + 4, { scale: 2 });
      } });
    });
    if (cur.pad) {
      list.push({ y: cur.pad.py, draw: function () {
        SPR.draw(cx2, "beaconPad", cur.pad.px, cur.pad.py + 2, { scale: 2 });
        if (S.camp.beacon.built) {
          SPR.draw(cx2, "beacon", cur.pad.px, cur.pad.py - 2, { scale: 2 });
        }
      } });
    }
    cur.nodes.forEach(function (n) {
      if (n.depletedUntil > nowSec()) return;
      var rd = RESOURCES[n.kind];
      list.push({ y: n.py, draw: function () {
        var bob = (n.kind === "fishspot") ? Math.sin(t * 2 + n.anim) * 1.5 : 0;
        SPR.draw(cx2, rd.sprite, n.px, n.py + 4 + bob, { scale: rd.scale || 2 });
      } });
    });
    cur.fires.forEach(function (f) {
      f._anim = t;
      list.push({ y: f.y, draw: function () {
        SPR.draw(cx2, "campfire", f.x, f.y + 4, { scale: 2 });
        if ((f.fuel || 0) > 0) drawFlame(f.x, f.y - 10, 1 + ((f.fuel || 0) > 30 ? 0 : 0.4), t, f);
      } });
    });
    cur.catchers.forEach(function (c) {
      list.push({ y: c.y, draw: function () {
        SPR.draw(cx2, "catcher", c.x, c.y + 4, { scale: 2 });
        if ((c.water || 0) > 0.2) {
          cx2.fillStyle = "rgba(110,210,255,0.8)";
          cx2.fillRect(c.x - 12, c.y - 14, 24, 4);
        }
      } });
    });
    cur.shelters.forEach(function (s) {
      list.push({ y: s.y, draw: function () {
        SPR.draw(cx2, "shelter", s.x, s.y + 4, { scale: 2 });
      } });
    });
    // 다른 접속자 (같은 구역)
    (presence.others || []).forEach(function (o) {
      if (!o || o.mapId !== cur.id || o.id === presence.myId) return;
      var ox = num(o.x, 0, cur.w * TILE, 0), oy = num(o.y, 0, cur.h * TILE, 0);
      if (Math.abs(ox - camX - W / 2) > W / 2 + 60 || Math.abs(oy - camY - H / 2) > H / 2 + 60) return;
      list.push({ y: oy, draw: function () {
        var spr = o.dir === "up" ? "player_up" : (o.dir === "left" || o.dir === "right" ? "player_side" : "player_down");
        SPR.draw(cx2, spr, ox, oy + 6, { scale: 2, flip: o.dir === "left", alpha: 0.95 });
        drawNameTag(ox, oy - 34, o.nickname || "표류자", "#bfe9ff", "#0d2233");
      } });
    });
    // 적/보스
    allEnemies().forEach(function (e) {
      var sc = e.def.scale || 2;
      list.push({ y: e.y, draw: function () {
        var bob = Math.sin(e.anim * (e.boss ? 3 : 5)) * (e.boss ? 2 : 1);
        var alpha = e.hitFlash > 0 ? 0.55 : 1;
        SPR.draw(cx2, e.def.sprite, e.x, e.y + 6 + bob, { scale: sc, alpha: alpha });
        if (e.boss) {
          // 보스 체력 미니바
          var bw = 44, bx = e.x - bw / 2, by = e.y - (e.def.sprite === "ruin_guardian" ? 66 : 44);
          cx2.fillStyle = "rgba(0,0,0,0.6)";
          cx2.fillRect(bx - 1, by - 1, bw + 2, 6);
          cx2.fillStyle = "#ff6a5a";
          cx2.fillRect(bx, by, Math.max(0, bw * e.hp / e.maxHp), 4);
        }
      } });
    });
    // 플레이어
    list.push({ y: P.y + 0.5, draw: function () { drawPlayer(t); } });

    list.sort(function (a, b) { return a.y - b.y; });
    for (var li = 0; li < list.length; li++) list[li].draw();

    // 상호작용 대상 하이라이트 링
    var cctx = findContext();
    if (cctx && (cctx.type === "resource" || cctx.type === "chest" || cctx.type === "sign")) {
      var tg = cctx.target;
      cx2.strokeStyle = "rgba(255,230,150,0.85)";
      cx2.lineWidth = 2;
      cx2.setLineDash([4, 4]);
      cx2.beginPath();
      cx2.ellipse(tg.px, tg.py + 4, 18, 8, 0, 0, Math.PI * 2);
      cx2.stroke();
      cx2.setLineDash([]);
    }

    // 파티클/플로팅 텍스트 (월드 좌표)
    particles.forEach(function (pt) {
      cx2.globalAlpha = clamp(pt.life * 2, 0, 1);
      cx2.fillStyle = pt.color;
      cx2.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    });
    cx2.globalAlpha = 1;
    floats.forEach(function (fl) {
      cx2.globalAlpha = clamp(fl.life * 2, 0, 1);
      cx2.font = "bold 12px Pretendard, sans-serif";
      cx2.textAlign = "center";
      cx2.lineWidth = 3;
      cx2.strokeStyle = "rgba(0,0,0,0.75)";
      cx2.strokeText(fl.text, Math.round(fl.x), Math.round(fl.y));
      cx2.fillStyle = fl.color || "#fff";
      cx2.fillText(fl.text, Math.round(fl.x), Math.round(fl.y));
    });
    cx2.globalAlpha = 1;

    cx2.restore();

    // 4) 노을/새벽 색조
    if (hour >= SURV.SUNSET_START && hour < SURV.BLACKOUT_START) {
      var amt = Math.sin(Math.PI * (hour - SURV.SUNSET_START) / (SURV.BLACKOUT_START - SURV.SUNSET_START));
      cx2.fillStyle = "rgba(255,110,45," + (0.24 * amt).toFixed(3) + ")";
      cx2.fillRect(0, 0, W, H);
    } else if (hour >= SURV.BLACKOUT_END && hour < SURV.DAWN_END) {
      var amt2 = 1 - (hour - SURV.BLACKOUT_END) / (SURV.DAWN_END - SURV.BLACKOUT_END);
      cx2.fillStyle = "rgba(255,150,120," + (0.14 * amt2).toFixed(3) + ")";
      cx2.fillRect(0, 0, W, H);
    }

    // 5) 어둠 + 빛 구멍 (밤 남색, 모닥불 광휘)
    if (darkness > 0.02) {
      lightCtx.setTransform(1, 0, 0, 1, 0, 0);
      lightCtx.globalCompositeOperation = "source-over";
      lightCtx.clearRect(0, 0, W, H);
      var dr = Math.round(8 + wx * 20), dg = Math.round(12 + wx * 16), db = Math.round(46 - wx * 10);
      lightCtx.fillStyle = "rgba(" + dr + "," + dg + "," + db + "," + darkness.toFixed(3) + ")";
      lightCtx.fillRect(0, 0, W, H);
      lightCtx.globalCompositeOperation = "destination-out";

      function punch(sx, sy, radius, strength) {
        var g = lightCtx.createRadialGradient(sx, sy, 0, sx, sy, radius);
        g.addColorStop(0, "rgba(0,0,0," + strength + ")");
        g.addColorStop(0.55, "rgba(0,0,0," + (strength * 0.55) + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        lightCtx.fillStyle = g;
        lightCtx.beginPath();
        lightCtx.arc(sx, sy, radius, 0, Math.PI * 2);
        lightCtx.fill();
      }
      // 플레이어 은은한 불빛
      punch(P.x - camX, P.y - camY - 10, 80, 0.5);
      // 모닥불
      cur.fires.forEach(function (f) {
        if ((f.fuel || 0) <= 0) return;
        var flick = 0.88 + Math.sin(t * 11 + f.x) * 0.08 + Math.sin(t * 17 + f.y) * 0.05;
        punch(f.x - camX, f.y - camY - 8, 118 * flick, 1);
      });
      // 봉화대 점화
      if (cur.id === "summit" && cur.pad && S.camp.beacon.built && S.camp.beacon.lit) {
        var fl = 0.9 + Math.sin(t * 13) * 0.08;
        punch(cur.pad.px - camX, cur.pad.py - camY - 46, 280 * fl, 1);
      }
      // 다른 접속자
      (presence.others || []).forEach(function (o) {
        if (!o || o.mapId !== cur.id || o.id === presence.myId) return;
        punch(num(o.x, 0, 9999, 0) - camX, num(o.y, 0, 9999, 0) - camY - 10, 62, 0.45);
      });
      cx2.drawImage(lightCv, 0, 0);

      // 모닥불 따뜻한 광휘 (가산)
      cx2.save();
      cx2.globalCompositeOperation = "lighter";
      cur.fires.forEach(function (f) {
        if ((f.fuel || 0) <= 0) return;
        var sx = f.x - camX, sy = f.y - camY - 8;
        var flick2 = 0.82 + Math.sin(t * 12 + f.x) * 0.1;
        var grd = cx2.createRadialGradient(sx, sy, 4, sx, sy, 74 * flick2);
        grd.addColorStop(0, "rgba(255,140,50,0.32)");
        grd.addColorStop(0.5, "rgba(255,105,35,0.14)");
        grd.addColorStop(1, "rgba(255,90,30,0)");
        cx2.fillStyle = grd;
        cx2.beginPath(); cx2.arc(sx, sy, 74 * flick2, 0, Math.PI * 2); cx2.fill();
      });
      cx2.restore();
    }

    // 6) 별빛 (밤)
    if (nf > 0.55) {
      var starA = (nf - 0.55) / 0.45;
      for (var si = 0; si < 42; si++) {
        var sx2 = (hash2(si, 7) * W) | 0;
        var sy2 = (hash2(si * 3, 11) * H * 0.72) | 0;
        var tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + hash2(si, 21) * 1.6) + si));
        cx2.fillStyle = "rgba(255,250,220," + (starA * tw * 0.9).toFixed(3) + ")";
        cx2.fillRect(sx2, sy2, hash2(si, 5) > 0.78 ? 2 : 1, hash2(si, 5) > 0.78 ? 2 : 1);
      }
    }

    // 7) 비/폭풍 빗줄기
    if (w !== "clear") {
      var slant2 = w === "storm" ? 0.55 : 0.32;
      cx2.strokeStyle = w === "storm" ? "rgba(190,215,255,0.55)" : "rgba(175,210,250,0.45)";
      cx2.lineWidth = 1;
      cx2.beginPath();
      rainDrops.forEach(function (r) {
        cx2.moveTo(r.x, r.y);
        cx2.lineTo(r.x + r.len * slant2, r.y + r.len);
      });
      cx2.stroke();
    }
    // 번개 섬광
    if (flash > 0) {
      cx2.fillStyle = "rgba(230,240,255," + (flash * 0.55).toFixed(3) + ")";
      cx2.fillRect(0, 0, W, H);
    }

    // 8) 월드 라벨 (어둠 위에서도 또렷하게): 재도전 배지 / 이정표 / 다른 사람 이름표
    cx2.save();
    cx2.translate(-camX, -camY);
    cur.stones.forEach(function (st) {
      drawPill(st.px, st.py - 33, "재도전", "#ffd24a", "#2a1a05", "#fff3c4");
      drawNameTag(st.px, st.py - 52, st.name + " 격파", "#ffe9c9", "rgba(20,12,6,0.78)");
    });
    cur.signs.forEach(function (s) {
      drawPill(s.px, s.py - 28, "→ " + s.label, "#d9f2ff", "#0c2436", "rgba(180,225,255,0.9)");
    });
    (presence.others || []).forEach(function (o) {
      if (!o || o.mapId !== cur.id || o.id === presence.myId) return;
      drawNameTag(num(o.x, 0, 9999, 0), num(o.y, 0, 9999, 0) - 40, o.nickname || "표류자", "#e8f7ff", "rgba(8,26,42,0.82)");
    });
    // 봉화대 "봉화대 터" 라벨
    if (cur.pad && !S.camp.beacon.built) {
      drawNameTag(cur.pad.px, cur.pad.py - 16, "봉화대 터", "#ffe9c9", "rgba(20,12,6,0.7)");
    }
    cx2.restore();

    // 9) 기절/구역 이동 페이드
    if (fade > 0) {
      cx2.fillStyle = "rgba(4,8,14," + clamp(fade, 0, 1).toFixed(3) + ")";
      cx2.fillRect(0, 0, W, H);
    }
    // 피격 붉은 테두리
    if (P.hurtFlash > 0) {
      cx2.fillStyle = "rgba(255,40,40," + (P.hurtFlash * 0.35).toFixed(3) + ")";
      cx2.fillRect(0, 0, W, H);
    }
  }

  function drawPlayer(t) {
    var spr = P.dir === "up" ? "player_up" : (P.dir === "left" || P.dir === "right" ? "player_side" : "player_down");
    var bob = P.moving ? Math.abs(Math.sin(P.walkAnim)) * -2 : 0;
    var alpha = P.invuln > 0 && Math.floor(t * 20) % 2 === 0 ? 0.45 : 1;
    // 그림자
    cx2.fillStyle = "rgba(0,0,0,0.25)";
    cx2.beginPath();
    cx2.ellipse(P.x, P.y + 3, 11, 4, 0, 0, Math.PI * 2);
    cx2.fill();
    SPR.draw(cx2, spr, P.x, P.y + 8 + bob, { scale: 2, flip: P.dir === "left", alpha: alpha });
    // 공격 스와이프
    if (P.atkAnim > 0) {
      var k = P.atkAnim / 0.2;
      var dv = dirVec(P.swingDir || P.dir);
      var ax = P.x + dv.x * 20, ay = P.y - 4 + dv.y * 20;
      cx2.strokeStyle = "rgba(255,245,200," + (k * 0.9).toFixed(3) + ")";
      cx2.lineWidth = 3;
      cx2.beginPath();
      cx2.arc(P.x, P.y - 8, 26, Math.atan2(dv.y, dv.x) - 0.8, Math.atan2(dv.y, dv.x) + 0.8);
      cx2.stroke();
      // 무기 선
      cx2.strokeStyle = "rgba(220,230,255,0.9)";
      cx2.lineWidth = 2;
      cx2.beginPath();
      cx2.moveTo(P.x + dv.x * 6, P.y - 8 + dv.y * 6);
      cx2.lineTo(ax, ay);
      cx2.stroke();
    }
  }

  function drawFlame(x, y, scale, t, f) {
    var lit = (f.fuel || 0) > 0;
    if (!lit) return;
    var h = (10 + Math.sin(t * 14 + x) * 2.4 + Math.sin(t * 21 + y) * 1.2) * scale;
    var w = 7 * scale;
    // 외곽 주황
    cx2.fillStyle = "#ff8a3c";
    cx2.beginPath();
    cx2.moveTo(x - w, y);
    cx2.quadraticCurveTo(x - w * 0.6, y - h * 0.5, x, y - h);
    cx2.quadraticCurveTo(x + w * 0.6, y - h * 0.5, x + w, y);
    cx2.closePath();
    cx2.fill();
    // 내곽 노랑
    cx2.fillStyle = "#ffd86b";
    cx2.beginPath();
    cx2.moveTo(x - w * 0.55, y);
    cx2.quadraticCurveTo(x - w * 0.2, y - h * 0.4, x, y - h * 0.72);
    cx2.quadraticCurveTo(x + w * 0.2, y - h * 0.4, x + w * 0.55, y);
    cx2.closePath();
    cx2.fill();
    // 불티
    if (Math.sin(t * 9 + x) > 0.7) {
      cx2.fillStyle = "#ffd27a";
      cx2.fillRect(Math.round(x + Math.sin(t * 5 + x) * 5), Math.round(y - h - 6), 2, 2);
    }
  }

  function drawNameTag(x, y, text, color, bg) {
    cx2.font = "bold 11px Pretendard, sans-serif";
    cx2.textAlign = "center";
    cx2.textBaseline = "middle";
    var tw = cx2.measureText(text).width;
    var w = tw + 12, h = 17;
    cx2.fillStyle = bg;
    roundRect(x - w / 2, y - h / 2, w, h, 8);
    cx2.fill();
    cx2.fillStyle = color;
    cx2.fillText(text, x, y + 0.5);
    cx2.textBaseline = "alphabetic";
  }

  function drawPill(x, y, text, fg, bg, border) {
    cx2.font = "bold 11px Pretendard, sans-serif";
    cx2.textAlign = "center";
    cx2.textBaseline = "middle";
    var tw = cx2.measureText(text).width;
    var w = tw + 16, h = 19;
    cx2.fillStyle = bg;
    roundRect(x - w / 2, y - h / 2, w, h, 9.5);
    cx2.fill();
    cx2.strokeStyle = border;
    cx2.lineWidth = 1.2;
    roundRect(x - w / 2, y - h / 2, w, h, 9.5);
    cx2.stroke();
    cx2.fillStyle = fg;
    cx2.fillText(text, x, y + 0.5);
    cx2.textBaseline = "alphabetic";
  }

  function roundRect(x, y, w, h, r) {
    cx2.beginPath();
    cx2.moveTo(x + r, y);
    cx2.arcTo(x + w, y, x + w, y + h, r);
    cx2.arcTo(x + w, y + h, x, y + h, r);
    cx2.arcTo(x, y + h, x, y, r);
    cx2.arcTo(x, y, x + w, y, r);
    cx2.closePath();
  }

  /* ============================================================== 미니맵 72px */
  var mmLast = 0;
  function drawMinimap() {
    if (!cur || !mmCtx) return;
    var sc = 72 / Math.max(cur.w, cur.h);
    mmCtx.clearRect(0, 0, 72, 72);
    mmCtx.fillStyle = "#081420";
    mmCtx.fillRect(0, 0, 72, 72);
    var ox = (72 - cur.w * sc) / 2, oy = (72 - cur.h * sc) / 2;
    for (var y = 0; y < cur.h; y++) {
      for (var x = 0; x < cur.w; x++) {
        var ch = cur.def.rows[y][x];
        var col = null;
        if (ch === "~" || ch === "w") col = "#1f587c";
        else if (WALK.indexOf(ch) >= 0) {
          if (ch === "r" || ch === "m" || ch === "p") col = "#c9bd96";
          else if (ch === "g") col = "#4f8f57";
          else if (ch === "s") col = "#dcc287";
          else if (ch === "b") col = "#9a6b3a";
          else col = "#5c6a7c";
        } else col = "#2b3448";
        mmCtx.fillStyle = col;
        mmCtx.fillRect(Math.floor(ox + x * sc), Math.floor(oy + y * sc), Math.ceil(sc), Math.ceil(sc));
      }
    }
    // 이정표(노랑), 상자(금색), 비석(하양), 보스(빨강), 구조물(주황/파랑)
    cur.signs.forEach(function (s) {
      mmCtx.fillStyle = "#ffe27a";
      mmCtx.fillRect(Math.floor(ox + s.x * sc), Math.floor(oy + s.y * sc), 3, 3);
    });
    cur.stones.forEach(function (st) {
      mmCtx.fillStyle = "#ffffff";
      mmCtx.fillRect(Math.floor(ox + st.x * sc) - 1, Math.floor(oy + st.y * sc) - 1, 4, 4);
    });
    cur.bosses.forEach(function (b) {
      if (b.dead) return;
      mmCtx.fillStyle = "#ff5b4a";
      mmCtx.fillRect(Math.floor(ox + (b.x / TILE) * sc) - 1, Math.floor(oy + (b.y / TILE) * sc) - 1, 4, 4);
    });
    cur.fires.forEach(function (f) {
      mmCtx.fillStyle = (f.fuel || 0) > 0 ? "#ff9a3c" : "#775533";
      mmCtx.fillRect(Math.floor(ox + (f.x / TILE) * sc), Math.floor(oy + (f.y / TILE) * sc), 3, 3);
    });
    if (cur.pad) {
      mmCtx.fillStyle = S.camp.beacon.lit ? "#ffd24a" : "#9fd8ff";
      mmCtx.fillRect(Math.floor(ox + cur.pad.x * sc) - 1, Math.floor(oy + cur.pad.y * sc) - 1, 4, 4);
    }
    // 다른 접속자 초록
    (presence.others || []).forEach(function (o) {
      if (!o || o.mapId !== cur.id || o.id === presence.myId) return;
      mmCtx.fillStyle = "#7cf0a0";
      mmCtx.fillRect(Math.floor(ox + (num(o.x, 0, 9999, 0) / TILE) * sc), Math.floor(oy + (num(o.y, 0, 9999, 0) / TILE) * sc), 3, 3);
    });
    // 플레이어 흰 점 (깜빡)
    var blink = Math.floor(nowSec() * 3) % 2 === 0;
    mmCtx.fillStyle = blink ? "#ffffff" : "#ffe27a";
    mmCtx.fillRect(Math.floor(ox + (P.x / TILE) * sc) - 1, Math.floor(oy + (P.y / TILE) * sc) - 1, 4, 4);
    mmCtx.strokeStyle = "rgba(255,255,255,0.5)";
    mmCtx.lineWidth = 1;
    mmCtx.strokeRect(Math.floor(ox + (cam.x / TILE) * sc), Math.floor(oy + (cam.y / TILE) * sc),
      Math.max(4, Math.round(W / TILE * sc)), Math.max(4, Math.round(H / TILE * sc)));
  }

  /* ============================================================== 타이틀 화면 렌더 */
  function renderTitle(ts) {
    var c = el.titleCanvas;
    if (!c) return;
    var g = c.getContext("2d");
    var w = c.width, h = c.height;
    if (!w || !h) return;
    var t = ts / 1000;
    g.imageSmoothingEnabled = false;
    // 하늘 (노을)
    var sky = g.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, "#12224a");
    sky.addColorStop(0.45, "#3d3f78");
    sky.addColorStop(0.78, "#c96a55");
    sky.addColorStop(1, "#f6b56a");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h * 0.62);
    // 별
    for (var i = 0; i < 26; i++) {
      var sx = (hash2(i, 3) * w) | 0, sy = (hash2(i, 9) * h * 0.34) | 0;
      var tw = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.2 + i));
      g.fillStyle = "rgba(255,250,220," + tw.toFixed(2) + ")";
      g.fillRect(sx, sy, 2, 2);
    }
    // 해
    var sunX = w * 0.68, sunY = h * 0.55 + Math.sin(t * 0.2) * 2;
    var grd = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 96);
    grd.addColorStop(0, "rgba(255,236,170,0.95)");
    grd.addColorStop(0.35, "rgba(255,190,110,0.65)");
    grd.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = grd;
    g.fillRect(sunX - 100, sunY - 100, 200, 200);
    g.fillStyle = "#ffe9b0";
    g.beginPath(); g.arc(sunX, sunY, 30, Math.PI, 0); g.fill();
    // 바다
    var seaY = h * 0.55;
    var sea = g.createLinearGradient(0, seaY, 0, h);
    sea.addColorStop(0, "#e59a5c");
    sea.addColorStop(0.16, "#2b6a8c");
    sea.addColorStop(0.55, "#144468");
    sea.addColorStop(1, "#081d33");
    g.fillStyle = sea;
    g.fillRect(0, seaY, w, h - seaY);
    // 물결 픽셀
    for (var row = 0; row < 22; row++) {
      var yy = seaY + 8 + row * ((h - seaY) / 22);
      var amp = 2 + row * 0.35;
      var off = Math.sin(t * (0.8 + row * 0.05) + row * 0.9) * amp;
      var alpha = 0.10 + (row < 5 ? 0.22 : 0);
      g.fillStyle = row < 4 ? "rgba(255,220,170," + alpha.toFixed(2) + ")" : "rgba(180,230,255," + alpha.toFixed(2) + ")";
      for (var k = -1; k < 5; k++) {
        var wx = ((k * w / 3.4) + off + row * 17) % (w + 80) - 40;
        g.fillRect(Math.round(wx), Math.round(yy), 26 + row * 2, 2);
      }
    }
    // 섬 실루엣
    var islY = seaY + 4;
    g.fillStyle = "#1b2f3a";
    g.beginPath();
    g.moveTo(w * 0.02, islY + 26);
    g.quadraticCurveTo(w * 0.20, islY - 42, w * 0.42, islY + 2);
    g.quadraticCurveTo(w * 0.52, islY + 20, w * 0.64, islY + 22);
    g.lineTo(w * 0.64, islY + 40);
    g.lineTo(w * 0.02, islY + 40);
    g.closePath();
    g.fill();
    g.fillStyle = "#24404c";
    g.beginPath();
    g.moveTo(w * 0.06, islY + 26);
    g.quadraticCurveTo(w * 0.22, islY - 30, w * 0.40, islY + 6);
    g.lineTo(w * 0.40, islY + 30);
    g.lineTo(w * 0.06, islY + 30);
    g.closePath();
    g.fill();
    // 섬 능선 하이라이트
    g.strokeStyle = "rgba(120,180,175,0.55)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.06, islY + 24);
    g.quadraticCurveTo(w * 0.22, islY - 30, w * 0.40, islY + 5);
    g.stroke();
    // 작은 바위 · 풀숲 실루엣
    g.fillStyle = "#152a34";
    g.fillRect(w * 0.10, islY + 14, 14, 8);
    g.fillRect(w * 0.14, islY + 10, 8, 6);
    g.fillRect(w * 0.44, islY + 14, 16, 7);
    g.fillRect(w * 0.47, islY + 10, 9, 5);
    // 작은 야자수 실루엣 (둘째)
    var px1 = w * 0.17, py1 = islY + 8;
    g.strokeStyle = "#101d26";
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(px1, py1 + 6); g.quadraticCurveTo(px1 - 4, py1 - 18, px1 + 2, py1 - 36); g.stroke();
    g.fillStyle = "#14382a";
    for (var l2 = 0; l2 < 4; l2++) {
      var a2 = -2.4 + l2 * 0.6 + Math.sin(t * 0.9 + l2 + 1) * 0.06;
      g.beginPath();
      g.moveTo(px1 + 2, py1 - 36);
      g.quadraticCurveTo(px1 + 2 + Math.cos(a2) * 20, py1 - 42 + Math.sin(a2) * 10, px1 + 2 + Math.cos(a2) * 30, py1 - 30 + Math.sin(a2) * 20);
      g.quadraticCurveTo(px1 + 2 + Math.cos(a2) * 12, py1 - 34 + Math.sin(a2) * 5, px1 + 2, py1 - 36);
      g.fill();
    }
    // 야자수 실루엣
    var px0 = w * 0.28, py0 = islY + 6;
    g.strokeStyle = "#101d26";
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(px0, py0 + 8); g.quadraticCurveTo(px0 - 8, py0 - 30, px0 + 4, py0 - 62); g.stroke();
    g.fillStyle = "#123326";
    for (var l = 0; l < 5; l++) {
      var ang = -2.5 + l * 0.55 + Math.sin(t * 0.9 + l) * 0.06;
      g.beginPath();
      g.moveTo(px0 + 4, py0 - 62);
      g.quadraticCurveTo(px0 + 4 + Math.cos(ang) * 34, py0 - 70 + Math.sin(ang) * 18, px0 + 4 + Math.cos(ang) * 52, py0 - 52 + Math.sin(ang) * 34);
      g.quadraticCurveTo(px0 + 4 + Math.cos(ang) * 22, py0 - 58 + Math.sin(ang) * 8, px0 + 4, py0 - 62);
      g.fill();
    }
    // 작은 모닥불 불빛
    var fx = w * 0.40, fy = islY + 22;
    var fg = g.createRadialGradient(fx, fy, 1, fx, fy, 30 + Math.sin(t * 9) * 4);
    fg.addColorStop(0, "rgba(255,190,90,0.9)");
    fg.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = fg;
    g.fillRect(fx - 40, fy - 40, 80, 80);
    g.fillStyle = "#ffd27a";
    g.fillRect(fx - 3, fy - 8 - (Math.sin(t * 12) + 1) * 2, 6, 10);
    // 떠다니는 뗏목 실루엣
    var raftX = w * 0.66 + Math.sin(t * 0.45) * 14;
    var raftY = seaY + 66 + Math.sin(t * 1.3) * 3;
    g.fillStyle = "#2a1e14";
    g.fillRect(raftX - 16, raftY, 32, 5);
    g.fillRect(raftX - 2, raftY - 20, 3, 20);
    g.beginPath();
    g.moveTo(raftX + 1, raftY - 20);
    g.lineTo(raftX + 16, raftY - 9);
    g.lineTo(raftX + 1, raftY - 8);
    g.closePath();
    g.fillStyle = "#e7d7b0";
    g.fill();
    // 아래쪽 그라데이션 (가독성)
    var foot = g.createLinearGradient(0, h * 0.35, 0, h);
    foot.addColorStop(0, "rgba(4,10,20,0)");
    foot.addColorStop(0.55, "rgba(4,10,20,0.35)");
    foot.addColorStop(1, "rgba(4,10,20,0.86)");
    g.fillStyle = foot;
    g.fillRect(0, 0, w, h);
  }

  /* ============================================================== 엔딩 화면 렌더 */
  function resizeEnding() {
    var c = el.endingCanvas;
    if (!c) return;
    var r = c.parentElement.getBoundingClientRect();
    c.width = Math.max(200, Math.floor(r.width));
    c.height = Math.max(200, Math.floor(r.height));
  }
  function renderEnding(ts) {
    var c = el.endingCanvas;
    if (!c) return;
    var g = c.getContext("2d");
    var w = c.width, h = c.height;
    if (!w || !h) return;
    var t = ts / 1000;
    g.imageSmoothingEnabled = false;
    var kind = endingKind || "A";
    var artC = (c.getBoundingClientRect().height || h);
    var artTop = c.parentElement.querySelector(".ending-art-space");
    var horizon = h * 0.42;
    if (artTop && artTop.getBoundingClientRect) {
      var cr = c.getBoundingClientRect(), ar = artTop.getBoundingClientRect();
      if (cr.height > 0) horizon = clamp(((ar.top - cr.top) + ar.height * 0.72) / cr.height, 0.2, 0.7) * h;
    }
    // 새벽 하늘
    var top = kind === "B" ? "#1c2a55" : "#20305e";
    var mid = kind === "B" ? "#b85a48" : "#c46a52";
    var low = kind === "B" ? "#ffcf8a" : "#ffd594";
    var sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, top);
    sky.addColorStop(0.62, mid);
    sky.addColorStop(1, low);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, horizon);
    // 별 (위쪽)
    for (var i = 0; i < 18; i++) {
      var stx = (hash2(i, 4) * w) | 0, sty = (hash2(i, 13) * horizon * 0.5) | 0;
      var stw = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.1 + i));
      g.fillStyle = "rgba(255,250,220," + stw.toFixed(2) + ")";
      g.fillRect(stx, sty, 2, 2);
    }
    // 해가 떠오름
    var rise = 0.5 + 0.5 * Math.sin(t * 0.35);
    var sunX = w * 0.5, sunY = horizon - 8 - rise * 12;
    var grd = g.createRadialGradient(sunX, sunY, 6, sunX, sunY, 140);
    grd.addColorStop(0, "rgba(255,240,180,0.95)");
    grd.addColorStop(0.4, "rgba(255,190,110,0.6)");
    grd.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = grd;
    g.fillRect(sunX - 150, sunY - 150, 300, 300);
    g.fillStyle = "#fff0c0";
    g.beginPath(); g.arc(sunX, sunY, 34, 0, Math.PI * 2); g.fill();
    // 바다
    var sea = g.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, "#eeae70");
    sea.addColorStop(0.14, "#4090b0");
    sea.addColorStop(0.5, "#1c6288");
    sea.addColorStop(1, "#071a2e");
    g.fillStyle = sea;
    g.fillRect(0, horizon, w, h - horizon);
    // 반짝이는 물길
    for (var row = 0; row < 26; row++) {
      var yy = horizon + 6 + row * ((h - horizon) / 26);
      var off = Math.sin(t * (0.7 + row * 0.04) + row) * (2 + row * 0.3);
      g.fillStyle = row < 8 ? "rgba(255,232,180,0.26)" : "rgba(180,235,255,0.12)";
      for (var k = -1; k < 5; k++) {
        var wx = ((k * w / 3.2) + off + row * 13) % (w + 70) - 35;
        g.fillRect(Math.round(wx), Math.round(yy), 22 + row * 2, 2);
      }
    }
    if (kind === "A") {
      // 뗏목이 파도 위로
      var ry = horizon + 46 + Math.sin(t * 1.5) * 4;
      var rx = w * 0.5 + Math.sin(t * 0.4) * 10;
      var sp = SPR.get("raft");
      if (sp) {
        var sc = 3;
        g.fillStyle = "rgba(4,16,30,0.35)";
        g.beginPath(); g.ellipse(rx, ry + 4, 44, 9, 0, 0, Math.PI * 2); g.fill();
        g.drawImage(sp.canvas, Math.round(rx - sp.w * sc / 2), Math.round(ry - sp.h * sc), sp.w * sc, sp.h * sc);
      }
    } else {
      // 산 정상 + 봉화
      var baseY = horizon + 34;
      var peakY = horizon - 112;
      g.fillStyle = "#162434";
      g.beginPath();
      g.moveTo(w * 0.06, baseY);
      g.lineTo(w * 0.5, peakY);
      g.lineTo(w * 0.94, baseY);
      g.closePath();
      g.fill();
      g.fillStyle = "#243a50";
      g.beginPath();
      g.moveTo(w * 0.16, baseY);
      g.lineTo(w * 0.5, peakY + 22);
      g.lineTo(w * 0.82, baseY);
      g.closePath();
      g.fill();
      // 봉화 탑 + 불꽃
      var bx = w * 0.5, by = peakY + 4;
      g.fillStyle = "#3a4a5c";
      g.fillRect(bx - 8, by - 12, 16, 16);
      g.fillStyle = "#5a6a7c";
      g.fillRect(bx - 5, by - 18, 10, 6);
      var glow = g.createRadialGradient(bx, by - 26, 2, bx, by - 26, 74 + Math.sin(t * 8) * 6);
      glow.addColorStop(0, "rgba(255,205,110,0.95)");
      glow.addColorStop(1, "rgba(255,120,40,0)");
      g.fillStyle = glow;
      g.fillRect(bx - 90, by - 110, 180, 180);
      g.fillStyle = "#ffb347";
      g.beginPath();
      g.moveTo(bx - 11, by - 16);
      g.quadraticCurveTo(bx - 7, by - 34, bx, by - 48 - Math.sin(t * 12) * 5);
      g.quadraticCurveTo(bx + 7, by - 34, bx + 11, by - 16);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffe08a";
      g.beginPath();
      g.moveTo(bx - 5, by - 16);
      g.quadraticCurveTo(bx - 3, by - 28, bx, by - 36);
      g.quadraticCurveTo(bx + 3, by - 28, bx + 5, by - 16);
      g.closePath();
      g.fill();
      // 연기 픽셀 (하늘로)
      for (var sm = 0; sm < 10; sm++) {
        var life = ((t * 0.32 + sm * 0.13) % 1);
        var sx2 = bx + Math.sin(life * 7 + sm) * 22 + life * 46 - 23;
        var sy2 = by - 48 - life * 96;
        g.fillStyle = "rgba(232,228,220," + ((1 - life) * 0.55).toFixed(2) + ")";
        var ss = 5 + Math.floor(life * 12);
        g.fillRect(Math.round(sx2), Math.round(sy2), ss, ss);
      }
    }
    // 하단 그라데이션
    var foot = g.createLinearGradient(0, horizon, 0, h);
    foot.addColorStop(0, "rgba(5,11,20,0)");
    foot.addColorStop(0.5, "rgba(5,11,20,0.12)");
    foot.addColorStop(1, "rgba(5,11,20,0.78)");
    g.fillStyle = foot;
    g.fillRect(0, horizon, w, h - horizon);
  }

  /* ============================================================== 시트(제작/가방) */
  function openSheet(tab) {
    if (mode !== "playing") return;
    sheetOpen = true;
    sheetTab = tab || "craft";
    el.sheetOverlay.classList.remove("hidden");
    refreshPaused();
    refreshSheet();
    el.sheetBody.scrollTop = 0;
    AU.sfx("uiopen");
  }
  function closeSheet() {
    sheetOpen = false;
    el.sheetOverlay.classList.add("hidden");
    refreshPaused();
  }
  function switchTab(tab) {
    sheetTab = tab;
    document.querySelectorAll(".sheet-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === tab);
    });
    refreshSheet();
    el.sheetBody.scrollTop = 0;
  }

  function refreshSheet() {
    if (!sheetOpen || !S) return;
    document.querySelectorAll(".sheet-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === sheetTab);
    });
    var body = el.sheetBody;
    body.textContent = "";
    if (sheetTab === "craft") {
      el.sheetHint.textContent = "재료를 모아 A 버튼으로 채집하고, 여기서 제작·건설하세요. 모닥불·오두막은 앞에 설치됩니다.";
      renderCraftTab(body);
    } else {
      el.sheetHint.textContent = "가방 — 음식은 눌러서 바로 먹고, 도구는 있기만 하면 효과가 적용됩니다.";
      renderBagTab(body);
    }
  }

  function chipHtml(ch) {
    var it = ITEMS[ch.id];
    return '<span class="chip ' + (ch.ok ? "ok" : "lack") + '">' + it.icon + " " + it.name + " " + ch.have + "/" + ch.need + "</span>";
  }

  function renderCraftTab(body) {
    var groups = [
      ["ending", "탈출 · 구조 신호"],
      ["build", "건설 (필드 설치)"],
      ["food", "음식"],
      ["tool", "도구 · 무기"]
    ];
    groups.forEach(function (g) {
      var recs = RECIPES.filter(function (r) { return r.group === g[0]; });
      if (!recs.length) return;
      var gt = document.createElement("div");
      gt.className = "group-title";
      gt.textContent = g[1];
      body.appendChild(gt);
      recs.forEach(function (rc) {
        var st = recipeState(rc);
        var card = document.createElement("div");
        card.className = "r-card" + (st.ok ? "" : " locked");
        card.setAttribute("data-recipe-card", rc.id);
        var own = "";
        if (rc.give && rc.give[rc.id] && ITEMS[rc.id].kind === "tool" && hasItem(rc.id)) {
          own = '<span class="r-own">보유</span>';
        }
        var desc = rc.desc + (st.reason ? " · " + st.reason : "");
        var btnLabel = rc.group === "ending" ? (rc.id === "raft" ? "탈출!" : "점화!") : (rc.place ? "건설" : "제작");
        card.innerHTML =
          '<div class="r-icon">' + rc.icon + "</div>" +
          '<div class="r-info"><div class="r-name">' + rc.name + own + "</div>" +
          '<div class="r-desc">' + desc + "</div>" +
          '<div class="r-cost">' + st.chips.map(chipHtml).join("") + "</div></div>" +
          '<button class="r-btn" type="button" data-recipe="' + rc.id + '"' + (st.ok ? "" : " disabled") + ">" + btnLabel + "</button>";
        body.appendChild(card);
      });
    });
  }

  function renderBagTab(body) {
    var any = false;
    var groups = [
      ["food", "음식 · 물"],
      ["mat", "재료"],
      ["tool", "도구 · 장비"],
      ["rare", "희귀 재료"]
    ];
    groups.forEach(function (g) {
      var ids = ITEM_ORDER.filter(function (id) { return ITEMS[id].kind === g[0] && hasItem(id); });
      if (!ids.length) return;
      any = true;
      var gt = document.createElement("div");
      gt.className = "group-title";
      gt.textContent = g[1];
      body.appendChild(gt);
      ids.forEach(function (id) {
        var it = ITEMS[id];
        var card = document.createElement("div");
        card.className = "r-card";
        var btn = "";
        if (it.kind === "food") {
          var lbl = (it.eat.thirst && !it.eat.hunger) ? "마시기" : "먹기";
          btn = '<button class="r-btn eat" type="button" data-eat="' + id + '">' + lbl + "</button>";
        }
        card.innerHTML =
          '<div class="r-icon">' + it.icon + "</div>" +
          '<div class="r-info"><div class="r-name">' + it.name + ' <span class="r-own">x' + S.inv[id] + "</span></div>" +
          '<div class="r-desc">' + it.desc + "</div></div>" + (btn || "<span></span>");
        body.appendChild(card);
      });
    });
    if (!any) {
      var e = document.createElement("div");
      e.className = "bag-empty";
      e.textContent = "가방이 비어 있어요. A 버튼으로 나무·돌·열매를 모아 보세요!";
      body.appendChild(e);
    }
  }

  /* ============================================================== 입력 */
  function bindUi() {
    // 타이틀
    el.btnNewGame.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); newGameFlow(); });
    el.btnContinue.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); continueFlow(); });
    el.btnTitleSound.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); openSound(); });
    el.btnTitleSave.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); openSave(); });

    // HUD
    el.btnSound.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); openSound(); });
    el.btnSaveHud.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); openSave(); });

    // 저장 관리 패널 (1인 로컬 저장 · JSON 백업/복원)
    el.btnSaveClose.addEventListener("click", function () { AU.sfx("click"); closeSave(); });
    el.saveOverlay.addEventListener("click", function (ev) { if (ev.target === el.saveOverlay) closeSave(); });
    el.btnSaveNow.addEventListener("click", function () { AU.sfx("click"); manualSaveFlow(); });
    el.btnExport.addEventListener("click", function () { AU.sfx("click"); exportSaveJson(); });
    el.btnImport.addEventListener("click", function () { AU.sfx("click"); el.importFile.click(); });
    el.importFile.addEventListener("change", function () {
      var f = el.importFile.files && el.importFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        importSaveFlow(String(reader.result || ""), "불러온 파일");
        el.importFile.value = "";
      };
      reader.onerror = function () {
        showToast("파일을 읽지 못했어요", "bad", 2400);
        el.importFile.value = "";
      };
      reader.readAsText(f);
    });
    el.btnRestoreBackup.addEventListener("click", function () { AU.sfx("click"); restoreBackupFlow(); });
    el.btnResetSave.addEventListener("click", function () { AU.sfx("click"); resetSaveFlow(); });
    el.btnOnline.addEventListener("click", function () { AU.sfx("click"); openOnline(); });
    el.btnCraft.addEventListener("click", function () { AU.unlock(); AU.sfx("click"); openSheet("craft"); });

    // A 버튼
    el.btnA.addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      AU.unlock();
      el.btnA.classList.add("pressed");
      onA();
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (evn) {
      el.btnA.addEventListener(evn, function () { el.btnA.classList.remove("pressed"); });
    });
    el.btnA.addEventListener("click", function (ev) { ev.preventDefault(); });

    // 방향 버튼 (터치/포인터)
    document.querySelectorAll(".dpad-btn[data-dir]").forEach(function (b) {
      var dir = b.getAttribute("data-dir");
      function press(ev) {
        ev.preventDefault();
        AU.unlock();
        dpad[dir] = true;
        b.classList.add("pressed");
        try { b.setPointerCapture && b.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      function release(ev) {
        dpad[dir] = false;
        b.classList.remove("pressed");
      }
      b.addEventListener("pointerdown", press);
      b.addEventListener("pointerup", release);
      b.addEventListener("pointercancel", release);
      b.addEventListener("pointerleave", release);
      b.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    });

    // 시트
    document.querySelectorAll(".sheet-tab").forEach(function (b) {
      b.addEventListener("click", function () { switchTab(b.getAttribute("data-tab")); AU.sfx("click"); });
    });
    el.btnSheetClose.addEventListener("click", function () { AU.sfx("click"); closeSheet(); });
    el.sheetOverlay.addEventListener("click", function (ev) { if (ev.target === el.sheetOverlay) closeSheet(); });
    el.sheetBody.addEventListener("click", function (ev) {
      var t = ev.target.closest ? ev.target.closest("[data-recipe],[data-eat]") : null;
      if (!t) return;
      if (t.hasAttribute("data-recipe")) {
        var id = t.getAttribute("data-recipe");
        if (t.disabled) return;
        craft(id);
      } else if (t.hasAttribute("data-eat")) {
        eatItem(t.getAttribute("data-eat"));
      }
    });

    // 모달
    el.modalOk.addEventListener("click", function () { AU.sfx("click"); closeModal(true); });
    el.modalCancel.addEventListener("click", function () { AU.sfx("click"); closeModal(false); });

    // 엔딩
    el.btnKeepPlaying.addEventListener("click", function () { AU.sfx("click"); keepPlaying(); });
    el.btnEndingNew.addEventListener("click", function () { AU.sfx("click"); endingNewGame(); });

    // 음향 패널
    el.btnSoundClose.addEventListener("click", function () { AU.sfx("click"); closeSound(); });
    el.soundOverlay.addEventListener("click", function (ev) { if (ev.target === el.soundOverlay) closeSound(); });
    el.volBgm.addEventListener("input", function () {
      var v = clamp(Number(el.volBgm.value) / 100, 0, 1);
      if (S) S.audio.bgm = v; prefs.audio.bgm = v;
      el.volBgmNum.textContent = Math.round(v * 100);
      applyAudio(); markDirty();
    });
    el.volSfx.addEventListener("input", function () {
      var v = clamp(Number(el.volSfx.value) / 100, 0, 1);
      if (S) S.audio.sfx = v; prefs.audio.sfx = v;
      el.volSfxNum.textContent = Math.round(v * 100);
      applyAudio(); markDirty();
    });
    el.chkMute.addEventListener("change", function () {
      var m = !!el.chkMute.checked;
      if (S) { S.audio.muted = m; S.sound = !m; }
      prefs.audio.muted = m;
      applyAudio(); markDirty();
      AU.sfx("click");
      refreshBgm(true);
    });

    // 접속자
    el.btnOnlineClose.addEventListener("click", function () { AU.sfx("click"); closeOnline(); });
    el.onlineOverlay.addEventListener("click", function (ev) { if (ev.target === el.onlineOverlay) closeOnline(); });

    // 키보드
    document.addEventListener("keydown", function (ev) {
      AU.unlock();
      var k = ev.key;
      if (k === "ArrowUp" || k === "w" || k === "W") { keys.up = true; ev.preventDefault(); }
      else if (k === "ArrowDown" || k === "s" || k === "S") { keys.down = true; ev.preventDefault(); }
      else if (k === "ArrowLeft" || k === "a" || k === "A") { keys.left = true; ev.preventDefault(); }
      else if (k === "ArrowRight" || k === "d" || k === "D") { keys.right = true; ev.preventDefault(); }
      else if (k === " " || k === "Enter" || k === "z" || k === "Z") {
        if (mode === "playing" && !modalOpen && !soundOpen && !onlineOpen && !sheetOpen && !saveOpen) { onA(); ev.preventDefault(); }
      } else if (k === "Escape") {
        if (sheetOpen) closeSheet();
        else if (soundOpen) closeSound();
        else if (onlineOpen) closeOnline();
        else if (saveOpen) closeSave();
        else if (modalOpen) closeModal(false);
      }
    });
    document.addEventListener("keyup", function (ev) {
      var k = ev.key;
      if (k === "ArrowUp" || k === "w" || k === "W") keys.up = false;
      else if (k === "ArrowDown" || k === "s" || k === "S") keys.down = false;
      else if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = false;
      else if (k === "ArrowRight" || k === "d" || k === "D") keys.right = false;
    });

    // 첫 제스처에서 오디오 잠금 해제
    document.addEventListener("pointerdown", function () { AU.unlock(); }, { passive: true });

    // 탭 전환/숨김 시 자동 저장
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        if (mode === "playing" && S && (API.mode === "server" || API.mode === "local")) saveNow({ keepalive: true });
      } else if (mode === "playing" && S) {
        presence.lastPost = -999;
        presenceTick(true);
      }
    });
    window.addEventListener("pagehide", function () {
      if (mode === "playing" && S && (API.mode === "server" || API.mode === "local")) saveNow({ keepalive: true });
    });
    window.addEventListener("resize", function () {
      resize();
      if (mode === "ending") resizeEnding();
      if (mode === "title") resizeTitle();
    });
    window.addEventListener("contextmenu", function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest("#controls")) ev.preventDefault();
    });
  }

  /* ============================================================== 메인 루프 */
  var lastTs = 0, mmTimer = 0, hudTimer = 0, promptTimer = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (mode === "title") {
      renderTitle(ts);
      return;
    }
    if (mode === "ending") {
      renderEnding(ts);
      return;
    }
    if (mode === "playing" && S && cur) {
      if (!paused) update(dt);
      else if (fade > 0) fade = Math.max(0, fade - dt * 2.6);
      render();
      hudTimer += dt;
      if (hudTimer > 0.12) { hudTimer = 0; updateHud(); }
      promptTimer += dt;
      if (promptTimer > 0.08) { promptTimer = 0; refreshPrompt(); }
      mmTimer += dt;
      if (mmTimer > 0.2) { mmTimer = 0; drawMinimap(); }
      if (soundOpen) syncSoundUI();
    }
  }

  /* ============================================================== 디버그/테스트 훅 */
  window.ISLAND = {
    get state() { return S; },
    api: API,
    save: function () { return { mode: API.mode, storageOk: API.storageOk, storageError: API.storageError, lastSavedAt: API.lastSavedAt, lastSaveOk: API.lastSaveOk, recovered: API.recovered, corrupted: API.corrupted, meta: API.getMeta() }; },
    runtime: function () { return { mode: mode, apiMode: API.mode, role: API.role, mapId: cur ? cur.id : null, px: P.x, py: P.y, dir: P.dir, paused: paused, sheetOpen: sheetOpen, online: presence.online, others: presence.others, bossBar: bossBarBoss ? bossBarBoss.id : null }; },
    context: function () { var c = findContext(); return c ? { type: c.type, label: c.label } : null; },
    enemies: function () { return cur ? allEnemies().map(function (e) { return { id: e.id, kind: e.kind, boss: !!e.boss, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp, dead: e.dead, aggro: e.aggro }; }) : []; },
    stones: function () { return cur ? cur.stones.map(function (s) { return { id: s.id, x: s.x, y: s.y, px: s.px, py: s.py, name: s.name }; }) : []; },
    debug: {
      startNewGame: function () { doNewGame(); },
      continueGame: function () { doContinue(); },
      teleport: function (mapId, tx, ty) {
        if (!MAPS[mapId]) return false;
        var px = tx * TILE + 16, py = ty * TILE + 20;
        enterMap(mapId, px, py, { silent: false });
        cam.x = clamp(P.x - W / 2, 0, Math.max(0, cur.w * TILE - W));
        cam.y = clamp(P.y - H / 2, 0, Math.max(0, cur.h * TILE - H));
        presenceTick(true);
        return true;
      },
      movePx: function (dx, dy) { if (canStand(P.x + dx, P.y + dy)) { P.x += dx; P.y += dy; } },
      setTime: function (day, hour) { S.player.day = day; S.player.time = hour; refreshBgm(true); updateHud(true); },
      setWeather: function (type, timer) { S.world.weather = { type: type, timer: timer == null ? 60 : timer }; },
      advanceTime: function (hours) { S.player.time += hours; while (S.player.time >= 24) { S.player.time -= 24; S.player.day++; } updateHud(true); },
      give: function (id, n) { addItem(id, n || 1); markDirty(); if (sheetOpen) refreshSheet(); updateHud(true); },
      setStat: function (k, v) { if (S.player[k] != null) S.player[k] = v; updateHud(true); },
      craft: function (id) { return craft(id); },
      interact: function () { onA(); },
      eat: function (id) { return eatItem(id); },
      hurtBoss: function (id, n) {
        if (!cur) return false;
        var b = cur.bosses.filter(function (x) { return x.id === id && !x.dead; })[0];
        if (!b) return false;
        damageEnemy(b, n || 10);
        return true;
      },
      openSheet: function (tab) { openSheet(tab || "craft"); },
      closeSheet: function () { closeSheet(); },
      saveNow: function () { return saveNow({}); },
      tick: function (dt) { if (mode === "playing" && S && cur) { update(dt || 0.016); render(); } },
      spawnPointOf: function (mapId) { var m = MAPS[mapId]; return m ? { x: m.spawn.x, y: m.spawn.y } : null; },
      screenOf: function (wx, wy) { return { x: wx - cam.x, y: wy - cam.y, W: W, H: H }; },
      cam: function () { return { x: cam.x, y: cam.y, W: W, H: H }; },
      nearestNode: function (kind) {
        if (!cur) return null;
        var best = null, bd = 1e9;
        cur.nodes.forEach(function (n) { if (kind && n.kind !== kind) return; var d = dist(P.x, P.y, n.px, n.py); if (d < bd && n.depletedUntil <= nowSec()) { bd = d; best = n; } });
        return best ? { id: best.id, kind: best.kind, x: best.x, y: best.y } : null;
      },
      mapInfo: function () {
        if (!cur) return null;
        return { id: cur.id, w: cur.w, h: cur.h, nodes: cur.nodes.length, enemies: cur.enemies.length, bosses: cur.bosses.length, stones: cur.stones.length, fires: cur.fires.length, catchers: cur.catchers.length, shelters: cur.shelters.length, pad: cur.pad };
      },
      stoneList: function () { return cur ? cur.stones.map(function (s) { return { id: s.id, x: s.x, y: s.y }; }) : []; },
      clearEnemies: function () { if (cur) cur.enemies.forEach(function (e) { e.dead = true; e.aggro = false; }); return true; },
      fireList: function () { return cur ? cur.fires.map(function (f) { return { map: f.map, x: f.x, y: f.y, fuel: f.fuel }; }) : []; }
    }
  };

  /* ============================================================== 부트 */
  function start() {
    initDom();
    bindUi();
    API.onStatusChange = function (ok, ts, meta, err) {
      updateSaveBadge(ok, ts, err);
      if (saveOpen) refreshSavePanel();
    };
    resize();
    resizeTitle();
    syncSoundUI();
    window.addEventListener("resize", function () { resizeTitle(); resizeEnding(); });
    requestAnimationFrame(frame);
    boot();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
