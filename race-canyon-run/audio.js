/* 🏔️ 캐년 런 — Web Audio 엔진 사운드 (외부 파일 없이 전부 합성)
 * 속도·RPM 연동 엔진음, 터널 진입 시 로우패스 필터가 닫히며 묵직하게 울림, 점프 바람,
 * 착지 쿵, 드리프트 타이어 마찰, 랩/피니시 징글, 카운트다운 비프.
 */
(function () {
  'use strict';

  var A = {};
  var ctx = null;
  var master = null;
  var nodes = null;
  var muted = false;
  var failed = false;

  function noiseBuffer(c) {
    var len = Math.floor(c.sampleRate * 2.0);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    master.connect(comp);
    comp.connect(ctx.destination);

    var n = {};
    // ---- 엔진 (서브 + 톱니 2개 → 로우패스 필터 → 게인)
    n.sub = ctx.createOscillator(); n.sub.type = 'sine'; n.sub.frequency.value = 40;
    n.saw1 = ctx.createOscillator(); n.saw1.type = 'sawtooth'; n.saw1.frequency.value = 80;
    n.saw2 = ctx.createOscillator(); n.saw2.type = 'sawtooth'; n.saw2.frequency.value = 80.6;
    n.subG = ctx.createGain(); n.subG.gain.value = 0.4;
    n.saw1G = ctx.createGain(); n.saw1G.gain.value = 0.5;
    n.saw2G = ctx.createGain(); n.saw2G.gain.value = 0.42;
    n.efilter = ctx.createBiquadFilter();
    n.efilter.type = 'lowpass';
    n.efilter.frequency.value = 900;
    n.efilter.Q.value = 2.2;
    n.engineG = ctx.createGain();
    n.engineG.gain.value = 0.0001;
    n.sub.connect(n.subG); n.subG.connect(n.efilter);
    n.saw1.connect(n.saw1G); n.saw1G.connect(n.efilter);
    n.saw2.connect(n.saw2G); n.saw2G.connect(n.efilter);
    n.efilter.connect(n.engineG);
    n.engineG.connect(master);
    n.sub.start(); n.saw1.start(); n.saw2.start();

    // ---- 노이즈 소스 4개 (바람·타이어·터널 럼블·부스트)
    var nb = noiseBuffer(ctx);
    function noiseSrc(type, freq, q, gain) {
      var src = ctx.createBufferSource();
      src.buffer = nb; src.loop = true;
      var flt = ctx.createBiquadFilter();
      flt.type = type; flt.frequency.value = freq; flt.Q.value = q;
      var g = ctx.createGain(); g.gain.value = 0.0001;
      src.connect(flt); flt.connect(g); g.connect(master);
      src.start();
      return { src: src, flt: flt, g: g };
    }
    n.wind = noiseSrc('bandpass', 950, 0.65, 0);
    n.screech = noiseSrc('bandpass', 1900, 7.5, 0);
    n.rumble = noiseSrc('lowpass', 150, 0.9, 0);
    n.boostN = noiseSrc('bandpass', 650, 0.8, 0);

    nodes = n;
    return true;
  }

  function ensure() {
    if (failed) return false;
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return true;
    }
    try {
      return build();
    } catch (e) {
      failed = true;
      return false;
    }
  }

  function st(param, value, tc) {
    try { param.setTargetAtTime(value, ctx.currentTime, tc || 0.06); } catch (e) { try { param.value = value; } catch (e2) {} }
  }

  function blip(type, f0, f1, dur, gain, when) {
    if (!ensure() || muted) return;
    try {
      var t = ctx.currentTime + (when || 0);
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }

  function noiseBurst(dur, f0, f1, gain, type) {
    if (!ensure() || muted) return;
    try {
      var t = ctx.currentTime;
      var len = Math.max(0.05, dur);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx);
      var flt = ctx.createBiquadFilter();
      flt.type = type || 'lowpass';
      flt.frequency.setValueAtTime(f0, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + len);
      var g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(flt); flt.connect(g); g.connect(master);
      src.start(t); src.stop(t + len + 0.05);
    } catch (e) {}
  }

  A.ensure = function () { var ok = ensure(); return ok; };
  A.unlock = function () { if (ensure()) { try { ctx.resume(); } catch (e) {} } };
  A.setMuted = function (m) {
    muted = !!m;
    if (master) { try { master.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.03); } catch (e) {} }
  };
  A.isMuted = function () { return muted; };

  // 매 프레임 상태 반영
  A.update = function (s) {
    if (!ctx || !nodes) return;
    if (ctx.state === 'suspended') return;
    var rpm = s.rpm || 0;
    var thr = s.throttle || 0;
    var spd = s.speedFrac || 0;
    var air = s.air || 0;
    var tun = s.tunnel || 0;
    var dri = s.drift || 0;
    var bst = s.boost || 0;
    var off = s.offroad || 0;

    var f = 54 + rpm * 150 + bst * 16;
    st(nodes.sub.frequency, f * 0.5, 0.04);
    st(nodes.saw1.frequency, f, 0.04);
    st(nodes.saw2.frequency, f * 1.009 + 0.4, 0.04);

    // 일반: 밝고 날카로운 배기음 / 터널: 로우패스가 닫히고 서브가 묵직하게 울림
    var cutOpen = 620 + rpm * 2300 + thr * 850;
    var cutTunnel = 230 + rpm * 330;
    var cut = cutOpen * (1 - tun) + cutTunnel * tun;
    st(nodes.efilter.frequency, cut, 0.09);
    st(nodes.efilter.Q, 2.0 + tun * 3.2, 0.1);
    st(nodes.subG.gain, 0.34 + tun * 0.75, 0.1);
    st(nodes.saw1G.gain, 0.5 * (1 - tun * 0.55), 0.1);
    st(nodes.saw2G.gain, 0.42 * (1 - tun * 0.6), 0.1);
    var eg = 0.03 + thr * 0.05 + spd * 0.035 + bst * 0.04;
    st(nodes.engineG.gain, eg, 0.07);

    st(nodes.wind.g.gain, air * 0.24 + spd * spd * 0.035 + bst * 0.05, 0.08);
    st(nodes.wind.flt.frequency, 700 + spd * 900 + air * 700, 0.1);
    st(nodes.screech.g.gain, dri * (0.075 + Math.abs(s.steer || 0) * 0.09), 0.05);
    st(nodes.screech.flt.frequency, 1500 + Math.abs(s.steer || 0) * 900 + spd * 500, 0.08);
    st(nodes.rumble.g.gain, tun * 0.22 + off * 0.07, 0.1);
    st(nodes.rumble.flt.frequency, 120 + spd * 80, 0.1);
    st(nodes.boostN.g.gain, bst * 0.16, 0.06);
    st(nodes.boostN.flt.frequency, 480 + bst * 700, 0.08);
  };

  A.jump = function () {
    blip('sine', 240, 520, 0.22, 0.12);
    noiseBurst(0.35, 500, 1800, 0.09, 'bandpass');
  };
  A.land = function (power) {
    var p = Math.max(0.3, Math.min(1.3, power || 0.6));
    blip('sine', 115, 38, 0.3, 0.34 * p);
    noiseBurst(0.24, 420, 60, 0.24 * p, 'lowpass');
  };
  A.boost = function () {
    blip('sawtooth', 180, 620, 0.35, 0.12);
    noiseBurst(0.5, 320, 2600, 0.13, 'bandpass');
  };
  A.crash = function () {
    noiseBurst(0.22, 900, 120, 0.2, 'lowpass');
  };
  A.beep = function (final) {
    blip(final ? 'square' : 'triangle', final ? 1046 : 660, final ? 1046 : 660, final ? 0.42 : 0.16, 0.13);
  };
  A.lap = function () {
    var notes = [659, 784, 988, 1319];
    for (var i = 0; i < notes.length; i++) blip('triangle', notes[i], notes[i], 0.2, 0.14, i * 0.095);
  };
  A.finish = function () {
    var notes = [523, 659, 784, 1047, 1319, 1568];
    for (var i = 0; i < notes.length; i++) blip('square', notes[i], notes[i], 0.3, 0.085, i * 0.11);
    for (var j = 0; j < notes.length; j++) blip('triangle', notes[j] * 0.5, notes[j] * 0.5, 0.36, 0.12, j * 0.11);
  };
  A.click = function () { blip('triangle', 880, 660, 0.06, 0.06); };

  // 테스트용: 현재 오디오 노드 상태 읽기
  A._debug = function () {
    if (!ctx || !nodes) return null;
    return {
      state: ctx.state,
      filter: nodes.efilter.frequency.value,
      engine: nodes.engineG.gain.value,
      sub: nodes.subG.gain.value,
      wind: nodes.wind.g.gain.value,
      screech: nodes.screech.g.gain.value,
      rumble: nodes.rumble.g.gain.value
    };
  };

  window.CanyonAudio = A;
})();
