/* 🏔️ 캐년 런 — 아트: 하늘·협곡 배경 레이어와 스프라이트(자동차·바위·교각·터널 포탈 등)를 오프스크린 캔버스에 미리 그린다. */
(function () {
  'use strict';

  var Art = {};
  var DPR = 1;
  var W = 390;
  var H = 844;
  var HZ = 0.35;

  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * DPR));
    c.height = Math.max(1, Math.round(h * DPR));
    var x = c.getContext('2d');
    x.scale(DPR, DPR);
    return { c: c, x: x, w: w, h: h };
  }

  function mulberry(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  function blob(x, cx, cy, rx, ry, color, alpha) {
    x.save();
    x.translate(cx, cy);
    x.scale(rx, ry);
    var g = x.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(0.55, rgba(color, alpha * 0.55));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, 1, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }

  // =========================================================================
  // 하늘 (정적 캐시)
  // =========================================================================
  function buildSky() {
    var c = mk(W, H);
    var x = c.x;
    var hz = H * HZ;
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#110b2e');
    g.addColorStop(0.09, '#21124a');
    g.addColorStop(0.165, '#4a1c60');
    g.addColorStop(0.225, '#8c2b5a');
    g.addColorStop(0.275, '#cf4242');
    g.addColorStop(0.315, '#ff7a3a');
    g.addColorStop(0.35, '#ffc065');
    g.addColorStop(0.375, '#f3a05e');
    g.addColorStop(0.56, '#c95a3d');
    g.addColorStop(1.0, '#5d2320');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    // 별
    var rnd = mulberry(777);
    for (var i = 0; i < 46; i++) {
      var sx0 = rnd() * W;
      var sy0 = rnd() * hz * 0.55;
      var a = 0.25 + rnd() * 0.55;
      x.fillStyle = 'rgba(255,240,230,' + a.toFixed(2) + ')';
      x.fillRect(sx0, sy0, rnd() < 0.2 ? 2 : 1, rnd() < 0.2 ? 2 : 1);
    }

    // 태양
    var sx = W * 0.60;
    var sy = hz - 18;
    var r = Math.max(38, W * 0.118);
    var glow = x.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 5.4);
    glow.addColorStop(0, 'rgba(255,228,158,0.88)');
    glow.addColorStop(0.24, 'rgba(255,172,92,0.44)');
    glow.addColorStop(0.58, 'rgba(255,120,70,0.17)');
    glow.addColorStop(1, 'rgba(255,120,70,0)');
    x.fillStyle = glow;
    x.beginPath();
    x.arc(sx, sy, r * 5.4, 0, Math.PI * 2);
    x.fill();

    var sg = x.createLinearGradient(0, sy - r, 0, sy + r);
    sg.addColorStop(0, '#fff9dc');
    sg.addColorStop(0.5, '#ffd572');
    sg.addColorStop(1, '#ff8442');
    x.fillStyle = sg;
    x.beginPath();
    x.arc(sx, sy, r, 0, Math.PI * 2);
    x.fill();

    // 태양 하단의 가로 구름 밴드 (레트로 선셋)
    x.save();
    x.beginPath();
    x.arc(sx, sy, r, 0, Math.PI * 2);
    x.clip();
    x.fillStyle = 'rgba(196,60,66,0.5)';
    for (var b = 0; b < 5; b++) {
      x.fillRect(sx - r, sy + r * 0.1 + b * (r * 0.2), r * 2, 2 + b * 0.9);
    }
    x.restore();

    // 햇빛 광선
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 9; k++) {
      var ang = Math.PI + (k / 8) * Math.PI;
      var len = r * 5.2;
      var spread = 0.05 + (k % 3) * 0.02;
      x.fillStyle = 'rgba(255,190,120,0.045)';
      x.beginPath();
      x.moveTo(sx, sy);
      x.lineTo(sx + Math.cos(ang - spread) * len, sy + Math.sin(ang - spread) * len * 0.8);
      x.lineTo(sx + Math.cos(ang + spread) * len, sy + Math.sin(ang + spread) * len * 0.8);
      x.closePath();
      x.fill();
    }
    x.restore();
    return c;
  }

  // =========================================================================
  // 구름 레이어 (타일 2W)
  // =========================================================================
  function buildClouds() {
    var lw = W * 2;
    var h = 250;
    var c = mk(lw, h);
    var x = c.x;
    var rnd = mulberry(4242);
    var clusters = 13;
    for (var i = 0; i < clusters; i++) {
      var cx = (i + 0.2 + rnd() * 0.6) * (lw / clusters);
      var cy = 70 + rnd() * 130;
      var span = 60 + rnd() * 110;
      var n = 4 + Math.floor(rnd() * 4);
      for (var pass = 0; pass < 2; pass++) {
        var col = pass === 0 ? [72, 34, 98] : [255, 152, 92];
        var off = pass === 0 ? 0 : 9;
        for (var s = -1; s <= 1; s++) {
          for (var j = 0; j < n; j++) {
            var t = j / (n - 1) - 0.5;
            var bx = cx + s * lw + t * span + (rnd() - 0.5) * 18;
            var by = cy + off + Math.sin(t * 3.1) * 8 + (rnd() - 0.5) * 5;
            var rx = span * (0.22 + rnd() * 0.2);
            var ry = 10 + rnd() * 9;
            blob(x, bx, by, rx, ry, col, pass === 0 ? 0.5 : 0.52);
          }
        }
      }
    }
    return c;
  }

  // =========================================================================
  // 먼 산맥 (타일 2W) — 보랏빛 실루엣
  // =========================================================================
  function buildFar() {
    var lw = W * 2;
    var h = 150;
    var c = mk(lw, h);
    var x = c.x;
    var base = h;
    var pts = [];
    for (var px = 0; px <= lw; px += 3) {
      var t = px / lw;
      var hgt = 30
        + 24 * Math.pow(Math.abs(Math.sin(Math.PI * 3 * t + 0.5)), 1.5)
        + 16 * Math.pow(Math.abs(Math.sin(Math.PI * 7 * t + 1.3)), 1.2)
        + 9 * Math.abs(Math.sin(Math.PI * 13 * t + 2.2))
        + 5 * Math.abs(Math.sin(Math.PI * 23 * t + 0.7));
      pts.push([px, base - hgt]);
    }
    x.beginPath();
    x.moveTo(0, base);
    for (var i = 0; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.lineTo(lw, base);
    x.closePath();
    var g = x.createLinearGradient(0, base - 70, 0, base);
    g.addColorStop(0, '#8f4a78');
    g.addColorStop(0.55, '#a94e6a');
    g.addColorStop(1, '#d37256');
    x.fillStyle = g;
    x.fill();
    return c;
  }

  // =========================================================================
  // 중경 메사 (타일 2W) — 붉은 바위 협곡 절벽
  // =========================================================================
  function buildMid() {
    var lw = W * 2;
    var h = 210;
    var c = mk(lw, h);
    var x = c.x;
    var base = h;
    var rnd = mulberry(9001);
    var pts = [];
    for (var px = 0; px <= lw; px += 2) {
      var t = px / lw;
      var f = 0.52
        + 0.30 * Math.sin(2 * Math.PI * 2 * t + 0.35)
        + 0.19 * Math.sin(2 * Math.PI * 5 * t + 1.75)
        + 0.11 * Math.sin(2 * Math.PI * 9 * t + 0.95)
        + 0.06 * Math.sin(2 * Math.PI * 17 * t + 2.4);
      var mesa = Math.max(0, Math.min(1, (f - 0.52) / 0.2));
      mesa = mesa * mesa * (3 - 2 * mesa);
      var jag = 1.2 * Math.abs(Math.sin(Math.PI * 31 * t + 0.3)) + 0.8 * Math.abs(Math.sin(Math.PI * 47 * t));
      var hgt = 14 + mesa * 92 + jag * (0.4 + mesa) + 10 * Math.sin(2 * Math.PI * 2 * t + 0.35);
      pts.push([px, base - Math.max(6, hgt)]);
    }
    x.beginPath();
    x.moveTo(0, base);
    for (var i = 0; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.lineTo(lw, base);
    x.closePath();
    var g = x.createLinearGradient(0, base - 120, 0, base);
    g.addColorStop(0, '#d9653c');
    g.addColorStop(0.4, '#b84a34');
    g.addColorStop(1, '#8f3a4e');
    x.fillStyle = g;
    x.fill();
    // 정상의 석양 림라이트
    x.beginPath();
    for (var j = 0; j < pts.length; j++) {
      if (j === 0) x.moveTo(pts[j][0], pts[j][1]);
      else x.lineTo(pts[j][0], pts[j][1]);
    }
    x.strokeStyle = 'rgba(255,176,104,0.55)';
    x.lineWidth = 1.4;
    x.stroke();
    // 절벽 단층 음영
    x.save();
    x.beginPath();
    x.moveTo(0, base);
    for (var k = 0; k < pts.length; k++) x.lineTo(pts[k][0], pts[k][1]);
    x.lineTo(lw, base);
    x.closePath();
    x.clip();
    x.strokeStyle = 'rgba(90,30,40,0.22)';
    x.lineWidth = 1.5;
    for (var s = 0; s < 4; s++) {
      x.beginPath();
      var yy = base - 24 - s * 22;
      for (var xx = 0; xx <= lw; xx += 20) {
        var wv = yy + Math.sin(xx * 0.021 + s * 1.7) * 4 + (rnd() - 0.5) * 2;
        if (xx === 0) x.moveTo(xx, wv);
        else x.lineTo(xx, wv);
      }
      x.stroke();
    }
    x.restore();
    return c;
  }

  // =========================================================================
  // 아래쪽 협곡 절경 (교량 위에서 내려다보는 깊은 계곡 + 강줄기 + 구름층)
  // =========================================================================
  function buildAbyss() {
    var w = W;
    var h = Math.round(H * 0.70);
    var c = mk(w, h);
    var x = c.x;
    var rnd = mulberry(8080);

    // 1) 바탕: 노을 안개(위) → 깊은 협곡 그늘(아래)
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffd08a');
    g.addColorStop(0.1, '#ffa05e');
    g.addColorStop(0.28, '#e27549');
    g.addColorStop(0.52, '#ad463b');
    g.addColorStop(0.78, '#702b30');
    g.addColorStop(1, '#421a24');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // 2) 강줄기: 위 중앙 → 아래 왼쪽으로 크게 굽어 내려온다
    function river(t) {
      var cx = w * (0.52 - 0.36 * Math.pow(t, 1.25) + 0.055 * Math.sin(t * 6.8 + 0.5));
      var hw = 2.2 + 58 * Math.pow(t, 1.7);
      return { cx: cx, hw: hw };
    }
    function trib(t) {
      // 오른쪽으로 갈라지는 지류
      var u = Math.max(0, (t - 0.12) / 0.88);
      var cx = w * (0.56 + 0.3 * Math.pow(u, 1.15));
      var hw = 1 + 26 * Math.pow(u, 1.6);
      return { cx: cx, hw: hw };
    }
    function riverShape(fn, t0, t1) {
      x.beginPath();
      var y, r;
      for (y = h * t0; y <= h * t1; y += 6) { r = fn(y / h); if (y === Math.round(h * t0)) x.moveTo(r.cx - r.hw, y); else x.lineTo(r.cx - r.hw, y); }
      for (y = h * t1; y >= h * t0; y -= 6) { r = fn(y / h); x.lineTo(r.cx + r.hw, y); }
      x.closePath();
    }
    var rg = x.createLinearGradient(0, h * 0.1, 0, h);
    rg.addColorStop(0, '#fff0c4');
    rg.addColorStop(0.35, '#ffc878');
    rg.addColorStop(0.75, '#ff9e5e');
    rg.addColorStop(1, '#e87848');
    riverShape(river, 0.0, 1.0);
    x.fillStyle = rg; x.fill();

    // 3) 강물 반짝임
    x.save();
    riverShape(river, 0.0, 1.0);
    x.clip();
    for (var i = 0; i < 46; i++) {
      var tt = 0.08 + rnd() * 0.86;
      var yy = tt * h;
      var rv = river(tt);
      var xx = rv.cx + (rnd() - 0.5) * 1.7 * rv.hw;
      x.fillStyle = 'rgba(255,252,232,' + (0.3 + rnd() * 0.55).toFixed(2) + ')';
      x.fillRect(xx, yy, 5 + rnd() * 20, 1 + rnd() * 1.8);
    }
    x.restore();

    // 4) 좌우 협곡 절벽: 계곡을 향해 계단처럼 겹겹이 내려앉는 단층
    //    왼쪽 벽은 석양을 받아 밝고, 오른쪽 벽은 그늘져 어둡다.
    var leftCols = ['#f0a066', '#d27a4e', '#ad593e', '#844036', '#5d2a2e'];
    var rightCols = ['#c06a4a', '#9d4d3c', '#7a3534', '#5b272e', '#401a24'];
    var gaps = [0, 15, 32, 54, 82];
    var K = gaps.length;
    function terraceEdge(t, side, k) {
      var r = river(t);
      var gap = gaps[k] * (0.35 + 0.65 * t) + 2;
      var jag = (5 + k * 1.5) * Math.sin(t * 34 + k * 2.1 + side) + 2.5 * Math.sin(t * 79 + k * 1.3) + 1.6 * Math.sin(t * 140 + k);
      return r.cx + side * (r.hw + gap + jag);
    }
    for (var k = 0; k < K; k++) {
      for (var side = -1; side <= 1; side += 2) {
        var cols = side < 0 ? leftCols : rightCols;
        x.beginPath();
        x.moveTo(side < 0 ? 0 : w, -2);
        for (var yi = 0; yi <= h + 4; yi += 6) {
          x.lineTo(terraceEdge(yi / h, side, k), yi);
        }
        x.lineTo(side < 0 ? 0 : w, h + 4);
        x.closePath();
        var lg = x.createLinearGradient(0, 0, 0, h);
        var base = cols[k];
        lg.addColorStop(0, base);
        lg.addColorStop(0.55, base);
        lg.addColorStop(1, side < 0 ? '#421a24' : '#33141d');
        x.fillStyle = lg;
        x.globalAlpha = 0.94;
        x.fill();
        x.globalAlpha = 1;
        // 단층 상단(강 쪽 절벽 모서리)의 석양 림라이트
        x.beginPath();
        for (var yj = 0; yj <= h + 4; yj += 6) {
          var ex = terraceEdge(yj / h, side, k);
          if (yj === 0) x.moveTo(ex, yj); else x.lineTo(ex, yj);
        }
        x.strokeStyle = side < 0
          ? 'rgba(255,220,156,' + (0.78 - k * 0.1).toFixed(2) + ')'
          : 'rgba(255,172,114,' + (0.5 - k * 0.06).toFixed(2) + ')';
        x.lineWidth = 2.2;
        x.stroke();
      }
    }

    // 5) 멀리 계곡 바닥을 가로지르는 강줄기 (지평선 바로 아래 띠 — 교량 위에서 좌우로 보임)
    function ribbonY(px) {
      return h * (0.088 + 0.05 * Math.sin(px * 0.02 + 0.6) + 0.018 * Math.sin(px * 0.055 + 1.9));
    }
    function ribbonT(px) {
      return h * (0.013 + 0.015 * Math.pow(Math.abs(Math.sin(px * 0.016 + 0.4)), 0.8));
    }
    x.beginPath();
    var rx;
    for (rx = 0; rx <= w; rx += 6) {
      var ry1 = ribbonY(rx) - ribbonT(rx);
      if (rx === 0) x.moveTo(rx, ry1); else x.lineTo(rx, ry1);
    }
    for (rx = w; rx >= 0; rx -= 6) x.lineTo(rx, ribbonY(rx) + ribbonT(rx));
    x.closePath();
    var rvg = x.createLinearGradient(0, 0, w, 0);
    rvg.addColorStop(0, '#fff2cc');
    rvg.addColorStop(0.35, '#ffd48c');
    rvg.addColorStop(0.7, '#ffbb70');
    rvg.addColorStop(1, '#ffae66');
    x.fillStyle = rvg;
    x.fill();
    // 강물 반짝임 (띠 안쪽)
    x.save();
    x.beginPath();
    for (rx = 0; rx <= w; rx += 6) {
      var ry2 = ribbonY(rx) - ribbonT(rx) * 0.8;
      if (rx === 0) x.moveTo(rx, ry2); else x.lineTo(rx, ry2);
    }
    for (rx = w; rx >= 0; rx -= 6) x.lineTo(rx, ribbonY(rx) + ribbonT(rx) * 0.8);
    x.closePath();
    x.clip();
    for (var sp = 0; sp < 40; sp++) {
      var sx2 = rnd() * w;
      var sy2 = ribbonY(sx2) + (rnd() - 0.5) * 2 * ribbonT(sx2);
      x.fillStyle = 'rgba(255,253,238,' + (0.35 + rnd() * 0.55).toFixed(2) + ')';
      x.fillRect(sx2, sy2, 4 + rnd() * 16, 1 + rnd() * 1.2);
    }
    x.restore();

    // 6) 멀리 계곡 바닥의 작은 메사 실루엣 (강 건너편)
    x.fillStyle = 'rgba(176,82,74,0.8)';
    for (var m = 0; m < 8; m++) {
      var mx = w * (0.02 + m * 0.125) + rnd() * 8;
      var mw = 18 + rnd() * 30;
      var mh = 6 + rnd() * 12;
      var myBase = h * 0.05 + rnd() * 10;
      x.fillRect(mx, myBase - mh, mw, mh);
    }

    // 6) 계곡의 구름층 (물안개)
    for (var k = 0; k < 12; k++) {
      var cx = w * (0.06 + rnd() * 0.88);
      var cy = h * (0.12 + rnd() * 0.46);
      blob(x, cx, cy, 34 + rnd() * 54, 7 + rnd() * 9, [255, 232, 214], 0.34 + rnd() * 0.22);
      blob(x, cx + 12, cy + 5, 26 + rnd() * 30, 5 + rnd() * 5, [255, 190, 150], 0.28);
    }

    // 7) 앞쪽 모서리 암벽 실루엣
    x.fillStyle = '#43191f';
    x.beginPath();
    x.moveTo(0, h); x.lineTo(0, h * 0.74); x.lineTo(w * 0.07, h * 0.8); x.lineTo(w * 0.12, h * 0.93); x.lineTo(w * 0.17, h);
    x.closePath(); x.fill();
    x.beginPath();
    x.moveTo(w, h); x.lineTo(w, h * 0.7); x.lineTo(w * 0.92, h * 0.78); x.lineTo(w * 0.88, h * 0.92); x.lineTo(w * 0.85, h);
    x.closePath(); x.fill();
    // 모서리 암벽의 석양 림
    x.strokeStyle = 'rgba(255,160,104,0.5)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, h * 0.74); x.lineTo(w * 0.07, h * 0.8); x.lineTo(w * 0.12, h * 0.93); x.stroke();
    x.beginPath(); x.moveTo(w, h * 0.7); x.lineTo(w * 0.92, h * 0.78); x.lineTo(w * 0.88, h * 0.92); x.stroke();

    return c;
  }

  // =========================================================================
  // 근경 협곡 능선 (타일 2W) — 메사 고원 + 뾰족한 바위 봉우리 + 석양 림라이트
  // =========================================================================
  function buildNear() {
    var lw = W * 2;
    var h = 200;
    var c = mk(lw, h);
    var x = c.x;
    var base = h;
    var spires = [
      { x: 0.1, w: 8, h: 104 },
      { x: 0.31, w: 12, h: 82 },
      { x: 0.52, w: 8, h: 116 },
      { x: 0.7, w: 11, h: 88 },
      { x: 0.9, w: 9, h: 108 }
    ];
    var pts = [];
    for (var px = 0; px <= lw; px += 2) {
      var t = px / lw;
      var f = 0.5
        + 0.3 * Math.sin(2 * Math.PI * 2 * t + 0.55)
        + 0.2 * Math.sin(2 * Math.PI * 5 * t + 2.1)
        + 0.12 * Math.sin(2 * Math.PI * 9 * t + 0.85);
      var mesa = Math.max(0, Math.min(1, (f - 0.42) / 0.16));
      mesa = mesa * mesa * (3 - 2 * mesa);
      var jag = 3.0 * Math.abs(Math.sin(Math.PI * 17 * t + 0.3)) + 1.8 * Math.abs(Math.sin(Math.PI * 31 * t + 1.1));
      var hgt = 20 + mesa * 70 + jag * (0.35 + 0.65 * mesa);
      for (var i = 0; i < spires.length; i++) {
        for (var rep = -1; rep <= 1; rep++) {
          var dx = px - (spires[i].x + rep) * lw;
          var q = Math.exp(-(dx * dx) / (2 * spires[i].w * spires[i].w));
          hgt += spires[i].h * q;
        }
      }
      pts.push([px, base - hgt]);
    }
    x.beginPath();
    x.moveTo(0, base);
    for (var j = 0; j < pts.length; j++) x.lineTo(pts[j][0], pts[j][1]);
    x.lineTo(lw, base);
    x.closePath();
    var g = x.createLinearGradient(0, base - 170, 0, base);
    g.addColorStop(0, '#8a3527');
    g.addColorStop(0.5, '#662524');
    g.addColorStop(1, '#43191f');
    x.fillStyle = g;
    x.fill();
    x.beginPath();
    for (var k = 0; k < pts.length; k++) {
      if (k === 0) x.moveTo(pts[k][0], pts[k][1]);
      else x.lineTo(pts[k][0], pts[k][1]);
    }
    x.strokeStyle = 'rgba(255,156,96,0.7)';
    x.lineWidth = 1.6;
    x.stroke();
    return c;
  }

  // =========================================================================
  // 스프라이트들
  // =========================================================================
  function buildRock1() {
    var c = mk(200, 140);
    var x = c.x;
    var pts = [[8, 140], [16, 98], [42, 58], [84, 30], [132, 36], [166, 68], [188, 108], [196, 140]];
    x.beginPath();
    x.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.closePath();
    var g = x.createLinearGradient(40, 30, 160, 140);
    g.addColorStop(0, '#ef8046');
    g.addColorStop(0.45, '#b34c2e');
    g.addColorStop(1, '#63261f');
    x.fillStyle = g;
    x.fill();
    // 밝은 윗면
    x.beginPath();
    x.moveTo(84, 30); x.lineTo(132, 36); x.lineTo(150, 56); x.lineTo(102, 50); x.closePath();
    x.fillStyle = 'rgba(255,170,104,0.65)';
    x.fill();
    // 어두운 옆면
    x.beginPath();
    x.moveTo(16, 98); x.lineTo(42, 58); x.lineTo(70, 76); x.lineTo(58, 140); x.lineTo(8, 140); x.closePath();
    x.fillStyle = 'rgba(64,22,18,0.42)';
    x.fill();
    // 균열
    x.strokeStyle = 'rgba(50,16,14,0.5)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(88, 44); x.lineTo(96, 80); x.lineTo(82, 104); x.stroke();
    x.beginPath(); x.moveTo(140, 50); x.lineTo(132, 92); x.stroke();
    return c;
  }

  function buildRock2() {
    var c = mk(220, 120);
    var x = c.x;
    var pts = [[4, 120], [14, 82], [46, 48], [98, 30], [150, 40], [190, 72], [214, 104], [218, 120]];
    x.beginPath();
    x.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.closePath();
    var g = x.createLinearGradient(60, 30, 170, 120);
    g.addColorStop(0, '#e87843');
    g.addColorStop(0.5, '#a8462d');
    g.addColorStop(1, '#5c241f');
    x.fillStyle = g;
    x.fill();
    x.beginPath();
    x.moveTo(98, 30); x.lineTo(150, 40); x.lineTo(168, 56); x.lineTo(112, 48); x.closePath();
    x.fillStyle = 'rgba(255,172,108,0.6)';
    x.fill();
    x.strokeStyle = 'rgba(52,18,15,0.45)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(110, 52); x.lineTo(104, 86); x.lineTo(120, 112); x.stroke();
    x.beginPath(); x.moveTo(60, 76); x.lineTo(86, 60); x.stroke();
    return c;
  }

  function buildCactus() {
    var c = mk(120, 220);
    var x = c.x;
    function limb(x0, y0, x1, y1, r) {
      x.strokeStyle = '#2c4534';
      x.lineCap = 'round';
      x.lineWidth = r * 2;
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    }
    // 왼팔
    limb(56, 128, 24, 128, 11);
    limb(24, 130, 24, 78, 11);
    // 오른팔
    limb(64, 158, 98, 158, 11);
    limb(98, 156, 98, 102, 11);
    // 몸통
    x.fillStyle = '#2c4534';
    x.beginPath();
    x.moveTo(46, 220); x.lineTo(46, 46);
    x.quadraticCurveTo(60, 26, 74, 46);
    x.lineTo(74, 220);
    x.closePath();
    x.fill();
    // 햇빛 받는 오른쪽 하이라이트
    x.strokeStyle = 'rgba(128,168,112,0.6)';
    x.lineWidth = 3;
    x.beginPath(); x.moveTo(71, 52); x.lineTo(71, 216); x.stroke();
    x.beginPath(); x.moveTo(95, 104); x.lineTo(95, 152); x.stroke();
    // 세로 골
    x.strokeStyle = 'rgba(16,30,22,0.55)';
    x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(60, 48); x.lineTo(60, 218); x.stroke();
    x.beginPath(); x.moveTo(52, 80); x.lineTo(52, 218); x.stroke();
    return c;
  }

  function buildPillar() {
    var c = mk(160, 340);
    var x = c.x;
    var layers = [
      [10, 340, 150, 340, 120, 300, 28, 300],
      [24, 300, 136, 300, 128, 228, 34, 228],
      [34, 228, 128, 228, 112, 150, 48, 150],
      [46, 150, 114, 150, 104, 84, 56, 84],
      [54, 84, 106, 84, 90, 54, 66, 44]
    ];
    var cols = ['#8f3a28', '#a54630', '#b95234', '#ca5f39', '#dc7040'];
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      x.beginPath();
      x.moveTo(L[0], L[1]); x.lineTo(L[2], L[3]); x.lineTo(L[4], L[5]); x.lineTo(L[6], L[7]);
      x.closePath();
      x.fillStyle = cols[i];
      x.fill();
      // 왼쪽 그늘
      x.beginPath();
      x.moveTo(L[0], L[1]); x.lineTo((L[0] + L[2]) / 2, L[3]);
      x.lineTo((L[6] + L[4]) / 2, L[5]); x.lineTo(L[6], L[7]);
      x.closePath();
      x.fillStyle = 'rgba(60,20,18,0.36)';
      x.fill();
      // 윗면 하이라이트
      x.strokeStyle = 'rgba(255,176,110,0.6)';
      x.lineWidth = 2;
      x.beginPath(); x.moveTo(L[6], L[7]); x.lineTo(L[4], L[5]); x.stroke();
    }
    return c;
  }

  function buildSignJump() {
    var c = mk(150, 200);
    var x = c.x;
    // 기둥
    var pg = x.createLinearGradient(70, 0, 84, 0);
    pg.addColorStop(0, '#241c1e');
    pg.addColorStop(0.5, '#4a3c3a');
    pg.addColorStop(1, '#1c1618');
    x.fillStyle = pg;
    x.fillRect(68, 92, 14, 108);
    // 마름모 판
    x.save();
    x.translate(75, 66);
    x.rotate(Math.PI / 4);
    x.fillStyle = '#1b1512';
    x.fillRect(-41, -41, 82, 82);
    x.fillStyle = '#ffcc2e';
    x.fillRect(-35, -35, 70, 70);
    x.restore();
    // 느낌표
    x.fillStyle = '#1b1512';
    x.fillRect(69, 40, 12, 26);
    x.beginPath(); x.arc(75, 77, 6.5, 0, Math.PI * 2); x.fill();
    // 위쪽 화살촉 (작은 삼각형)
    x.beginPath();
    x.moveTo(75, 26); x.lineTo(66, 40); x.lineTo(84, 40); x.closePath(); x.fill();
    return c;
  }

  function buildTower() {
    var c = mk(640, 260);
    var x = c.x;
    function leg(x0) {
      // 좌우 두 기둥(코드) 사이 X 브레이싱이 있는 격자 주탑
      var g = x.createLinearGradient(x0, 0, x0 + 40, 0);
      g.addColorStop(0, '#a22a20');
      g.addColorStop(0.55, '#e04a34');
      g.addColorStop(1, '#8c211c');
      // 상현재·하현재
      x.fillStyle = g;
      x.fillRect(x0, 6, 12, 254);
      x.fillRect(x0 + 28, 6, 12, 254);
      // X 브레이싱
      x.strokeStyle = '#cf3f2e';
      x.lineWidth = 5;
      for (var y = 10; y < 250; y += 34) {
        x.beginPath(); x.moveTo(x0 + 4, y); x.lineTo(x0 + 36, y + 32); x.stroke();
        x.beginPath(); x.moveTo(x0 + 36, y); x.lineTo(x0 + 4, y + 32); x.stroke();
      }
      // 림라이트
      x.strokeStyle = 'rgba(255,150,100,0.55)';
      x.lineWidth = 2;
      x.beginPath(); x.moveTo(x0 + 40, 8); x.lineTo(x0 + 40, 258); x.stroke();
    }
    leg(44);
    leg(556);
    // 상단 가로보 + 안쪽 브레이싱 아치
    var tg = x.createLinearGradient(0, 6, 0, 34);
    tg.addColorStop(0, '#f06a48');
    tg.addColorStop(0.5, '#d2412f');
    tg.addColorStop(1, '#8f221d');
    x.fillStyle = tg;
    x.fillRect(36, 8, 568, 24);
    x.fillStyle = '#7c1d19';
    x.fillRect(36, 30, 568, 4);
    // 안쪽 X 브레이싱 (도로 위를 가로지르는 격자)
    x.strokeStyle = 'rgba(206,62,46,0.9)';
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(84, 34); x.lineTo(556, 120); x.stroke();
    x.beginPath(); x.moveTo(556, 34); x.lineTo(84, 120); x.stroke();
    x.beginPath(); x.moveTo(84, 120); x.lineTo(556, 188); x.stroke();
    x.beginPath(); x.moveTo(556, 120); x.lineTo(84, 188); x.stroke();
    // 상단 꼭대기 장식
    x.fillStyle = '#e8573a';
    x.beginPath(); x.moveTo(52, 8); x.lineTo(60, 0); x.lineTo(76, 0); x.lineTo(84, 8); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(564, 8); x.lineTo(572, 0); x.lineTo(588, 0); x.lineTo(596, 8); x.closePath(); x.fill();
    return c;
  }

  function buildPortal() {
    // 협곡 절벽에 뚫린 터널 입구 바위 산 (가운데 아치 구멍 뚫음)
    var c = mk(800, 520);
    var x = c.x;
    var rnd = mulberry(6060);
    // 바위 산 실루엣
    var pts = [[0, 520], [0, 300], [36, 260], [70, 290], [110, 200], [150, 230], [200, 150], [250, 190], [300, 120], [360, 150], [400, 96], [440, 140], [500, 110], [550, 170], [600, 130], [650, 210], [690, 190], [730, 270], [770, 250], [800, 300], [800, 520]];
    x.beginPath();
    x.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.closePath();
    var g = x.createLinearGradient(0, 60, 0, 520);
    g.addColorStop(0, '#c85a37');
    g.addColorStop(0.45, '#9c3f2c');
    g.addColorStop(1, '#5c2320');
    x.fillStyle = g;
    x.fill();
    // 석양에 물든 능선 라이트
    x.strokeStyle = 'rgba(255,170,104,0.7)';
    x.lineWidth = 3;
    x.beginPath();
    for (var j = 1; j < pts.length - 1; j++) {
      if (j === 1) x.moveTo(pts[j][0], pts[j][1]);
      else x.lineTo(pts[j][0], pts[j][1]);
    }
    x.stroke();
    // 암벽 결
    x.save();
    x.beginPath();
    x.moveTo(pts[0][0], pts[0][1]);
    for (var k = 1; k < pts.length; k++) x.lineTo(pts[k][0], pts[k][1]);
    x.closePath();
    x.clip();
    x.strokeStyle = 'rgba(56,18,16,0.3)';
    x.lineWidth = 3;
    for (var s = 0; s < 7; s++) {
      x.beginPath();
      var yy = 170 + s * 48 + rnd() * 10;
      for (var xx = 0; xx <= 800; xx += 40) {
        var wv = yy + Math.sin(xx * 0.013 + s * 1.9) * 14 + (rnd() - 0.5) * 5;
        if (xx === 0) x.moveTo(xx, wv); else x.lineTo(xx, wv);
      }
      x.stroke();
    }
    // 균열
    x.strokeStyle = 'rgba(48,14,14,0.45)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(170, 270); x.lineTo(180, 340); x.lineTo(160, 420); x.stroke();
    x.beginPath(); x.moveTo(620, 250); x.lineTo(636, 330); x.stroke();
    x.restore();

    // 아치 구멍 뚫기 (3D 터널 단면과 같은 비율)
    var cx = 400;
    var sPx = 800 / 5200;       // 월드 단위 → 캔버스 px
    var W0 = 1000;
    var arch = [[-1.38, 0], [-1.38, 760], [-1.22, 1500], [-0.9, 2050], [-0.48, 2320], [0, 2400], [0.48, 2320], [0.9, 2050], [1.22, 1500], [1.38, 760], [1.38, 0]];
    function archPath(ctx, shrink) {
      ctx.beginPath();
      for (var i = 0; i < arch.length; i++) {
        var lat = arch[i][0] * W0 * (1 - (shrink || 0));
        var hh = arch[i][1] * (1 - (shrink || 0));
        var px = cx + lat * sPx;
        var py = 520 - hh * sPx;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    x.save();
    x.globalCompositeOperation = 'destination-out';
    archPath(x, 0);
    x.fill();
    x.restore();
    // 아치 테두리 (바깥 밝은 림, 안쪽 어두운 홈)
    archPath(x, 0.035);
    x.strokeStyle = 'rgba(255,168,104,0.75)';
    x.lineWidth = 4;
    x.stroke();
    archPath(x, 0);
    x.strokeStyle = 'rgba(40,14,12,0.9)';
    x.lineWidth = 7;
    x.stroke();
    return c;
  }

  function buildGantry(text, sub, bg1, bg2) {
    var c = mk(600, 210);
    var x = c.x;
    // 좌우 기둥 (체커 무늬)
    function pillar(px) {
      for (var yy = 54; yy < 210; yy += 12) {
        for (var k = 0; k < 2; k++) {
          x.fillStyle = ((yy / 12 | 0) + k) % 2 === 0 ? '#f4efe2' : '#d13a2c';
          x.fillRect(px + k * 16, yy, 16, 12);
        }
      }
      x.strokeStyle = 'rgba(30,20,20,0.6)';
      x.lineWidth = 2;
      x.strokeRect(px, 54, 32, 156);
    }
    pillar(18);
    pillar(550);
    // 배너
    var g = x.createLinearGradient(0, 8, 0, 78);
    g.addColorStop(0, bg1);
    g.addColorStop(1, bg2);
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(14, 16); x.lineTo(586, 16); x.lineTo(586, 74); x.lineTo(14, 74);
    x.closePath();
    x.fill();
    x.strokeStyle = '#1c1512';
    x.lineWidth = 4;
    x.stroke();
    // 위아래 체커 띠
    for (var i = 0; i < 24; i++) {
      if (i % 2 === 0) {
        x.fillStyle = '#f6f1e4';
        x.fillRect(16 + i * 24, 8 + 0, 22, 8);
      }
      x.fillStyle = i % 2 === 0 ? '#1c1b22' : '#f6f1e4';
      x.fillRect(16 + i * 24, 66, 24, 7);
    }
    // 문구
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = '900 ' + (sub ? 42 : 46) + 'px "Barlow Condensed", "Arial Black", "Noto Sans KR", sans-serif';
    x.lineWidth = 6;
    x.strokeStyle = 'rgba(20,14,14,0.9)';
    x.strokeText(text, 300, sub ? 36 : 42);
    x.fillStyle = '#fff7e6';
    x.fillText(text, 300, sub ? 36 : 42);
    if (sub) {
      x.font = '800 18px "Barlow Condensed", "Noto Sans KR", sans-serif';
      x.fillStyle = '#ffe7c0';
      x.fillText(sub, 300, 58);
    }
    // 배너 아래 램프 점
    for (var l = 0; l < 9; l++) {
      x.fillStyle = 'rgba(255,236,170,0.95)';
      x.beginPath();
      x.arc(70 + l * 58, 76, 3.6, 0, Math.PI * 2);
      x.fill();
    }
    return c;
  }

  // =========================================================================
  // 랠리 스포츠카 (뒷모습) — 화이트/오렌지 리버리
  // =========================================================================
  function drawCar(x) {
    // ---- 타이어 (뒤쪽)
    function tire(x0) {
      var tg = x.createLinearGradient(x0, 0, x0 + 86, 0);
      tg.addColorStop(0, '#0c0c0f');
      tg.addColorStop(0.35, '#232329');
      tg.addColorStop(0.7, '#17171c');
      tg.addColorStop(1, '#08080a');
      x.fillStyle = tg;
      roundRect(x, x0, 192, 86, 112, 16);
      x.fill();
      // 트레드 홈
      x.strokeStyle = 'rgba(0,0,0,0.65)';
      x.lineWidth = 3;
      for (var i = 0; i < 4; i++) {
        var yy = 214 + i * 24;
        x.beginPath(); x.moveTo(x0 + 10, yy); x.lineTo(x0 + 76, yy); x.stroke();
      }
      // 옆면 하이라이트
      x.strokeStyle = 'rgba(150,150,170,0.25)';
      x.lineWidth = 2;
      x.beginPath(); x.moveTo(x0 + 12, 204); x.lineTo(x0 + 12, 286); x.stroke();
    }
    tire(22);
    tire(372);

    // ---- 리어 디퓨저
    x.fillStyle = '#17171c';
    x.beginPath();
    x.moveTo(104, 250); x.lineTo(376, 250); x.lineTo(396, 296); x.lineTo(84, 296);
    x.closePath(); x.fill();
    x.strokeStyle = '#2c2c35';
    x.lineWidth = 3;
    for (var f = 0; f < 6; f++) {
      var fx = 116 + f * 50;
      x.beginPath(); x.moveTo(fx, 254); x.lineTo(fx - 4, 294); x.stroke();
    }
    // ---- 배기 파이프 (쌍발)
    function exhaust(ex) {
      x.beginPath(); x.arc(ex, 276, 17, 0, Math.PI * 2);
      var eg = x.createRadialGradient(ex - 4, 271, 2, ex, 276, 17);
      eg.addColorStop(0, '#2a2a30'); eg.addColorStop(0.7, '#8c9198'); eg.addColorStop(1, '#d5d9de');
      x.fillStyle = eg; x.fill();
      x.beginPath(); x.arc(ex, 276, 11, 0, Math.PI * 2);
      x.fillStyle = '#0a0a0d'; x.fill();
    }
    exhaust(184);
    exhaust(296);

    // ---- 메인 바디 셸
    function bodyPath() {
      x.beginPath();
      x.moveTo(14, 244);
      x.bezierCurveTo(4, 204, 10, 166, 40, 148);
      x.bezierCurveTo(66, 132, 88, 122, 116, 106);
      x.bezierCurveTo(126, 88, 134, 72, 158, 60);
      x.bezierCurveTo(176, 42, 200, 34, 240, 34);
      x.bezierCurveTo(280, 34, 304, 42, 322, 60);
      x.bezierCurveTo(346, 72, 354, 88, 364, 106);
      x.bezierCurveTo(392, 122, 414, 132, 440, 148);
      x.bezierCurveTo(470, 166, 476, 204, 466, 244);
      x.lineTo(466, 254);
      x.bezierCurveTo(400, 266, 80, 266, 14, 254);
      x.closePath();
    }
    bodyPath();
    var bg = x.createLinearGradient(0, 34, 0, 262);
    bg.addColorStop(0, '#fbf8f2');
    bg.addColorStop(0.55, '#f1ede4');
    bg.addColorStop(0.82, '#d8d4cb');
    bg.addColorStop(1, '#b9b5ad');
    x.fillStyle = bg;
    x.fill();
    // 옆면 음영
    x.save();
    bodyPath();
    x.clip();
    var sideG = x.createLinearGradient(0, 0, 480, 0);
    sideG.addColorStop(0, 'rgba(40,30,40,0.28)');
    sideG.addColorStop(0.16, 'rgba(40,30,40,0.0)');
    sideG.addColorStop(0.84, 'rgba(40,30,40,0.0)');
    sideG.addColorStop(1, 'rgba(40,30,40,0.28)');
    x.fillStyle = sideG;
    x.fillRect(0, 0, 480, 320);

    // ---- 오렌지 리버리: 아래 띠 + 좌우 대각 슬래시
    var og = x.createLinearGradient(0, 190, 0, 262);
    og.addColorStop(0, '#ff7a1f');
    og.addColorStop(1, '#e24e05');
    x.fillStyle = og;
    x.fillRect(0, 212, 480, 56);
    // 대각 슬래시 (왼쪽)
    x.beginPath();
    x.moveTo(0, 136); x.lineTo(96, 104); x.lineTo(148, 132); x.lineTo(56, 214); x.lineTo(0, 214);
    x.closePath();
    x.fill();
    // 대각 슬래시 (오른쪽)
    x.beginPath();
    x.moveTo(480, 136); x.lineTo(384, 104); x.lineTo(332, 132); x.lineTo(424, 214); x.lineTo(480, 214);
    x.closePath();
    x.fill();
    // 오렌지 띠 경계의 얇은 검정 핀스트라이프
    x.fillStyle = '#20202a';
    x.fillRect(0, 208, 480, 5);
    // 번호 원판 (오른쪽 어깨)
    x.beginPath(); x.arc(392, 150, 30, 0, Math.PI * 2);
    x.fillStyle = '#fbf8f2'; x.fill();
    x.strokeStyle = '#20202a'; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#20202a';
    x.font = '900 34px "Barlow Condensed", "Arial Black", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('07', 392, 153);
    // 「CANYON」 데칼 (왼쪽 아래)
    x.fillStyle = '#20202a';
    x.font = '900 22px "Barlow Condensed", "Arial Black", sans-serif';
    x.fillText('CANYON', 88, 236);
    x.restore();

    // ---- 리어 윈도우
    x.beginPath();
    x.moveTo(166, 86);
    x.bezierCurveTo(186, 62, 200, 56, 240, 56);
    x.bezierCurveTo(280, 56, 294, 62, 314, 86);
    x.lineTo(302, 128);
    x.bezierCurveTo(272, 136, 208, 136, 178, 128);
    x.closePath();
    var wg = x.createLinearGradient(0, 56, 0, 136);
    wg.addColorStop(0, '#0e141f');
    wg.addColorStop(0.55, '#1c2638');
    wg.addColorStop(1, '#303c52');
    x.fillStyle = wg; x.fill();
    // 노을 반사
    x.save();
    x.beginPath();
    x.moveTo(166, 86);
    x.bezierCurveTo(186, 62, 200, 56, 240, 56);
    x.bezierCurveTo(280, 56, 294, 62, 314, 86);
    x.lineTo(302, 128);
    x.bezierCurveTo(272, 136, 208, 136, 178, 128);
    x.closePath();
    x.clip();
    var rf = x.createLinearGradient(220, 56, 300, 130);
    rf.addColorStop(0, 'rgba(255,150,80,0.65)');
    rf.addColorStop(0.5, 'rgba(255,120,70,0.2)');
    rf.addColorStop(1, 'rgba(255,120,70,0)');
    x.fillStyle = rf;
    x.beginPath(); x.moveTo(232, 52); x.lineTo(310, 52); x.lineTo(290, 140); x.lineTo(212, 140); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,220,190,0.35)';
    x.lineWidth = 4;
    x.beginPath(); x.moveTo(178, 122); x.lineTo(302, 96); x.stroke();
    x.restore();
    x.strokeStyle = '#101118';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(166, 86);
    x.bezierCurveTo(186, 62, 200, 56, 240, 56);
    x.bezierCurveTo(280, 56, 294, 62, 314, 86);
    x.lineTo(302, 128);
    x.bezierCurveTo(272, 136, 208, 136, 178, 128);
    x.closePath();
    x.stroke();
    // 루프 스쿱
    x.fillStyle = '#16171d';
    roundRect(x, 208, 28, 64, 22, 8); x.fill();
    x.fillStyle = '#34363f';
    roundRect(x, 216, 32, 48, 8, 4); x.fill();

    // ---- 리어 스포일러
    // 스트럿
    x.fillStyle = '#1a1b21';
    x.fillRect(176, 82, 16, 74);
    x.fillRect(288, 82, 16, 74);
    x.fillStyle = '#3c3e48';
    x.fillRect(186, 84, 4, 70);
    x.fillRect(298, 84, 4, 70);
    // 윙 블레이드
    x.beginPath();
    x.moveTo(46, 88); x.lineTo(218, 70); x.lineTo(262, 70); x.lineTo(434, 88);
    x.lineTo(442, 108); x.lineTo(262, 92); x.lineTo(218, 92); x.lineTo(38, 108);
    x.closePath();
    var wingG = x.createLinearGradient(0, 70, 0, 110);
    wingG.addColorStop(0, '#4a4e5c');
    wingG.addColorStop(0.45, '#23252e');
    wingG.addColorStop(1, '#15161c');
    x.fillStyle = wingG; x.fill();
    // 윙 앞전 오렌지 라인
    x.strokeStyle = '#ff7a1f';
    x.lineWidth = 5;
    x.beginPath(); x.moveTo(50, 89); x.lineTo(220, 72); x.lineTo(260, 72); x.lineTo(430, 89); x.stroke();
    // 엔드플레이트
    x.fillStyle = '#f2620d';
    roundRect(x, 32, 78, 18, 42, 5); x.fill();
    roundRect(x, 430, 78, 18, 42, 5); x.fill();
    x.strokeStyle = '#1a1b21'; x.lineWidth = 3;
    roundRect(x, 32, 78, 18, 42, 5); x.stroke();
    roundRect(x, 430, 78, 18, 42, 5); x.stroke();

    // ---- 리어 범퍼 하단 트림
    x.save();
    bodyPath();
    x.clip();
    x.fillStyle = '#1b1c22';
    x.fillRect(0, 246, 480, 20);
    x.restore();

    // ---- 테일램프 하우징
    function tail(x0) {
      x.fillStyle = '#2a0b0a';
      roundRect(x, x0, 152, 104, 40, 12); x.fill();
      var tg2 = x.createLinearGradient(x0, 158, x0, 188);
      tg2.addColorStop(0, '#ff7a3a');
      tg2.addColorStop(0.45, '#ff3418');
      tg2.addColorStop(1, '#c40f08');
      x.fillStyle = tg2;
      roundRect(x, x0 + 5, 158, 94, 28, 9); x.fill();
      // LED 세그먼트
      x.fillStyle = 'rgba(255,234,190,0.85)';
      for (var i = 0; i < 4; i++) {
        roundRect(x, x0 + 12 + i * 22, 165, 14, 14, 3); x.fill();
      }
      x.strokeStyle = 'rgba(60,8,6,0.9)'; x.lineWidth = 3;
      roundRect(x, x0, 152, 104, 40, 12); x.stroke();
    }
    tail(52);
    tail(324);

    // ---- 번호판
    x.fillStyle = '#f3efe4';
    roundRect(x, 204, 198, 72, 30, 5); x.fill();
    x.strokeStyle = '#8f8a7c'; x.lineWidth = 3;
    roundRect(x, 204, 198, 72, 30, 5); x.stroke();
    x.fillStyle = '#22242b';
    x.font = '900 24px "Barlow Condensed", "Arial Black", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('CR-07', 240, 214);

    // ---- 사이드 미러
    x.fillStyle = '#f2620d';
    roundRect(x, 14, 104, 26, 16, 6); x.fill();
    roundRect(x, 440, 104, 26, 16, 6); x.fill();
    x.fillStyle = '#1b1c22';
    roundRect(x, 18, 108, 14, 8, 3); x.fill();
    roundRect(x, 448, 108, 14, 8, 3); x.fill();

    // ---- 안테나
    x.strokeStyle = '#16171d'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(334, 46); x.lineTo(352, 8); x.stroke();
    x.fillStyle = '#ff7a1f';
    x.beginPath(); x.arc(352, 8, 4, 0, Math.PI * 2); x.fill();

    // ---- 바디 외곽선
    bodyPath();
    x.strokeStyle = 'rgba(52,34,30,0.5)';
    x.lineWidth = 2.5;
    x.stroke();
  }

  function roundRect(x, rx, ry, rw, rh, r) {
    x.beginPath();
    x.moveTo(rx + r, ry);
    x.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
    x.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
    x.arcTo(rx, ry + rh, rx, ry, r);
    x.arcTo(rx, ry, rx + rw, ry, r);
    x.closePath();
  }

  function buildCar() {
    var c = mk(480, 320);
    drawCar(c.x);
    return c;
  }

  function buildGhostCar() {
    var c = mk(480, 320);
    drawCar(c.x);
    var x = c.x;
    x.save();
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(120,220,255,0.72)';
    x.fillRect(0, 0, 480, 320);
    x.restore();
    return c;
  }

  function buildShadow() {
    var c = mk(240, 100);
    var x = c.x;
    x.save();
    x.translate(120, 50);
    x.scale(1, 0.42);
    var g = x.createRadialGradient(0, 0, 8, 0, 0, 112);
    g.addColorStop(0, 'rgba(0,0,0,0.62)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.4)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(0, 0, 112, 0, Math.PI * 2); x.fill();
    x.restore();
    return c;
  }

  // =========================================================================
  // 빌드
  // =========================================================================
  Art.build = function (w, h, dpr) {
    W = w;
    H = h;
    DPR = dpr;
    Art.layers = {
      sky: buildSky(),
      clouds: buildClouds(),
      far: buildFar(),
      mid: buildMid(),
      abyss: buildAbyss(),
      near: buildNear()
    };
    Art.sprites = {
      rock1: buildRock1(),
      rock2: buildRock2(),
      cactus: buildCactus(),
      pillar: buildPillar(),
      signJump: buildSignJump(),
      tower: buildTower(),
      portal: buildPortal(),
      gantry: buildGantry('FINISH', null, '#2b1e2c', '#191420'),
      startBanner: buildGantry('CANYON RUN', 'START', '#ff7a1f', '#d94a08')
    };
    Art.car = buildCar();
    Art.ghostCar = buildGhostCar();
    Art.shadow = buildShadow();
  };

  window.CanyonArt = Art;
})();
