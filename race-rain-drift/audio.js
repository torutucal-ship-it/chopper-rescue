/* ============================================================================
 * 🌧️ 레인 드리프트 — audio.js
 * Web Audio API 만으로 합성하는 사운드 (외부 오디오 파일 0)
 *   · 빗소리  : 화이트노이즈 → 밴드패스/로우패스 (터널 안에서는 작아지고 먹먹하게)
 *   · 엔진음  : 톱니/스퀘어 오실레이터 + 로우패스, 속도·기어 연동. 터널에서 리버브(울림) + 묵직한 필터
 *   · 천둥    : 저역 노이즈 스윕 + 서브 베이스
 *   · 드리프트: 타이어 노이즈 + 스퀴얼 오실레이터
 *   · 부스트 폭발, 순위 역전 징글, 카운트다운, 충돌/스크레이프
 * ========================================================================== */
(function (global) {
  'use strict';

  function RainAudio() {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this.volume = 0.85;
    this._lastEng = 0;
    this._lastRain = 0;
  }

  RainAudio.prototype.init = function () {
    if (this.ready) { this.resume(); return; }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    let ctx;
    try { ctx = new AC(); } catch (e) { return; }
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.volume;
    this.master = master;
    // 리미터(컴프레서)로 찢어짐 방지
    const comp = ctx.createDynamicsCompressor();
    try {
      comp.threshold.value = -14; comp.knee.value = 22; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.22;
    } catch (e) { /* ignore */ }
    master.connect(comp); comp.connect(ctx.destination);

    // ── 노이즈 버퍼 (2초 화이트노이즈) ──
    const nBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2.0), ctx.sampleRate);
    const nd = nBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuf = nBuf;

    // ── 리버브 임펄스 (터널 울림) ──
    try {
      const dur = 2.6, len = Math.floor(ctx.sampleRate * dur);
      const imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = imp.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.4) * (1 - Math.exp(-i / 600));
        }
      }
      const conv = ctx.createConvolver(); conv.buffer = imp;
      const revGain = ctx.createGain(); revGain.gain.value = 0.0;
      conv.connect(revGain); revGain.connect(master);
      this.conv = conv; this.revGain = revGain;
    } catch (e) { this.conv = null; }

    // ── 빗소리 ──
    const rainSrc = ctx.createBufferSource(); rainSrc.buffer = nBuf; rainSrc.loop = true;
    const rainBP = ctx.createBiquadFilter(); rainBP.type = 'bandpass'; rainBP.frequency.value = 1500; rainBP.Q.value = 0.55;
    const rainLP = ctx.createBiquadFilter(); rainLP.type = 'lowpass'; rainLP.frequency.value = 4600;
    const rainGain = ctx.createGain(); rainGain.gain.value = 0.0;
    rainSrc.connect(rainBP); rainBP.connect(rainLP); rainLP.connect(rainGain); rainGain.connect(master);
    rainSrc.start(0);
    this.rainBP = rainBP; this.rainLP = rainLP; this.rainGain = rainGain;

    // ── 엔진 ──
    const engOsc1 = ctx.createOscillator(); engOsc1.type = 'sawtooth'; engOsc1.frequency.value = 55;
    const engOsc2 = ctx.createOscillator(); engOsc2.type = 'square'; engOsc2.frequency.value = 55; engOsc2.detune.value = 9;
    const engOsc3 = ctx.createOscillator(); engOsc3.type = 'sawtooth'; engOsc3.frequency.value = 27.5;
    const e1g = ctx.createGain(); e1g.gain.value = 0.5;
    const e2g = ctx.createGain(); e2g.gain.value = 0.24;
    const e3g = ctx.createGain(); e3g.gain.value = 0.34;
    const engFilter = ctx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 900; engFilter.Q.value = 2.2;
    const engGain = ctx.createGain(); engGain.gain.value = 0.0;
    engOsc1.connect(e1g); engOsc2.connect(e2g); engOsc3.connect(e3g);
    e1g.connect(engFilter); e2g.connect(engFilter); e3g.connect(engFilter);
    engFilter.connect(engGain); engGain.connect(master);
    let engSend = null;
    if (this.conv) {
      engSend = ctx.createGain(); engSend.gain.value = 0.0;
      engFilter.connect(engSend); engSend.connect(this.conv);
    }
    engOsc1.start(0); engOsc2.start(0); engOsc3.start(0);
    this.engOsc = [engOsc1, engOsc2, engOsc3];
    this.engFilter = engFilter; this.engGain = engGain; this.engSend = engSend;

    // ── 드리프트 타이어 ──
    const driftSrc = ctx.createBufferSource(); driftSrc.buffer = nBuf; driftSrc.loop = true; driftSrc.playbackRate.value = 1.2;
    const driftBP = ctx.createBiquadFilter(); driftBP.type = 'bandpass'; driftBP.frequency.value = 2500; driftBP.Q.value = 0.9;
    const driftHP = ctx.createBiquadFilter(); driftHP.type = 'highpass'; driftHP.frequency.value = 650;
    const driftGain = ctx.createGain(); driftGain.gain.value = 0.0;
    driftSrc.connect(driftBP); driftBP.connect(driftHP); driftHP.connect(driftGain); driftGain.connect(master);
    driftSrc.start(0);
    const squeal = ctx.createOscillator(); squeal.type = 'triangle'; squeal.frequency.value = 1180;
    const squealGain = ctx.createGain(); squealGain.gain.value = 0.0;
    squeal.connect(squealGain); squealGain.connect(master); squeal.start(0);
    this.driftGain = driftGain; this.driftBP = driftBP; this.squeal = squeal; this.squealGain = squealGain;

    this.ready = true;
  };

  RainAudio.prototype.resume = function () {
    if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) { /* ignore */ } }
  };

  RainAudio.prototype.setMuted = function (m) {
    this.muted = !!m;
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, t, 0.04);
  };

  RainAudio.prototype._now = function () { return this.ctx.currentTime; };

  /* 빗소리: level 0..1, inTunnel → 작아지고 먹먹하게 */
  RainAudio.prototype.setRain = function (level, inTunnel) {
    if (!this.ready) return;
    const now = this._now();
    if (now - this._lastRain < 0.05) return;
    this._lastRain = now;
    const g = Math.max(0, Math.min(1, level)) * (inTunnel ? 0.075 : 0.42);
    this.rainGain.gain.setTargetAtTime(g, now, 0.25);
    this.rainBP.frequency.setTargetAtTime(inTunnel ? 480 : 1500, now, 0.25);
    this.rainLP.frequency.setTargetAtTime(inTunnel ? 820 : 4600, now, 0.25);
  };

  /* 엔진: active 여부, sp(0~1.2), boosting, inTunnel */
  RainAudio.prototype.setEngine = function (active, sp, boosting, inTunnel, throttle) {
    if (!this.ready) return;
    const now = this._now();
    if (now - this._lastEng < 0.045) return;
    this._lastEng = now;
    const s = Math.max(0, Math.min(1.35, sp || 0));
    const gearPos = (s * 4.2) % 1;
    const f = 40 + s * 66 + gearPos * 62 + (boosting ? 26 : 0);
    this.engOsc[0].frequency.setTargetAtTime(f, now, 0.05);
    this.engOsc[1].frequency.setTargetAtTime(f * 1.005, now, 0.05);
    this.engOsc[2].frequency.setTargetAtTime(f * 0.5, now, 0.05);

    let g = active ? (0.085 + s * 0.075 + (boosting ? 0.05 : 0)) * (0.75 + 0.25 * (throttle === undefined ? 1 : throttle)) : 0;
    let cut, send, fq;
    if (inTunnel) {
      cut = 360 + s * 300 + (boosting ? 260 : 0);
      send = 0.62; fq = 1.6;
      g *= 1.35;                               // 터널에서 묵직하게
    } else {
      cut = 820 + s * 1900 + (boosting ? 900 : 0);
      send = 0.05; fq = 2.2;
    }
    this.engGain.gain.setTargetAtTime(g, now, 0.07);
    this.engFilter.frequency.setTargetAtTime(cut, now, 0.07);
    this.engFilter.Q.setTargetAtTime(fq, now, 0.1);
    if (this.engSend) this.engSend.gain.setTargetAtTime(send * (active ? 1 : 0), now, 0.09);
    if (this.revGain) this.revGain.gain.setTargetAtTime(inTunnel && active ? 0.5 : 0.07, now, 0.12);
  };

  /* 드리프트 타이어 */
  RainAudio.prototype.setDrift = function (on, intensity) {
    if (!this.ready) return;
    const now = this._now();
    const it = Math.max(0, Math.min(1, intensity || 0));
    this.driftGain.gain.setTargetAtTime(on ? 0.10 + it * 0.20 : 0, now, 0.06);
    this.driftBP.frequency.setTargetAtTime(2100 + it * 1300, now, 0.08);
    this.squealGain.gain.setTargetAtTime(on ? 0.012 + it * 0.022 : 0, now, 0.06);
    this.squeal.frequency.setTargetAtTime(980 + it * 460, now, 0.08);
  };

  /* ── 일회성 효과음 ── */
  RainAudio.prototype._noiseBurst = function (dur, type, f0, f1, q, vol, attack) {
    if (!this.ready) return;
    const ctx = this.ctx, now = this._now();
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.Q.value = q || 1;
    flt.frequency.setValueAtTime(f0, now);
    flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + dur);
    const g = ctx.createGain();
    const a = attack || 0.01;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + a);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 1.5); src.stop(now + dur + 0.05);
  };

  RainAudio.prototype._tone = function (freq, type, dur, vol, when, f1) {
    if (!this.ready) return;
    const ctx = this.ctx, now = this._now() + (when || 0);
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + dur + 0.05);
  };

  RainAudio.prototype.thunder = function (delay, strength) {
    if (!this.ready) return;
    const ctx = this.ctx, now = this._now() + (delay || 0);
    const st = Math.max(0.2, Math.min(1, strength === undefined ? 0.8 : strength));
    const dur = 1.9 + Math.random() * 0.5;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true; src.playbackRate.value = 0.8;
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.Q.value = 0.7;
    flt.frequency.setValueAtTime(950, now);
    flt.frequency.exponentialRampToValueAtTime(95, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.8 * st, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.25 * st, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(now, Math.random()); src.stop(now + dur + 0.1);
    // 서브 럼블
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(62, now); o.frequency.exponentialRampToValueAtTime(30, now + dur * 0.7);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, now); og.gain.linearRampToValueAtTime(0.5 * st, now + 0.05); og.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.8);
    o.connect(og); og.connect(this.master); o.start(now); o.stop(now + dur + 0.05);
  };

  RainAudio.prototype.boostBurst = function () {
    if (!this.ready) return;
    this._noiseBurst(0.75, 'bandpass', 420, 3600, 1.1, 0.55, 0.02);
    this._tone(150, 'sawtooth', 0.8, 0.36, 0, 42);
    this._tone(880, 'triangle', 0.35, 0.10, 0, 1760);
  };

  RainAudio.prototype.overtake = function (up) {
    if (!this.ready) return;
    if (up) { this._tone(660, 'triangle', 0.12, 0.18, 0); this._tone(880, 'triangle', 0.16, 0.18, 0.09); this._tone(1320, 'triangle', 0.22, 0.14, 0.18); }
    else { this._tone(440, 'triangle', 0.12, 0.14, 0); this._tone(330, 'triangle', 0.18, 0.14, 0.1); }
  };

  RainAudio.prototype.collision = function (strength) {
    if (!this.ready) return;
    const st = strength === undefined ? 1 : strength;
    this._noiseBurst(0.28, 'lowpass', 900, 120, 0.8, 0.6 * st, 0.005);
    this._tone(92, 'sine', 0.3, 0.5 * st, 0, 40);
  };

  RainAudio.prototype.scrape = function () {
    if (!this.ready) return;
    this._noiseBurst(0.16, 'highpass', 2400, 3600, 0.8, 0.22, 0.005);
  };

  RainAudio.prototype.beep = function (final) {
    if (!this.ready) return;
    if (final) { this._tone(1040, 'square', 0.5, 0.2, 0); this._tone(1560, 'triangle', 0.5, 0.1, 0); }
    else this._tone(560, 'square', 0.16, 0.18, 0);
  };

  RainAudio.prototype.finish = function (rank) {
    if (!this.ready) return;
    const notes = rank <= 1 ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047];
    for (let i = 0; i < notes.length; i++) this._tone(notes[i], 'triangle', 0.3, 0.2, i * 0.11);
  };

  RainAudio.prototype.driftPing = function (combo) {
    if (!this.ready) return;
    const f = 700 + Math.min(6, combo || 0) * 70;
    this._tone(f, 'triangle', 0.1, 0.1, 0);
    this._tone(f * 1.5, 'triangle', 0.14, 0.09, 0.06);
  };

  RainAudio.prototype.click = function () {
    if (!this.ready) return;
    this._tone(720, 'triangle', 0.07, 0.12, 0);
  };

  global.RainAudio = RainAudio;
})(typeof window !== 'undefined' ? window : this);
