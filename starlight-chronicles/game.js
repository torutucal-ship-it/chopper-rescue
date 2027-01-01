/* 별빛 연대기 · 클래식 RPG — 게임 본체 (Canvas 2D + DOM UI, WebGL 미사용) */
(function () {
  'use strict';

  var D = window.DQRPG_DATA;
  var A = window.DQRPG_AUDIO;
  var S = null;

  /* ================= 유틸 ================= */
  function $(id) { return document.getElementById(id); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ri(a, b) { return Math.floor(rnd(a, b + 1)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function thash(x, y, s) {
    var h = (x * 374761393 + y * 668265263 + (s || 1) * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function josa(word, withB, withoutB) {
    if (!word) return withoutB;
    var code = word.charCodeAt(word.length - 1);
    if (code < 0xAC00 || code > 0xD7A3) return withoutB;
    return ((code - 0xAC00) % 28) !== 0 ? withB : withoutB;
  }
  function numJosa(n, withB, withoutB) {
    var d = ((n % 10) + 10) % 10;
    return [0, 1, 3, 6, 7, 8].indexOf(d) >= 0 ? withB : withoutB;
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p2(v) { return v < 10 ? '0' + v : '' + v; }
    return (h > 0 ? h + ':' : '') + p2(m) + ':' + p2(s);
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ================= 상태 ================= */
  /* 정적 1인 플레이(파비 오락실) — 이 브라우저의 localStorage 전용 세이브 키 (다른 게임·사이트와 격리된 전용 네임스페이스) */
  var LS = { hero: 'starlight_chronicles_save_v1_hero', gear: 'starlight_chronicles_save_v1_gear', progress: 'starlight_chronicles_save_v1_progress', sound: 'starlight_chronicles_save_v1_sound', audio: 'starlight_chronicles_save_v1_audio', nick: 'starlight_chronicles_save_v1_nickname' };
  /* 세이브 상태 — 정적 배포에서는 항상 'local'(localStorage) 로 동작한다. 서버 세이브(api/save)는 사용하지 않는다. */
  var SAVE = { mode: 'pending', role: null, hasSave: false, save: null, ready: false, sending: false, needsFlush: false, pendingTimer: null, lastError: null };
  var hasGameState = false; // 현재 메모리의 hero/progress 가 실제 게임 세이브인지 (타이틀 배경용 기본값과 구분)
  var audioSettings = { bgm: 0.5, sfx: 0.6 };
  var soundOpen = false, onlineOpen = false;
  var PRES = { nickname: '용사', players: [], eventsSeen: {}, backendOk: false, inflight: false, timer: null, firstPoll: true, selfId: null };
  var tintedHeroCache = {};
  var hero = null;
  var progress = null;
  var stateMode = 'title';
  var soundOn = true;
  var audioUnlocked = false;
  var player = null;
  var battle = null;
  var msgQueue = [], msgCurrent = null;
  var transitioning = false;
  var acting = false;
  var encounterGrace = 0;
  var menuOpen = false, shopOpen = false, currentShop = null, activeTab = 'gear';
  var dialogResolver = null;
  var travelVia = null;
  var cmdResolver = null;
  var subResolver = null, subKind = null, subIds = [], subKbd = 0;
  var titleSel = 0, endingSel = 0;
  var layerCache = {};
  var view = { w: 240, h: 360 };
  var ctx = null;
  var lastTs = 0;
  var held = { up: false, down: false, left: false, right: false };
  var heldOrder = [];
  var DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  /* ================= 저장 (정적 1인 플레이 · localStorage 전용) ================= */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsRemove(k) { try { localStorage.removeItem(k); } catch (e) {} }
  /* 원본의 서버 세이브(api/save · X-User 슬롯) 대신 이 브라우저의 localStorage(LS.* 전용 키)에만 기록한다.
     저장 스키마(hero·gear·progress·설정)는 원본 로컬 세이브와 동일하며, 어떤 네트워크 요청도 보내지 않는다. */
  function clearLocalSave() {
    lsRemove(LS.hero); lsRemove(LS.gear); lsRemove(LS.progress);
  }
  function defaultHero() {
    return {
      lv: 1, exp: 0,
      hp: D.heroStats.maxHp(1), mp: D.heroStats.maxMp(1), gold: D.hero.startGold,
      weapon: D.hero.startWeapon, armor: D.hero.startArmor, shield: D.hero.startShield,
      weaponBonus: 0,
      owned: { weapons: [D.hero.startWeapon], armors: [D.hero.startArmor], shields: [D.hero.startShield] },
      items: Object.assign({}, D.hero.startItems)
    };
  }
  function defaultProgress() {
    var m = D.maps.village;
    return {
      map: 'village', x: m.spawn.x, y: m.spawn.y, dir: m.spawn.dir, flags: {}, steps: 0, clears: 0, playtime: 0, holySteps: 0,
      unlockedChapters: [1], chapterCleared: {}
    };
  }
  function syncProgressPos() {
    if (player && progress) {
      progress.map = player.map; progress.x = player.tx; progress.y = player.ty; progress.dir = player.dir;
    }
  }
  function saveHero() {
    if (!hero) return;
    lsSet(LS.hero, JSON.stringify({ lv: hero.lv, exp: hero.exp, hp: hero.hp, mp: hero.mp, gold: hero.gold }));
  }
  function saveGear() {
    if (!hero) return;
    lsSet(LS.gear, JSON.stringify({
      weapon: hero.weapon, armor: hero.armor, shield: hero.shield, weaponBonus: hero.weaponBonus,
      owned: hero.owned, items: hero.items
    }));
  }
  function saveProgress() {
    if (!progress) return;
    syncProgressPos();
    lsSet(LS.progress, JSON.stringify({
      map: progress.map, x: progress.x, y: progress.y, dir: progress.dir, flags: progress.flags,
      steps: progress.steps, clears: progress.clears, playtime: Math.round(progress.playtime),
      holySteps: progress.holySteps || 0,
      unlockedChapters: progress.unlockedChapters || [1],
      chapterCleared: progress.chapterCleared || {}
    }));
  }

  /* ================= 장(1~5판) 헬퍼 ================= */
  function chapterById(id) {
    for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].id === id) return D.chapters[i];
    return null;
  }
  function chapterOfMap(mapId) {
    var id = D.mapChapter[mapId] || 1;
    return chapterById(id) || D.chapters[0];
  }
  function findChapterByBoss(bossId) {
    for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].bossId === bossId) return D.chapters[i];
    return null;
  }
  function findMidChapterByBoss(bossId) {
    for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].midbossId === bossId) return D.chapters[i];
    return null;
  }
  function isChapterUnlocked(id) {
    return !!progress && (progress.unlockedChapters || []).indexOf(id) >= 0;
  }
  function chapterLabel(ch) {
    return ch.id + '/' + D.chapters.length + '장 · ' + ch.short;
  }
  function chapterCountCleared() {
    var n = 0;
    for (var i = 0; i < D.chapters.length; i++) if (progress && progress.chapterCleared && progress.chapterCleared[D.chapters[i].id]) n++;
    return n;
  }
  function updateChapterHud() {
    var el = $('hudChapter');
    if (!el) return;
    var mid = (player && D.maps[player.map]) ? player.map : (progress ? progress.map : 'village');
    el.textContent = chapterLabel(chapterOfMap(mid));
    var st = $('hudChapterStars');
    if (st) {
      var n = chapterCountCleared();
      st.textContent = '★ ' + n + '/' + D.chapters.length;
    }
  }
  function saveGame() { saveHero(); saveGear(); saveProgress(); }

  /* ---------- 세이브 원본(localStorage 전용) ---------- */
  function activeSaveObject() {
    var lh = null;
    try { lh = JSON.parse(lsGet(LS.hero) || 'null'); } catch (e) { lh = null; }
    if (!lh || typeof lh.lv !== 'number') return null;
    var lg = null;
    try { lg = JSON.parse(lsGet(LS.gear) || 'null'); } catch (e) { lg = null; }
    var lp = null;
    try { lp = JSON.parse(lsGet(LS.progress) || 'null'); } catch (e) { lp = null; }
    return { hero: lh, gear: lg, progress: lp || {} };
  }
  function peekSave() {
    var raw = lsGet(LS.hero);
    if (!raw) return false;
    try { var o = JSON.parse(raw); return !!(o && typeof o.lv === 'number' && o.lv >= 1); } catch (e) { return false; }
  }
  function loadGame() {
    var sv = activeSaveObject();
    var h = sv && sv.hero;
    if (!h || typeof h.lv !== 'number') return false;
    var base = defaultHero();
    hero = base;
    hero.lv = clamp(Math.floor(h.lv) || 1, 1, D.maxLevel);
    hero.exp = Math.max(0, Math.floor(h.exp) || 0);
    hero.gold = Math.max(0, Math.floor(h.gold) || 0);
    var g = sv.gear;
    if (g && typeof g !== 'object') g = null;
    if (g) {
      if (D.weapons[g.weapon]) hero.weapon = g.weapon;
      if (D.armors[g.armor]) hero.armor = g.armor;
      if (D.shields[g.shield]) hero.shield = g.shield;
      hero.weaponBonus = clamp(Math.floor(g.weaponBonus) || 0, 0, D.hero.stoneMax * D.hero.stoneBonus);
      if (g.owned && typeof g.owned === 'object') {
        ['weapons', 'armors', 'shields'].forEach(function (k) {
          if (Array.isArray(g.owned[k])) {
            var src = k === 'weapons' ? D.weapons : k === 'armors' ? D.armors : D.shields;
            g.owned[k].forEach(function (id) { if (src[id] && hero.owned[k].indexOf(id) < 0) hero.owned[k].push(id); });
          }
        });
      }
      if (!hero.owned.weapons.includes(hero.weapon)) hero.owned.weapons.push(hero.weapon);
      if (!hero.owned.armors.includes(hero.armor)) hero.owned.armors.push(hero.armor);
      if (!hero.owned.shields.includes(hero.shield)) hero.owned.shields.push(hero.shield);
      if (g.items && typeof g.items === 'object') {
        var items = {};
        Object.keys(D.items).forEach(function (k) {
          var n = Math.floor(g.items[k]);
          if (n > 0) items[k] = n;
        });
        hero.items = items;
      }
    }
    hero.hp = clamp(Math.floor(h.hp) || hero.hp, 0, D.heroStats.maxHp(hero.lv));
    hero.mp = clamp(Math.floor(h.mp) || 0, 0, D.heroStats.maxMp(hero.lv));
    if (hero.hp <= 0) hero.hp = 1;
    progress = defaultProgress();
    var p = sv.progress;
    if (p && typeof p !== 'object') p = null;
    if (p) {
      if (D.maps[p.map]) progress.map = p.map;
      var mm = D.maps[progress.map];
      var px = Math.floor(p.x), py = Math.floor(p.y);
      if (px >= 0 && py >= 0 && px < mm.rows[0].length && py < mm.rows.length) { progress.x = px; progress.y = py; } else { progress.x = mm.spawn ? mm.spawn.x : 12; progress.y = mm.spawn ? mm.spawn.y : 15; }
      if (['up', 'down', 'left', 'right'].indexOf(p.dir) >= 0) progress.dir = p.dir;
      if (p.flags && typeof p.flags === 'object') progress.flags = p.flags;
      progress.steps = Math.max(0, Math.floor(p.steps) || 0);
      progress.clears = Math.max(0, Math.floor(p.clears) || 0);
      progress.playtime = Math.max(0, Number(p.playtime) || 0);
      progress.holySteps = clamp(Math.floor(p.holySteps) || 0, 0, 999);
      // ---- 새 장 구조 필드 마이그레이션 (기존 세이브 호환) ----
      progress.unlockedChapters = [1];
      progress.chapterCleared = {};
      if (Array.isArray(p.unlockedChapters)) {
        p.unlockedChapters.forEach(function (n) {
          n = Math.floor(n);
          if (n >= 1 && n <= D.chapters.length && progress.unlockedChapters.indexOf(n) < 0) progress.unlockedChapters.push(n);
        });
      }
      if (p.chapterCleared && typeof p.chapterCleared === 'object') {
        Object.keys(p.chapterCleared).forEach(function (k) {
          var n = Math.floor(k);
          if (n >= 1 && n <= D.chapters.length && p.chapterCleared[k]) progress.chapterCleared[n] = true;
        });
      }
      // 기존(v1) 세이브: 화염 드래곤을 잡았다면 1장 클리어·2장 해금으로 이관
      if (progress.flags.dragonDown) progress.chapterCleared[1] = true;
      // 보스 격파 플래그가 남아 있으면 해당 장 클리어로 보정 (5장까지 클리어한 옛 세이브도 그대로 이어서 6장 해금)
      for (var bi = 0; bi < D.chapters.length; bi++) {
        var bc = D.chapters[bi];
        if (bc.bossFlag && progress.flags[bc.bossFlag]) progress.chapterCleared[bc.id] = true;
      }
      // 옛 마왕성 최종 보스 플래그는 새 5장 최종 보스와 충돌하므로 정리
      if (Object.prototype.hasOwnProperty.call(progress.flags, 'bossDown')) delete progress.flags.bossDown;
      // 장 클리어에 따른 순차 해금 보정
      var ci;
      for (ci = 1; ci <= D.chapters.length; ci++) {
        if (progress.chapterCleared[ci] && ci < D.chapters.length && progress.unlockedChapters.indexOf(ci + 1) < 0) progress.unlockedChapters.push(ci + 1);
      }
      progress.unlockedChapters.sort(function (a, b) { return a - b; });
      if (progress.unlockedChapters.indexOf(1) < 0) progress.unlockedChapters.unshift(1);
    }
    // 저장 위치가 막힌 타일이면 마을 스폰으로
    var mNow = D.maps[progress.map];
    var chHere = mNow.rows[progress.y][progress.x];
    if (D.blockedTiles.indexOf(chHere) >= 0) {
      var sp = D.maps.village.spawn;
      progress.map = 'village'; progress.x = sp.x; progress.y = sp.y; progress.dir = sp.dir;
    }
    hasGameState = true;
    return true;
  }

  /* ---------- 초기 로드: localStorage 세이브 (정적 1인 플레이) ---------- */
  function enterLocalMode() {
    // 정적 1인 플레이: 서버 없이 이 브라우저의 localStorage 만 사용한다 (SAVE.mode = 'local')
    SAVE.mode = 'local';
    SAVE.role = null;
    soundOn = lsGet(LS.sound) !== '0';
    A.setMuted(!soundOn);
    loadAudioSettingsLocal();
    A.setVolumes(audioSettings.bgm, audioSettings.sfx);
    updateSoundBtn();
    var nick = lsGet(LS.nick);
    if (nick) PRES.nickname = cleanNickname(nick);
    var inp = $('nickInput');
    if (inp) inp.value = PRES.nickname;
    SAVE.hasSave = false;
    SAVE.save = null;
  }
  function finishSaveLoad() {
    SAVE.ready = true;
    var nb = $('btnNewGame'), cb = $('btnContinue'), ld = $('titleLoading');
    if (nb) nb.disabled = false;
    if (cb) cb.disabled = false;
    if (ld) ld.classList.add('hidden');
    showTitle();
  }
  function loadInitialSave() {
    // GitHub Pages 등 정적 호스팅: api/save 를 부르지 않고 즉시 localStorage 모드로 시작한다.
    enterLocalMode();
    finishSaveLoad();
  }

  /* ================= 파생 능력치 ================= */
  function hMaxHp() { return D.heroStats.maxHp(hero.lv); }
  function hMaxMp() { return D.heroStats.maxMp(hero.lv); }
  function hAtk() { return D.heroStats.atk(hero.lv) + D.weapons[hero.weapon].atk + hero.weaponBonus; }
  function hDef() { return D.heroStats.def(hero.lv) + D.armors[hero.armor].def + D.shields[hero.shield].def; }
  function hAgi() { return D.heroStats.agi(hero.lv); }
  function learnedSpells() {
    return D.spellOrder.filter(function (id) { return D.spells[id].lv <= hero.lv; });
  }
  function updateHud() {
    if (!hero) return;
    $('hudLv').textContent = hero.lv;
    $('hudHp').textContent = hero.hp + '/' + hMaxHp();
    $('hudMp').textContent = hero.mp + '/' + hMaxMp();
    $('hudGold').textContent = hero.gold;
    updateChapterHud();
  }

  /* ================= 메시지 창 ================= */
  function say(text, hold) {
    return new Promise(function (resolve) {
      msgQueue.push({ text: text, hold: hold || 0, resolve: resolve, timer: null });
      pumpMsg();
    });
  }
  function pumpMsg() {
    if (msgCurrent || !msgQueue.length) return;
    var m = msgQueue.shift();
    msgCurrent = m;
    $('msgText').textContent = m.text;
    $('msgWin').classList.remove('hidden');
    $('msgNext').style.display = m.hold ? 'none' : 'block';
    if (m.hold) {
      m.timer = setTimeout(function () { finishMsg(); }, m.hold);
    }
  }
  function finishMsg() {
    if (!msgCurrent) return;
    var m = msgCurrent;
    if (m.timer) clearTimeout(m.timer);
    msgCurrent = null;
    $('msgWin').classList.add('hidden');
    m.resolve(true);
    pumpMsg();
  }
  function advanceMsg() {
    if (!msgCurrent) return false;
    finishMsg();
    return true;
  }
  function hideMsgWindow() {
    // 대기 중 메시지 모두 정리(새 게임/엔딩 진입 시)
    if (msgCurrent) { if (msgCurrent.timer) clearTimeout(msgCurrent.timer); var r = msgCurrent.resolve; msgCurrent = null; $('msgWin').classList.add('hidden'); r(true); }
    while (msgQueue.length) { var q = msgQueue.shift(); if (q.timer) clearTimeout(q.timer); q.resolve(true); }
    $('msgWin').classList.add('hidden');
  }

  /* ================= 토스트 · 페이드 · 흔들림 ================= */
  var toastTimer = null;
  function showToast(text) {
    var t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function stageFlash() {
    var st = $('stage');
    st.classList.remove('flash');
    void st.offsetWidth;
    st.classList.add('flash');
    setTimeout(function () { st.classList.remove('flash'); }, 540);
  }
  function stageShake() {
    var st = $('stage');
    st.classList.remove('shake');
    void st.offsetWidth;
    st.classList.add('shake');
    setTimeout(function () { st.classList.remove('shake'); }, 300);
  }
  function anyOverlay() { return menuOpen || shopOpen || !!dialogResolver || soundOpen || onlineOpen; }

  /* ================= 확인 대화상자 (alert/confirm 대체) ================= */
  function askDialog(text) {
    return new Promise(function (resolve) {
      $('dialogText').textContent = text;
      $('dialogOverlay').classList.remove('hidden');
      dialogResolver = resolve;
    });
  }
  function closeDialog(val) {
    if (!dialogResolver) return;
    $('dialogOverlay').classList.add('hidden');
    var r = dialogResolver;
    dialogResolver = null;
    r(val);
  }

  /* ================= 화면 크롬 모드 ================= */
  function setChrome(mode) {
    stateMode = mode;
    document.body.className = 'mode-' + mode;
    $('fieldControls').classList.toggle('hidden', mode !== 'field');
    $('battleControls').classList.toggle('hidden', mode !== 'battle');
    if (mode !== 'battle') { hideCmd(); hideSub(); }
    $('btnMenu').disabled = (mode !== 'field');
    requestAnimationFrame(resizeCanvas);
    updateHud();
    if (mode === 'field' || mode === 'battle') {
      setTimeout(function () { presenceTick(false); }, 60);
    }
  }

  /* ================= 캔버스 ================= */
  function resizeCanvas() {
    var st = $('stage');
    var cssW = st.clientWidth || window.innerWidth || 360;
    var cssH = st.clientHeight || window.innerHeight || 600;
    if (cssW <= 0 || cssH <= 0) return;
    var lw = cssW <= 520 ? 240 : Math.min(400, Math.round(cssW / 2));
    var lh = Math.round(lw * cssH / cssW);
    lh = clamp(lh, 140, 560);
    var cv = $('game');
    if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; }
    ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    view.w = lw; view.h = lh;
    // 같은 맵 레이어 캐시는 그대로 사용 가능
  }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', function () { setTimeout(resizeCanvas, 200); });

  /* ================= 사운드 ================= */
  function unlockAudio() {
    if (!audioUnlocked) {
      audioUnlocked = true;
      A.unlock();
      if (stateMode === 'title') A.bgm('title');
      else if (stateMode === 'field') A.bgm(D.maps[player ? player.map : 'village'].bgm);
    } else {
      A.unlock();
    }
  }
  function toggleSound() {
    soundOn = !soundOn;
    A.setMuted(!soundOn);
    saveSoundSetting();
    updateSoundBtn();
    if (soundOpen) updateSoundPanel();
    if (soundOn) {
      unlockAudio();
      if (stateMode === 'title') A.bgm('title');
      else if (stateMode === 'battle' && battle) A.bgm(battle.isBoss ? 'boss' : 'battle');
      else if (stateMode === 'field' && player) A.bgm(D.maps[player.map].bgm);
    }
  }
  function updateSoundBtn() {
    var b = $('btnSound');
    if (!b) return;
    b.textContent = soundOn ? '🔊' : '🔇';
    b.setAttribute('aria-label', '음향 설정');
  }
  function loadAudioSettingsLocal() {
    var o = null;
    try { o = JSON.parse(lsGet(LS.audio) || 'null'); } catch (e) { o = null; }
    if (o && typeof o === 'object') {
      if (isFinite(Number(o.bgm))) audioSettings.bgm = clamp(Number(o.bgm), 0, 1);
      if (isFinite(Number(o.sfx))) audioSettings.sfx = clamp(Number(o.sfx), 0, 1);
    }
  }
  function saveAudioSettings() {
    A.setVolumes(audioSettings.bgm, audioSettings.sfx);
    lsSet(LS.audio, JSON.stringify({ bgm: Math.round(audioSettings.bgm * 100) / 100, sfx: Math.round(audioSettings.sfx * 100) / 100 }));
  }
  function saveSoundSetting() {
    lsSet(LS.sound, soundOn ? '1' : '0');
  }
  function saveNicknameSetting() {
    lsSet(LS.nick, PRES.nickname);
  }
  function updateSoundPanel() {
    var bv = $('bgmVal'), sv = $('sfxVal'), mb = $('btnMute');
    if (bv) bv.textContent = Math.round(audioSettings.bgm * 100) + '%';
    if (sv) sv.textContent = Math.round(audioSettings.sfx * 100) + '%';
    if (mb) mb.textContent = soundOn ? '소리 끄기' : '소리 켜기';
    updateSoundBtn();
  }
  function openSoundPanel() {
    if (soundOpen) return;
    soundOpen = true;
    updateSoundPanel();
    $('soundOverlay').classList.remove('hidden');
    A.sfx('cursor');
  }
  function closeSoundPanel() {
    if (!soundOpen) return;
    soundOpen = false;
    $('soundOverlay').classList.add('hidden');
  }
  function adjustVolume(key, delta) {
    audioSettings[key] = clamp(Math.round((audioSettings[key] + delta) * 10) / 10, 0, 1);
    saveAudioSettings();
    updateSoundPanel();
    if (key === 'sfx' && soundOn) A.sfx('cursor');
  }
  document.addEventListener('pointerdown', function () { unlockAudio(); }, { capture: true });
  document.addEventListener('keydown', function () { unlockAudio(); }, { capture: true });

  /* ================= 함께 플레이 (멀티 프레즌스) ================= */
  function hashStr(s) {
    var h = 0;
    s = String(s || '');
    for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function cleanNickname(v) {
    var s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (!s) s = '용사';
    return s.slice(0, 60);
  }
  function safeInt(v, d, mn, mx) {
    var n = Math.floor(Number(v));
    if (!isFinite(n)) n = d;
    return clamp(n, mn, mx);
  }
  /* 정적 1인 플레이: 서버 접속자 표시(api/presence) 비활성화 — 공유 월드·원격 플레이어 없음 */
  function presenceEnabled() { return false; }
  function presenceTick(force) {
    // 서버 호출 없이 항상 '1인 플레이' 상태만 반영한다 (콘솔 오류·네트워크 요청 0건)
    PRES.backendOk = false;
    PRES.players = [];
    PRES.firstPoll = false;
    updateOnlineBadge();
    if (onlineOpen) renderOnlineList();
  }
  function updateOnlineBadge() {
    var b = $('btnOnline');
    if (!b) return;
    var n = 1 + (PRES.backendOk && PRES.players ? PRES.players.length : 0);
    b.textContent = '● ' + n + '명';
    b.classList.toggle('offline', !PRES.backendOk);
    b.setAttribute('aria-label', '접속자 ' + n + '명 · 목록 보기');
  }
  function openOnlinePanel() {
    if (onlineOpen) return;
    onlineOpen = true;
    var inp = $('nickInput');
    if (inp) inp.value = PRES.nickname;
    renderOnlineList();
    $('onlineOverlay').classList.remove('hidden');
    A.sfx('confirm');
    presenceTick(false);
  }
  function closeOnlinePanel() {
    if (!onlineOpen) return;
    onlineOpen = false;
    $('onlineOverlay').classList.add('hidden');
  }
  function renderOnlineList() {
    var list = $('onlineList'), status = $('onlineStatus');
    if (!list || !status) return;
    while (list.firstChild) list.removeChild(list.firstChild);
    var n = 1 + (PRES.backendOk && PRES.players ? PRES.players.length : 0);
    status.textContent = PRES.backendOk ? ('지금 ' + n + '명이 같은 월드에 접속해 있습니다.') : '1인 플레이 모드입니다. 진행 상황은 이 기기의 브라우저에 자동 저장돼요.';
    function addRow(isMe, dotColor, name, sub, tag) {
      var row = document.createElement('div');
      row.className = 'online-row' + (isMe ? ' me' : '');
      var dot = document.createElement('span'); dot.className = 'online-dot'; dot.textContent = '●'; if (dotColor) dot.style.color = dotColor;
      var main = document.createElement('span'); main.className = 'online-main';
      var nm = document.createElement('span'); nm.className = 'online-name'; nm.textContent = name; // textContent only (XSS-safe)
      var sm = document.createElement('small'); sm.textContent = sub;
      main.appendChild(nm); main.appendChild(sm);
      var tg = document.createElement('span'); tg.className = 'online-tag'; tg.textContent = tag;
      row.appendChild(dot); row.appendChild(main); row.appendChild(tg);
      list.appendChild(row);
    }
    var chSelf = chapterOfMap(player ? player.map : progress.map);
    var mapSelf = D.maps[player ? player.map : progress.map];
    var selfMapTxt = (mapSelf && mapSelf.name !== chSelf.short) ? ' · ' + mapSelf.name : '';
    addRow(true, '#7dff9a', PRES.nickname + ' (나)', 'Lv ' + (hero ? hero.lv : 1) + ' · ' + chapterLabel(chSelf) + selfMapTxt + (player ? ' (' + player.tx + ',' + player.ty + ')' : ''), '나');
    var shown = 0;
    var colors = ['#7fd8ff', '#ffb46a', '#c8a0ff', '#8affb0'];
    for (var i = 0; i < (PRES.players || []).length; i++) {
      var p = PRES.players[i];
      if (!p || typeof p !== 'object') continue;
      var nm = cleanNickname(p.nickname);
      var pch = chapterById(safeInt(p.chapter, 1, 1, D.chapters.length)) || D.chapters[0];
      var pmap = D.maps[p.mapId] ? D.maps[p.mapId].name : '알 수 없는 곳';
      var same = player && p.mapId === player.map;
      var sub = 'Lv ' + safeInt(p.lv, 1, 1, 99) + ' · ' + chapterLabel(pch) + (pmap !== pch.short ? ' · ' + pmap : '') + (same ? ' · 같은 곳!' : '');
      addRow(false, colors[hashStr(String(p.id || nm)) % colors.length], nm, sub, same ? '같이 탐험 중' : '접속 중');
      shown++;
    }
    if (!shown) {
      var empty = document.createElement('div'); empty.className = 'online-empty';
      empty.textContent = PRES.backendOk ? '아직 다른 모험가는 없습니다.\n친구를 초대하면 같은 월드에서 서로 보입니다!' : '혼자서 별빛 연대기를 즐기는 중입니다.\n다른 접속자 표시는 1인 플레이 모드에서 지원하지 않아요.';
      list.appendChild(empty);
    }
  }
  function saveNickname() {
    var inp = $('nickInput');
    PRES.nickname = cleanNickname(inp ? inp.value : PRES.nickname);
    if (inp) inp.value = PRES.nickname;
    saveNicknameSetting();
    A.sfx('save');
    presenceTick(true);
    renderOnlineList();
  }
  function getTintedHero(dir, idx) {
    var key = dir + '_' + idx;
    if (tintedHeroCache[key]) return tintedHeroCache[key];
    var base = (S.hero[dir] || S.hero.down)[0];
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
    var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(base, 0, 0);
    cx.globalCompositeOperation = 'source-atop';
    cx.fillStyle = ['rgba(90,210,255,0.5)', 'rgba(255,165,90,0.5)', 'rgba(190,140,255,0.5)', 'rgba(120,255,160,0.5)'][idx % 4];
    cx.fillRect(0, 0, 16, 16);
    cx.globalCompositeOperation = 'source-over';
    tintedHeroCache[key] = cv;
    return cv;
  }
  function drawRemotePlayers(c, camX, camY, W, H) {
    if (!PRES.backendOk || !PRES.players || !PRES.players.length || !player) return;
    for (var i = 0; i < PRES.players.length; i++) {
      var rp = PRES.players[i];
      if (!rp || typeof rp !== 'object' || rp.mapId !== player.map) continue;
      var rx = Number(rp.x), ry = Number(rp.y);
      if (!isFinite(rx) || !isFinite(ry)) continue;
      rx = Math.floor(rx); ry = Math.floor(ry);
      var rsx = Math.round(rx * 16) - camX, rsy = Math.round(ry * 16) - camY;
      if (rsx < -24 || rsy < -24 || rsx > W + 8 || rsy > H + 8) continue;
      var rdir = ['up', 'down', 'left', 'right'].indexOf(rp.dir) >= 0 ? rp.dir : 'down';
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(rsx + 3, rsy + 14, 10, 2);
      var spr = getTintedHero(rdir, hashStr(String(rp.id || rp.nickname || 'x')) % 4);
      c.drawImage(spr, rsx, rsy);
      // nickname label via canvas fillText (plain text, XSS-safe)
      var label = cleanNickname(rp.nickname);
      c.font = 'bold 8px Galmuri11, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      var tw = c.measureText(label).width + 8;
      var lw = Math.max(18, Math.min(W - 4, Math.ceil(tw)));
      var lx = clamp(Math.round(rsx + 8 - lw / 2), 2, Math.max(2, W - lw - 2));
      c.fillStyle = 'rgba(5,6,14,0.78)'; c.fillRect(lx, rsy - 11, lw, 11);
      c.fillStyle = '#9fe8ff'; c.fillText(label, lx + lw / 2, rsy - 2, Math.max(8, lw - 4));
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    }
  }
  function initPresence() {
    PRES.nickname = cleanNickname(PRES.nickname || '용사');
    updateOnlineBadge();
    try {
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') presenceTick(false);
      });
    } catch (e) {}
    if (PRES.timer) clearInterval(PRES.timer);
    PRES.timer = null;
    if (presenceEnabled()) PRES.timer = setInterval(function () { presenceTick(false); }, 3500);
  }

  /* ================= 필드: 맵 · 이동 ================= */
  function curMap() { return D.maps[player.map]; }
  function entityAt(mapId, x, y) {
    var list = D.maps[mapId].entities;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.x === x && e.y === y) return e;
    }
    return null;
  }
  function isBlocked(mapId, x, y) {
    var m = D.maps[mapId];
    if (!m || y < 0 || y >= m.rows.length || x < 0 || x >= m.rows[0].length) return true;
    var ch = m.rows[y][x];
    if (D.blockedTiles.indexOf(ch) >= 0) return true;
    var e = entityAt(mapId, x, y);
    if (e) {
      if ((e.type === 'boss' || e.type === 'midboss') && progress.flags[e.flag]) return false;
      return true;
    }
    return false;
  }
  function placePlayer(mapId, x, y, dir) {
    player = {
      map: mapId, tx: x, ty: y, px: x, py: y, dir: dir || 'down',
      moving: false, fromX: x, fromY: y, toX: x, toY: y, t: 0, moveDur: 0.155
    };
  }
  function pushHeld(dir) { heldOrder = heldOrder.filter(function (d) { return d !== dir; }); heldOrder.push(dir); }
  function clearHeld() {
    held = { up: false, down: false, left: false, right: false };
    heldOrder = [];
    var bs = document.querySelectorAll('.dbtn.pressed');
    for (var i = 0; i < bs.length; i++) bs[i].classList.remove('pressed');
  }
  function currentHeldDir() {
    for (var i = heldOrder.length - 1; i >= 0; i--) if (held[heldOrder[i]]) return heldOrder[i];
    return null;
  }
  function tryMove(dir) {
    player.dir = dir;
    var dv = DIRV[dir];
    var nx = player.tx + dv[0], ny = player.ty + dv[1];
    if (isBlocked(player.map, nx, ny)) {
      // 보스·중간보스 타일로 다가서면 대사 후 전투를 시작한다 (A 없이도 돌진 시 발동)
      if (!acting && !msgCurrent && !transitioning && !anyOverlay() && !dialogResolver) {
        var be = entityAt(player.map, nx, ny);
        if (be && (be.type === 'boss' || be.type === 'midboss') && !progress.flags[be.flag]) {
          interactEntity(be);
        }
      }
      return false;
    }
    player.moving = true;
    player.fromX = player.tx; player.fromY = player.ty;
    player.toX = nx; player.toY = ny;
    player.t = 0;
    return true;
  }
  function updateField(dt) {
    if (!player) return;
    if (msgCurrent || transitioning || anyOverlay() || acting) return;
    progress.playtime += dt;
    if (player.moving) {
      player.t += dt / player.moveDur;
      if (player.t >= 1) {
        player.t = 0; player.moving = false;
        player.tx = player.toX; player.ty = player.toY;
        player.px = player.tx; player.py = player.ty;
        onArriveTile();
      } else {
        player.px = player.fromX + (player.toX - player.fromX) * player.t;
        player.py = player.fromY + (player.toY - player.fromY) * player.t;
      }
    } else {
      var d = currentHeldDir();
      if (d) tryMove(d);
    }
  }
  function onArriveTile() {
    var m = curMap();
    var ch = m.rows[player.ty][player.tx];
    progress.steps++;
    progress.x = player.tx; progress.y = player.ty; progress.dir = player.dir;
    if (progress.holySteps > 0) {
      progress.holySteps--;
      if (progress.holySteps === 0) say('성수의 기운이 사라졌다...', 1200);
    }
    if (m.portals && Object.prototype.hasOwnProperty.call(m.portals, ch)) {
      var p = m.portals[ch];
      if (p.lockChapter && !isChapterUnlocked(p.lockChapter)) {
        say(p.lockedMsg || '굳게 닫힌 관문이다.', 1900);
        return;
      }
      travelTo(p.to, p.x, p.y, p.dir);
      return;
    }
    if (m.safe) return;
    var zone = (m.encounters && m.encounters[ch]) || D.encounterTile[ch];
    if (!zone) return;
    if (encounterGrace > 0) { encounterGrace--; return; }
    if (progress.holySteps > 0) return;
    var rate = D.encounterRate[zone] || 0.1;
    if (Math.random() < rate) startRandomEncounter(zone);
  }
  async function travelTo(mapId, x, y, dir) {
    if (transitioning) return;
    transitioning = true;
    A.sfx('portal');
    $('fade').classList.add('show');
    await wait(380);
    placePlayer(mapId, x, y, dir);
    progress.map = mapId; progress.x = x; progress.y = y; progress.dir = dir;
    progress.holySteps = progress.holySteps || 0;
    var m = D.maps[mapId];
    A.bgm(m.bgm);
    updateHud();
    showToast(m.name);
    encounterGrace = 2;
    saveProgress();
    $('fade').classList.remove('show');
    await wait(280);
    transitioning = false;
  }

  /* ================= 필드: 상호작용 ================= */
  /* 격파한 보스 자리도 사라지지 않고 「재도전」 인장으로 남는다 → 모든 엔티티가 렌더 대상 */
  function entityVisible(e) { return !!e; }
  function isBossSeal(e) { return !!(e && (e.type === 'boss' || e.type === 'midboss') && progress.flags[e.flag]); }
  function pressA() {
    if (dialogResolver) return;
    if (msgCurrent) { advanceMsg(); return; }
    if (stateMode === 'title') { var tb = titleButtons(); if (tb[titleSel]) tb[titleSel].click(); return; }
    if (stateMode === 'ending') { var eb = endingButtons(); if (eb[endingSel]) eb[endingSel].click(); return; }
    if (stateMode === 'battle') return;
    if (stateMode !== 'field') return;
    if (menuOpen || shopOpen || transitioning || acting) return;
    var dv = DIRV[player.dir];
    var e = entityAt(player.map, player.tx + dv[0], player.ty + dv[1]);
    if (e && !entityVisible(e)) e = null;
    if (!e) {
      // 같은 타일에 선 경우(재도전 인장 위에 올라선 경우) 그 인장을 조사
      var onTile = entityAt(player.map, player.tx, player.ty);
      if (onTile && isBossSeal(onTile)) e = onTile;
    }
    if (!e) {
      // 바라보는 칸에 없으면 바로 옆 칸(사방)의 대상도 조사할 수 있게 (재도전 인장은 바라보거나 올라섰을 때만)
      var dirs = ['up', 'down', 'left', 'right'];
      for (var di = 0; di < dirs.length && !e; di++) {
        var dd = DIRV[dirs[di]];
        var cand = entityAt(player.map, player.tx + dd[0], player.ty + dd[1]);
        if (cand && entityVisible(cand) && !isBossSeal(cand)) e = cand;
      }
    }
    if (e && entityVisible(e)) interactEntity(e);
  }
  function pressB() {
    if (dialogResolver) { closeDialog(false); return; }
    if (msgCurrent) { advanceMsg(); return; }
    if (soundOpen) { closeSoundPanel(); return; }
    if (onlineOpen) { closeOnlinePanel(); return; }
    if (stateMode === 'battle') { if (subResolver) finishSub(null); return; }
    if (shopOpen) { closeShop(); return; }
    if (menuOpen) { closeMenu(); return; }
    if (stateMode !== 'field' || transitioning || acting) return;
    openMenu();
  }
  async function interactEntity(e) {
    if (acting) return;
    acting = true;
    try {
      if (e.type === 'npc') await interactNpc(e);
      else if (e.type === 'sign') { for (var i = 0; i < e.lines.length; i++) await say(e.lines[i]); }
      else if (e.type === 'chest') await openChest(e);
      else if (e.type === 'boss') { if (isBossSeal(e)) await startRematchEvent(e); else await startBossEvent(e); }
      else if (e.type === 'midboss') { if (isBossSeal(e)) await startRematchEvent(e); else await startMidBossEvent(e); }
    } catch (err) { console.error(err); }
    acting = false;
  }
  async function interactNpc(e) {
    if (e.role === 'king') return interactKing(e);
    if (e.role === 'inn') return interactInn(e);
    if (e.role === 'healer') return interactHealer(e);
    if (e.role === 'weapon_shop') {
      await say(e.name + ': 어서 오게. 좋은 무기와 갑옷이 준비되어 있지.');
      openShop(e.shop || 'weapon_ch1');
      return;
    }
    if (e.role === 'item_shop') {
      await say(e.name + ': 여행에 필요한 도구는 다 있지. 마음껏 보게.');
      openShop(e.shop || 'item_ch1');
      return;
    }
    for (var i = 0; i < e.lines.length; i++) await say(e.name + ': ' + e.lines[i]);
  }
  async function interactKing(e) {
    if (!progress.flags.kingMet) {
      await say('촌장: 용사여, 잘 왔네. 별빛 마을의 촌장이로세.');
      await say('촌장: 이 대륙에는 열 개의 장과 열 마을이 있지. 별빛 마을에서 시작해 황금 사막마을·하늘섬 구름마을·붉은 용암마을·고대 유적마을, 그리고 별의 끝 성소까지 이어지네.');
      await say('촌장: 먼저 북동쪽 어둠의 동굴에 잠든 화염 드래곤을 물리치게.\n그러면 동쪽 관문이 열리고 푸른항구로 가는 길이 열릴 걸세.');
      await say('촌장: 동굴에는 전설의 방패도 잠들어 있다는 전설이 있지. 준비를 단단히 하고 가게.');
      progress.flags.kingMet = true;
      saveProgress();
    }
    if (progress.chapterCleared[1]) {
      await say('촌장: 화염 드래곤을 물리쳤구나! 동쪽 관문 너머 푸른항구로 가는 길이 열렸네.');
      await say('촌장: 메뉴의 「이동」이나 날개의 깃털로도 열린 마을에 갈 수 있다네.\n언제든 이 마을로 돌아와 쉬게나.');
    } else {
      await say('촌장: 어둠의 동굴은 북동쪽 산속에, 동쪽 관문은 대륙 북동쪽 끝에 있네.\n드래곤을 물리치면 푸른항구로 가는 길이 열릴 걸세.');
    }
    A.sfx('save');
    saveGame();
    await say('모험을 기록했다!');
  }
  async function interactInn(e) {
    var cost = e.cost || 10;
    await say('여관 주인: 어서 오세요! 하룻밤 ' + cost + 'G에 푹 쉬고 가세요.');
    var yes = await askDialog('여관에서 하룻밤 묵으시겠습니까?\n(' + cost + 'G · HP/MP 완전 회복 · 여정 기록)');
    if (!yes) return;
    if (hero.gold < cost) { await say('여관 주인: 앗, 골드가 조금 부족하시네요...'); return; }
    hero.gold -= cost;
    updateHud();
    $('fade').classList.add('show');
    await wait(420);
    A.stopBgm();
    A.sfx('inn');
    await wait(2300);
    hero.hp = hMaxHp(); hero.mp = hMaxMp();
    updateHud();
    saveGame();
    $('fade').classList.remove('show');
    await wait(320);
    A.bgm(curMap().bgm);
    await say('여관에서 푹 잤다! 기운이 넘쳐난다!');
    await say('아침이 밝았다! HP와 MP가 모두 회복되었다.');
  }
  async function interactHealer(e) {
    var cost = e.cost || 6;
    await say('성직자: 별빛의 가호가 함께하기를, 용사여.');
    await say('성직자: 성직자의 축복은 ' + cost + 'G로 HP와 MP를 모두 회복시켜 드립니다.');
    var yes = await askDialog('성직자의 축복을 받으시겠습니까?\n(' + cost + 'G · HP/MP 완전 회복)');
    if (!yes) return;
    if (hero.gold < cost) { await say('성직자: 골드가 조금 부족하군요... 마음의 가호라도 함께하기를.'); return; }
    hero.gold -= cost;
    hero.hp = hMaxHp(); hero.mp = hMaxMp();
    A.sfx('heal');
    updateHud();
    saveHero();
    await say('성직자의 축복을 받았다! HP와 MP가 모두 회복되었다!');
  }
  async function openChest(e) {
    var flag = 'chest_' + e.id;
    if (progress.flags[flag]) { await say('빈 상자다.'); return; }
    progress.flags[flag] = true;
    A.sfx('chest');
    if (e.gold) {
      hero.gold += e.gold;
      updateHud();
      saveHero(); saveProgress();
      await say('보물상자를 열었다! ' + e.gold + 'G를 얻었다!');
      return;
    }
    if (e.item) {
      var qty = e.qty || 1;
      hero.items[e.item] = (hero.items[e.item] || 0) + qty;
      var it = D.items[e.item];
      saveGear(); saveProgress();
      await say('보물상자를 열었다! 「' + it.name + '」 ' + qty + '개를 얻었다!');
      return;
    }
    if (e.gear) {
      var parts = e.gear.split(':');
      var slot = parts[0], gid = parts[1];
      var ownedKey = slot === 'weapon' ? 'weapons' : slot === 'armor' ? 'armors' : 'shields';
      var defs = slot === 'weapon' ? D.weapons : slot === 'armor' ? D.armors : D.shields;
      if (hero.owned[ownedKey].indexOf(gid) < 0) hero.owned[ownedKey].push(gid);
      var gname = defs[gid].name;
      var equipped = false;
      if (slot === 'weapon' && defs[gid].atk > D.weapons[hero.weapon].atk) { hero.weapon = gid; equipped = true; }
      if (slot === 'armor' && defs[gid].def > D.armors[hero.armor].def) { hero.armor = gid; equipped = true; }
      if (slot === 'shield' && defs[gid].def > D.shields[hero.shield].def) { hero.shield = gid; equipped = true; }
      updateHud();
      saveGear(); saveProgress();
      await say('보물상자를 열었다! 「' + gname + '」' + josa(gname, '을', '를') + ' 얻었다!' + (equipped ? '\n바로 장착했다!' : ''));
    }
  }
  async function startBossEvent(e) {
    A.sfx('bossRoar');
    for (var i = 0; i < e.lines.length; i++) await say(e.lines[i]);
    await startBattle(e.bossId, { boss: true, entity: e });
  }
  async function startMidBossEvent(e) {
    A.sfx('bossRoar');
    for (var i = 0; i < e.lines.length; i++) await say(e.lines[i]);
    await startBattle(e.bossId, { boss: true, entity: e });
  }
  async function startRematchEvent(e) {
    // 격파한 보스 자리의 「재도전」 인장: A 를 누를 때만 확인 후 다시 싸운다 (지나가고 싶으면 그냥 걸어가면 된다)
    var m = D.monsters[e.bossId];
    var nm = m ? m.name : '보스';
    var yes = await askDialog(nm + josa(nm, '과', '와') + ' 다시 싸울까요?\n(클리어 기록은 유지됩니다)');
    if (!yes) return;
    A.sfx('bossRoar');
    await startBattle(e.bossId, { boss: true, entity: e, rematch: true });
  }

  /* ================= 필드 메뉴 ================= */
  function openMenu(tab) {
    if (stateMode !== 'field' || msgCurrent || transitioning || acting || dialogResolver) return;
    menuOpen = true;
    if (tab) activeTab = tab;
    $('menuOverlay').classList.remove('hidden');
    renderMenu();
    A.sfx('confirm');
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    travelVia = null;
    $('menuOverlay').classList.add('hidden');
  }
  function gearLabel(slot, id) {
    if (slot === 'weapon') return { name: D.weapons[id].name, stat: '공격력 +' + D.weapons[id].atk, text: '+ ' + D.weapons[id].atk };
    if (slot === 'armor') return { name: D.armors[id].name, stat: '방어력 +' + D.armors[id].def, text: '+ ' + D.armors[id].def };
    return { name: D.shields[id].name, stat: '방어력 +' + D.shields[id].def, text: '+ ' + D.shields[id].def };
  }
  function renderMenu() {
    var tabs = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].dataset.tab === activeTab);
    var body = $('menuBody');
    var html = '';
    var chHere = chapterOfMap(progress.map);
    if (activeTab === 'gear') {
      var nextNeed = D.heroStats.nextExp(hero.lv) - hero.exp;
      html += '<div class="m-stats">' +
        '<span>Lv <b>' + hero.lv + '</b></span><span>다음 Lv까지 <b>' + Math.max(0, nextNeed) + '</b></span>' +
        '<span>공격력 <b>' + hAtk() + '</b></span><span>방어력 <b>' + hDef() + '</b></span>' +
        '<span>민첩 <b>' + hAgi() + '</b></span><span>강화 <b>+' + hero.weaponBonus + '</b></span>' +
        '<span>현재 장 <b>' + chHere.id + '/' + D.chapters.length + '장</b></span><span>클리어 <b>' + chapterCountCleared() + '/' + D.chapters.length + '</b></span>' +
        '</div>';
      html += '<div class="m-note">' + esc(chapterLabel(chHere)) + '</div>';
      var slots = [
        { slot: 'weapon', title: '무기', ownedKey: 'weapons', defs: D.weapons },
        { slot: 'armor', title: '방어구', ownedKey: 'armors', defs: D.armors },
        { slot: 'shield', title: '방패', ownedKey: 'shields', defs: D.shields }
      ];
      slots.forEach(function (s) {
        html += '<div class="m-sec-title">' + s.title + '</div>';
        hero.owned[s.ownedKey].forEach(function (id) {
          var lab = gearLabel(s.slot, id);
          var eq = hero[s.slot] === id;
          html += '<button type="button" class="eq-row' + (eq ? ' equipped' : '') + '" data-action="equip" data-slot="' + s.slot + '" data-id="' + id + '">' +
            '<span class="eq-name">' + esc(lab.name) + '<small>' + lab.stat + '</small></span>' +
            '<span class="tag">' + (eq ? '● 장착 중' : '장착') + '</span></button>';
        });
      });
    } else if (activeTab === 'items') {
      var keys = Object.keys(D.items).filter(function (k) { return (hero.items[k] || 0) > 0; });
      if (!keys.length) html += '<div class="m-note">가진 도구가 없다.\n상점에서 약초와 도구를 살 수 있다.</div>';
      keys.forEach(function (k) {
        var it = D.items[k];
        var disable = it.target === 'stone' && hero.weaponBonus >= D.hero.stoneMax * D.hero.stoneBonus;
        html += '<button type="button" class="item-row" data-action="use" data-id="' + k + '"' + (disable ? ' disabled' : '') + '>' +
          '<span class="item-name">' + esc(it.name) + '<small>' + esc(it.desc) + '</small></span>' +
          '<span class="cnt">×' + hero.items[k] + '</span>' +
          '<span class="use-tag">' + (it.target === 'stone' && hero.weaponBonus >= D.hero.stoneMax * D.hero.stoneBonus ? '최대' : '사용') + '</span></button>';
      });
    } else if (activeTab === 'travel') {
      html += '<div class="travel-note">' + (travelVia === 'wing' ? '날개의 깃털을 사용해 날아갈 마을을 고르세요.' : '해금된 마을로 즉시 이동합니다. (여관·상점 이용 가능)') + '</div>';
      D.chapters.forEach(function (ch) {
        var unlocked = isChapterUnlocked(ch.id);
        var cleared = !!progress.chapterCleared[ch.id];
        var sub;
        if (!unlocked) sub = '제' + ch.id + '장 보스를 격파하면 열린다';
        else if (cleared) sub = '클리어 · ' + ch.fieldName + ' / ' + ch.dungeonName;
        else sub = '진행 중 · ' + ch.fieldName + ' / ' + ch.dungeonName;
        html += '<button type="button" class="eq-row travel-row' + (cleared ? ' cleared' : '') + (unlocked ? '' : ' locked') + '" data-action="travel" data-ch="' + ch.id + '"' + (unlocked ? '' : ' disabled') + '>' +
          '<span class="eq-name">' + esc(ch.id + '장 · ' + ch.townName) + '<small>' + esc(sub) + '</small></span>' +
          '<span class="tag">' + (unlocked ? (travelVia === 'wing' ? '날아가기' : '이동') : '잠김') + '</span></button>';
      });
      html += '<div class="m-note">각 마을의 출구와 관문으로 다음 마을에 걸어서 갈 수도 있고, 「날개의 깃털」로도 이동할 수 있다.</div>';
    } else {
      var mname = D.maps[progress.map].name;
      html += '<div class="m-note">현재 위치: ' + esc(mname) + ' (' + esc(chapterLabel(chHere)) + ')\n플레이 시간: ' + fmtTime(progress.playtime) + '\n클리어한 장: ' + chapterCountCleared() + '/' + D.chapters.length + '\n클리어 횟수: ' + (progress.clears || 0) + '회\n\n용사의 모험을 기록한다.</div>';
      html += '<button type="button" class="dq-btn save-big" data-action="save">지금 저장하기</button>';
      html += '<div class="save-status" id="saveStatus"></div>';
    }
    body.innerHTML = html;
    body.scrollTop = 0;
  }
  function equipItem(slot, id) {
    if (!hero.owned[slot === 'weapon' ? 'weapons' : slot === 'armor' ? 'armors' : 'shields'].includes(id)) return;
    hero[slot] = id;
    A.sfx('confirm');
    updateHud();
    saveGear();
    renderMenu();
  }
  async function useFieldItem(id) {
    var it = D.items[id];
    if (!it || !(hero.items[id] > 0)) return;
    closeMenu();
    if (it.target === 'hp') {
      if (hero.hp >= hMaxHp()) { await say('HP가 이미 가득 차 있다.'); return; }
      var b1 = hero.hp;
      hero.hp = Math.min(hMaxHp(), hero.hp + it.heal);
      hero.items[id]--;
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 사용했다! HP가 ' + (hero.hp - b1) + ' 회복되었다!');
    } else if (it.target === 'mp') {
      if (hero.mp >= hMaxMp()) { await say('MP가 이미 가득 차 있다.'); return; }
      var b2 = hero.mp;
      hero.mp = Math.min(hMaxMp(), hero.mp + it.mp);
      hero.items[id]--;
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 사용했다! MP가 ' + (hero.mp - b2) + ' 회복되었다!');
    } else if (it.target === 'holy') {
      hero.items[id]--;
      progress.holySteps = it.steps;
      A.sfx('item'); saveGear(); saveProgress();
      await say('성수를 온몸에 뿌렸다! ' + it.steps + '걸음 동안 몬스터의 기척이 사라진다.');
    } else if (it.target === 'full') {
      if (hero.hp >= hMaxHp() && hero.mp >= hMaxMp()) { await say('HP와 MP가 이미 가득 차 있다.'); return; }
      hero.hp = hMaxHp(); hero.mp = hMaxMp();
      hero.items[id]--;
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 마셨다!\nHP와 MP가 완전히 회복되었다!');
    } else if (it.target === 'wing') {
      var unlockedCount = (progress.unlockedChapters || [1]).length;
      if (unlockedCount > 1) {
        travelVia = 'wing';
        openMenu('travel');
        return;
      }
      hero.items[id]--;
      saveGear();
      var chW = chapterById(1);
      await travelWithWingTo(chW);
    } else if (it.target === 'stone') {
      if (hero.weaponBonus >= D.hero.stoneMax * D.hero.stoneBonus) { await say('무기는 더 이상 강화할 수 없다.'); return; }
      hero.items[id]--;
      hero.weaponBonus += D.hero.stoneBonus;
      A.sfx('chest'); updateHud(); saveHero(); saveGear();
      await say('검 강화석' + josa('검 강화석', '을', '를') + ' 녹여 무기를 벼렸다!\n공격력이 ' + D.hero.stoneBonus + ' 올랐다! (강화 ' + (hero.weaponBonus / D.hero.stoneBonus) + '/' + D.hero.stoneMax + ')');
    }
  }
  async function travelWithWingTo(ch) {
    if (!ch) return;
    A.sfx('flee');
    var tm = D.maps[ch.townMap];
    var sp = tm.spawn;
    $('fade').classList.add('show');
    await wait(380);
    placePlayer(ch.townMap, sp.x, sp.y, sp.dir);
    progress.map = ch.townMap; progress.x = sp.x; progress.y = sp.y; progress.dir = sp.dir; progress.holySteps = 0;
    A.bgm(tm.bgm); updateHud(); showToast(tm.name); saveProgress();
    $('fade').classList.remove('show');
    await wait(280);
    await say('날개의 깃털이 빛나며 순식간에 ' + ch.townName + '에 도착했다!', 1500);
  }
  async function travelToTown(chId, via) {
    var ch = chapterById(chId);
    if (!ch || !isChapterUnlocked(chId)) return;
    if (via === 'wing') {
      if (!(hero.items.wing > 0)) { closeMenu(); await say('날개의 깃털이 없다!', 1000); return; }
    }
    closeMenu();
    acting = true;
    if (via === 'wing') {
      hero.items.wing--;
      saveGear();
      await travelWithWingTo(ch);
    } else {
      var tm = D.maps[ch.townMap];
      await travelTo(ch.townMap, tm.spawn.x, tm.spawn.y, tm.spawn.dir);
    }
    encounterGrace = 3;
    acting = false;
  }
  function doMenuSave() {
    saveGame();
    A.sfx('save');
    var st = $('saveStatus');
    if (st) st.textContent = '모험을 기록했다! (' + fmtTime(progress.playtime) + ')';
  }

  /* ================= 상점 ================= */
  function shopDef(key) {
    if (key === 'weapon') return D.shops.weapon_ch1;
    if (key === 'item') return D.shops.item_ch1;
    return D.shops[key] || D.shops.item_ch1;
  }
  function openShop(shopKey) {
    shopOpen = true;
    currentShop = shopKey;
    var def = shopDef(shopKey);
    $('shopTitle').textContent = def.title || (def.kind === 'weapon' ? '무기·방어구 상점' : '도구 상점');
    $('shopNote').textContent = '';
    $('shopOverlay').classList.remove('hidden');
    renderShop();
    A.sfx('confirm');
  }
  function closeShop() {
    if (!shopOpen) return;
    shopOpen = false;
    $('shopOverlay').classList.add('hidden');
  }
  function shopEntries(shopKey) {
    var def = shopDef(shopKey);
    var list = [];
    if (def.kind === 'weapon') {
      (def.weapons || []).forEach(function (id) {
        list.push({ kind: 'weapon', id: id, name: D.weapons[id].name, desc: '공격력 +' + D.weapons[id].atk, price: D.weapons[id].price, owned: hero.owned.weapons.indexOf(id) >= 0 });
      });
      (def.armors || []).forEach(function (id) {
        list.push({ kind: 'armor', id: id, name: D.armors[id].name, desc: '방어력 +' + D.armors[id].def, price: D.armors[id].price, owned: hero.owned.armors.indexOf(id) >= 0 });
      });
      (def.shields || []).forEach(function (id) {
        list.push({ kind: 'shield', id: id, name: D.shields[id].name, desc: '방어력 +' + D.shields[id].def, price: D.shields[id].price, owned: hero.owned.shields.indexOf(id) >= 0 });
      });
    } else {
      (def.items || []).forEach(function (id) {
        list.push({ kind: 'item', id: id, name: D.items[id].name, desc: D.items[id].desc, price: D.items[id].price, owned: false, have: hero.items[id] || 0 });
      });
    }
    return list;
  }
  function renderShop() {
    if (!shopOpen) return;
    $('shopGold').textContent = hero.gold;
    var entries = shopEntries(currentShop);
    var html = '';
    entries.forEach(function (en, idx) {
      var right = en.kind === 'item' ? '<span class="price">' + en.price + 'G</span>' : '<span class="price">' + (en.owned ? '보유 중' : en.price + 'G') + '</span>';
      var sub = en.desc + (en.kind === 'item' ? ' · 보유 ' + en.have + '개' : '');
      html += '<button type="button" class="shop-row' + (en.owned ? ' owned' : '') + '" data-idx="' + idx + '"' + (en.owned ? ' disabled' : '') + '>' +
        '<span class="info">' + esc(en.name) + '<small>' + esc(sub) + '</small></span>' + right + '</button>';
    });
    if (shopDef(currentShop).kind === 'weapon') {
      $('btnSmith').classList.remove('hidden');
      $('btnSmith').textContent = '검 강화 (' + (hero.items.stone || 0) + '개)';
    } else {
      $('btnSmith').classList.add('hidden');
    }
    var listEl = $('shopList');
    listEl.innerHTML = html;
    listEl.scrollTop = 0;
  }
  async function buyEntry(en) {
    if (en.owned) return;
    var yes = await askDialog('「' + en.name + '」' + josa(en.name, '을', '를') + ' ' + en.price + 'G에 구매할까요?');
    if (!yes) return;
    if (hero.gold < en.price) { shopNote('골드가 부족하다!', true); A.sfx('error'); return; }
    hero.gold -= en.price;
    var note = '';
    if (en.kind === 'item') {
      hero.items[en.id] = (hero.items[en.id] || 0) + 1;
      saveGear(); saveHero();
      note = '「' + en.name + '」' + josa(en.name, '을', '를') + ' 1개 구매했다!';
    } else {
      var ownedKey = en.kind === 'weapon' ? 'weapons' : en.kind === 'armor' ? 'armors' : 'shields';
      if (hero.owned[ownedKey].indexOf(en.id) < 0) hero.owned[ownedKey].push(en.id);
      var better = false;
      if (en.kind === 'weapon' && D.weapons[en.id].atk > D.weapons[hero.weapon].atk) { hero.weapon = en.id; better = true; }
      if (en.kind === 'armor' && D.armors[en.id].def > D.armors[hero.armor].def) { hero.armor = en.id; better = true; }
      if (en.kind === 'shield' && D.shields[en.id].def > D.shields[hero.shield].def) { hero.shield = en.id; better = true; }
      saveGear(); saveHero();
      note = '「' + en.name + '」' + josa(en.name, '을', '를') + ' 구매했다!' + (better ? ' 바로 장착했다!' : '');
    }
    A.sfx('coin');
    updateHud();
    renderShop();
    shopNote(note, false);
  }
  function shopNote(text, isErr) {
    var el = $('shopNote');
    el.style.color = isErr ? '#ff9a8a' : '#7dff9a';
    el.textContent = text;
  }
  async function doSmith() {
    if ((hero.items.stone || 0) <= 0) { shopNote('검 강화석이 없다. 던전의 보물상자에서 찾을 수 있다.', true); A.sfx('error'); return; }
    if (hero.weaponBonus >= D.hero.stoneMax * D.hero.stoneBonus) { shopNote('무기는 이미 최대로 강화되었다.', true); A.sfx('error'); return; }
    var wname = D.weapons[hero.weapon].name;
    var yes = await askDialog('검 강화석을 사용해 「' + wname + '」' + josa(wname, '을', '를') + ' 강화할까요?\n(공격력 +' + D.hero.stoneBonus + ' · 강화석 1개 소모)');
    if (!yes) return;
    hero.items.stone--;
    hero.weaponBonus += D.hero.stoneBonus;
    A.sfx('chest');
    updateHud(); saveGear(); saveHero();
    renderShop();
    shopNote('무기를 벼렸다! 공격력이 ' + D.hero.stoneBonus + ' 올랐다! (강화 ' + (hero.weaponBonus / D.hero.stoneBonus) + '/' + D.hero.stoneMax + ')', false);
  }

  /* ================= 전투 ================= */
  function startRandomEncounter(zone) {
    var list = D.zones[zone];
    var total = 0;
    for (var i = 0; i < list.length; i++) total += list[i].w;
    var r = Math.random() * total;
    var pick = list[list.length - 1].id;
    for (var j = 0; j < list.length; j++) { r -= list[j].w; if (r <= 0) { pick = list[j].id; break; } }
    startBattle(pick, { zone: zone });
  }
  function addPopup(area, text, color, big) {
    if (!battle) return;
    battle.popups.push({
      area: area, text: String(text), color: color || '#fff', big: !!big,
      t: 0, dur: big ? 950 : 800, dx: area === 'e' ? ri(-18, 18) : ri(-10, 10)
    });
  }
  function hitEnemy(dmg, crit) {
    battle.hp = Math.max(0, battle.hp - dmg);
    battle.shake = 0.3;
    battle.flash = 0.22;
    addPopup('e', dmg, crit ? '#ffe066' : '#ffffff', crit);
    if (crit) stageShake();
  }
  function hurtHero(dmg) {
    hero.hp = Math.max(0, hero.hp - dmg);
    updateHud();
    addPopup('p', dmg, '#ff8080', false);
    stageShake();
    A.sfx('hurt');
  }
  function calcHeroDamage(crit) {
    var base = (hAtk() - battle.dfn * 0.5) * 0.5;
    base = Math.max(1, base) * (0.9 + Math.random() * 0.2);
    if (crit) base *= 1.8;
    return Math.max(1, Math.round(base));
  }
  function calcEnemyDamage(mult) {
    var base = (battle.atk - hDef() * 0.5) * 0.5;
    base = Math.max(1, base * (mult || 1)) * (0.9 + Math.random() * 0.2);
    if (battle.defend) base *= 0.45;
    return Math.max(1, Math.round(base));
  }
  async function startBattle(monsterId, opts) {
    opts = opts || {};
    var m = D.monsters[monsterId];
    if (!m) return;
    closeMenu(); closeShop();
    hideMsgWindow();
    setChrome('battle');
    battle = {
      id: monsterId, m: m, name: m.name, hp: m.hp, maxHp: m.hp, atk: m.atk, dfn: m.def, agi: m.agi,
      exp: m.exp, gold: m.gold, isBoss: !!m.boss, isFinal: !!m.final, entity: opts.entity || null,
      guard: false, turn: 0, fx: [], popups: [], shake: 0, flash: 0, dead: false, dieT: 0,
      defend: false, ended: false, noTurn: false, cmdKbd: 0, zone: opts.zone || null, rematch: !!opts.rematch
    };
    encounterGrace = 0;
    hideCmd(); hideSub();
    A.sfx('encounter');
    stageFlash();
    A.bgm(m.boss ? 'boss' : 'battle');
    await wait(430);
    if (stateMode !== 'battle' || !battle) return;
    var intro;
    if (opts.rematch) {
      intro = m.name + josa(m.name, '이', '가') + ' 다시 모습을 드러냈다!';
    } else if (opts.boss) {
      intro = (monsterId === 'berzerk') ? m.name + josa(m.name, '이', '가') + ' 어둠을 내뿜으며 다가온다!' :
        (monsterId === 'boss_astra') ? m.name + josa(m.name, '이', '가') + ' 별빛을 삼키며 내려다본다!' :
        m.name + josa(m.name, '이', '가') + ' 길을 막아섰다!';
    } else {
      intro = '야생의 ' + m.name + josa(m.name, '이', '가') + ' 나타났다!';
    }
    await say(intro, 950);
    if (!battle || battle.ended) return;
    if (battle.agi >= hAgi() + 6) {
      await say(m.name + josa(m.name, '이', '가') + ' 먼저 덮쳤다!', 680);
      await enemyTurn();
      if (!battle || battle.ended) return;
    }
    while (battle && !battle.ended) {
      var cmd = await waitCmd();
      if (!battle || battle.ended) break;
      battle.noTurn = false;
      if (cmd === 'attack') await actAttack();
      else if (cmd === 'spell') { var r1 = await actSpell(); if (r1 === 'cancel') continue; }
      else if (cmd === 'item') { var r2 = await actItem(); if (r2 === 'cancel') continue; }
      else if (cmd === 'defend') { battle.defend = true; await say('용사는 방어 자세를 취했다!', 680); }
      else if (cmd === 'run') { var r3 = await actRun(); if (r3 === 'cancel') continue; }
      if (!battle || battle.ended) break;
      if (battle.noTurn) continue;
      await enemyTurn();
      if (!battle || battle.ended) break;
      battle.defend = false;
    }
  }
  function waitCmd() {
    return new Promise(function (resolve) {
      cmdResolver = resolve;
      hideSub();
      $('cmdWin').classList.remove('hidden');
      if (battle) setCmdKbd(battle.cmdKbd || 0);
    });
  }
  function hideCmd() { $('cmdWin').classList.add('hidden'); }
  function hideSub() { $('subWin').classList.add('hidden'); }
  function finishCmd(cmd) {
    if (!cmdResolver) return;
    hideCmd();
    var r = cmdResolver;
    cmdResolver = null;
    r(cmd);
  }
  function clickCmdAt(i) {
    var btns = $('cmdWin').querySelectorAll('.cmd-btn');
    if (btns[i]) btns[i].click();
  }
  function setCmdKbd(i) {
    if (!battle) return;
    var btns = $('cmdWin').querySelectorAll('.cmd-btn');
    if (!btns.length) return;
    battle.cmdKbd = ((i % btns.length) + btns.length) % btns.length;
    for (var k = 0; k < btns.length; k++) btns[k].classList.toggle('kbd', k === battle.cmdKbd);
  }
  function chooseSub(kind, ids) {
    return new Promise(function (resolve) {
      subResolver = resolve;
      subKind = kind;
      subIds = ids;
      subKbd = 0;
      $('subTitle').textContent = kind === 'spell' ? '주문' : '도구';
      $('subInfo').textContent = kind === 'spell' ? ('MP ' + hero.mp + '/' + hMaxMp()) : ('보유 도구');
      $('cmdWin').classList.add('hidden');
      $('subWin').classList.remove('hidden');
      var list = $('subList');
      list.innerHTML = '';
      if (!ids.length) {
        list.innerHTML = '<div class="sub-empty">사용할 수 있는 것이 없다.</div>';
      }
      ids.forEach(function (id, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sub-row';
        b.dataset.id = id;
        if (kind === 'spell') {
          var sp = D.spells[id];
          var lack = hero.mp < sp.mp;
          b.innerHTML = '<span class="sub-main">' + esc(sp.name) + '<small>' + esc(sp.desc) + '</small></span>' +
            '<span class="sub-cost" style="color:' + (lack ? '#ff9a8a' : '#7fb2ff') + '">' + sp.mp + ' MP</span>';
        } else {
          var it = D.items[id];
          var cnt = hero.items[id] || 0;
          var extra = it.usableBattle ? '<span class="sub-cost">×' + cnt + '</span>' : '<span class="no-use">전투 사용 불가</span>';
          b.innerHTML = '<span class="sub-main">' + esc(it.name) + '<small>' + esc(it.desc) + '</small></span>' + extra;
        }
        b.addEventListener('click', function () { finishSub(id); });
        list.appendChild(b);
        if (idx === 0) b.classList.add('kbd');
      });
      list.scrollTop = 0;
    });
  }
  function finishSub(id) {
    if (!subResolver) return;
    hideSub();
    var r = subResolver;
    subResolver = null;
    if (id) A.sfx('confirm');
    r(id || null);
  }
  function setSubKbd(i) {
    var btns = $('subList').querySelectorAll('.sub-row');
    if (!btns.length) return;
    subKbd = ((i % btns.length) + btns.length) % btns.length;
    for (var k = 0; k < btns.length; k++) btns[k].classList.toggle('kbd', k === subKbd);
    if (btns[subKbd].scrollIntoView) btns[subKbd].scrollIntoView({ block: 'nearest' });
  }
  function clickSubAt(i) {
    var btns = $('subList').querySelectorAll('.sub-row');
    if (btns[i]) btns[i].click();
  }
  async function actAttack() {
    var crit = Math.random() < (1 / 16);
    var missP = 0.04 + (battle.m.evade || 0);
    A.sfx('attack');
    battle.fx.push({ type: 'slash', t: 0, dur: 280 });
    await wait(140);
    if (!battle || battle.ended) return;
    if (Math.random() < missP) {
      await say('공격이 빗나갔다!', 680);
      return;
    }
    var dmg = calcHeroDamage(crit);
    if (battle.guard) { dmg = Math.max(1, Math.round(dmg * 0.5)); battle.guard = false; }
    hitEnemy(dmg, crit);
    if (crit) {
      A.sfx('crit');
      await say('회심의 일격!! ' + battle.name + '에게 ' + dmg + '의 피해!', 880);
    } else {
      A.sfx('hit');
      await say('용사의 공격! ' + battle.name + '에게 ' + dmg + '의 피해!', 740);
    }
    if (battle.hp <= 0) await winBattle();
  }
  async function actSpell() {
    var ids = learnedSpells();
    if (!ids.length) { await say('아직 쓸 수 있는 주문이 없다!', 800); return 'cancel'; }
    var sel = await chooseSub('spell', ids);
    if (!sel) return 'cancel';
    var sp = D.spells[sel];
    if (hero.mp < sp.mp) { A.sfx('error'); await say('MP가 부족하다!', 780); return 'cancel'; }
    hero.mp -= sp.mp;
    updateHud();
    if (sp.type === 'heal') {
      var amt = Math.round((sp.base + hero.lv * sp.per) * (0.95 + Math.random() * 0.1));
      var before = hero.hp;
      hero.hp = Math.min(hMaxHp(), hero.hp + amt);
      A.sfx('heal');
      battle.fx.push({ type: 'heal', t: 0, dur: 520 });
      await say(sp.name + josa(sp.name, '을', '를') + ' 외쳤다! HP가 ' + (hero.hp - before) + ' 회복되었다!', 820);
    } else {
      var dmg = Math.round((sp.base + hero.lv * sp.per) * (0.92 + Math.random() * 0.16));
      A.sfx(sp.fx === 'fire' ? 'fire' : 'bolt');
      battle.fx.push({ type: sp.fx, t: 0, dur: 500 });
      hitEnemy(dmg, false);
      await say(sp.name + josa(sp.name, '을', '를') + ' 외쳤다! ' + battle.name + '에게 ' + dmg + '의 피해!', 820);
      if (battle && battle.hp <= 0) await winBattle();
    }
    return 'used';
  }
  async function actItem() {
    var ids = Object.keys(D.items).filter(function (k) { return (hero.items[k] || 0) > 0; });
    if (!ids.length) { await say('가진 도구가 없다!', 760); return 'cancel'; }
    var sel = await chooseSub('item', ids);
    if (!sel) return 'cancel';
    var it = D.items[sel];
    if (!it.usableBattle) { await say(it.name + josa(it.name, '은', '는') + ' 전투 중에는 쓸 수 없다!', 820); return 'cancel'; }
    if (it.target === 'hp') {
      if (hero.hp >= hMaxHp()) { await say('HP가 이미 가득 차 있다!', 760); return 'cancel'; }
      var b1 = hero.hp;
      hero.hp = Math.min(hMaxHp(), hero.hp + it.heal);
      hero.items[sel]--;
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      battle.fx.push({ type: 'heal', t: 0, dur: 520 });
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 사용했다! HP가 ' + (hero.hp - b1) + ' 회복되었다!', 820);
    } else if (it.target === 'mp') {
      if (hero.mp >= hMaxMp()) { await say('MP가 이미 가득 차 있다!', 760); return 'cancel'; }
      var b2 = hero.mp;
      hero.mp = Math.min(hMaxMp(), hero.mp + it.mp);
      hero.items[sel]--;
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 사용했다! MP가 ' + (hero.mp - b2) + ' 회복되었다!', 820);
    } else if (it.target === 'full') {
      hero.items[sel]--;
      hero.hp = hMaxHp(); hero.mp = hMaxMp();
      A.sfx('heal'); updateHud(); saveHero(); saveGear();
      battle.fx.push({ type: 'heal', t: 0, dur: 520 });
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 마셨다!\nHP와 MP가 완전히 회복되었다!', 880);
    } else if (it.target === 'wing') {
      if (battle.isBoss) { await say('보스에게서는 도망칠 수 없다!', 800); return 'cancel'; }
      hero.items[sel]--;
      saveGear();
      A.sfx('flee');
      var chFlee = chapterOfMap(progress.map);
      await say('「' + it.name + '」' + josa(it.name, '을', '를') + ' 날려 ' + chFlee.townName + '로 날아올랐다!', 850);
      await finishBattleWithWing();
      return 'used';
    } else {
      await say('지금은 쓸 수 없다!', 720);
      return 'cancel';
    }
    return 'used';
  }
  async function actRun() {
    if (battle.isBoss) { await say(battle.name + '에게서는 도망칠 수 없다!', 820); return 'used'; }
    var chance = clamp(0.55 + (hAgi() - battle.agi) * 0.03, 0.25, 0.92);
    if (Math.random() < chance) {
      A.sfx('flee');
      await say('용사는 무사히 도망쳤다!', 820);
      if (battle) battle.ended = true;
      hideCmd(); hideSub();
      battle = null;
      setChrome('field');
      A.bgm(curMap().bgm);
      updateHud();
      encounterGrace = 3;
      return 'used';
    }
    await say('도망치지 못했다!', 760);
    return 'used';
  }
  function pickMove() {
    var moves = battle.m.moves;
    if (battle.m.novaEvery && battle.turn % battle.m.novaEvery === 0) {
      for (var i = 0; i < moves.length; i++) if (moves[i].type === 'nova') return moves[i];
    }
    var cand = [];
    for (var j = 0; j < moves.length; j++) {
      var mv = moves[j];
      if (!mv.w) continue;
      if (mv.type === 'heal' && battle.hp >= battle.maxHp) continue;
      cand.push(mv);
    }
    if (!cand.length) cand = moves.filter(function (x) { return x.type === 'attack'; });
    var total = 0;
    cand.forEach(function (x) { total += x.w; });
    var r = Math.random() * total;
    for (var k = 0; k < cand.length; k++) { r -= cand[k].w; if (r <= 0) return cand[k]; }
    return cand[cand.length - 1];
  }
  async function enemyTurn() {
    if (!battle || battle.ended) return;
    battle.turn++;
    var mv = pickMove();
    await enemyExecute(mv);
  }
  async function enemyExecute(mv) {
    if (!battle || battle.ended) return;
    var nm = battle.name;
    if (mv.type === 'attack') {
      var dmg = calcEnemyDamage(mv.mult || 1);
      A.sfx('attack');
      battle.fx.push({ type: 'enemyAttack', t: 0, dur: 280 });
      await wait(120);
      hurtHero(dmg);
      await say(nm + '의 공격! 용사는 ' + dmg + '의 피해를 입었다!', 800);
      if (hero.hp <= 0) { await loseBattle(); return; }
    } else if (mv.type === 'double') {
      var d1 = calcEnemyDamage(mv.mult || 0.65);
      battle.fx.push({ type: 'enemyAttack', t: 0, dur: 280 });
      await wait(100);
      hurtHero(d1);
      if (hero.hp <= 0) { await loseBattle(); return; }
      await wait(180);
      var d2 = calcEnemyDamage(mv.mult || 0.65);
      battle.fx.push({ type: 'enemyAttack', t: 0, dur: 280 });
      hurtHero(d2);
      await say(nm + josa(nm, '이', '가') + ' ' + mv.name + '! 용사는 ' + (d1 + d2) + '의 피해를 입었다!', 850);
      if (hero.hp <= 0) { await loseBattle(); return; }
    } else if (mv.type === 'drain') {
      var dd = calcEnemyDamage(mv.mult || 1);
      hurtHero(dd);
      var heal = Math.max(1, Math.floor(dd * (mv.ratio || 0.5)));
      var bh = battle.hp;
      battle.hp = Math.min(battle.maxHp, battle.hp + heal);
      battle.fx.push({ type: 'heal', t: 0, dur: 420 });
      await say(nm + josa(nm, '이', '가') + ' ' + mv.name + '! 용사는 ' + dd + '의 피해, ' + nm + josa(nm, '은', '는') + ' ' + (battle.hp - bh) + ' 회복했다!', 880);
      if (hero.hp <= 0) { await loseBattle(); return; }
    } else if (mv.type === 'fire' || mv.type === 'nova') {
      var fd = ri(mv.min, mv.max);
      if (battle.defend) fd = Math.max(1, Math.round(fd * (mv.type === 'nova' ? 0.72 : 0.6)));
      A.sfx(mv.type === 'nova' ? 'bossRoar' : 'fire');
      battle.fx.push({ type: (mv.fx || 'fire') + 'Enemy', t: 0, dur: mv.type === 'nova' ? 820 : 540 });
      if (mv.type === 'nova') stageFlash();
      await wait(220);
      hurtHero(fd);
      var mvText = /[!?]$/.test(mv.name) ? mv.name : mv.name + '!';
      await say(nm + josa(nm, '이', '가') + ' ' + mvText + ' 용사는 ' + fd + '의 피해를 입었다!', mv.type === 'nova' ? 1050 : 880);
      if (hero.hp <= 0) { await loseBattle(); return; }
    } else if (mv.type === 'heal') {
      var b4 = battle.hp;
      battle.hp = Math.min(battle.maxHp, battle.hp + mv.amount);
      A.sfx('heal');
      battle.fx.push({ type: 'heal', t: 0, dur: 420 });
      await say(nm + josa(nm, '이', '가') + ' ' + mv.name + '! ' + (battle.hp - b4) + ' 회복했다!', 840);
    } else if (mv.type === 'guard') {
      battle.guard = true;
      A.sfx('item');
      battle.fx.push({ type: 'guard', t: 0, dur: 520 });
      await say(nm + josa(nm, '이', '가') + ' ' + mv.name + '!', 800);
    }
  }
  async function processLevelUps() {
    var changed = false;
    while (hero.lv < D.maxLevel) {
      var need = D.heroStats.nextExp(hero.lv);
      if (hero.exp < need) break;
      changed = true;
      var oldHp = hMaxHp(), oldMp = hMaxMp(), oldAtk = D.heroStats.atk(hero.lv), oldDef = D.heroStats.def(hero.lv);
      hero.exp -= need;
      hero.lv++;
      var newHp = hMaxHp(), newMp = hMaxMp();
      hero.hp = Math.min(newHp, hero.hp + (newHp - oldHp));
      hero.mp = Math.min(newMp, hero.mp + (newMp - oldMp));
      A.sfx('levelup');
      updateHud();
      await say('★ 레벨 업! 용사는 Lv ' + hero.lv + numJosa(hero.lv, '이', '가') + ' 되었다!\n' +
        'HP +' + (newHp - oldHp) + '  MP +' + (newMp - oldMp) + '  공격력 +' + (D.heroStats.atk(hero.lv) - oldAtk) + '  방어력 +' + (D.heroStats.def(hero.lv) - oldDef), 1400);
      for (var i = 0; i < D.spellOrder.length; i++) {
        var sid = D.spellOrder[i];
        if (D.spells[sid].lv === hero.lv) {
          var sname = D.spells[sid].name;
          await say('주문 「' + sname + '」' + josa(sname, '을', '를') + ' 외웠다!', 1200);
          A.sfx('heal');
        }
      }
    }
    if (changed) updateHud();
    return changed;
  }
  async function winBattle() {
    if (!battle || battle.ended) return;
    battle.ended = true;
    hideCmd(); hideSub();
    battle.dead = true;
    battle.dieT = 0;
    A.sfx('enemyDown');
    await wait(520);
    await say(battle.name + josa(battle.name, '을', '를') + ' 물리쳤다!', 950);
    var exp = battle.exp, gold = battle.gold;
    hero.exp += exp;
    hero.gold += gold;
    updateHud();
    await say('경험치 ' + exp + '와 ' + gold + 'G를 얻었다!', 900);
    await processLevelUps();
    var wasFinal = battle.isFinal;
    var ent = battle.entity;
    var killedId = battle.id;
    var midChapter = findMidChapterByBoss(killedId);
    var chapter = findChapterByBoss(killedId);
    var alreadyFlag = !!(ent && ent.flag && progress.flags[ent.flag]);
    // 이미 클리어한 보스/중간보스 재도전(또는 이미 클리어한 장)이면 해금·컷씬을 반복하지 않는다
    var isRematch = !!battle.rematch || alreadyFlag || !!(chapter && progress.chapterCleared[chapter.id]);
    if (ent && ent.flag) progress.flags[ent.flag] = true;
    if (midChapter) {
      // 중간 보스: 격파하면 안쪽 보스 방으로 가는 길이 열리고, 그 자리에 「재도전」 인장이 남는다.
      if (!isRematch) {
        saveHero(); saveGear(); saveProgress();
        updateHud();
        A.sfx('clear');
        stageFlash();
        await wait(260);
        var mn = midChapter.midbossName || battle.name;
        await say(mn + josa(mn, '이', '가') + ' 쓰러졌다!\n안쪽 보스 방으로 가는 길이 열렸다!', 2100);
      } else {
        var rmn = battle.name;
        saveHero(); saveGear(); saveProgress();
        updateHud();
        A.sfx('clear');
        await say('다시 ' + rmn + josa(rmn, '을', '를') + ' 물리쳤다!', 1400);
      }
      battle = null;
      setChrome('field');
      A.bgm(curMap().bgm);
      updateHud();
      encounterGrace = 3;
      return;
    }
    if (chapter) {
      if (!isRematch) {
        progress.chapterCleared[chapter.id] = true;
        if (chapter.nextTown && progress.unlockedChapters.indexOf(chapter.id + 1) < 0) {
          progress.unlockedChapters.push(chapter.id + 1);
          progress.unlockedChapters.sort(function (a, b) { return a - b; });
        }
        if (wasFinal) {
          progress.clears = (progress.clears || 0) + 1;
          saveGame();
          battle = null;
          A.stopBgm();
          A.sfx('clear');
          stageFlash();
          await wait(600);
          showEnding();
          return;
        }
        saveHero(); saveGear(); saveProgress();
        updateHud();
        A.stopBgm();
        A.sfx('clear');
        stageFlash();
        await wait(260);
        await say(chapter.clearLine, 2100);
        if (chapter.nextTown) {
          var nm = chapter.nextTownName;
          await say('새로운 마을 「' + nm + '」' + josa(nm, '이', '가') + ' 열렸다!\n메뉴의 「이동」이나 날개의 깃털로도 갈 수 있다.', 2200);
        }
        battle = null;
        setChrome('field');
        A.bgm(curMap().bgm);
        updateHud();
        encounterGrace = 3;
        return;
      }
      // 재도전 승리: 경험치·골드·전투 보상은 위에서 정상 지급됐고,
      // 클리어 기록·관문 해금·진행 플래그는 그대로 유지한다.
      // 엔딩 크레딧·"새로운 마을" 컷씬 없이 짧은 승리 메시지만 보여 주고 필드로 복귀.
      var rematchName = battle.name;
      saveHero(); saveGear(); saveProgress();
      updateHud();
      A.sfx('clear');
      await say('다시 ' + rematchName + josa(rematchName, '을', '를') + ' 물리쳤다!', 1400);
      battle = null;
      setChrome('field');
      A.bgm(curMap().bgm);
      updateHud();
      encounterGrace = 3;
      return;
    }
    saveHero(); saveGear(); saveProgress();
    battle = null;
    setChrome('field');
    A.bgm(curMap().bgm);
    updateHud();
    encounterGrace = 3;
  }
  async function finishBattleWithWing() {
    if (battle) battle.ended = true;
    hideCmd(); hideSub();
    $('fade').classList.add('show');
    await wait(380);
    battle = null;
    var chW = chapterOfMap(progress.map);
    var town = D.maps[chW.townMap];
    var sp = town.spawn;
    placePlayer(chW.townMap, sp.x, sp.y, sp.dir);
    progress.map = chW.townMap; progress.x = sp.x; progress.y = sp.y; progress.dir = sp.dir; progress.holySteps = 0;
    setChrome('field');
    A.bgm(town.bgm);
    updateHud();
    showToast(town.name);
    saveProgress();
    $('fade').classList.remove('show');
    await wait(280);
    await say('날개의 깃털이 빛나며 순식간에 ' + chW.townName + '에 도착했다!', 1400);
    encounterGrace = 3;
  }
  async function loseBattle() {
    if (!battle || battle.ended) return;
    battle.ended = true;
    hideCmd(); hideSub();
    A.sfx('gameover');
    await say('용사는 눈앞이 깜깜해졌다...', 1500);
    var lost = Math.floor(hero.gold / 2);
    hero.gold -= lost;
    $('fade').classList.add('show');
    await wait(520);
    hero.hp = hMaxHp();
    hero.mp = hMaxMp();
    battle = null;
    var chD = chapterOfMap(progress.map);
    var townD = D.maps[chD.townMap];
    var spD = townD.spawn;
    placePlayer(chD.townMap, spD.x, spD.y, spD.dir);
    progress.map = chD.townMap; progress.x = spD.x; progress.y = spD.y; progress.dir = spD.dir;
    progress.holySteps = 0;
    setChrome('field');
    updateHud();
    A.bgm(townD.bgm);
    showToast(townD.name);
    await wait(300);
    $('fade').classList.remove('show');
    await wait(320);
    await say('눈을 뜨니 ' + chD.townName + josa(chD.townName, '이었다', '였다') + '. 마을 사람들이 걱정스레 내려다본다.', 1700);
    if (lost > 0) await say('마을 사람: 큰일 날 뻔했군... 주머니의 ' + lost + 'G를 잃었지만, 살아 있는 게 어디인가.', 1900);
    else await say('마을 사람: 정신이 드는가? 살아 돌아오니 다행이네.', 1600);
    await say('마을 사람: 자네의 여정은 여기 기록해 두겠네. 다시 힘내게.', 1600);
    saveHero(); saveProgress();
    encounterGrace = 2;
  }
  function updateBattle(dt) {
    if (!battle) return;
    progress.playtime += dt;
    if (battle.shake > 0) battle.shake = Math.max(0, battle.shake - dt);
    if (battle.flash > 0) battle.flash = Math.max(0, battle.flash - dt);
    if (battle.dead) battle.dieT += dt;
    var i;
    for (i = battle.fx.length - 1; i >= 0; i--) { battle.fx[i].t += dt; if (battle.fx[i].t > battle.fx[i].dur) battle.fx.splice(i, 1); }
    for (i = battle.popups.length - 1; i >= 0; i--) { battle.popups[i].t += dt; if (battle.popups[i].t > battle.popups[i].dur) battle.popups.splice(i, 1); }
  }

  /* ================= 엔딩 ================= */
  function endingButtons() { return [$('btnKeepPlaying'), $('btnEndingNew')]; }
  function updateEndingSel() {
    var btns = endingButtons();
    btns.forEach(function (b, i) { b.classList.toggle('selected', i === endingSel); });
  }
  function showEnding() {
    setChrome('ending');
    hideMsgWindow();
    $('endingScreen').classList.remove('hidden');
    $('endingText').textContent = '별을 삼킨 고대신 아스트라가 쓰러지자,\n심연에 삼켜졌던 별빛이 온 세계로 돌아왔다.\n\n별빛 마을에서 시작해 푸른항구, 단풍 고갯마을, 설원 온천마을, 성광의 요새,\n그리고 황금 사막마을 · 하늘섬 구름마을 · 붉은 용암마을 · 고대 유적마을 · 별의 끝 성소까지 —\n열 마을의 이야기가 하나로 이어졌다.\n\n용사의 이름은 별빛과 함께 영원히 전해지게 된다.';
    var wname = D.weapons[hero.weapon].name + (hero.weaponBonus ? ' (+' + hero.weaponBonus + ')' : '');
    $('endingStats').textContent = D.chapters.length + '/' + D.chapters.length + '장 클리어 · Lv ' + hero.lv + ' · ' + wname + '\n플레이 시간 ' + fmtTime(progress.playtime) + ' · 클리어 ' + progress.clears + '회';
    endingSel = 0;
    updateEndingSel();
    A.bgm('title');
  }
  function keepExploring() {
    $('endingScreen').classList.add('hidden');
    setChrome('field');
    var lastCh = D.chapters[D.chapters.length - 1];
    var dg = D.maps[lastCh.dungeonMap];
    var bx = 10, by = 4;
    var be = null;
    for (var i = 0; i < dg.entities.length; i++) if (dg.entities[i].type === 'boss') be = dg.entities[i];
    if (be && dg.rows[be.y + 1] && dg.rows[be.y + 1][be.x] !== undefined && D.blockedTiles.indexOf(dg.rows[be.y + 1][be.x]) < 0) { bx = be.x; by = be.y + 1; }
    placePlayer(lastCh.dungeonMap, bx, by, 'up');
    progress.map = lastCh.dungeonMap; progress.x = bx; progress.y = by; progress.dir = 'up';
    A.bgm(dg.bgm);
    updateHud();
    saveProgress();
    say('심연의 왕좌는 정적에 잠겨 있다. 열린 열 마을을 이어서 탐험해 보자!', 1600);
  }

  /* ================= 타이틀 화면 ================= */
  function titleButtons() {
    var list = [$('btnNewGame')];
    if (!$('btnContinue').classList.contains('hidden')) list.push($('btnContinue'));
    return list;
  }
  function updateTitleSel() {
    var btns = titleButtons();
    if (titleSel >= btns.length) titleSel = 0;
    btns.forEach(function (b, i) { b.classList.toggle('selected', i === titleSel); });
  }
  function showTitle() {
    setChrome('title');
    var has = peekSave();
    $('btnContinue').classList.toggle('hidden', !has);
    if (has) $('btnContinue').disabled = false;
    titleSel = has ? 1 : 0; // 저장이 있으면 '이어하기'를 기본 선택
    updateTitleSel();
    $('endingScreen').classList.add('hidden');
    $('titleScreen').classList.remove('hidden');
    if (!hero) { hero = defaultHero(); progress = defaultProgress(); updateHud(); }
    if (audioUnlocked) A.bgm('title');
  }
  function resetLocalSave() {
    // 새 게임: 이전 로컬 기록(hero·gear·progress)만 지우고 새 기록으로 덮어쓴다.
    // 다른 게임·로비의 localStorage 키는 절대 건드리지 않는다.
    clearLocalSave();
  }
  async function startNewGame() {
    unlockAudio();
    hideMsgWindow();
    hero = defaultHero();
    progress = defaultProgress();
    hasGameState = true;
    var sp = D.maps.village.spawn;
    placePlayer('village', sp.x, sp.y, sp.dir);
    progress.map = 'village'; progress.x = sp.x; progress.y = sp.y; progress.dir = sp.dir;
    encounterGrace = 0;
    $('titleScreen').classList.add('hidden');
    $('endingScreen').classList.add('hidden');
    closeMenu(); closeShop();
    setChrome('field');
    updateHud();
    resetLocalSave();
    saveGame();
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    A.bgm('village');
    showToast(D.maps.village.name);
    await wait(320);
    await say('하늘의 별빛이 하나둘 사라지던 날...\n용사는 촌장의 부름을 받고 별빛 마을에 섰다.', 1900);
    await say('촌장의 집 앞에서 촌장을 만나 이야기를 들어 보자.', 1800);
  }
  async function continueGame() {
    unlockAudio();
    hideMsgWindow();
    if (!loadGame()) { hero = defaultHero(); progress = defaultProgress(); }
    placePlayer(progress.map, progress.x, progress.y, progress.dir);
    $('titleScreen').classList.add('hidden');
    $('endingScreen').classList.add('hidden');
    closeMenu(); closeShop();
    setChrome('field');
    updateHud();
    if (window.ArcadeStats) window.ArcadeStats.countPlay();
    A.bgm(D.maps[player.map].bgm);
    showToast(D.maps[player.map].name);
    await wait(250);
    await say('이어서 모험을 떠나자!', 1100);
  }

  /* ================= 맵 레이어 캐시 ================= */
  function clampCam(cam, viewSize, mapSize) {
    if (mapSize <= viewSize) return -(viewSize - mapSize) / 2;
    return clamp(cam, 0, mapSize - viewSize);
  }
  function getMapLayer(mapId) {
    if (layerCache[mapId]) return layerCache[mapId];
    var m = D.maps[mapId];
    var w = m.rows[0].length, h = m.rows.length;
    var cv = document.createElement('canvas');
    cv.width = w * 16; cv.height = h * 16;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    var anim = [];
    var themeTiles = (S.themes && m.theme && S.themes[m.theme]) ? S.themes[m.theme] : null;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var ch = m.rows[y][x];
        var tl = (themeTiles && themeTiles[ch]) || S.tiles[ch];
        if (!tl) continue;
        if (tl.mode === 'anim') { anim.push({ x: x, y: y, tl: tl }); continue; }
        var img;
        if (tl.mode === 'variant') img = tl.list[Math.floor(thash(x, y, 17) * tl.list.length)];
        else img = tl.list[0];
        c.drawImage(img, x * 16, y * 16);
      }
    }
    layerCache[mapId] = { canvas: cv, anim: anim };
    return layerCache[mapId];
  }

  /* ================= 렌더: 필드 ================= */
  function drawSprite(c, spr, x, y) { c.drawImage(spr, x, y); }
  function drawEntity(c, e, sx, sy, now) {
    if (e.type === 'npc') {
      var person = S.npcs[e.sprite];
      if (person) drawSprite(c, person.down[(Math.floor(now / 700) + e.x) % 8 === 0 ? 1 : 0], sx, sy);
      else drawSprite(c, S.field.well, sx, sy);
    } else if (e.type === 'sign') {
      drawSprite(c, S.field.sign, sx, sy);
    } else if (e.type === 'chest') {
      var opened = progress.flags['chest_' + e.id];
      drawSprite(c, opened ? S.field.chestOpen : S.field.chest, sx, sy);
    } else if (e.type === 'boss' || e.type === 'midboss') {
      if (progress.flags[e.flag]) {
        // 격파한 보스 자리: 빛나는 「재도전」 인장(룬 비석 + 마법진)
        drawSprite(c, S.field.rematchSeal, sx, sy);
      } else {
        var bob = Math.round(Math.sin(now / 360) * 1);
        // 보스 기운
        c.fillStyle = e.type === 'midboss' ? 'rgba(230,150,40,0.26)' : 'rgba(200,30,60,0.25)';
        c.fillRect(sx + 2, sy + 12 + bob, 12, 2);
        drawSprite(c, S.field[e.sprite] || S.field.berzerk, sx, sy + bob);
      }
    }
  }
  /* 재도전 인장 발광(보랏빛·금빛 맥동) + 「재도전」 라벨 — 어둠 효과 뒤에 그려 동굴에서도 빛난다 */
  function drawRematchSealFx(c, sx, sy, now) {
    var pulse = 0.5 + 0.5 * Math.sin(now / 300);
    var cx = sx + 8, cy = sy + 8;
    var rad = 18 + Math.round(pulse * 5);
    var g = c.createRadialGradient(cx, cy, 1, cx, cy, rad);
    var pa = (0.30 + 0.22 * pulse).toFixed(2);
    var ga = (0.12 + 0.12 * pulse).toFixed(2);
    g.addColorStop(0, 'rgba(190,140,255,' + pa + ')');
    g.addColorStop(0.55, 'rgba(255,214,120,' + ga + ')');
    g.addColorStop(1, 'rgba(160,100,255,0)');
    c.fillStyle = g;
    c.fillRect(Math.round(cx - rad), Math.round(cy - rad), rad * 2, rad * 2);
    // 위로 떠오르는 빛가루
    for (var i = 0; i < 4; i++) {
      var ph = (now / 1300 + i * 0.25) % 1;
      var fx = cx + Math.sin(i * 2.1 + now / 420) * (5 + (i % 2) * 2);
      var fy = cy + 4 - ph * 18;
      c.fillStyle = i % 2 ? 'rgba(255,232,140,' + (1 - ph).toFixed(2) + ')' : 'rgba(214,176,255,' + (1 - ph).toFixed(2) + ')';
      c.fillRect(Math.round(fx), Math.round(fy), 1, 1);
    }
    // 「재도전」 표식 라벨 — 반투명 어두운 알약 배경 + 진한 외곽선 + 또렷한 10px 폰트로 어디서나 선명하게
    var text = '재도전';
    c.save();
    c.font = 'bold 10px Galmuri11, "Press Start 2P", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var tw = Math.ceil(c.measureText(text).width);
    var padX = 5, ph = 15, lw = tw + padX * 2;
    var lx = clamp(Math.round(cx - lw / 2), 1, Math.max(1, view.w - lw - 1));
    var pillTop = clamp(Math.round(sy - 4 - ph / 2), 1, Math.max(1, view.h - ph - 1));
    var pillCy = pillTop + ph / 2;
    var rr0 = 4;
    c.beginPath();
    c.moveTo(lx + rr0, pillTop); c.lineTo(lx + lw - rr0, pillTop); c.quadraticCurveTo(lx + lw, pillTop, lx + lw, pillTop + rr0);
    c.lineTo(lx + lw, pillTop + ph - rr0); c.quadraticCurveTo(lx + lw, pillTop + ph, lx + lw - rr0, pillTop + ph);
    c.lineTo(lx + rr0, pillTop + ph); c.quadraticCurveTo(lx, pillTop + ph, lx, pillTop + ph - rr0);
    c.lineTo(lx, pillTop + rr0); c.quadraticCurveTo(lx, pillTop, lx + rr0, pillTop);
    c.closePath();
    c.fillStyle = 'rgba(8,6,22,0.9)';
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = pulse > 0.5 ? 'rgba(255,226,110,0.95)' : 'rgba(196,158,255,0.92)';
    c.stroke();
    c.lineJoin = 'round';
    c.lineWidth = 2.5;
    c.strokeStyle = '#0a0618';
    c.strokeText(text, lx + lw / 2, pillCy + 0.5);
    c.fillStyle = pulse > 0.5 ? '#fff6c0' : '#ecd8ff';
    c.fillText(text, lx + lw / 2, pillCy + 0.5);
    c.restore();
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  }
  function drawMinimap(now) {
    var cv = $('minimap');
    if (!cv || !player) return;
    var m = D.maps[player.map];
    if (!m) return;
    var W = m.rows[0].length, H = m.rows.length;
    var c = cv.getContext('2d');
    if (!c) return;
    var size = cv.width;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, size, size);
    c.fillStyle = 'rgba(5,6,18,0.86)'; c.fillRect(0, 0, size, size);
    var sc = Math.min((size - 6) / W, (size - 6) / H);
    var ox = (size - W * sc) / 2, oy = (size - H * sc) / 2;
    var cell = Math.max(1, Math.ceil(sc));
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var ch = m.rows[y][x];
        if (D.blockedTiles.indexOf(ch) >= 0) continue;
        if (ch === 'W') c.fillStyle = 'rgba(70,150,240,0.65)';
        else if (ch === 'L') c.fillStyle = 'rgba(255,110,40,0.75)';
        else if (ch === '=' || ch === 'B') c.fillStyle = 'rgba(230,220,170,0.75)';
        else c.fillStyle = 'rgba(110,140,210,0.42)';
        c.fillRect(Math.floor(ox + x * sc), Math.floor(oy + y * sc), cell, cell);
      }
    }
    // 돌출 지점: 포탈 · 상자 · 보스
    for (var i = 0; i < m.entities.length; i++) {
      var e = m.entities[i];
      var ex = Math.floor(ox + e.x * sc), ey = Math.floor(oy + e.y * sc);
      if (e.type === 'chest') {
        if (progress.flags['chest_' + e.id]) continue;
        c.fillStyle = '#ffd24a'; c.fillRect(ex, ey, cell + 1, cell + 1);
      } else if (e.type === 'boss' || e.type === 'midboss') {
        c.fillStyle = progress.flags[e.flag] ? '#b08cff' : (e.type === 'midboss' ? '#ffa53a' : '#ff5a6a');
        c.fillRect(ex, ey, cell + 1, cell + 1);
      } else if (e.type === 'sign') {
        c.fillStyle = 'rgba(200,200,230,0.8)'; c.fillRect(ex, ey, cell, cell);
      }
    }
    var portals = m.portals || {};
    for (var pc in portals) {
      if (!Object.prototype.hasOwnProperty.call(portals, pc)) continue;
      for (var py = 0; py < H; py++) for (var px2 = 0; px2 < W; px2++) {
        if (m.rows[py][px2] !== pc) continue;
        c.fillStyle = '#7fe8ff';
        c.fillRect(Math.floor(ox + px2 * sc), Math.floor(oy + py * sc), cell + 1, cell + 1);
      }
    }
    // 현재 위치(깜빡이는 흰 점)
    var plx = Math.floor(ox + player.px * sc), ply = Math.floor(oy + player.py * sc);
    var blink = 0.55 + 0.45 * Math.sin(now / 220);
    c.fillStyle = 'rgba(255,255,255,' + blink.toFixed(2) + ')';
    c.fillRect(plx - 1, ply - 1, cell + 2, cell + 2);
    c.fillStyle = '#ffe066';
    c.fillRect(plx, ply, cell, cell);
  }
  function renderField(now) {
    var c = ctx, W = view.w, H = view.h;
    var m = curMap();
    var layer = getMapLayer(player.map);
    var mapW = m.rows[0].length * 16, mapH = m.rows.length * 16;
    var pcx = player.px * 16 + 8, pcy = player.py * 16 + 8;
    var camX = Math.round(clampCam(pcx - W / 2, W, mapW));
    var camY = Math.round(clampCam(pcy - H / 2, H, mapH));
    c.fillStyle = '#05050c';
    c.fillRect(0, 0, W, H);
    c.drawImage(layer.canvas, -camX, -camY);
    // 애니메이션 타일 (물/횃불)
    var tframe = Math.floor(now / 420);
    for (var i = 0; i < layer.anim.length; i++) {
      var a = layer.anim[i];
      var ax = a.x * 16 - camX, ay = a.y * 16 - camY;
      if (ax < -16 || ay < -16 || ax > W || ay > H) continue;
      var tl = a.tl;
      var fr = tl.list[(tframe + a.x * 3 + a.y) % tl.list.length];
      c.drawImage(fr, ax, ay);
    }
    // 엔티티 + 용사 (y 순서로 정렬)
    var list = [];
    for (var k = 0; k < m.entities.length; k++) {
      var e = m.entities[k];
      if (!entityVisible(e)) continue;
      var ex = e.x * 16 - camX, ey = e.y * 16 - camY;
      if (ex < -24 || ey < -24 || ex > W + 8 || ey > H + 8) continue;
      list.push({ y: e.y, kind: 'e', e: e, sx: ex, sy: ey });
    }
    var pframe = player.moving ? 1 : 0;
    var pspr = S.hero[player.dir][pframe];
    var pxs = Math.round(player.px * 16) - camX;
    var pys = Math.round(player.py * 16) - camY;
    list.push({ y: player.py, kind: 'p', spr: pspr, sx: pxs, sy: pys });
    list.sort(function (a, b) { return a.y - b.y; });
    // 용사 그림자
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (var d = 0; d < list.length; d++) {
      if (list[d].kind === 'p') c.fillRect(list[d].sx + 3, list[d].sy + 14, 10, 2);
    }
    for (var j = 0; j < list.length; j++) {
      var it = list[j];
      if (it.kind === 'p') drawSprite(c, it.spr, it.sx, it.sy);
      else drawEntity(c, it.e, it.sx, it.sy, now);
    }
    // 동굴/마왕성 어둠 효과
    if (m.dark) {
      var psx = player.px * 16 - camX + 8, psy = player.py * 16 - camY + 8;
      var tint = m.darkColor || '4,4,14';
      var rad = c.createRadialGradient(psx, psy, 26, psx, psy, m.darkRad || 118);
      rad.addColorStop(0, 'rgba(' + tint + ',0)');
      rad.addColorStop(0.55, 'rgba(' + tint + ',0.2)');
      rad.addColorStop(1, 'rgba(' + tint + ',0.8)');
      c.fillStyle = rad;
      c.fillRect(0, 0, W, H);
    }
    // 격파한 보스 자리의 「재도전」 인장 발광 (어둠 효과 뒤에 겹쳐 그려 동굴에서도 빛나게)
    for (var bse = 0; bse < m.entities.length; bse++) {
      var be = m.entities[bse];
      if (!isBossSeal(be)) continue;
      var bsx = be.x * 16 - camX, bsy = be.y * 16 - camY;
      if (bsx < -24 || bsy < -32 || bsx > W + 8 || bsy > H + 8) continue;
      drawRematchSealFx(c, bsx, bsy, now);
    }
    // 같은 맵에 있는 다른 플레이어(멀티 프레즌스) 표시
    drawRemotePlayers(c, camX, camY, W, H);
    drawMinimap(now);
  }

  /* ================= 렌더: 타이틀 · 엔딩 야경 ================= */
  function drawCastleSil(c, cx, hor, now, mode) {
    // 뒤 glow
    if (mode === 'ending') {
      var rg = c.createRadialGradient(cx, hor - 34, 4, cx, hor - 34, 74);
      rg.addColorStop(0, 'rgba(255,214,130,0.42)');
      rg.addColorStop(1, 'rgba(255,214,130,0)');
      c.fillStyle = rg;
      c.fillRect(cx - 80, hor - 110, 160, 120);
    }
    var body = mode === 'ending' ? '#1c1236' : '#0a0e26';
    var edge = mode === 'ending' ? '#5a4a9a' : '#3a4490';
    function R(x, y, w, h, col) { c.fillStyle = col || body; c.fillRect(Math.round(cx + x), Math.round(hor + y), w, h); }
    // 중앙 성벽 & 탑
    R(-42, -30, 84, 30);
    R(-56, -48, 14, 48);
    R(42, -48, 14, 48);
    R(-16, -62, 32, 62);
    R(-8, -78, 16, 16);
    // 첨탑
    R(-58, -54, 18, 6); R(-50, -62, 6, 8);
    R(40, -54, 18, 6); R(44, -62, 6, 8);
    R(-8, -86, 16, 8); R(-2, -94, 4, 8);
    // 성벽 톱니
    for (var i = -42; i < 42; i += 6) { if (i < -16 || i > 16) R(i, -34, 3, 4); }
    // 테두리 하이라이트
    c.fillStyle = edge;
    c.fillRect(Math.round(cx - 16), Math.round(hor - 62), 1, 62);
    c.fillRect(Math.round(cx - 56), Math.round(hor - 48), 1, 48);
    c.fillRect(Math.round(cx + 55), Math.round(hor - 48), 1, 48);
    c.fillRect(Math.round(cx - 16), Math.round(hor - 62), 32, 1);
    // 창문 불빛
    var fl = (Math.sin(now / 380) > -0.7);
    c.fillStyle = '#ffd66a';
    c.fillRect(Math.round(cx - 12), Math.round(hor - 48), 2, 3);
    c.fillRect(Math.round(cx + 10), Math.round(hor - 40), 2, 3);
    c.fillRect(Math.round(cx - 50), Math.round(hor - 38), 2, 3);
    if (fl) c.fillRect(Math.round(cx + 47), Math.round(hor - 38), 2, 3);
    // 중앙 붉은 창
    c.fillStyle = mode === 'ending' ? '#ffe9a8' : '#c8406a';
    c.fillRect(Math.round(cx - 3), Math.round(hor - 52), 6, 8);
    c.fillStyle = '#2a0a1e';
    c.fillRect(Math.round(cx - 1), Math.round(hor - 50), 2, 6);
    // 성문
    c.fillStyle = '#05060f';
    c.fillRect(Math.round(cx - 7), Math.round(hor - 16), 14, 16);
    c.fillStyle = edge;
    c.fillRect(Math.round(cx - 8), Math.round(hor - 17), 16, 1);
  }
  function drawNightScene(c, W, H, now, mode) {
    var g = c.createLinearGradient(0, 0, 0, H);
    if (mode === 'ending') {
      g.addColorStop(0, '#0c1648'); g.addColorStop(0.42, '#2a2a78'); g.addColorStop(0.66, '#9a5a90'); g.addColorStop(0.8, '#f0a860'); g.addColorStop(1, '#231428');
    } else {
      g.addColorStop(0, '#050920'); g.addColorStop(0.42, '#101a54'); g.addColorStop(0.68, '#2a2a76'); g.addColorStop(0.82, '#3a2a6a'); g.addColorStop(1, '#07081a');
    }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 별
    var nStars = Math.floor(W * H / 420);
    for (var i = 0; i < nStars; i++) {
      var sx = Math.floor(thash(i, 1, 3) * W);
      var sy = Math.floor(thash(i, 2, 5) * H * 0.74);
      var tw = 0.5 + 0.5 * Math.sin(now / 620 + i * 1.7);
      var b = thash(i, 3, 7);
      var col = b > 0.78 ? '255,238,190' : '190,212,255';
      var a = (mode === 'ending' ? 0.55 : 0.35) + 0.55 * tw * (0.5 + b * 0.5);
      c.fillStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')';
      var sz = b > 0.93 ? 2 : 1;
      c.fillRect(sx, sy, sz, sz);
      if (b > 0.965) {
        c.fillRect(sx - 1, sy + (sz > 1 ? 0 : 0), 1, 1); c.fillRect(sx + sz, sy, 1, 1);
        c.fillRect(sx, sy - 1, 1, 1); c.fillRect(sx, sy + sz, 1, 1);
      }
    }
    // 달
    var mx = Math.floor(W * 0.8), my = Math.floor(H * 0.14);
    c.fillStyle = 'rgba(255,240,190,0.16)';
    c.beginPath(); c.arc(mx, my, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff2c0';
    c.beginPath(); c.arc(mx, my, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = mode === 'ending' ? '#ffe2a0' : '#f2dca0';
    c.beginPath(); c.arc(mx - 3, my - 2, 2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(mx + 4, my + 3, 1.5, 0, Math.PI * 2); c.fill();
    // 유성
    var cyc = mode === 'ending' ? 3600 : 5200;
    var ph = (now % cyc) / cyc;
    if (ph < 0.2) {
      var p = ph / 0.2;
      var x0 = W * 0.12 + p * W * 0.55, y0 = H * 0.08 + p * H * 0.2;
      c.strokeStyle = 'rgba(255,248,210,' + (0.9 * (1 - p)).toFixed(2) + ')';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - 14, y0 - 8); c.stroke();
      c.fillStyle = 'rgba(255,255,240,' + (1 - p).toFixed(2) + ')';
      c.fillRect(Math.round(x0) - 1, Math.round(y0) - 1, 3, 3);
    }
    // 지평선 산
    var hor = Math.floor(H * 0.74);
    c.fillStyle = mode === 'ending' ? '#2a1a48' : '#0c1134';
    for (var mxp = -10; mxp < W + 20; mxp += 24) {
      var mh = 16 + Math.floor(thash(mxp, 4, 11) * 24);
      c.beginPath();
      c.moveTo(mxp - 14, hor);
      c.lineTo(mxp, hor - mh);
      c.lineTo(mxp + 14, hor);
      c.closePath(); c.fill();
    }
    // 성 실루엣
    drawCastleSil(c, Math.floor(W / 2), hor, now, mode);
    // 땅
    var g2 = c.createLinearGradient(0, hor, 0, H);
    if (mode === 'ending') { g2.addColorStop(0, '#241338'); g2.addColorStop(1, '#0d0718'); }
    else { g2.addColorStop(0, '#0a1028'); g2.addColorStop(1, '#05060f'); }
    c.fillStyle = g2; c.fillRect(0, hor, W, H - hor);
    // 언덕 (계단식)
    var hillX = Math.floor(W * 0.17);
    c.fillStyle = mode === 'ending' ? '#1c1030' : '#0c1430';
    for (var hi = 0; hi < 12; hi++) {
      var hw = 54 - hi * 3, hyy = hor + 8 + hi * 2;
      c.fillRect(Math.round(hillX - hw / 2), hyy, hw, 3);
    }
    // 용사 (뒷모습으로 성을 바라봄)
    var frame = Math.floor(now / 640) % 2;
    var hspr = S.hero.up[frame === 0 ? 0 : 1];
    c.imageSmoothingEnabled = false;
    c.drawImage(hspr, Math.round(hillX) - 16, Math.round(hor + 12), 32, 32);
    // 별빛 반짝임 입자
    for (var pi = 0; pi < 10; pi++) {
      var px = (thash(pi, 7, 13) * W + now * 0.006 * (pi % 3 + 1)) % W;
      var py = hor - 10 - thash(pi, 8, 17) * H * 0.3 + Math.sin(now / 900 + pi) * 4;
      c.fillStyle = 'rgba(255,230,150,' + (0.35 + 0.35 * Math.sin(now / 500 + pi * 2)).toFixed(2) + ')';
      c.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
  }
  function renderTitle(now) { drawNightScene(ctx, view.w, view.h, now, 'title'); }
  function renderEnding(now) { drawNightScene(ctx, view.w, view.h, now, 'ending'); }

  /* ================= 렌더: 전투 ================= */
  function bgGrad(c, W, H, stops) {
    var g = c.createLinearGradient(0, 0, 0, H);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function drawBattleBg(c, W, H, bg, now) {
    var hor = Math.floor(H * 0.56);
    var i, x;
    if (bg === 'field') {
      bgGrad(c, W, H, [[0, '#2a5cc4'], [0.42, '#78b4f0'], [0.56, '#5aa845'], [1, '#356e2c']]);
      // 구름
      for (i = 0; i < 3; i++) {
        var cx = ((now * 0.004 + i * 95) % (W + 60)) - 30;
        var cy = 30 + i * 26;
        c.fillStyle = 'rgba(255,255,255,0.75)';
        c.fillRect(Math.round(cx), cy, 34, 6); c.fillRect(Math.round(cx + 6), cy - 4, 20, 5); c.fillRect(Math.round(cx + 12), cy + 5, 14, 3);
      }
      // 먼 언덕
      c.fillStyle = '#3f8a3a';
      for (x = 0; x < W; x += 12) { var hh = 8 + Math.round(Math.sin(x * 0.06) * 5); c.fillRect(x, hor - hh, 12, hh); }
      c.fillStyle = '#4a9a40';
      for (x = 0; x < W; x += 16) { var hh2 = 5 + Math.round(Math.cos(x * 0.09) * 3); c.fillRect(x, hor - hh2 + 4, 16, hh2); }
      // 땅 디테일
      c.fillStyle = 'rgba(30,70,25,0.5)';
      for (i = 0; i < 22; i++) {
        var gx = Math.floor(thash(i, 1, 3) * W), gy = hor + 10 + Math.floor(thash(i, 2, 5) * (H - hor - 16));
        c.fillRect(gx, gy, 3, 1);
      }
    } else if (bg === 'forest') {
      bgGrad(c, W, H, [[0, '#0f2418'], [0.5, '#1f4630'], [0.56, '#1a3a2a'], [1, '#0e2218']]);
      // 나무 기둥
      for (i = 0; i < 4; i++) {
        var tx = i < 2 ? 8 + i * 26 : W - 36 - (i - 2) * 26;
        c.fillStyle = '#2a1a12'; c.fillRect(tx, 0, 14, H);
        c.fillStyle = '#3e2a1c'; c.fillRect(tx + 2, 0, 4, H);
        c.fillStyle = '#12281a'; c.fillRect(tx - 6, 0, 26, 40 + i * 8);
      }
      c.fillStyle = '#12281a';
      for (x = 0; x < W; x += 14) c.fillRect(x, 0, 14, 14 + Math.round(thash(x, 3, 9) * 16));
      // 빛줄기
      c.fillStyle = 'rgba(180,240,150,0.07)';
      c.fillRect(W * 0.3, 0, 18, hor); c.fillRect(W * 0.62, 0, 12, hor);
      c.fillStyle = 'rgba(20,50,30,0.5)';
      for (i = 0; i < 14; i++) c.fillRect(Math.floor(thash(i, 4, 6) * W), hor + 8 + Math.floor(thash(i, 5, 8) * (H - hor - 14)), 4, 1);
    } else if (bg === 'wasteland') {
      bgGrad(c, W, H, [[0, '#b0602a'], [0.35, '#e0a050'], [0.55, '#b98a55'], [1, '#7a5a38']]);
      // 해
      c.fillStyle = 'rgba(255,230,150,0.55)';
      c.beginPath(); c.arc(W * 0.72, H * 0.2, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff0b0';
      c.beginPath(); c.arc(W * 0.72, H * 0.2, 10, 0, Math.PI * 2); c.fill();
      // 메사
      c.fillStyle = '#7a4a30';
      c.fillRect(W * 0.05, hor - 26, 46, 26); c.fillRect(W * 0.02, hor - 34, 30, 8);
      c.fillRect(W * 0.7, hor - 18, 54, 18); c.fillRect(W * 0.74, hor - 26, 30, 8);
      c.fillStyle = '#5a3524';
      c.fillRect(W * 0.05, hor - 10, 46, 4); c.fillRect(W * 0.7, hor - 6, 54, 3);
      // 바위
      c.fillStyle = '#5e4a3a';
      c.fillRect(18, hor + 14, 16, 8); c.fillRect(22, hor + 10, 8, 4);
      c.fillRect(W - 44, hor + 24, 22, 10); c.fillRect(W - 38, hor + 18, 10, 6);
      c.fillStyle = 'rgba(80,55,35,0.5)';
      for (i = 0; i < 18; i++) c.fillRect(Math.floor(thash(i, 6, 2) * W), hor + 6 + Math.floor(thash(i, 7, 4) * (H - hor - 12)), 4, 1);
    } else if (bg === 'cave' || bg === 'caveboss') {
      bgGrad(c, W, H, [[0, '#07070f'], [0.4, '#161628'], [0.56, '#2c2c44'], [1, '#171728']]);
      // 종유석
      c.fillStyle = '#24243a';
      for (i = 0; i < 7; i++) {
        var sx2 = i * 36 + 10, sh = 22 + Math.round(thash(i, 2, 3) * 26);
        c.beginPath(); c.moveTo(sx2 - 8, 0); c.lineTo(sx2, sh); c.lineTo(sx2 + 8, 0); c.closePath(); c.fill();
      }
      // 바닥 석순
      c.fillStyle = '#1c1c30';
      c.beginPath(); c.moveTo(6, H); c.lineTo(22, hor - 6); c.lineTo(38, H); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(W - 40, H); c.lineTo(W - 22, hor - 2); c.lineTo(W - 4, H); c.closePath(); c.fill();
      // 수정
      var gl = 0.4 + 0.35 * Math.sin(now / 700);
      c.fillStyle = 'rgba(90,200,240,' + gl.toFixed(2) + ')';
      c.fillRect(Math.floor(W * 0.14), hor - 30, 3, 8); c.fillRect(Math.floor(W * 0.87), hor - 22, 3, 6);
      c.fillStyle = 'rgba(90,200,240,0.12)';
      c.beginPath(); c.arc(W * 0.15, hor - 28, 16, 0, Math.PI * 2); c.fill();
      if (bg === 'caveboss') {
        var lg = c.createLinearGradient(0, hor, 0, H);
        lg.addColorStop(0, 'rgba(255,110,30,0.55)'); lg.addColorStop(1, 'rgba(120,20,0,0.65)');
        c.fillStyle = lg; c.fillRect(0, hor, W, H - hor);
        for (i = 0; i < 10; i++) {
          var ey = hor - ((now * 0.02 + i * 23) % 70);
          c.fillStyle = 'rgba(255,170,60,' + (0.6 - ((hor - ey) / 120)).toFixed(2) + ')';
          c.fillRect(Math.floor(thash(i, 1, 9) * W), Math.round(ey), 2, 2);
        }
      }
      c.fillStyle = 'rgba(150,170,220,0.06)';
      for (i = 0; i < 12; i++) c.fillRect(Math.floor(thash(i, 8, 2) * W), hor + 8 + Math.floor(thash(i, 9, 4) * (H - hor - 12)), 5, 1);
    } else if (bg === 'castle') {
      bgGrad(c, W, H, [[0, '#12081e'], [0.45, '#251238'], [0.56, '#33204a'], [1, '#160c24']]);
      // 기둥
      for (i = 0; i < 2; i++) {
        var px2 = i === 0 ? 10 : W - 30;
        c.fillStyle = '#151020'; c.fillRect(px2, 0, 20, hor + 10);
        c.fillStyle = '#4a3a78'; c.fillRect(px2 + 3, 0, 14, hor + 10);
        c.fillStyle = '#7a6ab8'; c.fillRect(px2 + 5, 0, 3, hor + 10);
        c.fillStyle = '#f0c040'; c.fillRect(px2 - 2, ha0(hor), 24, 5); c.fillRect(px2 - 2, 10, 24, 5);
      }
      // 붉은 창
      c.fillStyle = '#5a1428'; c.fillRect(Math.floor(W / 2) - 14, 14, 28, 44);
      c.fillStyle = '#c8304a'; c.fillRect(Math.floor(W / 2) - 11, 17, 22, 38);
      c.fillStyle = '#1a0a14'; c.fillRect(Math.floor(W / 2) - 1, 17, 2, 38); c.fillRect(Math.floor(W / 2) - 11, 34, 22, 2);
      // 횃불
      for (i = 0; i < 2; i++) {
        var fx2 = i === 0 ? 34 : W - 38;
        var fh = 6 + Math.round(Math.sin(now / 110 + i) * 2);
        c.fillStyle = '#5a3a1e'; c.fillRect(fx2, hor - 34, 4, 10);
        c.fillStyle = '#ff8a2a'; c.fillRect(fx2 - 2, hor - 40 - fh, 8, fh + 6);
        c.fillStyle = '#ffe066'; c.fillRect(fx2, hor - 38 - fh, 4, fh);
        c.fillStyle = 'rgba(255,150,50,0.12)';
        c.beginPath(); c.arc(fx2 + 2, hor - 36, 24, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = 'rgba(90,70,140,0.25)';
      for (i = 0; i < 14; i++) c.fillRect(Math.floor(thash(i, 5, 7) * W), hor + 8 + Math.floor(thash(i, 6, 9) * (H - hor - 14)), 5, 1);
    } else if (bg === 'boss') {
      bgGrad(c, W, H, [[0, '#0c0118'], [0.4, '#2a0838'], [0.56, '#4a0f2c'], [1, '#14040e']]);
      // 소용돌이
      var cx3 = W / 2, cy3 = H * 0.36;
      for (i = 3; i >= 1; i--) {
        c.strokeStyle = 'rgba(160,40,200,' + (0.08 + i * 0.04) + ')';
        c.lineWidth = 4;
        c.beginPath(); c.arc(cx3, cy3, 26 + i * 16 + Math.sin(now / 600 + i) * 3, 0, Math.PI * 2); c.stroke();
      }
      // 번개
      if (Math.floor(now / 1400) % 3 === 0 && (now % 1400) < 120) {
        c.fillStyle = 'rgba(220,180,255,0.75)';
        var lx = W * 0.2 + thash(Math.floor(now / 1400), 1, 3) * W * 0.6;
        for (var ly = 0; ly < hor - 40; ly += 8) c.fillRect(Math.round(lx + Math.sin(ly * 0.7) * 5), ly, 2, 8);
      }
      // 어두운 왕좌
      c.fillStyle = '#12021a';
      c.fillRect(W / 2 - 34, hor - 52, 68, 52);
      c.fillRect(W / 2 - 44, hor - 68, 12, 68); c.fillRect(W / 2 + 32, hor - 68, 12, 68);
      c.fillRect(W / 2 - 20, hor - 72, 40, 12);
      // 바닥
      c.fillStyle = 'rgba(200,40,90,0.14)';
      c.beginPath(); c.ellipse(W / 2, hor + 34, 80, 22, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(90,20,120,0.35)';
      for (i = 0; i < 14; i++) c.fillRect(Math.floor(thash(i, 3, 8) * W), hor + 8 + Math.floor(thash(i, 4, 6) * (H - hor - 14)), 4, 1);
    } else if (bg === 'coast') {
      bgGrad(c, W, H, [[0, '#2a8ad8'], [0.38, '#8fd8ff'], [0.4, '#1f8fd8'], [0.56, '#3fb0f0'], [0.57, '#f0d9a0'], [1, '#c9955a']]);
      // 해
      c.fillStyle = 'rgba(255,244,180,0.75)'; c.beginPath(); c.arc(W * 0.78, H * 0.14, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(W * 0.78, H * 0.14, 8, 0, Math.PI * 2); c.fill();
      // 구름
      for (i = 0; i < 3; i++) { var ccx = ((now * 0.003 + i * 90) % (W + 60)) - 30, ccy = 16 + i * 18; c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(Math.round(ccx), ccy, 30, 5); c.fillRect(Math.round(ccx + 5), ccy - 4, 18, 4); }
      // 바다 물결
      for (i = 0; i < 12; i++) { var cwx = (i * 37 + now * 0.01) % W; c.fillStyle = i % 2 ? 'rgba(220,248,255,0.7)' : 'rgba(160,230,255,0.6)'; c.fillRect(Math.round(cwx), hor - 12 + (i % 4) * 4, 8, 1); }
      // 모래결 · 조개껍데기
      for (i = 0; i < 20; i++) { c.fillStyle = i % 3 ? 'rgba(200,150,90,0.45)' : 'rgba(255,240,200,0.6)'; c.fillRect(Math.floor(thash(i, 1, 5) * W), hor + 8 + Math.floor(thash(i, 2, 7) * (H - hor - 14)), 4, 1); }
      // 야자수 실루엣
      c.fillStyle = '#6b4a2a'; c.fillRect(8, hor - 60, 4, 64); c.fillRect(W - 12, hor - 48, 4, 52);
      c.fillStyle = '#1d6b3a'; for (i = 0; i < 4; i++) { c.fillRect(i * 5, hor - 66 + i * 3, 20, 4); c.fillRect(W - 22 - i * 5, hor - 54 + i * 3, 20, 4); }
      for (i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,255,255,0.55)'; var fwx = (i * 33 + now * 0.02) % W; c.fillRect(Math.round(fwx), hor - 6 + i * 3, 10, 1); }
    } else if (bg === 'coral' || bg === 'coralboss') {
      var deep = bg === 'coralboss';
      bgGrad(c, W, H, deep ? [[0, '#041226'], [0.45, '#0a2a5a'], [0.56, '#123a6a'], [1, '#081a34']] : [[0, '#062a3a'], [0.45, '#0f5a6a'], [0.56, '#1a5a6a'], [1, '#0c2a34']]);
      // 물속 빛줄기
      for (i = 0; i < 4; i++) { c.fillStyle = 'rgba(160,240,255,0.06)'; c.fillRect(Math.floor(W * 0.1 + i * W * 0.23), 0, 10 + i * 3, hor); }
      // 산호 가지
      function coralBranch(bx, col1, col2) {
        c.fillStyle = col1; c.fillRect(bx, hor - 34, 5, 36); c.fillRect(bx - 8, hor - 26, 8, 4); c.fillRect(bx + 5, hor - 20, 8, 4); c.fillRect(bx - 12, hor - 32, 5, 10); c.fillRect(bx + 11, hor - 28, 5, 10);
        c.fillStyle = col2; c.fillRect(bx + 1, hor - 30, 2, 4); c.fillRect(bx - 10, hor - 30, 2, 3); c.fillRect(bx + 13, hor - 26, 2, 3);
      }
      coralBranch(12, '#d85a8a', '#ff9ab8'); coralBranch(W - 20, '#e08a3a', '#ffd06a');
      if (!deep) coralBranch(Math.floor(W * 0.27), '#2aa8a0', '#7fe0d0');
      // 올라가는 물방울
      for (i = 0; i < 12; i++) {
        var cby = hor - ((now * 0.02 * (0.5 + (i % 3) * 0.3) + i * 31) % (hor + 20));
        var cbx = Math.floor(thash(i, 3, 9) * W);
        c.fillStyle = 'rgba(180,240,255,0.45)'; c.fillRect(cbx, Math.round(cby), 3, 3);
        c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(cbx + 1, Math.round(cby) + 1, 1, 1);
      }
      if (deep) {
        var pg = c.createRadialGradient(W / 2, H * 0.36, 6, W / 2, H * 0.36, 74); pg.addColorStop(0, 'rgba(90,220,255,0.25)'); pg.addColorStop(1, 'rgba(90,220,255,0)'); c.fillStyle = pg; c.fillRect(0, 0, W, hor + 20);
        for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(120,230,255,' + (0.12 + i * 0.05).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H * 0.38, 24 + i * 16 + Math.sin(now / 700 + i) * 3, 0, Math.PI * 2); c.stroke(); }
      }
      c.fillStyle = 'rgba(10,30,50,0.45)'; for (i = 0; i < 14; i++) c.fillRect(Math.floor(thash(i, 4, 6) * W), hor + 8 + Math.floor(thash(i, 5, 8) * (H - hor - 14)), 5, 1);
    } else if (bg === 'autumn') {
      bgGrad(c, W, H, [[0, '#e07a2a'], [0.3, '#ffbf6a'], [0.55, '#d86a2a'], [0.56, '#b8552a'], [1, '#6a2e18']]);
      c.fillStyle = 'rgba(255,230,150,0.5)'; c.beginPath(); c.arc(W * 0.24, H * 0.22, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(W * 0.24, H * 0.22, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a8481e'; for (x = 0; x < W; x += 14) { var ahh = 12 + Math.round(Math.sin(x * 0.07) * 6); c.fillRect(x, hor - ahh, 14, ahh); }
      c.fillStyle = '#4a2a12'; c.fillRect(8, 20, 8, hor - 20); c.fillRect(W - 18, 26, 8, hor - 26);
      c.fillStyle = '#c8382a'; c.fillRect(0, 4, 30, 26); c.fillRect(W - 32, 8, 32, 26); c.fillStyle = '#ff8a3a'; c.fillRect(4, 8, 14, 6); c.fillRect(W - 26, 12, 14, 6);
      // 흩날리는 낙엽
      for (i = 0; i < 16; i++) { var alx = (thash(i, 1, 4) * W + Math.sin(now / 900 + i) * 10 + now * 0.008 * (i % 3 + 1)) % W; var aly = (thash(i, 2, 6) * hor + now * 0.025 * (1 + i % 3)) % hor; c.fillStyle = i % 3 === 0 ? '#ffd24a' : (i % 3 === 1 ? '#e8502a' : '#ff9a3a'); c.fillRect(Math.round(alx), Math.round(aly), 3, 2); }
      c.fillStyle = 'rgba(90,30,10,0.4)'; for (i = 0; i < 20; i++) c.fillRect(Math.floor(thash(i, 6, 2) * W), hor + 8 + Math.floor(thash(i, 7, 4) * (H - hor - 14)), 5, 1);
    } else if (bg === 'ruins' || bg === 'ruinsboss') {
      var rboss = bg === 'ruinsboss';
      bgGrad(c, W, H, rboss ? [[0, '#1f1a12'], [0.45, '#4a3418'], [0.56, '#6a5028'], [1, '#2a2014']] : [[0, '#3a2a1a'], [0.45, '#6a4a2a'], [0.56, '#8a6a3a'], [1, '#4a3418']]);
      for (i = 0; i < 4; i++) {
        var rpx = i < 2 ? 10 + i * 30 : W - 34 - (i - 2) * 30;
        c.fillStyle = '#2a1e12'; c.fillRect(rpx, 0, 16, hor + 8);
        c.fillStyle = '#a8864a'; c.fillRect(rpx + 2, 0, 12, hor + 8);
        c.fillStyle = '#7a5e34'; c.fillRect(rpx + 5, 0, 2, hor + 8); c.fillRect(rpx + 9, 0, 2, hor + 8);
        c.fillStyle = '#ffe066'; c.fillRect(rpx + 2, 18, 12, 2); c.fillRect(rpx + 2, hor - 12, 12, 2);
      }
      for (i = 0; i < 5; i++) {
        var rrx = 20 + i * ((W - 40) / 4), rry = hor - 46, rgl = 0.4 + 0.3 * Math.sin(now / 500 + i);
        c.fillStyle = 'rgba(255,210,80,' + rgl.toFixed(2) + ')'; c.fillRect(Math.round(rrx), rry, 2, 6); c.fillRect(Math.round(rrx) - 2, rry + 2, 6, 2);
      }
      if (rboss) {
        var rg = c.createRadialGradient(W / 2, H * 0.36, 6, W / 2, H * 0.36, 80); rg.addColorStop(0, 'rgba(255,200,80,0.28)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, hor + 20);
        for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,220,120,' + (0.15 + i * 0.06).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H * 0.4, 26 + i * 18, 0, Math.PI * 2); c.stroke(); }
      }
      c.fillStyle = 'rgba(60,40,20,0.45)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 4, 2) * W), hor + 8 + Math.floor(thash(i, 5, 5) * (H - hor - 14)), 5, 1);
      for (i = 0; i < 10; i++) { var dmx = (thash(i, 7, 3) * W + Math.sin(now / 1100 + i) * 6) % W; var dmy = (thash(i, 8, 5) * hor + now * 0.006 * (1 + i % 2)) % hor; c.fillStyle = 'rgba(255,230,160,0.35)'; c.fillRect(Math.round(dmx), Math.round(dmy), 1, 1); }
    } else if (bg === 'snow') {
      bgGrad(c, W, H, [[0, '#6fa8d8'], [0.35, '#c8e4ff'], [0.56, '#e8f2ff'], [0.57, '#f4faff'], [1, '#bcd4ee']]);
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(W * 0.76, H * 0.16, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#9ab8d8'; for (x = 0; x < W; x += 14) { var snh = 10 + Math.round(Math.sin(x * 0.06) * 6); c.fillRect(x, hor - snh, 14, snh); }
      c.fillStyle = '#c8e0f4'; for (x = 0; x < W; x += 18) { var snh2 = 6 + Math.round(Math.cos(x * 0.09) * 4); c.fillRect(x, hor - snh2 + 3, 18, snh2); }
      function snowPine(x0) {
        c.fillStyle = '#5a3a1a'; c.fillRect(x0 + 5, hor - 8, 4, 10);
        c.fillStyle = '#1d5a4a';
        for (var pi2 = 0; pi2 < 3; pi2++) { c.beginPath(); c.moveTo(x0 + 7, hor - 46 + pi2 * 12); c.lineTo(x0 - 3 + pi2 * 2, hor - 26 + pi2 * 12); c.lineTo(x0 + 17 - pi2 * 2, hor - 26 + pi2 * 12); c.closePath(); c.fill(); }
        c.fillStyle = '#ffffff'; c.fillRect(x0 + 2, hor - 40, 10, 2); c.fillRect(x0, hor - 28, 14, 2);
      }
      snowPine(6); snowPine(W - 22);
      for (i = 0; i < 30; i++) { var sfx2 = (thash(i, 1, 7) * W + now * 0.01 * (1 + i % 2)) % W; var sfy2 = (thash(i, 2, 9) * H + now * 0.03 * (1 + i % 3)) % H; c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * thash(i, 3, 2)).toFixed(2) + ')'; c.fillRect(Math.round(sfx2), Math.round(sfy2), 2, 2); }
      c.fillStyle = 'rgba(150,180,220,0.4)'; for (i = 0; i < 14; i++) c.fillRect(Math.floor(thash(i, 5, 3) * W), hor + 8 + Math.floor(thash(i, 6, 6) * (H - hor - 14)), 5, 1);
    } else if (bg === 'ice' || bg === 'iceboss') {
      var iboss = bg === 'iceboss';
      bgGrad(c, W, H, iboss ? [[0, '#081a3a'], [0.45, '#144a8a'], [0.56, '#2a6aa8'], [1, '#0e2a52']] : [[0, '#0f3a5a'], [0.45, '#3a80b0'], [0.56, '#6ab0d8'], [1, '#2a5a80']]);
      c.fillStyle = '#bfe8ff'; for (i = 0; i < 8; i++) { var iix = i * ((W + 20) / 7) - 8; var iih = 14 + Math.round(thash(i, 2, 4) * 26); c.beginPath(); c.moveTo(iix, 0); c.lineTo(iix + 7, iih); c.lineTo(iix + 14, 0); c.closePath(); c.fill(); }
      c.fillStyle = '#7fdcff'; c.fillRect(6, hor - 30, 6, 32); c.fillRect(14, hor - 20, 5, 22); c.fillRect(W - 14, hor - 36, 6, 38); c.fillRect(W - 24, hor - 22, 5, 24);
      c.fillStyle = 'rgba(220,250,255,0.8)'; c.fillRect(7, hor - 28, 2, 8); c.fillRect(W - 13, hor - 32, 2, 10);
      if (iboss) {
        for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(120,255,220,' + (0.14 + i * 0.05).toFixed(2) + ')'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 26 + i * 12); for (x = 0; x <= W; x += 12) c.lineTo(x, 26 + i * 12 + Math.sin(x * 0.05 + now / 900 + i) * 8); c.stroke(); }
        var ig = c.createRadialGradient(W / 2, H * 0.4, 6, W / 2, H * 0.4, 80); ig.addColorStop(0, 'rgba(160,240,255,0.25)'); ig.addColorStop(1, 'rgba(160,240,255,0)'); c.fillStyle = ig; c.fillRect(0, 0, W, hor + 20);
      }
      c.fillStyle = 'rgba(220,245,255,0.5)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 4, 2) * W), hor + 8 + Math.floor(thash(i, 5, 5) * (H - hor - 14)), 5, 1);
      for (i = 0; i < 16; i++) { var spx = (thash(i, 7, 3) * W + Math.sin(now / 800 + i) * 4) % W; var spy = Math.floor(thash(i, 8, 5) * H); c.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(now / 400 + i * 2)).toFixed(2) + ')'; c.fillRect(Math.round(spx), spy, 1, 1); }
    } else if (bg === 'volcano') {
      bgGrad(c, W, H, [[0, '#3a0a0a'], [0.25, '#8a1e0a'], [0.45, '#e0501a'], [0.56, '#5a180c'], [1, '#2a0a08']]);
      for (x = 0; x < W; x += 18) { var vh2 = 18 + Math.round(thash(x, 1, 3) * 26); c.fillStyle = '#2a1420'; c.beginPath(); c.moveTo(x - 6, hor); c.lineTo(x + 9, hor - vh2); c.lineTo(x + 24, hor); c.closePath(); c.fill(); c.fillStyle = '#ff6a1a'; c.fillRect(x + 8, hor - vh2, 2, 6); }
      for (i = 0; i < 3; i++) { var vly = hor + 12 + i * 14; c.fillStyle = 'rgba(255,120,30,' + (0.5 - i * 0.1).toFixed(2) + ')'; c.fillRect(0, vly, W, 3); c.fillStyle = 'rgba(255,220,90,0.6)'; for (x = 0; x < W; x += 22) c.fillRect((x + now * 0.02 * (i + 1)) % W, vly, 8, 2); }
      for (i = 0; i < 18; i++) { var vey = (H - ((now * 0.03 * (1 + i % 3) + i * 27) % H)); var vex = (thash(i, 2, 6) * W + Math.sin(now / 700 + i) * 8) % W; c.fillStyle = i % 2 ? 'rgba(255,170,60,0.9)' : 'rgba(255,90,30,0.8)'; c.fillRect(Math.round(vex), Math.round(vey), 2, 2); }
      c.fillStyle = 'rgba(40,20,20,0.35)'; for (i = 0; i < 4; i++) { var vsy = ((now * 0.008 + i * 40) % (hor + 20)) - 10; c.fillRect(Math.floor(W * 0.12 + i * W * 0.22), Math.round(hor - 50 - vsy), 24, 8); }
    } else if (bg === 'demon') {
      bgGrad(c, W, H, [[0, '#12081a'], [0.45, '#2a1234'], [0.56, '#3a2034'], [1, '#180c18']]);
      for (i = 0; i < 4; i++) {
        var dxp = i < 2 ? 8 + i * 28 : W - 30 - (i - 2) * 28;
        c.fillStyle = '#0e0614'; c.fillRect(dxp, 0, 16, hor + 8);
        c.fillStyle = '#4a2a5a'; c.fillRect(dxp + 2, 0, 12, hor + 8);
        c.fillStyle = '#8a6ab8'; c.fillRect(dxp + 4, 0, 2, hor + 8);
        c.fillStyle = '#ff4a4a'; c.fillRect(dxp + 2, 20, 12, 2); c.fillRect(dxp + 2, hor - 10, 12, 2);
      }
      c.fillStyle = 'rgba(150,30,50,0.4)'; c.fillRect(Math.floor(W * 0.36), hor + 8, Math.floor(W * 0.28), H - hor - 8);
      c.fillStyle = 'rgba(255,200,90,0.5)'; c.fillRect(Math.floor(W * 0.36), hor + 8, 2, H - hor - 8); c.fillRect(Math.floor(W * 0.64) - 2, hor + 8, 2, H - hor - 8);
      for (i = 0; i < 2; i++) {
        var dfx = i === 0 ? 36 : W - 40, dfh = 6 + Math.round(Math.sin(now / 110 + i) * 2);
        c.fillStyle = '#2a1420'; c.fillRect(dfx, hor - 36, 4, 10);
        c.fillStyle = '#ff4a2a'; c.fillRect(dfx - 2, hor - 42 - dfh, 8, dfh + 6);
        c.fillStyle = '#ffe066'; c.fillRect(dfx, hor - 40 - dfh, 4, dfh);
        c.fillStyle = 'rgba(255,80,60,0.12)'; c.beginPath(); c.arc(dfx + 2, hor - 38, 24, 0, Math.PI * 2); c.fill();
      }
      for (i = 0; i < 12; i++) { var dex = (thash(i, 3, 5) * W + Math.sin(now / 900 + i) * 6) % W; var dey = hor - ((now * 0.02 + i * 23) % hor); c.fillStyle = 'rgba(255,80,80,0.55)'; c.fillRect(Math.round(dex), Math.round(dey), 2, 2); }
    } else if (bg === 'finalboss') {
      bgGrad(c, W, H, [[0, '#08000e'], [0.3, '#2a0626'], [0.5, '#6a1226'], [0.56, '#3a0a18'], [1, '#12040c']]);
      var fcx = W / 2, fcy = H * 0.36;
      for (i = 5; i >= 1; i--) { c.strokeStyle = 'rgba(' + (i % 2 ? '160,30,220' : '220,40,90') + ',' + (0.07 + i * 0.03).toFixed(2) + ')'; c.lineWidth = 5; c.beginPath(); c.arc(fcx, fcy, 20 + i * 14 + Math.sin(now / 600 + i) * 4, 0, Math.PI * 2); c.stroke(); }
      var vg = c.createRadialGradient(fcx, fcy, 8, fcx, fcy, 80); vg.addColorStop(0, 'rgba(255,120,140,0.25)'); vg.addColorStop(1, 'rgba(255,120,140,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, hor + 10);
      if (Math.floor(now / 1100) % 3 === 0 && (now % 1100) < 110) { c.fillStyle = 'rgba(230,190,255,0.8)'; var flx = W * 0.18 + thash(Math.floor(now / 1100), 1, 3) * W * 0.64; for (var fly = 0; fly < hor - 30; fly += 8) c.fillRect(Math.round(flx + Math.sin(fly * 0.7) * 6), fly, 2, 8); }
      c.fillStyle = '#14041c'; c.fillRect(fcx - 38, hor - 58, 76, 58); c.fillRect(fcx - 50, hor - 76, 14, 76); c.fillRect(fcx + 36, hor - 76, 14, 76); c.fillRect(fcx - 22, hor - 82, 44, 14);
      c.fillStyle = '#8a2a4a'; c.fillRect(fcx - 22, hor - 82, 44, 2); c.fillRect(fcx - 50, hor - 76, 14, 2); c.fillRect(fcx + 36, hor - 76, 14, 2);
      for (i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,110,30,' + (0.35 + i * 0.06).toFixed(2) + ')'; c.fillRect(0, hor + 10 + i * 12, W, 2); c.fillStyle = 'rgba(255,230,120,0.7)'; for (x = 0; x < W; x += 28) c.fillRect((x + now * 0.025 * (i + 1)) % W, hor + 10 + i * 12, 7, 1); }
      for (i = 0; i < 24; i++) { var fey = (H - ((now * 0.035 * (1 + i % 4) + i * 23) % H)); var fex = (thash(i, 4, 8) * W + Math.sin(now / 650 + i) * 8) % W; c.fillStyle = i % 3 === 0 ? 'rgba(200,90,255,0.85)' : (i % 3 === 1 ? 'rgba(255,120,60,0.9)' : 'rgba(255,200,90,0.85)'); c.fillRect(Math.round(fex), Math.round(fey), 2, 2); }
    } else if (bg === 'desert' || bg === 'desertboss') {
      var dboss = bg === 'desertboss';
      bgGrad(c, W, H, dboss ? [[0, '#5a2a1a'], [0.35, '#d8783a'], [0.56, '#e8b860'], [1, '#b07a3a']] : [[0, '#3a8ad8'], [0.34, '#9fd0f0'], [0.56, '#f4d88a'], [1, '#c89a4a']]);
      c.fillStyle = dboss ? 'rgba(255,200,120,0.7)' : 'rgba(255,240,170,0.8)';
      c.beginPath(); c.arc(W * 0.76, H * 0.17, 18, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(W * 0.76, H * 0.17, 9, 0, Math.PI * 2); c.fill();
      // 피라미드 실루엣
      for (i = 0; i < 2; i++) {
        var px0 = i === 0 ? W * 0.14 : W * 0.62, pw0 = i === 0 ? 70 : 54, ph0 = i === 0 ? 42 : 30;
        c.fillStyle = i === 0 ? '#c89a4a' : '#b88a3a';
        c.beginPath(); c.moveTo(px0 - pw0 / 2, hor); c.lineTo(px0, hor - ph0); c.lineTo(px0 + pw0 / 2, hor); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,230,160,0.4)'; c.beginPath(); c.moveTo(px0 - pw0 / 2, hor); c.lineTo(px0, hor - ph0); c.lineTo(px0, hor); c.closePath(); c.fill();
      }
      // 모래언덕
      c.fillStyle = '#e8c060';
      for (x = 0; x < W; x += 12) c.fillRect(x, hor - 6 + Math.round(Math.sin(x * 0.05) * 4), 12, 8);
      c.fillStyle = 'rgba(160,110,40,0.45)';
      for (i = 0; i < 18; i++) c.fillRect(Math.floor(thash(i, 1, 5) * W), hor + 8 + Math.floor(thash(i, 2, 7) * (H - hor - 14)), 5, 1);
      if (dboss) {
        for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,210,120,' + (0.18 + i * 0.06).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H * 0.38, 24 + i * 17 + Math.sin(now / 500 + i) * 4, 0, Math.PI * 2); c.stroke(); }
        for (i = 0; i < 16; i++) { var dsx = (thash(i, 3, 6) * W + now * 0.03 * (1 + i % 2)) % W; var dsy = hor - ((now * 0.02 + i * 21) % hor); c.fillStyle = 'rgba(255,232,170,0.6)'; c.fillRect(Math.round(dsx), Math.round(dsy), 2, 1); }
      }
    } else if (bg === 'pyramid') {
      bgGrad(c, W, H, [[0, '#2a1a10'], [0.45, '#5a3a1a'], [0.56, '#8a6a2a'], [1, '#3a2810']]);
      for (i = 0; i < 4; i++) {
        var ypx = i < 2 ? 8 + i * 30 : W - 30 - (i - 2) * 30;
        c.fillStyle = '#c89848'; c.fillRect(ypx, 0, 14, hor + 8); c.fillStyle = '#a8782a'; c.fillRect(ypx + 3, 0, 2, hor + 8); c.fillRect(ypx + 9, 0, 2, hor + 8);
        c.fillStyle = '#ffe066'; c.fillRect(ypx + 3, 22, 8, 2); c.fillRect(ypx + 5, 27, 4, 2); c.fillRect(ypx + 3, hor - 16, 8, 2);
      }
      c.fillStyle = '#8a5a1a'; c.fillRect(W / 2 - 18, 10, 36, 26); c.fillStyle = '#ffe066'; c.fillRect(W / 2 - 10, 18, 6, 10); c.fillRect(W / 2 + 4, 18, 6, 10);
      for (i = 0; i < 2; i++) { var pfx = i === 0 ? 34 : W - 40, pfh = 6 + Math.round(Math.sin(now / 110 + i) * 2); c.fillStyle = '#5a3a1e'; c.fillRect(pfx, hor - 32, 4, 10); c.fillStyle = '#ffb04a'; c.fillRect(pfx - 2, hor - 38 - pfh, 8, pfh + 6); c.fillStyle = '#ffe066'; c.fillRect(pfx, hor - 36 - pfh, 4, pfh); }
      c.fillStyle = 'rgba(255,220,130,0.4)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 4, 3) * W), hor + 8 + Math.floor(thash(i, 5, 5) * (H - hor - 14)), 5, 1);
      for (i = 0; i < 8; i++) { var dpy = (thash(i, 6, 2) * hor + now * 0.008) % hor; c.fillStyle = 'rgba(255,230,160,0.4)'; c.fillRect(Math.round((thash(i, 7, 4) * W + Math.sin(now / 900 + i) * 6) % W), Math.round(dpy), 1, 1); }
    } else if (bg === 'sky' || bg === 'skyhall') {
      var hall = bg === 'skyhall';
      bgGrad(c, W, H, hall ? [[0, '#1a3a8a'], [0.4, '#4a8ad8'], [0.56, '#a8d0f0'], [1, '#6a9ac8']] : [[0, '#2a7ad8'], [0.38, '#7fc8ff'], [0.56, '#d8f0ff'], [1, '#eaf6ff']]);
      for (i = 0; i < 4; i++) { var scx = ((now * 0.004 + i * 76) % (W + 60)) - 30, scy = 20 + i * 24; c.fillStyle = hall ? 'rgba(230,244,255,0.55)' : 'rgba(255,255,255,0.85)'; c.fillRect(Math.round(scx), scy, 34, 6); c.fillRect(Math.round(scx + 6), scy - 4, 20, 5); c.fillRect(Math.round(scx + 12), scy + 5, 14, 3); }
      // 부유섬
      c.fillStyle = '#8aa8c8'; c.fillRect(W * 0.12, hor - 4, 46, 8); c.fillRect(W * 0.16, hor + 4, 24, 6);
      c.fillStyle = '#5ac85a'; c.fillRect(W * 0.12, hor - 8, 46, 5);
      c.fillStyle = '#8aa8c8'; c.fillRect(W * 0.66, hor - 10, 54, 8); c.fillRect(W * 0.72, hor - 2, 26, 8);
      c.fillStyle = '#5ac85a'; c.fillRect(W * 0.66, hor - 14, 54, 5);
      if (hall) {
        for (i = 0; i < 4; i++) { var hx2 = i < 2 ? 6 + i * 24 : W - 26 - (i - 2) * 24; c.fillStyle = '#eef6ff'; c.fillRect(hx2, 0, 16, hor + 10); c.fillStyle = '#c0dcf8'; c.fillRect(hx2 + 2, 0, 3, hor + 10); c.fillStyle = '#ffd24a'; c.fillRect(hx2 - 2, 12, 20, 4); c.fillRect(hx2 - 2, hor - 6, 20, 4); }
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(W / 2, hor + 20, 60, 12, 0, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,0.6)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 2, 8) * W), hor + 6 + Math.floor(thash(i, 3, 4) * (H - hor - 10)), 4, 1);
    } else if (bg === 'lava') {
      bgGrad(c, W, H, [[0, '#1a0a0a'], [0.3, '#6a1a0a'], [0.52, '#c8301a'], [0.56, '#3a1408'], [1, '#1a0806']]);
      for (x = 0; x < W; x += 16) { var lvh = 14 + Math.round(thash(x, 1, 4) * 22); c.fillStyle = '#2a1014'; c.beginPath(); c.moveTo(x - 6, hor); c.lineTo(x + 8, hor - lvh); c.lineTo(x + 22, hor); c.closePath(); c.fill(); c.fillStyle = '#ff5a1a'; c.fillRect(x + 7, hor - lvh, 2, 5); }
      for (i = 0; i < 4; i++) { var lvy = hor + 8 + i * 12; c.fillStyle = 'rgba(255,100,20,' + (0.55 - i * 0.1).toFixed(2) + ')'; c.fillRect(0, lvy, W, 3); c.fillStyle = 'rgba(255,220,90,0.7)'; for (x = 0; x < W; x += 24) c.fillRect((x + now * 0.022 * (i + 1)) % W, lvy, 9, 1); }
      for (i = 0; i < 20; i++) { var lvey = H - ((now * 0.035 * (1 + i % 3) + i * 23) % H); c.fillStyle = i % 2 ? 'rgba(255,160,50,0.9)' : 'rgba(255,80,20,0.85)'; c.fillRect(Math.round((thash(i, 2, 6) * W + Math.sin(now / 700 + i) * 8) % W), Math.round(lvey), 2, 2); }
    } else if (bg === 'obsidian') {
      bgGrad(c, W, H, [[0, '#0a0814'], [0.42, '#1c1430'], [0.56, '#3a2444'], [1, '#140c1c']]);
      for (i = 0; i < 6; i++) { var oxp = i * 42 + 8, ohh = 20 + Math.round(thash(i, 2, 5) * 30); c.fillStyle = '#241a34'; c.beginPath(); c.moveTo(oxp - 7, hor + 4); c.lineTo(oxp, hor + 4 - ohh); c.lineTo(oxp + 8, hor + 4); c.closePath(); c.fill(); c.fillStyle = 'rgba(200,64,168,0.55)'; c.fillRect(oxp - 1, hor + 2 - ohh * 0.6, 2, Math.round(ohh * 0.45)); }
      for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,90,30,' + (0.22 - i * 0.05).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, hor + 12 + i * 10); for (x = 0; x <= W; x += 16) c.lineTo(x, hor + 12 + i * 10 + Math.sin(x * 0.09 + now / 900 + i) * 4); c.stroke(); }
      for (i = 0; i < 18; i++) { var emy = H - ((now * 0.03 * (1 + i % 2) + i * 29) % H); c.fillStyle = i % 3 ? 'rgba(255,120,40,0.85)' : 'rgba(200,80,255,0.7)'; c.fillRect(Math.round((thash(i, 4, 3) * W + Math.sin(now / 650 + i) * 6) % W), Math.round(emy), 2, 2); }
    } else if (bg === 'crystal') {
      bgGrad(c, W, H, [[0, '#141238'], [0.4, '#2a4a7a'], [0.56, '#4a8a9a'], [1, '#1c2a4a']]);
      for (i = 0; i < 7; i++) { var cxp = 10 + i * 36, chh = 24 + Math.round(thash(i, 1, 6) * 34); c.fillStyle = i % 2 ? 'rgba(127,216,240,0.8)' : 'rgba(200,160,255,0.8)'; c.beginPath(); c.moveTo(cxp - 7, hor + 6); c.lineTo(cxp, hor + 6 - chh); c.lineTo(cxp + 7, hor + 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.moveTo(cxp - 2, hor + 6); c.lineTo(cxp, hor + 6 - chh); c.lineTo(cxp + 1, hor + 6); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(190,240,255,0.5)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 3, 7) * W), hor + 8 + Math.floor(thash(i, 4, 5) * (H - hor - 14)), 4, 1);
      for (i = 0; i < 18; i++) { var spx2 = (thash(i, 5, 3) * W + Math.sin(now / 700 + i) * 6) % W; var spy2 = (thash(i, 6, 5) * hor + now * 0.01) % (hor + 20); c.fillStyle = i % 2 ? 'rgba(255,240,160,' + (0.4 + 0.4 * Math.sin(now / 400 + i * 2)).toFixed(2) + ')' : 'rgba(180,240,255,0.7)'; c.fillRect(Math.round(spx2), Math.round(spy2), 1, 1); }
    } else if (bg === 'labyrinth') {
      bgGrad(c, W, H, [[0, '#0e1038'], [0.42, '#2a2a7a'], [0.56, '#4a5a9a'], [1, '#1a1a4a']]);
      for (i = 0; i < 4; i++) { var txp = i < 2 ? 8 + i * 32 : W - 32 - (i - 2) * 32; c.fillStyle = '#e8e0ff'; c.fillRect(txp, 0, 16, hor + 10); c.fillStyle = '#8a9ad0'; c.fillRect(txp + 2, 0, 3, hor + 10); c.fillStyle = '#ffd24a'; c.fillRect(txp - 2, 16, 20, 3); c.fillRect(txp - 2, hor - 10, 20, 3); }
      // 시간의 시계 바늘 고리
      var lcx = W / 2, lcy = H * 0.36;
      for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,214,120,' + (0.28 - i * 0.07).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(lcx, lcy, 24 + i * 18 + Math.sin(now / 700 + i) * 3, 0, Math.PI * 2); c.stroke(); }
      c.strokeStyle = 'rgba(255,230,150,0.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lcx, lcy); c.lineTo(lcx + Math.cos(now / 900) * 22, lcy + Math.sin(now / 900) * 22); c.stroke();
      c.beginPath(); c.moveTo(lcx, lcy); c.lineTo(lcx + Math.cos(now / 5200 + 1.2) * 15, lcy + Math.sin(now / 5200 + 1.2) * 15); c.stroke();
      c.fillStyle = 'rgba(200,214,255,0.4)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 4, 2) * W), hor + 8 + Math.floor(thash(i, 5, 5) * (H - hor - 14)), 5, 1);
    } else if (bg === 'abyss') {
      bgGrad(c, W, H, [[0, '#05041a'], [0.4, '#141040'], [0.56, '#241a5a'], [1, '#0a0828']]);
      var neb = c.createRadialGradient(W * 0.3, H * 0.3, 4, W * 0.3, H * 0.3, 80); neb.addColorStop(0, 'rgba(120,80,220,0.35)'); neb.addColorStop(1, 'rgba(120,80,220,0)'); c.fillStyle = neb; c.fillRect(0, 0, W, hor + 20);
      var neb2 = c.createRadialGradient(W * 0.74, H * 0.24, 4, W * 0.74, H * 0.24, 60); neb2.addColorStop(0, 'rgba(255,90,160,0.25)'); neb2.addColorStop(1, 'rgba(255,90,160,0)'); c.fillStyle = neb2; c.fillRect(0, 0, W, hor + 20);
      for (i = 0; i < 46; i++) { var abx = Math.floor(thash(i, 1, 3) * W), aby = Math.floor(thash(i, 2, 7) * hor); var tw2 = 0.4 + 0.6 * Math.sin(now / 600 + i * 1.3); c.fillStyle = i % 3 === 0 ? 'rgba(255,232,150,' + tw2.toFixed(2) + ')' : (i % 3 === 1 ? 'rgba(180,210,255,' + tw2.toFixed(2) + ')' : 'rgba(255,170,230,' + tw2.toFixed(2) + ')'); c.fillRect(abx, aby, thash(i, 3, 9) > 0.85 ? 2 : 1, 1); }
      for (i = 0; i < 3; i++) { var abx2 = W * 0.12 + i * W * 0.34; c.fillStyle = '#2a2058'; c.fillRect(abx2, hor - 8, 34, 8); c.fillRect(abx2 + 8, hor, 18, 8); c.fillStyle = '#7a5ae0'; c.fillRect(abx2 + 2, hor - 10, 30, 2); }
      c.fillStyle = 'rgba(120,100,220,0.35)'; for (i = 0; i < 16; i++) c.fillRect(Math.floor(thash(i, 5, 4) * W), hor + 8 + Math.floor(thash(i, 6, 2) * (H - hor - 14)), 6, 1);
    } else if (bg === 'throne') {
      bgGrad(c, W, H, [[0, '#04020e'], [0.34, '#141040'], [0.5, '#3a1a6a'], [0.56, '#180c3a'], [1, '#06040f']]);
      var tcx = W / 2, tcy = H * 0.34;
      for (i = 6; i >= 1; i--) { c.strokeStyle = 'rgba(' + (i % 2 ? '255,214,120' : '180,110,255') + ',' + (0.1 + i * 0.03).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(tcx, tcy, 18 + i * 13 + Math.sin(now / 500 + i) * 3, 0, Math.PI * 2); c.stroke(); }
      // 일식
      c.fillStyle = '#0a0618'; c.beginPath(); c.arc(tcx, tcy, 30, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,230,170,0.85)'; c.lineWidth = 3; c.beginPath(); c.arc(tcx, tcy, 31, 0, Math.PI * 2); c.stroke();
      // 별의 왕좌
      c.fillStyle = '#120428'; c.fillRect(tcx - 36, hor - 44, 72, 44); c.fillRect(tcx - 48, hor - 62, 12, 62); c.fillRect(tcx + 36, hor - 62, 12, 62); c.fillRect(tcx - 20, hor - 68, 40, 10);
      c.fillStyle = '#ffd24a'; c.fillRect(tcx - 22, hor - 68, 44, 2); c.fillRect(tcx - 48, hor - 62, 12, 2); c.fillRect(tcx + 36, hor - 62, 12, 2);
      for (i = 0; i < 32; i++) { var thx = Math.floor(thash(i, 1, 5) * W), thy = Math.floor(thash(i, 2, 9) * hor); c.fillStyle = i % 2 ? 'rgba(255,232,150,' + (0.4 + 0.5 * Math.sin(now / 500 + i)).toFixed(2) + ')' : 'rgba(200,160,255,' + (0.4 + 0.5 * Math.sin(now / 600 + i * 2)).toFixed(2) + ')'; c.fillRect(thx, thy, 1, 1); }
      for (i = 0; i < 20; i++) { var thy2 = H - ((now * 0.03 * (1 + i % 3) + i * 27) % H); c.fillStyle = i % 3 === 0 ? 'rgba(255,214,120,0.85)' : (i % 3 === 1 ? 'rgba(190,120,255,0.8)' : 'rgba(255,120,190,0.75)'); c.fillRect(Math.round((thash(i, 4, 8) * W + Math.sin(now / 700 + i) * 8) % W), Math.round(thy2), 2, 2); }
      c.fillStyle = 'rgba(180,140,255,0.3)'; for (i = 0; i < 5; i++) c.fillRect(0, hor + 8 + i * 10, W, 1);
    } else {
      bgGrad(c, W, H, [[0, '#101a3a'], [0.56, '#2a4a6a'], [1, '#16243a']]);
    }
  }
  function ha0(hor) { return hor - 2; }

  function drawBattleFx(c, W, H, now, layer) {
    if (!battle) return;
    var cx = W / 2, cy = H * 0.4;
    for (var i = 0; i < battle.fx.length; i++) {
      var f = battle.fx[i];
      var p = clamp(f.t / f.dur, 0, 1);
      var t = f.type;
      if (t === 'slash') {
        if (layer !== 'front') continue;
        var a = 1 - p;
        c.strokeStyle = 'rgba(255,255,255,' + (a * 0.9).toFixed(2) + ')';
        c.lineWidth = 2;
        var off = p * 14;
        for (var s = 0; s < 3; s++) {
          c.beginPath();
          c.moveTo(cx - 26 + s * 8 + off, cy - 30 - s * 6);
          c.lineTo(cx + 22 + s * 8 + off, cy + 26 - s * 6);
          c.stroke();
        }
        c.fillStyle = 'rgba(255,240,180,' + (a * 0.8).toFixed(2) + ')';
        c.fillRect(Math.round(cx + 4), Math.round(cy - 6), 3, 3);
      } else if (t === 'heal') {
        if (layer !== 'front') continue;
        for (var h = 0; h < 10; h++) {
          var hx = cx + Math.cos(h * 1.9 + 1) * (14 + (h % 3) * 10);
          var hy = H * 0.62 - p * 34 - (h % 4) * 8;
          c.fillStyle = 'rgba(150,255,170,' + (1 - p).toFixed(2) + ')';
          c.fillRect(Math.round(hx), Math.round(hy), 2, 2);
          c.fillRect(Math.round(hx) + 1, Math.round(hy) - 2, 2, 6);
          c.fillRect(Math.round(hx) - 1, Math.round(hy), 6, 2);
        }
      } else if (t === 'fire' || t === 'bolt' || t === 'thunder') {
        if (layer !== 'front') continue;
        if (t === 'fire') {
          for (var fi = 0; fi < 16; fi++) {
            var fa = fi * 2.1;
            var fr = 10 + (fi % 4) * 9 + p * 16;
            var fxp = cx + Math.cos(fa) * fr;
            var fyp = cy + Math.sin(fa) * fr * 0.7 - p * 12;
            var fs = fi % 3 === 0 ? 3 : 2;
            c.fillStyle = fi % 2 ? 'rgba(255,140,40,' + (1 - p).toFixed(2) + ')' : 'rgba(255,220,90,' + (1 - p).toFixed(2) + ')';
            c.fillRect(Math.round(fxp), Math.round(fyp), fs, fs);
          }
        } else {
          var alpha = 1 - p;
          c.strokeStyle = 'rgba(255,240,120,' + (alpha * 0.95).toFixed(2) + ')';
          c.lineWidth = t === 'thunder' ? 3 : 2;
          c.beginPath();
          var zx = cx + 12, zy = 0;
          c.moveTo(zx, zy);
          for (var seg = 1; seg <= 7; seg++) {
            zx = cx + (seg % 2 === 0 ? -1 : 1) * (8 + (seg % 3) * 5);
            zy = (cy - 8) * seg / 7;
            c.lineTo(zx, zy);
          }
          c.stroke();
          if (t === 'thunder') {
            c.strokeStyle = 'rgba(200,240,255,' + (alpha * 0.8).toFixed(2) + ')';
            c.beginPath();
            c.moveTo(cx - 16, 0);
            for (var sg = 1; sg <= 6; sg++) c.lineTo(cx - 16 + (sg % 2 ? 10 : -10), (cy - 6) * sg / 6);
            c.stroke();
          }
          c.fillStyle = 'rgba(255,250,200,' + (alpha * 0.9).toFixed(2) + ')';
          c.fillRect(Math.round(cx - 8), Math.round(cy - 12), 16, 16);
        }
      } else if (/Enemy$/.test(t)) {
        if (layer !== 'front') continue;
        var EFX = {
          fireEnemy: { bg: '255,90,30', p1: '255,170,60', p2: '255,90,40' },
          novaEnemy: { bg: '200,20,80', p1: '255,140,180', p2: '200,60,90' },
          darkfireEnemy: { bg: '120,20,180', p1: '190,90,255', p2: '255,90,160' },
          waterEnemy: { bg: '40,120,230', p1: '140,220,255', p2: '60,160,240' },
          iceEnemy: { bg: '120,200,255', p1: '230,250,255', p2: '120,220,255' },
          earthEnemy: { bg: '140,100,50', p1: '210,170,100', p2: '150,100,50' },
          lavaEnemy: { bg: '255,100,20', p1: '255,220,90', p2: '255,80,20' },
          darkEnemy: { bg: '80,10,120', p1: '170,70,230', p2: '90,20,140' },
          thunderEnemy: { bg: '90,110,255', p1: '200,220,255', p2: '110,150,255' }
        };
        var efc = EFX[t] || EFX.fireEnemy;
        var alpha2 = (1 - p) * 0.35;
        c.fillStyle = 'rgba(' + efc.bg + ',' + (t === 'novaEnemy' ? Math.min(0.9, alpha2 * 1.8) : alpha2).toFixed(2) + ')';
        c.fillRect(0, 0, W, H);
        // 테마 파편 (아래에서 위로)
        for (var pi = 0; pi < 18; pi++) {
          var px3 = cx + Math.sin(pi * 2.3) * (W * 0.36) + (pi % 2 ? 6 : -6);
          var py3 = H * 0.9 - p * (H * 0.55) - (pi % 5) * 14;
          c.fillStyle = 'rgba(' + (pi % 2 ? efc.p1 : efc.p2) + ',' + (1 - p).toFixed(2) + ')';
          c.fillRect(Math.round(px3), Math.round(py3), 3, 4);
        }
        if (t === 'novaEnemy') {
          c.strokeStyle = 'rgba(255,200,220,' + (1 - p).toFixed(2) + ')';
          c.lineWidth = 3;
          c.beginPath(); c.arc(cx, H * 0.55, 10 + p * 90, 0, Math.PI * 2); c.stroke();
        }
      } else if (t === 'guard') {
        if (layer !== 'front') continue;
        c.strokeStyle = 'rgba(130,200,255,' + (1 - p).toFixed(2) + ')';
        c.lineWidth = 3;
        c.beginPath(); c.arc(cx, cy + 4, 38 + Math.sin(p * Math.PI) * 6, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
      } else if (t === 'enemyAttack') {
        if (layer !== 'front') continue;
        c.strokeStyle = 'rgba(255,80,80,' + (1 - p).toFixed(2) + ')';
        c.lineWidth = 2;
        for (var e2 = 0; e2 < 3; e2++) {
          c.beginPath();
          c.moveTo(cx - 24 + e2 * 14, H * 0.72 - p * 40);
          c.lineTo(cx - 4 + e2 * 14, H * 0.52 - p * 30);
          c.stroke();
        }
      }
    }
  }
  function drawPopups(c, W, H, now) {
    if (!battle) return;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (var i = 0; i < battle.popups.length; i++) {
      var p = battle.popups[i];
      var pr = clamp(p.t / p.dur, 0, 1);
      var x, y;
      if (p.area === 'e') { x = W / 2 + p.dx; y = H * 0.28 + p.dy; }
      else { x = W / 2 + p.dx; y = H * 0.6; }
      y -= pr * 24;
      var alpha = pr > 0.7 ? (1 - (pr - 0.7) / 0.3) : 1;
      c.globalAlpha = alpha;
      c.font = 'bold ' + (p.big ? 18 : 13) + 'px Galmuri11, "Press Start 2P", monospace';
      c.lineWidth = 4;
      c.strokeStyle = '#05060c';
      c.strokeText(p.text, Math.round(x), Math.round(y));
      c.fillStyle = p.color;
      c.fillText(p.text, Math.round(x), Math.round(y));
      c.globalAlpha = 1;
    }
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
  }
  function renderBattle(now) {
    var c = ctx, W = view.w, H = view.h, b = battle;
    drawBattleBg(c, W, H, b.m.bg, now);
    var spr = S.monsters[b.m.sprite];
    if (!spr) return;
    var scale = b.m.scale || 4;
    var dw = spr.w * scale, dh = spr.h * scale;
    var cx = Math.round(W / 2), cy = Math.round(H * 0.4);
    // 그림자
    c.fillStyle = 'rgba(0,0,0,0.32)';
    var sw = Math.floor(dw * 0.72);
    c.fillRect(Math.round(cx - sw / 2), Math.round(cy + dh * 0.48), sw, Math.max(3, Math.round(dh * 0.07)));
    drawBattleFx(c, W, H, now, 'back');
    var bob = Math.round(Math.sin(now / 480) * 1.4);
    var dx = 0, dy = bob;
    if (b.shake > 0) dx += Math.round(Math.sin(now / 20) * 4 * (b.shake / 0.3));
    var alpha = 1;
    if (b.dead) { alpha = Math.max(0, 1 - b.dieT / 0.55); dy += Math.floor(b.dieT * 36); }
    c.save();
    c.globalAlpha = alpha;
    var img = (b.flash > 0 && Math.floor(now / 55) % 2 === 0) ? spr.white : spr.c;
    c.drawImage(img, Math.round(cx - dw / 2 + dx), Math.round(cy - dh / 2 + dy), dw, dh);
    c.restore();
    drawBattleFx(c, W, H, now, 'front');
    drawPopups(c, W, H, now);
    // 보스전 상단 네임 플레이트 (체감용)
    if (b.isBoss) {
      var bw = Math.min(W - 60, 150);
      var bx = Math.round((W - bw) / 2), by = 8;
      c.fillStyle = 'rgba(5,6,12,0.82)';
      c.fillRect(bx - 5, by - 3, bw + 10, 17);
      c.fillStyle = '#3a2a5a';
      c.fillRect(bx, by + 8, bw, 4);
      c.fillStyle = b.isFinal ? '#ff5a7a' : '#ffb04a';
      c.fillRect(bx, by + 8, Math.max(0, Math.round(bw * b.hp / b.maxHp)), 4);
      c.font = 'bold 9px Galmuri11, monospace';
      c.fillStyle = '#ffe066';
      c.textAlign = 'center';
      c.fillText(b.name, W / 2, by + 5);
      c.textAlign = 'left';
    }
  }

  /* ================= 메인 루프 ================= */
  function update(dt) {
    if (stateMode === 'field') updateField(dt);
    else if (stateMode === 'battle') updateBattle(dt);
  }
  function render(now) {
    if (!ctx) return;
    var mm = $('minimap');
    if (mm) mm.classList.toggle('hidden', stateMode !== 'field');
    if (stateMode === 'title') { renderTitle(now); return; }
    if (stateMode === 'ending') { renderEnding(now); return; }
    if (stateMode === 'battle' && battle) { renderBattle(now); return; }
    if (stateMode === 'field' && player) { renderField(now); return; }
    ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, view.w, view.h);
  }
  function loop(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    try { update(dt); } catch (e) { console.error(e); }
    try { render(ts); } catch (e2) { console.error(e2); }
    requestAnimationFrame(loop);
  }

  /* ================= 입력 이벤트 ================= */
  function bindPress(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      el.classList.add('pressed');
      fn();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      el.addEventListener(ev, function () { el.classList.remove('pressed'); });
    });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function titleKey(e) {
    if (e.repeat || !SAVE.ready) return;
    var btns = titleButtons();
    if (!btns.length) return;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      titleSel = (titleSel + (e.code === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
      updateTitleSel();
      A.sfx('cursor');
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
      btns[titleSel < btns.length ? titleSel : 0].click();
    }
  }
  function endingKey(e) {
    if (e.repeat) return;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      endingSel = 1 - endingSel;
      updateEndingSel();
      A.sfx('cursor');
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
      var btns = endingButtons();
      if (btns[endingSel]) btns[endingSel].click();
    }
  }
  function battleKey(e) {
    if (subResolver) {
      if (e.repeat) return;
      if (e.code === 'ArrowDown') { setSubKbd(subKbd + 1); A.sfx('cursor'); }
      else if (e.code === 'ArrowUp') { setSubKbd(subKbd - 1); A.sfx('cursor'); }
      else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') { clickSubAt(subKbd); }
      else if (e.code === 'Escape' || e.code === 'KeyX') { A.sfx('cancel'); finishSub(null); }
      return;
    }
    if (cmdResolver && !$('cmdWin').classList.contains('hidden')) {
      if (e.repeat) return;
      if (e.code === 'ArrowRight') { setCmdKbd(battle.cmdKbd + 1); A.sfx('cursor'); }
      else if (e.code === 'ArrowLeft') { setCmdKbd(battle.cmdKbd - 1); A.sfx('cursor'); }
      else if (e.code === 'ArrowDown') { setCmdKbd(battle.cmdKbd + 2); A.sfx('cursor'); }
      else if (e.code === 'ArrowUp') { setCmdKbd(battle.cmdKbd - 2); A.sfx('cursor'); }
      else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') { clickCmdAt(battle.cmdKbd); }
      return;
    }
    if (e.code === 'KeyZ' || e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyX') { if (!e.repeat) pressA(); }
  }
  var keyDirMap = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  window.addEventListener('keydown', function (e) {
    var code = e.code;
    var tag0 = e.target && e.target.tagName;
    if (tag0 === 'INPUT' || tag0 === 'TEXTAREA') {
      if (code === 'Escape') { try { e.target.blur(); } catch (err0) {} }
      return;
    }
    if (soundOpen || onlineOpen) {
      if (!e.repeat && (code === 'Escape' || code === 'KeyX' || code === 'KeyM')) {
        if (soundOpen) closeSoundPanel(); else closeOnlinePanel();
      }
      return;
    }
    if (['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(code) >= 0) e.preventDefault();
    if (dialogResolver) {
      if (e.repeat) return;
      if (code === 'Enter' || code === 'Space' || code === 'KeyZ') { A.sfx('confirm'); closeDialog(true); }
      else if (code === 'Escape' || code === 'KeyX') { A.sfx('cancel'); closeDialog(false); }
      return;
    }
    if (stateMode === 'title') { titleKey(e); return; }
    if (stateMode === 'ending') { endingKey(e); return; }
    if (stateMode === 'battle') { battleKey(e); return; }
    if (menuOpen || shopOpen) {
      if (e.repeat) return;
      if (code === 'Escape' || code === 'KeyX') { if (menuOpen) closeMenu(); else closeShop(); }
      return;
    }
    if (Object.prototype.hasOwnProperty.call(keyDirMap, code)) {
      var dir = keyDirMap[code];
      if (!held[dir]) { held[dir] = true; pushHeld(dir); }
      return;
    }
    if (code === 'KeyZ' || code === 'Space' || code === 'Enter') { if (!e.repeat) pressA(); return; }
    if (code === 'KeyX' || code === 'Escape') { if (!e.repeat) pressB(); return; }
    if (code === 'KeyM') { if (!e.repeat) pressB(); return; }
  });
  window.addEventListener('keyup', function (e) {
    var dir = keyDirMap[e.code];
    if (dir) held[dir] = false;
  });
  window.addEventListener('blur', clearHeld);

  /* ================= 초기화 ================= */
  function bindUi() {
    // D-패드
    var dbtns = document.querySelectorAll('.dbtn');
    for (var i = 0; i < dbtns.length; i++) {
      (function (btn) {
        var dir = btn.dataset.dir;
        btn.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          held[dir] = true;
          pushHeld(dir);
          btn.classList.add('pressed');
        });
        function rel() { held[dir] = false; btn.classList.remove('pressed'); }
        btn.addEventListener('pointerup', rel);
        btn.addEventListener('pointercancel', rel);
        btn.addEventListener('pointerleave', rel);
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      })(dbtns[i]);
    }
    bindPress($('btnA'), pressA);
    bindPress($('btnB'), pressB);
    $('btnMenu').addEventListener('click', function () {
      if (stateMode !== 'field') return;
      if (menuOpen) closeMenu(); else openMenu();
    });
    $('btnSound').addEventListener('click', function () { openSoundPanel(); });
    $('btnOnline').addEventListener('click', function () { openOnlinePanel(); });
    $('btnCloseSound').addEventListener('click', function () { A.sfx('cancel'); closeSoundPanel(); });
    $('soundOverlay').addEventListener('click', function (e) { if (e.target === $('soundOverlay')) closeSoundPanel(); });
    $('btnBgmDown').addEventListener('click', function () { adjustVolume('bgm', -0.1); });
    $('btnBgmUp').addEventListener('click', function () { adjustVolume('bgm', 0.1); });
    $('btnSfxDown').addEventListener('click', function () { adjustVolume('sfx', -0.1); });
    $('btnSfxUp').addEventListener('click', function () { adjustVolume('sfx', 0.1); });
    $('btnMute').addEventListener('click', function () { toggleSound(); });
    $('btnOnlineClose').addEventListener('click', function () { A.sfx('cancel'); closeOnlinePanel(); });
    $('onlineOverlay').addEventListener('click', function (e) { if (e.target === $('onlineOverlay')) closeOnlinePanel(); });
    $('btnNickSave').addEventListener('click', function () { saveNickname(); });
    $('nickInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); saveNickname(); }
    });
    // 타이틀
    $('btnNewGame').addEventListener('click', async function () {
      if (!SAVE.ready) return;
      unlockAudio();
      A.sfx('confirm');
      if (peekSave()) {
        var yes = await askDialog('기존 모험 기록이 있습니다.\n처음부터 새로 시작할까요?\n(기존 기록은 지워집니다)');
        if (!yes) return;
      }
      startNewGame();
    });
    $('btnContinue').addEventListener('click', function () {
      if (!SAVE.ready) return;
      unlockAudio();
      A.sfx('confirm');
      continueGame();
    });
    // 정적 1인 플레이: localStorage 저장은 즉시 반영되므로 페이지 이탈 시 별도 전송이 필요 없다.
    // 엔딩
    $('btnKeepPlaying').addEventListener('click', function () { A.sfx('confirm'); keepExploring(); });
    $('btnEndingNew').addEventListener('click', async function () {
      A.sfx('confirm');
      var yes = await askDialog('새 게임을 시작하면 기존 기록이 지워집니다.\n정말 새로 시작할까요?');
      if (!yes) return;
      $('endingScreen').classList.add('hidden');
      startNewGame();
    });
    // 메뉴
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        activeTab = b.dataset.tab;
        A.sfx('cursor');
        renderMenu();
      });
    });
    $('menuOverlay').addEventListener('click', function (e) { if (e.target === $('menuOverlay')) closeMenu(); });
    $('btnCloseMenu').addEventListener('click', function () { A.sfx('cancel'); closeMenu(); });
    $('menuBody').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var act = btn.dataset.action;
      if (act === 'equip') { equipItem(btn.dataset.slot, btn.dataset.id); }
      else if (act === 'use') { A.sfx('item'); useFieldItem(btn.dataset.id); }
      else if (act === 'save') { doMenuSave(); }
      else if (act === 'travel') { A.sfx('confirm'); travelToTown(parseInt(btn.dataset.ch, 10), travelVia === 'wing' ? 'wing' : 'menu'); }
    });
    // 상점
    $('shopOverlay').addEventListener('click', function (e) { if (e.target === $('shopOverlay')) closeShop(); });
    $('btnCloseShop').addEventListener('click', function () { A.sfx('cancel'); closeShop(); });
    $('btnSmith').addEventListener('click', function () { doSmith(); });
    $('shopList').addEventListener('click', function (e) {
      var btn = e.target.closest('.shop-row');
      if (!btn || btn.disabled) return;
      var entries = shopEntries(currentShop);
      var en = entries[parseInt(btn.dataset.idx, 10)];
      if (en) buyEntry(en);
    });
    // 대화상자
    $('dlgYes').addEventListener('click', function () { A.sfx('confirm'); closeDialog(true); });
    $('dlgNo').addEventListener('click', function () { A.sfx('cancel'); closeDialog(false); });
    // 전투 커맨드
    $('cmdWin').addEventListener('click', function (e) {
      var btn = e.target.closest('.cmd-btn');
      if (!btn) return;
      A.sfx('confirm');
      finishCmd(btn.dataset.cmd);
    });
    $('btnSubCancel').addEventListener('click', function () { A.sfx('cancel'); finishSub(null); });
  }

  function init() {
    S = window.DQRPG_SPRITES.build();
    // 기본 사운드 설정 (localStorage 세이브가 있으면 enterLocalMode 가 덮어쓴다)
    soundOn = true;
    A.setMuted(!soundOn);
    A.setVolumes(audioSettings.bgm, audioSettings.sfx);
    updateSoundBtn();
    bindUi();
    initPresence();
    resizeCanvas();
    // 초기 상태(타이틀 배경용) — 저장은 하지 않음
    hero = defaultHero();
    progress = defaultProgress();
    updateHud();
    // 타이틀: localStorage 세이브를 먼저 확인한 뒤 버튼 활성화
    setChrome('title');
    $('btnNewGame').disabled = true;
    $('btnContinue').disabled = true;
    $('btnContinue').classList.add('hidden');
    var ld = $('titleLoading');
    if (ld) ld.classList.remove('hidden');
    $('titleScreen').classList.remove('hidden');
    requestAnimationFrame(loop);
    loadInitialSave();
  }

  /* 디버그·검증용 훅 */
  window.DQRPG = {
    data: D,
    get state() { return { mode: stateMode, hero: hero, progress: progress, battle: battle, player: player, msgCurrent: msgCurrent }; },
    debug: {
      startNewGame: startNewGame,
      continueGame: continueGame,
      travelTo: travelTo,
      placePlayer: placePlayer,
      startBattle: function (id) { return startBattle(id, {}); },
      openMenu: openMenu,
      closeMenu: closeMenu,
      openShop: openShop,
      closeShop: closeShop,
      advance: advanceMsg,
      finishMsg: finishMsg,
      pressA: pressA,
      pressB: pressB,
      giveGold: function (n) { hero.gold += n; updateHud(); },
      setLevel: function (lv) { hero.lv = clamp(Math.floor(lv), 1, D.maxLevel); hero.exp = 0; hero.hp = hMaxHp(); hero.mp = hMaxMp(); updateHud(); },
      setHero: function (patch) { Object.assign(hero, patch); updateHud(); },
      addItem: function (id, n) { hero.items[id] = (hero.items[id] || 0) + (n || 1); },
      addGear: function (slot, id) { var k = slot === 'weapon' ? 'weapons' : slot === 'armor' ? 'armors' : 'shields'; if (hero.owned[k].indexOf(id) < 0) hero.owned[k].push(id); hero[slot] = id; updateHud(); },
      saveGame: saveGame,
      travelToTown: travelToTown,
      unlockChapter: function (n) { if (progress.unlockedChapters.indexOf(n) < 0) { progress.unlockedChapters.push(n); progress.unlockedChapters.sort(function (a, b) { return a - b; }); } updateHud(); saveProgress(); },
      clearChapter: function (n) { progress.chapterCleared[n] = true; if (n < D.chapters.length && progress.unlockedChapters.indexOf(n + 1) < 0) progress.unlockedChapters.push(n + 1); updateHud(); saveProgress(); },
      chapterInfo: function () { return { unlocked: progress.unlockedChapters.slice(), cleared: Object.assign({}, progress.chapterCleared), current: chapterOfMap(progress.map).id, label: chapterLabel(chapterOfMap(progress.map)), clearedCount: chapterCountCleared() }; },
      isBlockedAt: function (mapId, x, y) { return isBlocked(mapId, x, y); },
      isBossSealAt: function (mapId, x, y) { return isBossSeal(entityAt(mapId, x, y)); },
      setTravelVia: function (v) { travelVia = v; },
      presenceState: function () { return { players: PRES.players, backendOk: PRES.backendOk, nickname: PRES.nickname, selfId: PRES.selfId }; },
      pollPresence: function () { presenceTick(true); },
      setNickname: function (v) { PRES.nickname = cleanNickname(v); saveNicknameSetting(); },
      saveState: function () { return { mode: SAVE.mode, role: SAVE.role, hasSave: SAVE.hasSave, ready: SAVE.ready, hasGameState: hasGameState, save: SAVE.save, sending: SAVE.sending, needsFlush: SAVE.needsFlush, lastError: SAVE.lastError }; },
      flushSave: function () { saveGame(); return Promise.resolve(); },
      asc: function (slot, id) { return slot + ':' + id; },
      finishCmd: finishCmd,
      clickCmdAt: clickCmdAt,
      finishSub: finishSub,
      clickSubAt: clickSubAt
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
