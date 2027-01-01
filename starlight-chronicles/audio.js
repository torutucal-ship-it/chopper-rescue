/* 별빛 연대기 · 클래식 RPG — Web Audio 칩튠 사운드 (AudioContext 없으면 조용히 동작) */
(function (root) {
  'use strict';

  var AudioCtor = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
  var ctx = null, master = null, noiseBuf = null, toneFilter = null, bgmBus = null, sfxBus = null;
  var bgmVol = 0.5, sfxVol = 0.6; // 0..1 user-facing volumes (default half of the old loud chip level)
  var BGM_BUS_SCALE = 0.56, SFX_BUS_SCALE = 0.72, MASTER_SCALE = 0.78;
  var muted = false;
  var bgmName = null;
  var bgmTimer = null;
  var bgmChannels = [];
  var bgmStartAt = 0;

  function softWave(w) {
    // Warm music-box / flute / pad voices only: no square or sawtooth buzz.
    if (w === 'square') return 'triangle';
    if (w === 'sawtooth') return 'sine';
    return w || 'triangle';
  }
  function applyGains() {
    if (!ctx) return;
    var t = ctx.currentTime;
    try {
      master.gain.setTargetAtTime(MASTER_SCALE, t, 0.02);
      toneFilter.frequency.setTargetAtTime(1600, t, 0.02);
      bgmBus.gain.setTargetAtTime(bgmVol * BGM_BUS_SCALE, t, 0.03);
      sfxBus.gain.setTargetAtTime(sfxVol * SFX_BUS_SCALE, t, 0.03);
    } catch (e) {}
  }
  function ensure() {
    if (muted) return false;
    if (!AudioCtor) return false;
    if (!ctx) {
      try {
        ctx = new AudioCtor();
        // master bus -> gentle low-pass filter -> speakers (takes the sharp edge off high tones)
        master = ctx.createGain();
        master.gain.value = MASTER_SCALE;
        toneFilter = ctx.createBiquadFilter();
        toneFilter.type = 'lowpass';
        toneFilter.frequency.value = 1600;
        toneFilter.Q.value = 0.4;
        master.connect(toneFilter);
        toneFilter.connect(ctx.destination);
        bgmBus = ctx.createGain();
        bgmBus.gain.value = bgmVol * BGM_BUS_SCALE;
        bgmBus.connect(master);
        sfxBus = ctx.createGain();
        sfxBus.gain.value = sfxVol * SFX_BUS_SCALE;
        sfxBus.connect(master);
        var len = Math.floor(ctx.sampleRate * 0.4);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ctx = null; return false; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e2) {} }
    return true;
  }
  function unlock() { ensure(); }
  function setMuted(m) {
    muted = !!m;
    if (muted) { stopBgmInternal(); }
  }
  function isMuted() { return muted; }
  function clamp01(v, d) { v = Number(v); if (!isFinite(v)) return d; return Math.max(0, Math.min(1, v)); }
  function setVolumes(b, s) {
    bgmVol = clamp01(b, 0.5); sfxVol = clamp01(s, 0.6);
    applyGains();
  }
  function getVolumes() { return { bgm: bgmVol, sfx: sfxVol }; }

  function noteFreq(name) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) return 440;
    var base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
    var semi = base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    var oct = parseInt(m[3], 10);
    var midi = 12 * (oct + 1) + semi;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function parseNotes(str) {
    var toks = str.trim().split(/\s+/);
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var p = toks[i].split(':');
      out.push({ note: p[0], beats: parseFloat(p[1] || '1') });
    }
    return out;
  }
  function parseChannel(wave, vol, str, drums) {
    return { wave: wave, vol: vol, notes: parseNotes(str), drums: !!drums, i: 0, next: 0 };
  }

  /* ---------------- BGM 트랙 (모두 자체 작곡 멜로디) ---------------- */
  var TRACKS = {
    title: {
      bpm: 96,
      channels: [
        { wave: 'square', vol: 0.10, notes: 'C5:1 E5:1 G5:1.5 E5:0.5 D5:1 C5:1 A4:2 G4:1 C5:1 E5:1.5 D5:0.5 C5:1 B4:1 C5:2 F4:1 A4:1 C5:1.5 A4:0.5 G4:1 A4:1 B4:2 G4:1 B4:1 D5:1.5 B4:0.5 C5:1 E5:1 C5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'C3:2 G3:2 A2:2 E3:2 F2:2 C3:2 G2:2 D3:2 C3:2 G3:2 A2:2 E3:2 F2:2 G2:2 C3:2 G2:2' }
      ]
    },
    village: {
      bpm: 108,
      channels: [
        { wave: 'square', vol: 0.10, notes: 'E4:0.5 G4:0.5 C5:1 D5:0.5 E5:0.5 D5:1 C5:0.5 E5:0.5 G5:1 A5:1 G5:1 E5:0.5 D5:0.5 C5:1 D5:0.5 E5:0.5 D5:1 B4:1 G4:1 C5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'C3:2 G3:2 C3:2 G3:2 F3:2 C3:2 G3:2 G2:2' }
      ]
    },
    field: {
      bpm: 132,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'D5:0.5 E5:0.5 G5:1 A5:0.5 B5:0.5 A5:1 G5:0.5 A5:0.5 G5:1 E5:1 D5:1 E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 D5:1 E5:0.5 G5:0.5 A5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'G2:2 D3:2 E2:2 B2:2 C3:2 G2:2 D3:2 D3:2' }
      ]
    },
    cave: {
      bpm: 84,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'A4:2 C5:1 B4:1 A4:1 E4:1 F4:1 E4:1 D4:2 E4:1 G4:1 A4:2 R:2' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 A2:2 F2:2 E2:2 D2:2 D2:2 E2:2 E2:2' }
      ]
    },
    castle: {
      bpm: 92,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'D4:1 F4:1 A4:1.5 G4:0.5 F4:1 E4:1 D4:2 A4:1 C5:1 Bb4:1.5 A4:0.5 G4:1 A4:1 D4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D2:2 D2:2 A2:2 A2:2 Bb2:2 Bb2:2 A2:2 A2:2' }
      ]
    },
    battle: {
      bpm: 160,
      channels: [
        { wave: 'square', vol: 0.10, notes: 'E5:0.5 E5:0.5 G5:0.5 E5:0.5 B5:1 A5:0.5 G5:0.5 F#5:0.5 G5:0.5 A5:1 B5:1 G5:1 E5:0.5 E5:0.5 G5:0.5 E5:0.5 B5:1 A5:0.5 G5:0.5 F#5:1 E5:1 D5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'E2:1 E2:1 B2:2 C3:1 C3:1 D3:2 E2:1 E2:1 B2:2 D3:1 D3:1 E3:2' },
        { wave: 'square', vol: 0.05, drums: true, notes: 'K:1 h:1 S:1 h:1 K:1 h:1 S:1 h:1 K:1 h:1 S:1 h:1 K:1 h:1 S:0.5 S:0.5' }
      ]
    },
    boss: {
      bpm: 172,
      channels: [
        { wave: 'square', vol: 0.10, notes: 'C5:0.5 Eb5:0.5 G5:0.5 C6:0.5 Bb5:1 G5:0.5 F5:0.5 Eb5:0.5 D5:0.5 C5:0.5 G4:0.5 Ab4:1 Bb4:1 C5:0.5 Eb5:0.5 G5:0.5 C6:0.5 D6:1 C6:0.5 Bb5:0.5 Ab5:0.5 G5:0.5 F5:0.5 Eb5:0.5 D5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C2:1 C2:1 G2:2 Ab2:1 Ab2:1 G2:2 C2:1 C2:1 Eb2:1 Eb2:1 G2:1 G2:1 G2:2' },
        { wave: 'square', vol: 0.055, drums: true, notes: 'K:0.5 h:0.5 S:0.5 h:0.5 K:0.5 K:0.5 S:0.5 h:0.5 K:0.5 h:0.5 S:0.5 h:0.5 K:0.5 S:0.5 S:0.5 S:0.5' }
      ]
    },
    port: {
      bpm: 112,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'G4:0.5 C5:0.5 E5:0.5 G5:1 E5:0.5 D5:0.5 C5:0.5 E5:0.5 G5:1 A5:0.5 G5:0.5 E5:0.5 D5:0.5 C5:1 D5:0.5 E5:0.5 C5:1.5 R:0.5 D5:0.5 F5:0.5 A5:1 G5:0.5 F5:0.5 E5:0.5 C5:1 D5:0.5 B4:0.5 C5:1.5 R:0.5' },
        { wave: 'triangle', vol: 0.16, notes: 'C3:2 G3:2 A2:2 E3:2 F2:2 C3:2 G2:2 G2:2 C3:2 G3:2 A2:2 E3:2 F2:2 G2:2 C3:2 G2:2' }
      ]
    },
    coast: {
      bpm: 128,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'E5:0.5 G5:0.5 A5:1 G5:0.5 E5:0.5 D5:1 E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 G5:0.5 A5:0.5 B5:1 D6:1 B5:1 A5:0.5 G5:0.5 E5:1 D5:0.5 E5:0.5 G5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 E3:2 F2:2 C3:2 G2:2 D3:2 E2:2 E2:2 A2:2 E3:2 F2:2 C3:2 G2:2 D3:2 E2:2 A2:2' }
      ]
    },
    coral: {
      bpm: 86,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'D4:2 F4:1 E4:1 D4:1 A3:1 Bb3:1 A3:1 G3:2 A3:1 C4:1 D4:2 R:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D2:2 D2:2 Bb2:2 A2:2 G2:2 G2:2 A2:2 A2:2' }
      ]
    },
    autumn: {
      bpm: 102,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'D4:0.5 F4:0.5 A4:1 G4:0.5 F4:0.5 E4:0.5 G4:0.5 F4:2 A4:0.5 C5:0.5 D5:1 C5:0.5 A4:0.5 G4:0.5 A4:0.5 F4:2 D4:0.5 E4:0.5 F4:1 G4:0.5 A4:0.5 Bb4:0.5 A4:0.5 G4:1 F4:1 D4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D3:2 A3:2 Bb2:2 F3:2 C3:2 G3:2 A2:2 D3:2 D3:2 A3:2 Bb2:2 F3:2 C3:2 F2:2 D2:2 D2:2' }
      ]
    },
    autumnfield: {
      bpm: 134,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'A4:0.5 C5:0.5 D5:1 C5:0.5 A4:0.5 G4:1 A4:0.5 C5:0.5 D5:1 F5:0.5 D5:0.5 C5:1 D5:0.5 F5:0.5 G5:1 A5:1 G5:1 F5:0.5 D5:0.5 C5:1 A4:0.5 C5:0.5 D5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D3:2 A3:2 C3:2 G3:2 Bb2:2 F3:2 A2:2 A2:2 D3:2 A3:2 C3:2 G3:2 Bb2:2 F3:2 A2:2 D3:2' }
      ]
    },
    ruins: {
      bpm: 90,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'E4:1 G4:1 Bb4:1.5 A4:0.5 G4:1 F4:1 E4:2 G4:1 B4:1 C5:1.5 B4:0.5 A4:1 G4:1 E4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'E2:2 E2:2 C3:2 C3:2 D3:2 D3:2 E2:2 E2:2' }
      ]
    },
    snow: {
      bpm: 96,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'C5:1 E5:1 G5:1.5 F5:0.5 E5:1 D5:1 C5:2 D5:1 E5:1 F5:1.5 E5:0.5 D5:1 C5:1 D5:2 E5:1 G5:1 A5:1.5 G5:0.5 E5:1 F5:1 E5:2 D5:1 E5:1 D5:1.5 C5:0.5 C5:2 R:2' },
        { wave: 'triangle', vol: 0.16, notes: 'C3:2 G3:2 A2:2 E3:2 F2:2 C3:2 G2:2 G2:2 C3:2 G3:2 A2:2 E3:2 F2:2 G2:2 C3:2 R:2' }
      ]
    },
    snowfield: {
      bpm: 126,
      channels: [
        { wave: 'square', vol: 0.08, notes: 'E5:0.5 D5:0.5 C5:0.5 G4:0.5 A4:0.5 C5:0.5 D5:1 E5:0.5 G5:0.5 A5:0.5 G5:0.5 E5:0.5 D5:0.5 C5:1 D5:0.5 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:1 G4:0.5 A4:0.5 C5:0.5 D5:0.5 E5:0.5 G5:0.5 C5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'C3:2 G3:2 A2:2 E3:2 F2:2 C3:2 G2:2 G2:2 C3:2 G3:2 A2:2 E3:2 F2:2 G2:2 C3:2 C3:2' }
      ]
    },
    ice: {
      bpm: 84,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'B4:2 D5:1 C5:1 B4:1 G4:1 A4:1 G4:1 F#4:2 G4:1 B4:1 A4:2 R:2' },
        { wave: 'triangle', vol: 0.16, notes: 'B2:2 B2:2 G2:2 F#2:2 E2:2 E2:2 F#2:2 F#2:2' }
      ]
    },
    fortress: {
      bpm: 104,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'C5:1 C5:0.5 D5:0.5 E5:1 G5:1 F5:0.5 E5:0.5 D5:1 E5:1 G5:1 A5:1 G5:2 C5:1 C5:0.5 D5:0.5 E5:1 G5:1 A5:0.5 G5:0.5 F5:1 G5:1 E5:1 D5:1 C5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C3:2 G3:2 F3:2 C3:2 G2:2 G2:2 C3:2 G3:2 C3:2 G3:2 F3:2 C3:2 G2:2 D3:2 C3:2 C3:2' }
      ]
    },
    volcano: {
      bpm: 142,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'D5:0.5 F5:0.5 G5:1 A5:0.5 G5:0.5 F5:1 D5:0.5 F5:0.5 G5:1 Bb5:1 A5:1 G5:1 A5:0.5 C6:0.5 A5:1 G5:0.5 F5:0.5 D5:1 F5:0.5 G5:0.5 A5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'D2:1 D2:1 A2:2 Bb2:1 Bb2:1 A2:2 D2:1 D2:1 A2:2 C3:1 C3:1 D3:2 D2:1 D2:1 A2:2 Bb2:1 Bb2:1 A2:2' }
      ]
    },
    demon: {
      bpm: 88,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'C4:1 Eb4:1 G4:1.5 F4:0.5 Eb4:1 D4:1 C4:2 Eb4:1 G4:1 Ab4:1.5 G4:0.5 F4:1 Eb4:1 D4:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C2:2 C2:2 Ab2:2 Ab2:2 G2:2 G2:2 C2:2 C2:2' }
      ]
    },
    /* ---- 6~10장 신규 BGM ---- */
    desert_town: {
      bpm: 98,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'D4:1 F4:1 A4:1 G4:0.5 F4:0.5 E4:1 D4:1 A4:1 C5:1 Bb4:1 A4:1 G4:1 F4:2 D4:1 E4:1 F4:1 G4:0.5 A4:0.5 Bb4:1 A4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D3:2 A3:2 Bb2:2 F3:2 C3:2 G3:2 D3:2 A2:2 D3:2 A3:2 Bb2:2 F3:2 C3:2 G3:2 D3:2 D3:2' }
      ]
    },
    desert_field: {
      bpm: 130,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'A4:0.5 C5:0.5 D5:1 E5:0.5 D5:0.5 C5:1 A4:0.5 C5:0.5 D5:1 F5:1 E5:1 D5:0.5 E5:0.5 F5:1 G5:0.5 F5:0.5 E5:1 D5:1 C5:0.5 D5:0.5 A4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 E3:2 G2:2 D3:2 A2:2 E3:2 F2:2 C3:2 A2:2 E3:2 G2:2 D3:2 F2:2 C3:2 A2:2 A2:2' }
      ]
    },
    pyramid: {
      bpm: 86,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'D4:2 F4:1 E4:1 D4:1 A3:1 Bb3:1 A3:1 G3:2 A3:1 C4:1 D4:2 R:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D2:2 D2:2 Bb2:2 A2:2 G2:2 G2:2 A2:2 A2:2' }
      ]
    },
    sky_town: {
      bpm: 114,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'F4:0.5 A4:0.5 C5:1 D5:0.5 E5:0.5 F5:1 E5:0.5 C5:0.5 A4:1 G4:1 C5:1 F4:0.5 G4:0.5 A4:1 Bb4:0.5 C5:0.5 A4:1 F4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'F3:2 C4:2 D3:2 A3:2 Bb2:2 F3:2 C3:2 G3:2 F3:2 C4:2 D3:2 A3:2 Bb2:2 C3:2 F2:2 C3:2' }
      ]
    },
    sky_field: {
      bpm: 136,
      channels: [
        { wave: 'square', vol: 0.085, notes: 'G5:0.5 A5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 D5:0.5 E5:0.5 G5:1 A5:1 B5:1 D6:0.5 B5:0.5 A5:1 G5:0.5 A5:0.5 B5:1 G5:1 E5:0.5 G5:0.5 A5:1 G5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'G2:2 D3:2 E2:2 B2:2 C3:2 G2:2 D3:2 D3:2 G2:2 D3:2 E2:2 B2:2 C3:2 D3:2 G2:2 G2:2' }
      ]
    },
    sky_hall: {
      bpm: 92,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'D4:2 F#4:1 A4:1 G4:2 A4:1 B4:1 A4:2 F#4:1 D4:1 E4:1 F#4:1 G4:2 A4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'D2:2 A2:2 G2:2 D3:2 B2:2 F#3:2 G2:2 A2:2' }
      ]
    },
    magma_town: {
      bpm: 106,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'E4:1 G4:0.5 A4:0.5 B4:1 A4:1 G4:1 E4:1 B4:1 D5:0.5 E5:0.5 D5:1 B4:1 A4:1 G4:2 E4:1 F#4:1 G4:1 A4:1 B4:2' },
        { wave: 'triangle', vol: 0.17, notes: 'E2:2 E2:2 A2:2 A2:2 C3:2 C3:2 B2:2 B2:2 E2:2 E2:2 A2:2 A2:2 G2:2 G2:2 B2:2 B2:2' }
      ]
    },
    magma_field: {
      bpm: 142,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'E5:0.5 G5:0.5 A5:1 G5:0.5 E5:0.5 D5:1 E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 G5:0.5 A5:0.5 B5:1 D6:1 B5:1 A5:0.5 G5:0.5 E5:1 D5:0.5 E5:0.5 B5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'E2:1 E2:1 B2:2 C3:1 C3:1 B2:2 E2:1 E2:1 A2:2 G2:1 G2:1 D3:2 E2:1 E2:1 B2:2 C3:1 C3:1 B2:2' }
      ]
    },
    obsidian: {
      bpm: 90,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'C4:2 Eb4:1 D4:1 C4:1 G3:1 Ab3:1 G3:1 F3:2 G3:1 B3:1 C4:2 R:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C2:2 C2:2 Ab2:2 G2:2 F2:2 F2:2 G2:2 G2:2' }
      ]
    },
    crystal_town: {
      bpm: 100,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'A4:0.5 C5:0.5 E5:1 D5:0.5 C5:0.5 B4:1 A4:0.5 B4:0.5 C5:1 E5:1 G5:1 F5:0.5 E5:0.5 D5:1 C5:0.5 B4:0.5 A4:1 B4:2' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 E3:2 F2:2 C3:2 G2:2 D3:2 F2:2 E3:2 A2:2 E3:2 F2:2 C3:2 G2:2 D3:2 E2:2 E2:2' }
      ]
    },
    crystal_field: {
      bpm: 126,
      channels: [
        { wave: 'square', vol: 0.085, notes: 'A4:0.5 E5:0.5 A5:1 G5:0.5 E5:0.5 D5:1 E5:0.5 A5:0.5 C6:1 B5:0.5 A5:0.5 G5:1 A5:0.5 C6:0.5 B5:1 D6:1 B5:1 A5:0.5 G5:0.5 E5:1 A5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 E3:2 G2:2 D3:2 F2:2 C3:2 E2:2 B2:2 A2:2 E3:2 G2:2 D3:2 F2:2 C3:2 E2:2 A2:2' }
      ]
    },
    labyrinth: {
      bpm: 88,
      channels: [
        { wave: 'triangle', vol: 0.13, notes: 'D4:1 F4:1 A4:1.5 G4:0.5 F4:1 E4:1 D4:2 A4:1 C5:1 Bb4:1.5 A4:0.5 G4:1 A4:1 D4:2' },
        { wave: 'triangle', vol: 0.17, notes: 'D2:1 D2:1 A2:2 D2:1 D2:1 A2:2 Bb2:1 Bb2:1 F3:2 A2:1 A2:1 E3:2' }
      ]
    },
    abyss_town: {
      bpm: 94,
      channels: [
        { wave: 'square', vol: 0.085, notes: 'B4:1 D5:1 F#5:1.5 E5:0.5 D5:1 C#5:1 B4:2 D5:1 F#5:1 A5:1.5 G5:0.5 F#5:1 E5:1 D5:2' },
        { wave: 'triangle', vol: 0.16, notes: 'B2:2 F#3:2 G2:2 D3:2 A2:2 E3:2 B2:2 F#2:2 B2:2 F#3:2 G2:2 D3:2 A2:2 E3:2 F#2:2 F#2:2' }
      ]
    },
    abyss_field: {
      bpm: 138,
      channels: [
        { wave: 'square', vol: 0.09, notes: 'B5:0.5 A5:0.5 F#5:1 E5:0.5 F#5:0.5 D5:1 E5:0.5 F#5:0.5 G5:1 A5:1 B5:1 D6:0.5 C#6:0.5 B5:1 A5:0.5 G5:0.5 F#5:1 E5:0.5 F#5:0.5 B5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'B2:1 B2:1 F#2:2 G2:1 G2:1 D3:2 E2:1 E2:1 B2:2 F#2:1 F#2:1 C#3:2 B2:1 B2:1 F#2:2 G2:1 G2:1 A2:2' }
      ]
    },
    throne: {
      bpm: 132,
      channels: [
        { wave: 'square', vol: 0.10, notes: 'C5:0.5 Eb5:0.5 G5:0.5 C6:0.5 Bb5:1 G5:0.5 F5:0.5 Eb5:0.5 D5:0.5 C5:0.5 G4:0.5 Ab4:1 Bb4:1 C5:0.5 Eb5:0.5 G5:0.5 C6:0.5 D6:1 C6:0.5 Bb5:0.5 Ab5:0.5 G5:0.5 F5:0.5 Eb5:0.5 D5:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C2:1 C2:1 G2:2 Ab2:1 Ab2:1 G2:2 C2:1 C2:1 Eb2:1 Eb2:1 G2:1 G2:1 G2:2' },
        { wave: 'square', vol: 0.05, drums: true, notes: 'K:0.5 h:0.5 S:0.5 h:0.5 K:0.5 K:0.5 S:0.5 h:0.5 K:0.5 h:0.5 S:0.5 h:0.5 K:0.5 S:0.5 S:0.5 S:0.5' }
      ]
    }
  };

  var JINGLES = {
    inn: {
      bpm: 104,
      channels: [
        { wave: 'square', vol: 0.12, notes: 'E5:0.5 G5:0.5 C6:0.5 G5:0.5 E5:0.5 G5:0.5 C6:1 R:0.5' },
        { wave: 'triangle', vol: 0.17, notes: 'C3:2 G2:1 C3:2' }
      ]
    },
    fanfare: {
      bpm: 180,
      channels: [
        { wave: 'square', vol: 0.13, notes: 'G4:0.25 C5:0.25 E5:0.25 G5:0.25 C6:0.5 E5:0.25 G5:0.25 C6:1.25' },
        { wave: 'triangle', vol: 0.17, notes: 'C3:1 G3:1 C3:1.25' }
      ]
    },
    victory: {
      bpm: 150,
      channels: [
        { wave: 'square', vol: 0.12, notes: 'C5:0.5 E5:0.5 G5:0.5 C6:1 G5:0.5 A5:0.5 B5:0.5 C6:0.5 D6:0.5 E6:2 R:0.5' },
        { wave: 'triangle', vol: 0.17, notes: 'C3:2 G3:1 C3:1 F3:2 G3:1 C3:1' }
      ]
    },
    gameover: {
      bpm: 110,
      channels: [
        { wave: 'triangle', vol: 0.14, notes: 'E5:0.5 D5:0.5 C5:0.5 A4:0.5 G4:0.75 E4:1.25 R:1' },
        { wave: 'triangle', vol: 0.16, notes: 'A2:2 F2:1 E2:2' }
      ]
    },
    clear: {
      bpm: 120,
      channels: [
        { wave: 'square', vol: 0.12, notes: 'C5:0.5 E5:0.5 G5:0.5 C6:0.5 G5:0.5 C6:0.5 E6:1.5 D6:0.5 E6:0.5 D6:0.5 C6:2' },
        { wave: 'triangle', vol: 0.17, notes: 'C3:2 G3:2 F3:2 C3:2 C3:2 G3:2 C3:4' }
      ]
    }
  };

  function drumHit(kind, t, vol) {
    if (!ctx) return;
    // Very soft, rounded percussion (no hiss / tick)
    if (kind === 'K') {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 1.1, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(bgmBus); o.start(t); o.stop(t + 0.2);
    } else if (kind === 'S') {
      var src = ctx.createBufferSource(); src.buffer = noiseBuf;
      var g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(vol * 0.8, t + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
      src.connect(f); f.connect(g2); g2.connect(bgmBus); src.start(t); src.stop(t + 0.14);
    } else if (kind === 'h') {
      // brushed soft tap
      var src2 = ctx.createBufferSource(); src2.buffer = noiseBuf;
      var g3 = ctx.createGain(); g3.gain.setValueAtTime(0.0001, t); g3.gain.linearRampToValueAtTime(vol * 0.22, t + 0.01); g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      var f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 1800;
      src2.connect(f2); f2.connect(g3); g3.connect(bgmBus); src2.start(t); src2.stop(t + 0.06);
    }
  }
  function playNoteOn(ch, note, beats, t, spb) {
    var dur = beats * spb;
    if (ch.drums) { drumHit(note, t, ch.vol || 0.08); return; }
    if (note === '-' || note === 'R') return;
    var f = noteFreq(note);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = softWave(ch.wave);
    var v = (ch.vol || 0.1) * 0.92;
    var atk = Math.min(0.045, Math.max(0.018, dur * 0.18));
    var rel = Math.max(0.07, dur * 0.4);
    o.frequency.setValueAtTime(f, t);
    try { o.detune.setValueAtTime(0, t); } catch (e) {}
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + atk);
    g.gain.linearRampToValueAtTime(v * 0.72, t + Math.max(atk + 0.02, dur * 0.55));
    g.gain.linearRampToValueAtTime(0.0001, t + Math.max(atk + rel, dur * 0.98));
    o.connect(g); g.connect(ch.bus || bgmBus);
    o.start(t); o.stop(t + Math.max(atk + rel, dur) + 0.04);
  }

  function stopBgmInternal() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    bgmChannels = [];
    bgmName = null;
  }

  function scheduleBgm() {
    if (!ctx || muted || !bgmName) return;
    var tr = TRACKS[bgmName];
    if (!tr) return;
    var spb = 60 / tr.bpm;
    var now = ctx.currentTime;
    for (var c = 0; c < bgmChannels.length; c++) {
      var ch = bgmChannels[c];
      if (ch.next < now - 1.2) ch.next = now + 0.05; // 탭 전환 등으로 밀렸을 때 따라잡기
      var guard = 0;
      while (ch.next < now + 0.28 && guard < 32) {
        var n = ch.notes[ch.i];
        playNoteOn(ch, n.note, n.beats, ch.next, spb);
        ch.next += n.beats * spb;
        ch.i = (ch.i + 1) % ch.notes.length;
        guard++;
      }
    }
  }

  function playBgm(name) {
    if (muted) { bgmName = name; return; }
    if (name === bgmName && bgmTimer) return;
    stopBgmInternal();
    if (!name || !ensure()) { if (name) bgmName = name; return; }
    var tr = TRACKS[name];
    if (!tr) return;
    bgmName = name;
    var spb = 60 / tr.bpm;
    var start = ctx.currentTime + 0.08;
    bgmChannels = [];
    for (var i = 0; i < tr.channels.length; i++) {
      var cdef = tr.channels[i];
      var ch = parseChannel(cdef.wave, cdef.vol, cdef.notes, cdef.drums);
      ch.next = start;
      bgmChannels.push(ch);
    }
    scheduleBgm();
    bgmTimer = setInterval(scheduleBgm, 60);
  }
  function stopBgm() { stopBgmInternal(); }
  function currentBgm() { return bgmName; }

  function jingle(name) {
    if (!ensure()) return 0;
    var tr = JINGLES[name] || TRACKS[name];
    if (!tr) return 0;
    var spb = 60 / tr.bpm;
    var t = ctx.currentTime + 0.03;
    var total = 0;
    for (var i = 0; i < tr.channels.length; i++) {
      var cdef = tr.channels[i];
      var notes = parseNotes(cdef.notes);
      var tt = t, max = 0;
      for (var k = 0; k < notes.length; k++) {
        playNoteOn({ wave: cdef.wave, vol: cdef.vol * 0.85, drums: cdef.drums, bus: sfxBus }, notes[k].note, notes[k].beats, tt, spb);
        tt += notes[k].beats * spb;
        max += notes[k].beats * spb;
      }
      if (max > total) total = max;
    }
    return total;
  }

  /* ---------------- 효과음 ---------------- */
  function tone(type, f0, f1, dur, vol, delay) {
    if (!ensure()) return;
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = softWave(type);
    var v = vol * 0.62;
    var atk = Math.min(0.025, dur * 0.25);
    o.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + atk);
    g.gain.linearRampToValueAtTime(v * 0.6, t + Math.max(atk + 0.01, dur * 0.6));
    g.gain.linearRampToValueAtTime(0.0001, t + Math.max(atk + 0.04, dur));
    o.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + Math.max(atk + 0.04, dur) + 0.03);
  }
  function noiseHit(dur, vol, delay, freq) {
    if (!ensure()) return;
    var t = ctx.currentTime + (delay || 0);
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(1000, freq || 800);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    src.start(t); src.stop(t + dur + 0.07);
  }
  function arp(type, freqs, step, dur, vol) {
    for (var i = 0; i < freqs.length; i++) tone(type, freqs[i], freqs[i], dur, vol, i * step);
  }

  var SFX = {
    cursor: function () { tone('square', 880, 880, 0.04, 0.10); },
    confirm: function () { tone('square', 660, 990, 0.08, 0.14); },
    cancel: function () { tone('square', 440, 280, 0.08, 0.11); },
    error: function () { tone('square', 190, 140, 0.14, 0.14); },
    attack: function () { noiseHit(0.12, 0.22, 0, 1800); tone('sawtooth', 520, 120, 0.12, 0.12); },
    hit: function () { noiseHit(0.15, 0.26, 0, 900); tone('square', 170, 60, 0.12, 0.12); },
    crit: function () { noiseHit(0.2, 0.3, 0, 1400); tone('square', 1200, 300, 0.18, 0.13); tone('square', 1600, 1600, 0.1, 0.1, 0.08); },
    hurt: function () { tone('square', 230, 70, 0.22, 0.16); noiseHit(0.1, 0.16, 0, 700); },
    enemyDown: function () { tone('square', 720, 90, 0.38, 0.15); noiseHit(0.25, 0.14, 0.05, 500); },
    fire: function () { noiseHit(0.36, 0.24, 0, 700); tone('sawtooth', 190, 60, 0.3, 0.11); },
    bolt: function () { for (var i = 0; i < 4; i++) tone('square', 1500 - i * 180, 300, 0.09, 0.11, i * 0.05); noiseHit(0.22, 0.18, 0, 2600); },
    heal: function () { arp('triangle', [523, 659, 784, 1047], 0.07, 0.14, 0.16); },
    item: function () { tone('square', 700, 1150, 0.09, 0.12); },
    coin: function () { tone('square', 988, 988, 0.06, 0.13); tone('square', 1319, 1319, 0.13, 0.13, 0.07); },
    chest: function () { arp('square', [523, 659, 784, 1047], 0.07, 0.12, 0.13); },
    encounter: function () { for (var i = 0; i < 6; i++) tone('square', i % 2 ? 660 : 880, i % 2 ? 660 : 880, 0.09, 0.13, i * 0.085); },
    flee: function () { tone('square', 600, 1300, 0.2, 0.12); },
    save: function () { arp('square', [660, 880, 990], 0.08, 0.11, 0.12); },
    portal: function () { tone('triangle', 480, 1050, 0.16, 0.12); },
    bossRoar: function () { tone('sawtooth', 120, 44, 0.55, 0.18); noiseHit(0.45, 0.22, 0, 420); },
    levelup: function () { jingle('fanfare'); },
    victory: function () { jingle('victory'); },
    gameover: function () { jingle('gameover'); },
    inn: function () { jingle('inn'); },
    clear: function () { jingle('clear'); }
  };

  function sfx(name) {
    if (muted) return;
    if (!ensure()) return;
    var f = SFX[name];
    if (f) { try { f(); } catch (e) {} }
  }

  root.DQRPG_AUDIO = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    setVolumes: setVolumes,
    getVolumes: getVolumes,
    sfx: sfx,
    bgm: playBgm,
    stopBgm: stopBgm,
    currentBgm: currentBgm,
    jingle: jingle,
    hasAudio: function () { return !!AudioCtor; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
