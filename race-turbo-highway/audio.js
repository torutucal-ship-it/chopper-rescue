/* 🌃 터보 하이웨이 — audio.js : Web Audio API 합성 엔진/터널 리버브/효과음 */
(function () {
  'use strict';

  class TurboAudio {
    constructor() {
      this.ctx = null;
      this.ready = false;
      this.muted = false;
      this.running = false;
      this.state = { rpm: 0, speedPct: 0, tunnel: 0, boost: 0, load: 0 };
      this._noiseBuf = null;
      this._lastShift = -1;
    }

    init() {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
      } catch (e) {
        return false;
      }
      const ctx = this.ctx;

      // master
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.comp = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null;
      if (this.comp) {
        this.comp.threshold.value = -18;
        this.comp.knee.value = 22;
        this.comp.ratio.value = 8;
        this.master.connect(this.comp);
        this.comp.connect(ctx.destination);
      } else {
        this.master.connect(ctx.destination);
      }

      // noise buffer
      const len = Math.floor(ctx.sampleRate * 1.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noiseBuf = buf;

      // ===== 엔진 버스 =====
      this.engBus = ctx.createGain();     // 엔진 전체
      this.engBus.gain.value = 0;
      this.engLP = ctx.createBiquadFilter(); // 터널/일반 로우패스
      this.engLP.type = 'lowpass';
      this.engLP.frequency.value = 2600;
      this.engLP.Q.value = 0.9;

      this.engDry = ctx.createGain();
      this.engDry.gain.value = 1;

      this.engBus.connect(this.engLP);
      this.engLP.connect(this.engDry);
      this.engDry.connect(this.master);

      // 터널 에코 (delay + feedback)
      this.echoDelay = ctx.createDelay(0.8);
      this.echoDelay.delayTime.value = 0.115;
      this.echoFB = ctx.createGain();
      this.echoFB.gain.value = 0.34;
      this.echoLP = ctx.createBiquadFilter();
      this.echoLP.type = 'lowpass';
      this.echoLP.frequency.value = 900;
      this.echoWet = ctx.createGain();
      this.echoWet.gain.value = 0;
      this.engLP.connect(this.echoDelay);
      this.echoDelay.connect(this.echoLP);
      this.echoLP.connect(this.echoFB);
      this.echoFB.connect(this.echoDelay);
      this.echoLP.connect(this.echoWet);
      this.echoWet.connect(this.master);

      // ===== 엔진 오실레이터 =====
      this.osc1 = ctx.createOscillator(); this.osc1.type = 'sawtooth';
      this.osc2 = ctx.createOscillator(); this.osc2.type = 'square';
      this.osc3 = ctx.createOscillator(); this.osc3.type = 'sawtooth';
      this.osc1.frequency.value = 60;
      this.osc2.frequency.value = 30;
      this.osc3.frequency.value = 120;

      this.g1 = ctx.createGain(); this.g1.gain.value = 0.42;
      this.g2 = ctx.createGain(); this.g2.gain.value = 0.24;
      this.g3 = ctx.createGain(); this.g3.gain.value = 0.14;

      this.oscLP = ctx.createBiquadFilter();
      this.oscLP.type = 'lowpass';
      this.oscLP.frequency.value = 900;
      this.oscLP.Q.value = 1.6;

      this.osc1.connect(this.g1); this.g1.connect(this.oscLP);
      this.osc2.connect(this.g2); this.g2.connect(this.oscLP);
      this.osc3.connect(this.g3); this.g3.connect(this.oscLP);
      this.oscLP.connect(this.engBus);

      this.osc1.start(); this.osc2.start(); this.osc3.start();

      // ===== 타이어/노면 소음 =====
      this.roadSrc = ctx.createBufferSource();
      this.roadSrc.buffer = buf; this.roadSrc.loop = true;
      this.roadBP = ctx.createBiquadFilter();
      this.roadBP.type = 'bandpass';
      this.roadBP.frequency.value = 900;
      this.roadBP.Q.value = 0.8;
      this.roadGain = ctx.createGain();
      this.roadGain.gain.value = 0;
      this.roadSrc.connect(this.roadBP);
      this.roadBP.connect(this.roadGain);
      this.roadGain.connect(this.master);
      this.roadSrc.start();

      // ===== 바람 소리 =====
      this.windSrc = ctx.createBufferSource();
      this.windSrc.buffer = buf; this.windSrc.loop = true;
      this.windHP = ctx.createBiquadFilter();
      this.windHP.type = 'highpass';
      this.windHP.frequency.value = 1400;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      this.windSrc.connect(this.windHP);
      this.windHP.connect(this.windGain);
      this.windGain.connect(this.master);
      this.windSrc.start();

      // ===== 니트로 화염음 =====
      this.boostSrc = ctx.createBufferSource();
      this.boostSrc.buffer = buf; this.boostSrc.loop = true;
      this.boostBP = ctx.createBiquadFilter();
      this.boostBP.type = 'bandpass';
      this.boostBP.frequency.value = 700;
      this.boostBP.Q.value = 0.7;
      this.boostGain = ctx.createGain();
      this.boostGain.gain.value = 0;
      this.boostSrc.connect(this.boostBP);
      this.boostBP.connect(this.boostGain);
      this.boostGain.connect(this.master);
      this.boostSrc.start();

      this.ready = true;
      return true;
    }

    resume() {
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) {}
      }
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.ctx) {
        try { this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.03); } catch (e) {}
      }
    }

    setRunning(on) {
      this.running = !!on;
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      try {
        this.engBus.gain.setTargetAtTime(this.running ? 0.5 : 0.0001, t, 0.08);
      } catch (e) {}
      if (!this.running) {
        try {
          this.roadGain.gain.setTargetAtTime(0, t, 0.05);
          this.windGain.gain.setTargetAtTime(0, t, 0.05);
          this.boostGain.gain.setTargetAtTime(0, t, 0.05);
        } catch (e) {}
      }
    }

    // 매 프레임 상태 반영
    update(o) {
      if (!this.ctx || !this.ready) return;
      const ctx = this.ctx, t = ctx.currentTime;
      const s = this.state;
      s.rpm = o.rpm; s.speedPct = o.speedPct; s.tunnel = o.tunnel; s.boost = o.boost; s.load = o.load;

      const gear = o.gear || 1;
      // 기어별 기본 주파수 (기어 변속 시 음이 떨어지는 느낌)
      const base = 46 + (gear - 1) * 7;
      const f = base + s.rpm * (78 + (gear - 1) * 13);
      const f1 = Math.max(24, f);
      try {
        this.osc1.frequency.setTargetAtTime(f1, t, 0.035);
        this.osc2.frequency.setTargetAtTime(f1 * 0.5, t, 0.035);
        this.osc3.frequency.setTargetAtTime(f1 * 2.01, t, 0.04);
        this.oscLP.frequency.setTargetAtTime(420 + s.rpm * 1500 + s.load * 900 + s.boost * 900, t, 0.05);

        // 터널: 로우패스 낮춤 + 에코 웻 + 볼륨 상승
        const tunnel = s.tunnel || 0;
        this.engLP.frequency.setTargetAtTime(2600 - tunnel * 1900 + s.boost * 700, t, 0.12);
        this.echoWet.gain.setTargetAtTime(tunnel * 0.62, t, 0.14);
        this.echoFB.gain.setTargetAtTime(0.2 + tunnel * 0.3, t, 0.14);
        if (this.running) {
          this.engBus.gain.setTargetAtTime(0.46 + tunnel * 0.1 + s.boost * 0.12, t, 0.1);
        }
        // 노면
        this.roadBP.frequency.setTargetAtTime(500 + s.speedPct * 1500, t, 0.08);
        this.roadGain.gain.setTargetAtTime(this.running ? s.speedPct * 0.06 * (1 - tunnel * 0.6) : 0, t, 0.08);
        // 바람
        this.windGain.gain.setTargetAtTime(this.running ? Math.pow(s.speedPct, 2.2) * 0.07 : 0, t, 0.1);
        // 니트로
        this.boostBP.frequency.setTargetAtTime(600 + s.boost * 1400, t, 0.1);
        this.boostGain.gain.setTargetAtTime(s.boost * 0.2, t, 0.08);
      } catch (e) {}
    }

    _noise(dur, type, f0, f1, gain, q) {
      if (!this.ctx || !this.ready) return;
      const ctx = this.ctx, t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = type; flt.Q.value = q || 1;
      flt.frequency.setValueAtTime(f0, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + dur + 0.05);
    }

    _tone(freq, dur, gain, type, when, slideTo) {
      if (!this.ctx || !this.ready) return;
      const ctx = this.ctx, t = ctx.currentTime + (when || 0);
      const o = ctx.createOscillator();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.05);
    }

    nitro(superBoost) {
      if (!this.ctx || !this.ready) return;
      this._noise(0.6, 'bandpass', 300, 3200, 0.5, 0.9);
      this._tone(superBoost ? 110 : 150, 0.55, 0.25, 'sawtooth', 0, superBoost ? 720 : 540);
      this._tone(60, 0.5, 0.3, 'sine', 0, 26);
      if (superBoost) {
        this._tone(880, 0.5, 0.12, 'triangle', 0.08, 1760);
      }
    }

    nearMiss() {
      if (!this.ctx || !this.ready) return;
      // 휙-! 지나가는 소리
      const ctx = this.ctx, t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(500, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + 0.11);
      bp.frequency.exponentialRampToValueAtTime(420, t + 0.3);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.42, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      src.connect(bp); bp.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + 0.4);
      this._tone(1250, 0.16, 0.09, 'triangle', 0.02, 1900);
    }

    overtake() {
      if (!this.ctx || !this.ready) return;
      this._tone(520, 0.1, 0.07, 'triangle', 0, 780);
    }

    checkpoint() {
      if (!this.ctx || !this.ready) return;
      // 밝은 3음 징글
      this._tone(659.25, 0.22, 0.2, 'triangle', 0);
      this._tone(783.99, 0.22, 0.2, 'triangle', 0.11);
      this._tone(1046.5, 0.42, 0.24, 'triangle', 0.22);
      this._tone(1318.5, 0.5, 0.15, 'sine', 0.3);
      this._noise(0.5, 'highpass', 3000, 7000, 0.08, 0.8);
    }

    crash() {
      if (!this.ctx || !this.ready) return;
      this._noise(0.4, 'lowpass', 900, 180, 0.6, 0.8);
      this._tone(95, 0.38, 0.4, 'sine', 0, 38);
      this._tone(260, 0.18, 0.16, 'square', 0, 90);
    }

    scrape() {
      if (!this.ctx || !this.ready) return;
      this._noise(0.16, 'bandpass', 2200, 900, 0.16, 2.5);
    }

    finish() {
      if (!this.ctx || !this.ready) return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this._tone(n, i === notes.length - 1 ? 0.9 : 0.24, 0.2, 'triangle', i * 0.12);
        this._tone(n / 2, i === notes.length - 1 ? 0.9 : 0.24, 0.1, 'sine', i * 0.12);
      });
      this._noise(0.9, 'highpass', 2500, 6500, 0.1, 0.8);
    }

    timeUp() {
      if (!this.ctx || !this.ready) return;
      this._tone(392, 0.3, 0.2, 'sawtooth', 0, 330);
      this._tone(330, 0.5, 0.2, 'sawtooth', 0.25, 196);
    }

    countBeep(go) {
      if (!this.ctx || !this.ready) return;
      if (go) {
        this._tone(880, 0.42, 0.24, 'square', 0, 880);
        this._tone(1320, 0.42, 0.12, 'triangle', 0, 1320);
      } else {
        this._tone(440, 0.16, 0.16, 'square');
      }
    }
  }

  window.TurboAudio = TurboAudio;
})();
