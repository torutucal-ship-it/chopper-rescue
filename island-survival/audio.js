/* 🏝️ 표류기 · 무인도 생존 — Web Audio 칩튠 BGM + SFX (외부 오디오 파일 없음)
 * AudioContext 존재 확인 필수. 부드러운 triangle/sine + lowpass 1,600Hz.
 */
(function () {
  "use strict";

  var AC = window.AudioContext || window.webkitAudioContext;

  // MIDI 번호 → 주파수
  function freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  var THEMES = {
    title: {
      step: 0.30,
      lead: [76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0,
             74, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 71, 0, 72, 0],
      bass: [48, 0, 0, 0, 55, 0, 0, 0, 45, 0, 0, 0, 52, 0, 0, 0,
             41, 0, 0, 0, 48, 0, 0, 0, 43, 0, 0, 0, 47, 0, 0, 0]
    },
    beach: {
      step: 0.26,
      lead: [72, 76, 79, 76, 84, 0, 79, 76, 74, 77, 81, 77, 79, 0, 76, 74,
             72, 76, 79, 76, 84, 0, 86, 84, 81, 79, 76, 74, 72, 0, 0, 0],
      bass: [48, 0, 48, 0, 53, 0, 55, 0, 50, 0, 50, 0, 55, 0, 52, 0,
             48, 0, 48, 0, 53, 0, 55, 0, 53, 0, 50, 0, 48, 0, 0, 0]
    },
    jungle: {
      step: 0.24,
      lead: [69, 0, 72, 0, 74, 0, 72, 69, 67, 0, 69, 0, 72, 0, 0, 0,
             69, 0, 72, 0, 76, 0, 74, 72, 74, 0, 72, 69, 67, 0, 69, 0],
      bass: [45, 0, 45, 45, 45, 0, 52, 0, 43, 0, 43, 43, 43, 0, 50, 0,
             45, 0, 45, 45, 45, 0, 52, 0, 41, 0, 41, 41, 43, 0, 43, 0]
    },
    cave: {
      step: 0.42,
      lead: [64, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 69, 0, 0, 0,
             64, 0, 0, 0, 63, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0],
      bass: [36, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0,
             36, 0, 0, 0, 0, 0, 0, 0, 39, 0, 0, 0, 0, 0, 0, 0]
    },
    night: {
      step: 0.34,
      lead: [67, 0, 72, 0, 74, 0, 72, 0, 69, 0, 67, 0, 64, 0, 67, 0,
             65, 0, 69, 0, 72, 0, 69, 0, 67, 0, 64, 0, 62, 0, 64, 0],
      bass: [43, 0, 0, 0, 48, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0,
             41, 0, 0, 0, 45, 0, 0, 0, 43, 0, 0, 0, 48, 0, 48, 0]
    },
    summit: {
      step: 0.30,
      lead: [72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 79, 0, 76, 0, 74, 0,
             72, 0, 76, 0, 79, 0, 81, 0, 84, 0, 81, 0, 79, 0, 76, 0],
      bass: [48, 0, 48, 0, 52, 0, 52, 0, 53, 0, 53, 0, 50, 0, 50, 0,
             48, 0, 48, 0, 52, 0, 52, 0, 53, 0, 55, 0, 48, 0, 48, 0]
    }
  };

  var A = {
    supported: !!AC,
    ctx: null,
    master: null,
    bgmGain: null,
    sfxGain: null,
    bgmFilter: null,
    noiseBuf: null,
    bgmVol: 0.6,
    sfxVol: 0.7,
    muted: false,
    theme: null,
    step: 0,
    nextTime: 0,
    timer: null,
    ambientT: { wave: 0, fire: 0, rain: 0 },
    rainOn: false,

    init: function () {
      if (this.ctx || !this.supported) return;
      try {
        var ctx = new AC();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        this.master.connect(ctx.destination);

        // BGM: lowpass 1,600Hz → bgmGain → master
        this.bgmFilter = ctx.createBiquadFilter();
        this.bgmFilter.type = "lowpass";
        this.bgmFilter.frequency.value = 1600;
        this.bgmFilter.Q.value = 0.6;
        this.bgmGain = ctx.createGain();
        this.bgmGain.gain.value = this.muted ? 0 : this.bgmVol * 0.5;
        this.bgmFilter.connect(this.bgmGain);
        this.bgmGain.connect(this.master);

        this.sfxGain = ctx.createGain();
        this.sfxGain.gain.value = this.muted ? 0 : this.sfxVol * 0.7;
        this.sfxGain.connect(this.master);

        // 노이즈 버퍼 (파도·모닥불·빗소리·공격음)
        var len = Math.floor(ctx.sampleRate * 1.0);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      } catch (e) {
        this.ctx = null;
      }
    },

    unlock: function () {
      this.init();
      if (this.ctx && this.ctx.state === "suspended") {
        try { this.ctx.resume(); } catch (e) {}
      }
      if (this.ctx && this.theme && !this.timer) {
        var self = this;
        this.nextTime = 0;
        this.timer = setInterval(function () { self._schedule(); }, 110);
        this._schedule();
      }
    },

    setVolumes: function (bgm, sfx, muted) {
      if (typeof bgm === "number") this.bgmVol = Math.max(0, Math.min(1, bgm));
      if (typeof sfx === "number") this.sfxVol = Math.max(0, Math.min(1, sfx));
      if (typeof muted === "boolean") this.muted = muted;
      if (this.ctx) {
        var t = this.ctx.currentTime;
        try {
          this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.02);
          this.bgmGain.gain.setTargetAtTime(this.muted ? 0 : this.bgmVol * 0.5, t, 0.03);
          this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVol * 0.7, t, 0.03);
        } catch (e) {}
      }
    },

    /* ------------------------------------------------ BGM scheduler */
    playBgm: function (theme) {
      if (!this.supported) return;
      if (this.theme === theme && this.timer) return;
      this.theme = THEMES[theme] ? theme : "beach";
      this.step = 0;
      this.nextTime = 0;
      if (!this.ctx) return; // 아직 unlock 전이면 테마만 기억
      var self = this;
      if (this.timer) clearInterval(this.timer);
      this.timer = setInterval(function () { self._schedule(); }, 110);
      this._schedule();
    },

    stopBgm: function () {
      this.theme = null;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
    },

    _schedule: function () {
      var ctx = this.ctx;
      if (!ctx || !this.theme) return;
      if (ctx.state !== "running") return;
      var th = THEMES[this.theme];
      if (!th) return;
      var now = ctx.currentTime;
      if (this.nextTime < now) this.nextTime = now + 0.05;
      var guard = 0;
      while (this.nextTime < now + 0.35 && guard < 8) {
        this._playStep(th, this.step, this.nextTime);
        this.step = (this.step + 1) % th.lead.length;
        this.nextTime += th.step;
        guard++;
      }
    },

    _playStep: function (th, i, t) {
      var ln = th.lead[i], bn = th.bass[i];
      if (ln) this._tone(freq(ln), th.step * 0.88, "triangle", 0.17, t, this.bgmFilter, 0);
      if (bn) this._tone(freq(bn), th.step * 1.7, "sine", 0.14, t, this.bgmFilter, 0);
    },

    _tone: function (f0, dur, type, vol, when, dest, slideTo) {
      var ctx = this.ctx;
      if (!ctx) return;
      try {
        var t = when != null ? when : ctx.currentTime;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(dest || this.sfxGain);
        o.start(t);
        o.stop(t + dur + 0.02);
      } catch (e) {}
    },

    _noise: function (dur, vol, f0, f1, when) {
      var ctx = this.ctx;
      if (!ctx || !this.noiseBuf) return;
      try {
        var t = when != null ? when : ctx.currentTime;
        var src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        src.loop = true;
        var flt = ctx.createBiquadFilter();
        flt.type = "lowpass";
        flt.frequency.setValueAtTime(f0 || 1200, t);
        if (f1) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + dur * 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(this.sfxGain);
        src.start(t);
        src.stop(t + dur + 0.02);
      } catch (e) {}
    },

    /* ------------------------------------------------------------ SFX */
    sfx: function (name) {
      if (!this.supported || !this.ctx || this.ctx.state !== "running" || this.muted || this.sfxVol <= 0) return;
      var now = this.ctx.currentTime;
      switch (name) {
        case "click":
          this._tone(660, 0.05, "triangle", 0.10, now, null, 720);
          break;
        case "gather":
          this._tone(520, 0.08, "triangle", 0.16, now, null, 780);
          break;
        case "chop":
          this._noise(0.09, 0.22, 900, 280, now);
          this._tone(170, 0.08, "sine", 0.18, now, null, 90);
          break;
        case "mine":
          this._noise(0.07, 0.18, 1500, 500, now);
          this._tone(880, 0.09, "triangle", 0.11, now, null, 1150);
          break;
        case "pickup":
          this._tone(700, 0.06, "triangle", 0.13, now, null, 980);
          break;
        case "craft":
          this._tone(523, 0.10, "triangle", 0.16, now);
          this._tone(659, 0.10, "triangle", 0.16, now + 0.09);
          this._tone(784, 0.10, "triangle", 0.16, now + 0.18);
          this._tone(1046, 0.18, "sine", 0.14, now + 0.27);
          break;
        case "eat":
          this._tone(420, 0.07, "triangle", 0.14, now, null, 300);
          this._tone(380, 0.07, "triangle", 0.12, now + 0.10, null, 260);
          break;
        case "drink":
          this._tone(620, 0.18, "sine", 0.15, now, null, 300);
          break;
        case "attack":
          this._noise(0.10, 0.24, 1300, 260, now);
          this._tone(155, 0.12, "triangle", 0.18, now, null, 70);
          break;
        case "hit":
          this._tone(230, 0.08, "triangle", 0.18, now, null, 120);
          break;
        case "hurt":
          this._tone(310, 0.16, "triangle", 0.20, now, null, 110);
          break;
        case "bossdown":
          [392, 523, 659, 784, 1046].forEach(function (f, k) {
            this._tone(f, 0.16, "triangle", 0.17, now + k * 0.13);
          }, this);
          break;
        case "ending":
          [523, 659, 784, 1046, 1318, 1568].forEach(function (f, k) {
            this._tone(f, 0.26, "triangle", 0.16, now + k * 0.16);
          }, this);
          break;
        case "faint":
          [400, 330, 262, 196].forEach(function (f, k) {
            this._tone(f, 0.2, "sine", 0.18, now + k * 0.16);
          }, this);
          break;
        case "uiopen":
          this._tone(740, 0.06, "triangle", 0.10, now, null, 880);
          break;
        case "error":
          this._tone(150, 0.13, "triangle", 0.15, now, null, 120);
          break;
        case "rematch":
          [262, 330, 392].forEach(function (f, k) {
            this._tone(f, 0.14, "triangle", 0.16, now + k * 0.10);
          }, this);
          break;
        case "wave":
          this._noise(1.7, 0.09, 700, 180, now);
          break;
        case "crackle":
          this._noise(0.05, 0.07, 2200, 900, now);
          this._noise(0.04, 0.05, 1600, 700, now + 0.07 + Math.random() * 0.05);
          break;
        case "rain":
          this._noise(0.9, 0.035, 1600, 800, now);
          break;
        case "thunder":
          this._noise(0.7, 0.26, 380, 70, now);
          this._tone(58, 0.55, "sine", 0.2, now, null, 38);
          break;
        default:
          this._tone(600, 0.05, "triangle", 0.08, now);
      }
    },

    /* 렌더 루프에서 매 프레임 호출: 환경음(파도·모닥불·빗소리)을 간헐적으로 */
    ambient: function (dt, env) {
      if (!this.supported || !this.ctx || this.ctx.state !== "running" || this.muted) return;
      var t = this.ambientT;
      if (env && env.waves) {
        t.wave -= dt;
        if (t.wave <= 0) { t.wave = 4.5 + Math.random() * 3.5; this.sfx("wave"); }
      } else { t.wave = 1.5; }
      if (env && env.nearFire) {
        t.fire -= dt;
        if (t.fire <= 0) { t.fire = 0.35 + Math.random() * 0.55; this.sfx("crackle"); }
      } else { t.fire = 0.4; }
      if (env && env.rain) {
        t.rain -= dt;
        if (t.rain <= 0) { t.rain = env.storm ? 0.5 : 1.1; this.sfx("rain"); }
      } else { t.rain = 1.0; }
    },

    state: function () {
      return {
        supported: this.supported,
        ctx: !!this.ctx,
        running: !!(this.ctx && this.ctx.state === "running"),
        theme: this.theme,
        bgmVol: this.bgmVol,
        sfxVol: this.sfxVol,
        muted: this.muted,
        filterHz: this.bgmFilter ? this.bgmFilter.frequency.value : null
      };
    }
  };

  window.ISLAND_AUDIO = A;
})();
