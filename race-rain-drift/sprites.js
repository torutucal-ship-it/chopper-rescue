/* ============================================================================
 * 🌧️ 레인 드리프트 — sprites.js
 * 모든 그래픽을 코드로 미리 그려(오프스크린 캔버스) 런타임에는 drawImage만 한다.
 *   · 자동차 8대 (후방 뷰 · 번호 · 꼬리등 스타일 · 스포일러)
 *   · 사장교 주탑(케이블 스테이), 가로등, 등대, 간판(피니시·해안 대교·해저 터널·BOOST ZONE)
 *   · 젖은 노면 반사용 스트릭/글로우 텍스처 (빨강·파랑·시안·호박·흰색·마젠타)
 * ========================================================================== */
(function (global) {
  'use strict';

  function cv(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  function rgbStr(r, g, b, a) {
    r = Math.max(0, Math.min(255, Math.round(r))); g = Math.max(0, Math.min(255, Math.round(g))); b = Math.max(0, Math.min(255, Math.round(b)));
    return a === undefined ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  // amt > 0: 밝게(흰색 쪽), amt < 0: 어둡게(검정 쪽)
  function shade(hex, amt) {
    const c = hexToRgb(hex);
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    return rgbStr(c[0] + (t - c[0]) * p, c[1] + (t - c[1]) * p, c[2] + (t - c[2]) * p);
  }
  function rgba(hex, a) { const c = hexToRgb(hex); return rgbStr(c[0], c[1], c[2], a); }

  /* ──────────────────────────── 레이서 목록 ──────────────────────────── */
  const RACERS = [
    { id: 'player', name: '토루',   num: '07', color: '#ffc31e', accent: '#11151d', style: 0, wing: 'high', stripe: '#151922' },
    { id: 'r1',     name: '크림슨', num: '12', color: '#e8323f', accent: '#fff1e0', style: 1, wing: 'mid',  stripe: '#ffffff' },
    { id: 'r2',     name: '라임',   num: '21', color: '#9fe22b', accent: '#0f1b0f', style: 2, wing: 'low',  stripe: '#161b22' },
    { id: 'r3',     name: '바이올렛', num: '33', color: '#8d5bff', accent: '#ffe14d', style: 3, wing: 'high', stripe: '#ffe14d' },
    { id: 'r4',     name: '마젠타', num: '44', color: '#ff3f9e', accent: '#ffffff', style: 1, wing: 'mid',  stripe: '#ffffff' },
    { id: 'r5',     name: '선셋',   num: '58', color: '#ff7f1f', accent: '#14171f', style: 2, wing: 'high', stripe: '#151922' },
    { id: 'r6',     name: '실버',   num: '63', color: '#cdd8e3', accent: '#2f7bff', style: 3, wing: 'mid',  stripe: '#2f7bff' },
    { id: 'r7',     name: '코발트', num: '96', color: '#2f7bff', accent: '#ffffff', style: 0, wing: 'low',  stripe: '#ffffff' }
  ];

  /* ─────────────────────────── 자동차 (후방 뷰) ─────────────────────────── */
  function makeCar(spec) {
    const CW = 400, CH = 270;
    const c = cv(CW, CH), x = c.getContext('2d');
    const col = spec.color, accent = spec.accent, stripe = spec.stripe;

    // 1) 노면 그림자
    x.save();
    x.translate(200, 248); x.scale(1, 0.17);
    const shg = x.createRadialGradient(0, 0, 20, 0, 0, 214);
    shg.addColorStop(0, 'rgba(0,0,0,0.82)');
    shg.addColorStop(0.62, 'rgba(0,0,0,0.45)');
    shg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = shg;
    x.beginPath(); x.arc(0, 0, 214, 0, Math.PI * 2); x.fill();
    x.restore();

    // 2) 리어 타이어
    for (let s = -1; s <= 1; s += 2) {
      const tx = 200 + s * 134;
      const tg = x.createLinearGradient(tx - 32, 0, tx + 32, 0);
      tg.addColorStop(0, '#1b2029'); tg.addColorStop(0.35, '#0c0e13'); tg.addColorStop(1, '#050608');
      x.fillStyle = tg;
      rr(x, tx - 32, 172, 64, 82, 16); x.fill();
      x.strokeStyle = 'rgba(120,140,165,0.22)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(tx - 26, 184); x.lineTo(tx - 26, 242); x.stroke();
      x.strokeStyle = 'rgba(140,160,185,0.16)'; x.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(tx - 16, 204 + k * 14); x.lineTo(tx + 16, 204 + k * 14); x.stroke(); }
    }

    // 3) 디퓨저 · 배기구
    const dg = x.createLinearGradient(0, 210, 0, 246);
    dg.addColorStop(0, '#232a34'); dg.addColorStop(1, '#05070a');
    x.fillStyle = dg; rr(x, 72, 210, 256, 36, 12); x.fill();
    x.strokeStyle = 'rgba(90,105,126,0.55)'; x.lineWidth = 2.5;
    for (let k = 0; k < 5; k++) { const fx = 116 + k * 42; x.beginPath(); x.moveTo(fx, 216); x.lineTo(fx, 244); x.stroke(); }
    for (let k = 0; k < 4; k++) {
      const ex = 166 + k * 20, ey = 232;
      const eg = x.createRadialGradient(ex - 2, ey - 2, 1, ex, ey, 8);
      eg.addColorStop(0, '#f2f6fb'); eg.addColorStop(0.5, '#7a8494'); eg.addColorStop(1, '#1b1f27');
      x.fillStyle = eg; x.beginPath(); x.arc(ex, ey, 7.2, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#04050a'; x.beginPath(); x.arc(ex, ey, 4, 0, Math.PI * 2); x.fill();
    }

    // 4) 차체 실루엣
    function bodyPath() {
      x.beginPath();
      x.moveTo(56, 214);
      x.bezierCurveTo(46, 198, 44, 176, 56, 154);
      x.bezierCurveTo(64, 132, 80, 118, 98, 106);
      x.bezierCurveTo(114, 88, 130, 72, 154, 66);
      x.lineTo(246, 66);
      x.bezierCurveTo(270, 72, 286, 88, 302, 106);
      x.bezierCurveTo(320, 118, 336, 132, 344, 154);
      x.bezierCurveTo(356, 176, 354, 198, 344, 214);
      x.closePath();
    }
    const bg = x.createLinearGradient(0, 62, 0, 216);
    bg.addColorStop(0.00, shade(col, 0.62));
    bg.addColorStop(0.12, shade(col, 0.30));
    bg.addColorStop(0.34, col);
    bg.addColorStop(0.60, shade(col, -0.32));
    bg.addColorStop(0.84, shade(col, -0.58));
    bg.addColorStop(1.00, shade(col, -0.78));
    x.fillStyle = bg; bodyPath(); x.fill();

    // 힙(뒷바퀴 둘레) 하이라이트 · 어깨선 스페큘러
    x.save(); bodyPath(); x.clip();
    const hipL = x.createRadialGradient(86, 160, 4, 86, 160, 90);
    hipL.addColorStop(0, 'rgba(255,255,255,0.30)'); hipL.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hipL; x.fillRect(30, 90, 140, 140);
    const hipR = x.createRadialGradient(314, 160, 4, 314, 160, 90);
    hipR.addColorStop(0, 'rgba(255,255,255,0.24)'); hipR.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hipR; x.fillRect(230, 90, 140, 140);
    // 어깨 스페큘러 라인 (젖은 차체 반사)
    x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; x.lineCap = 'round';
    x.beginPath(); x.moveTo(70, 142); x.bezierCurveTo(82, 122, 96, 112, 114, 100); x.stroke();
    x.beginPath(); x.moveTo(330, 142); x.bezierCurveTo(318, 122, 304, 112, 286, 100); x.stroke();
    // 옆구리 레이싱 스트라이프
    x.strokeStyle = stripe; x.globalAlpha = 0.85; x.lineWidth = 7;
    x.beginPath(); x.moveTo(58, 166); x.bezierCurveTo(66, 146, 80, 132, 96, 120); x.stroke();
    x.beginPath(); x.moveTo(342, 166); x.bezierCurveTo(334, 146, 320, 132, 304, 120); x.stroke();
    x.globalAlpha = 1;
    // 하단 반사광
    const under = x.createLinearGradient(0, 196, 0, 216);
    under.addColorStop(0, 'rgba(0,0,0,0)'); under.addColorStop(1, 'rgba(0,0,0,0.5)');
    x.fillStyle = under; x.fillRect(40, 190, 320, 30);
    // 젖은 물방울 하이라이트
    x.fillStyle = 'rgba(255,255,255,0.35)';
    const drops = [[96, 172, 2], [120, 190, 1.5], [306, 176, 2], [284, 192, 1.4], [246, 200, 1.3], [150, 200, 1.2]];
    for (let k = 0; k < drops.length; k++) { x.beginPath(); x.arc(drops[k][0], drops[k][1], drops[k][2], 0, Math.PI * 2); x.fill(); }
    x.restore();

    // 5) 리어 글래스
    function glassPath() {
      x.beginPath();
      x.moveTo(146, 78);
      x.quadraticCurveTo(200, 68, 254, 78);
      x.lineTo(276, 118);
      x.quadraticCurveTo(200, 126, 124, 118);
      x.closePath();
    }
    const gg = x.createLinearGradient(0, 72, 0, 124);
    gg.addColorStop(0, '#8fb4dc'); gg.addColorStop(0.35, '#33577c'); gg.addColorStop(0.8, '#0d1b2b'); gg.addColorStop(1, '#060d17');
    x.fillStyle = gg; glassPath(); x.fill();
    x.save(); glassPath(); x.clip();
    x.fillStyle = 'rgba(210,232,255,0.22)';
    x.beginPath(); x.moveTo(150, 70); x.lineTo(184, 70); x.lineTo(150, 124); x.lineTo(126, 124); x.closePath(); x.fill();
    x.fillStyle = 'rgba(210,232,255,0.12)';
    x.beginPath(); x.moveTo(196, 70); x.lineTo(208, 70); x.lineTo(176, 124); x.lineTo(164, 124); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(180,210,240,0.18)'; x.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(124, 88 + k * 9); x.lineTo(276, 88 + k * 9); x.stroke(); }
    x.restore();
    x.strokeStyle = 'rgba(10,14,20,0.9)'; x.lineWidth = 3; glassPath(); x.stroke();

    // 6) 번호 (리어 글래스 위 레이싱 넘버)
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 46px "Barlow Condensed", "Jua", "Black Han Sans", Pretendard, sans-serif';
    x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = 'rgba(6,10,16,0.75)';
    x.strokeText(spec.num, 200, 104);
    x.fillStyle = 'rgba(255,255,255,0.96)';
    x.fillText(spec.num, 200, 104);

    // 7) 스포일러
    if (spec.wing === 'high') {
      x.fillStyle = shade(col, -0.62);
      rr(x, 136, 66, 11, 34, 3); x.fill(); rr(x, 253, 66, 11, 34, 3); x.fill();
      const wg = x.createLinearGradient(0, 52, 0, 70);
      wg.addColorStop(0, shade(col, -0.08)); wg.addColorStop(0.45, col); wg.addColorStop(1, shade(col, -0.62));
      x.fillStyle = wg; rr(x, 84, 52, 232, 15, 6); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.4)'; rr(x, 94, 54, 212, 2.5, 1.5); x.fill();
      x.fillStyle = accent; rr(x, 76, 44, 18, 34, 5); x.fill(); rr(x, 306, 44, 18, 34, 5); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.35)'; rr(x, 79, 48, 4, 26, 2); x.fill(); rr(x, 309, 48, 4, 26, 2); x.fill();
    } else if (spec.wing === 'mid') {
      x.fillStyle = shade(col, -0.6);
      rr(x, 140, 76, 10, 26, 3); x.fill(); rr(x, 250, 76, 10, 26, 3); x.fill();
      const wg = x.createLinearGradient(0, 68, 0, 84);
      wg.addColorStop(0, shade(col, 0.08)); wg.addColorStop(1, shade(col, -0.6));
      x.fillStyle = wg; rr(x, 104, 68, 192, 13, 6); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; rr(x, 112, 70, 176, 2.2, 1.2); x.fill();
    } else {
      const wg = x.createLinearGradient(0, 94, 0, 108);
      wg.addColorStop(0, shade(col, 0.05)); wg.addColorStop(1, shade(col, -0.62));
      x.fillStyle = wg; rr(x, 100, 95, 200, 11, 5); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.3)'; rr(x, 110, 97, 180, 2, 1); x.fill();
    }

    // 8) 하이 마운트 브레이크 램프
    x.save();
    x.shadowColor = 'rgba(255,60,40,0.95)'; x.shadowBlur = 10;
    x.fillStyle = '#ff3b2f'; rr(x, 176, 73, 48, 5, 2.5); x.fill();
    x.restore();

    // 9) 꼬리등 (스타일별)
    x.save();
    x.shadowColor = 'rgba(255,48,36,0.95)';
    if (spec.style === 0) {
      // 풀-width 라이트 바 + 양끝 포드
      x.shadowBlur = 16;
      const lb = x.createLinearGradient(0, 138, 0, 152);
      lb.addColorStop(0, '#ffb9a4'); lb.addColorStop(0.4, '#ff4a3a'); lb.addColorStop(1, '#a80d12');
      x.fillStyle = lb; rr(x, 66, 140, 268, 11, 5.5); x.fill();
      for (let s = -1; s <= 1; s += 2) {
        const px = s < 0 ? 62 : 262;
        const pg = x.createLinearGradient(0, 130, 0, 166);
        pg.addColorStop(0, '#ff8e78'); pg.addColorStop(0.45, '#f01f24'); pg.addColorStop(1, '#74080c');
        x.fillStyle = pg; rr(x, px, 132, 76, 32, 10); x.fill();
        x.shadowBlur = 0;
        x.fillStyle = 'rgba(255,236,220,0.92)'; rr(x, px + 8, 139, 58, 5, 2.5); x.fill();
        x.fillStyle = 'rgba(255,190,170,0.75)'; rr(x, px + 8, 148, 42, 4, 2); x.fill();
        x.fillStyle = '#fff6e8'; x.beginPath(); x.arc(px + 64, 151, 3.2, 0, Math.PI * 2); x.fill();
        x.shadowBlur = 16;
      }
    } else if (spec.style === 1) {
      // 4구 원형 램프
      const xs = [98, 132, 268, 302];
      for (let k = 0; k < xs.length; k++) {
        x.shadowBlur = 18;
        const rg = x.createRadialGradient(xs[k] - 3, 150, 2, xs[k], 154, 17);
        rg.addColorStop(0, '#fff4d6'); rg.addColorStop(0.35, '#ff6a4a'); rg.addColorStop(0.8, '#d8141b'); rg.addColorStop(1, '#6b0608');
        x.fillStyle = rg; x.beginPath(); x.arc(xs[k], 154, 16, 0, Math.PI * 2); x.fill();
        x.shadowBlur = 0;
        x.strokeStyle = 'rgba(225,230,240,0.55)'; x.lineWidth = 2; x.beginPath(); x.arc(xs[k], 154, 16, 0, Math.PI * 2); x.stroke();
        x.fillStyle = 'rgba(255,250,235,0.95)'; x.beginPath(); x.arc(xs[k], 152, 5, 0, Math.PI * 2); x.fill();
      }
      x.shadowBlur = 0;
      x.fillStyle = 'rgba(20,8,10,0.9)'; rr(x, 172, 147, 56, 12, 5); x.fill();
      x.fillStyle = 'rgba(255,70,50,0.85)'; rr(x, 178, 151, 44, 4, 2); x.fill();
    } else if (spec.style === 2) {
      // 클로 스트립
      x.shadowBlur = 14;
      x.fillStyle = '#ff4636';
      rr(x, 68, 138, 88, 9, 4.5); x.fill(); rr(x, 68, 153, 68, 9, 4.5); x.fill();
      rr(x, 244, 138, 88, 9, 4.5); x.fill(); rr(x, 264, 153, 68, 9, 4.5); x.fill();
      x.shadowBlur = 0;
      x.fillStyle = 'rgba(255,226,205,0.9)';
      rr(x, 74, 140.5, 64, 3, 1.5); x.fill(); rr(x, 74, 155.5, 48, 3, 1.5); x.fill();
      rr(x, 262, 140.5, 64, 3, 1.5); x.fill(); rr(x, 278, 155.5, 48, 3, 1.5); x.fill();
    } else {
      // LED 스트립 블록
      for (let s = -1; s <= 1; s += 2) {
        const px = s < 0 ? 64 : 252;
        x.shadowBlur = 0;
        x.fillStyle = 'rgba(22,8,10,0.95)'; rr(x, px, 136, 84, 34, 9); x.fill();
        x.shadowBlur = 14;
        x.fillStyle = '#ff5646';
        rr(x, px + 7, 142, 70, 4.5, 2); x.fill();
        rr(x, px + 7, 151, 56, 4.5, 2); x.fill();
        rr(x, px + 7, 160, 70, 4.5, 2); x.fill();
        x.shadowBlur = 0;
        x.fillStyle = 'rgba(255,230,210,0.9)';
        rr(x, px + 9, 143.2, 40, 2, 1); x.fill(); rr(x, px + 9, 161.2, 44, 2, 1); x.fill();
      }
    }
    // 범퍼 리플렉터
    x.shadowBlur = 0;
    x.fillStyle = 'rgba(208,28,38,0.85)';
    rr(x, 86, 204, 28, 7, 3); x.fill(); rr(x, 286, 204, 28, 7, 3); x.fill();
    x.restore();

    // 10) 번호판
    x.fillStyle = '#eef1e4'; rr(x, 165, 164, 70, 29, 5); x.fill();
    x.strokeStyle = '#0e1117'; x.lineWidth = 2; rr(x, 165, 164, 70, 29, 5); x.stroke();
    x.fillStyle = '#10141b';
    x.font = '800 23px "Barlow Condensed", "Jua", Pretendard, sans-serif';
    x.fillText(spec.num, 200, 180);

    // 11) 안테나
    x.strokeStyle = 'rgba(20,24,32,0.9)'; x.lineWidth = 2.2;
    x.beginPath(); x.moveTo(256, 68); x.lineTo(263, 40); x.stroke();
    x.fillStyle = '#ff3b2f'; x.beginPath(); x.arc(263, 39, 3, 0, Math.PI * 2); x.fill();

    return c;
  }

  /* ─────────────────────────── 사장교 주탑 (pylon) ───────────────────────────
   * 620×900, 데크 높이 y=700 (anchorY = 700/900). 도로 반폭은 픽셀 122 (worldW 5600).
   * 케이블은 주탑 꼭대기 앵커일수록 데크 멀리까지 부채꼴로 뻗는다.
   */
  function makePylon() {
    const PW = 620, PH = 900, cx = 310, deckY = 700, topY = 40;
    const c = cv(PW, PH), x = c.getContext('2d');
    const BX = 150, TX = 34, HB = 27, HT = 13;
    function legCenterOff(y) { const t = (deckY - y) / (deckY - topY); return BX + (TX - BX) * t; }
    function legHalf(y) { const t = (deckY - y) / (deckY - topY); return HB + (HT - HB) * t; }

    // 해수면 아래 교각 (데크 아래)
    for (let s = -1; s <= 1; s += 2) {
      const bx = cx + s * BX;
      const pg = x.createLinearGradient(bx - 26, 0, bx + 26, 0);
      pg.addColorStop(0, '#050b14'); pg.addColorStop(0.45, '#233755'); pg.addColorStop(1, '#070d19');
      x.fillStyle = pg;
      x.beginPath(); x.moveTo(bx - 24, deckY); x.lineTo(bx + 24, deckY); x.lineTo(bx + 30, PH); x.lineTo(bx - 30, PH); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(120,165,215,0.35)'; x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(bx - 20, deckY + 6); x.lineTo(bx - 26, PH - 4); x.stroke();
      x.fillStyle = 'rgba(190,220,245,0.16)';
      x.beginPath(); x.ellipse(bx, PH - 14, 44, 9, 0, 0, Math.PI * 2); x.fill();
    }

    // 데크 거더 (아래쪽 어두운 받침)
    const dg = x.createLinearGradient(0, deckY - 4, 0, deckY + 20);
    dg.addColorStop(0, 'rgba(96,132,178,0.4)'); dg.addColorStop(1, 'rgba(6,12,22,0)');
    x.fillStyle = dg; x.fillRect(cx - BX - 24, deckY - 4, (BX + 24) * 2, 24);

    // 주탑 다리 (데크 위)
    for (let s = -1; s <= 1; s += 2) {
      const lg = x.createLinearGradient(cx - 180, 0, cx + 180, 0);
      lg.addColorStop(0, '#16243a'); lg.addColorStop(0.35, '#5b84b6'); lg.addColorStop(0.62, '#2c486d'); lg.addColorStop(1, '#0b1526');
      x.fillStyle = lg;
      x.beginPath();
      x.moveTo(cx + s * (legCenterOff(deckY) + legHalf(deckY)), deckY);
      x.lineTo(cx + s * (legCenterOff(topY) + legHalf(topY)), topY + 10);
      x.quadraticCurveTo(cx + s * legCenterOff(topY), topY - 8, cx + s * (legCenterOff(topY) - legHalf(topY)), topY + 10);
      x.lineTo(cx + s * (legCenterOff(deckY) - legHalf(deckY)), deckY);
      x.closePath(); x.fill();
      // 바깥 모서리 하이라이트
      x.strokeStyle = 'rgba(175,212,250,0.62)'; x.lineWidth = 3;
      x.beginPath();
      x.moveTo(cx + s * (legCenterOff(deckY) + legHalf(deckY)), deckY);
      x.lineTo(cx + s * (legCenterOff(topY + 16) + legHalf(topY + 16)), topY + 18);
      x.stroke();
      // 항공 장애등 (빨강)
      x.save(); x.shadowColor = 'rgba(255,60,50,0.95)'; x.shadowBlur = 18;
      x.fillStyle = '#ff5242'; x.beginPath(); x.arc(cx + s * legCenterOff(topY + 16), topY + 6, 6.5, 0, Math.PI * 2); x.fill();
      x.restore();
    }

    // 케이블 (스테이) — 꼭대기 앵커일수록(k=0) 데크 멀리 착지
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 8; k++) {
        const anchorY = 86 + k * 30;
        const tx = cx + s * (legCenterOff(anchorY) - legHalf(anchorY) + 3);
        const landX = cx + s * (132 + (7 - k) * 21);
        const a = 0.95 - k * 0.045;
        const grad = x.createLinearGradient(tx, anchorY, landX, deckY);
        grad.addColorStop(0, 'rgba(244,250,255,' + a.toFixed(2) + ')');
        grad.addColorStop(0.5, 'rgba(190,224,253,' + (a * 0.88).toFixed(2) + ')');
        grad.addColorStop(1, 'rgba(158,204,246,' + (a * 0.66).toFixed(2) + ')');
        x.save();
        x.shadowColor = 'rgba(150,215,255,0.85)'; x.shadowBlur = 5;
        x.strokeStyle = grad; x.lineWidth = 4.8 - k * 0.22; x.lineCap = 'round';
        x.beginPath(); x.moveTo(tx, anchorY);
        x.quadraticCurveTo((tx + landX) / 2, (anchorY + deckY) / 2 + 13, landX, deckY - 6);
        x.stroke();
        x.restore();
        // 데크 앵커 라이트
        x.save(); x.shadowColor = 'rgba(190,230,255,0.95)'; x.shadowBlur = 8;
        x.fillStyle = 'rgba(240,250,255,0.95)';
        x.beginPath(); x.arc(landX, deckY - 6, 3.4, 0, Math.PI * 2); x.fill();
        x.restore();
      }
    }

    // 가로보 (크로스 빔) 3개 — 다리 사이만 정확히 연결
    for (let b = 0; b < 3; b++) {
      const by = 250 + b * 150;
      const off = legCenterOff(by), hw = legHalf(by);
      const xl = cx - off - hw + 2, xr = cx + off + hw - 2;
      const cbg = x.createLinearGradient(0, by - 8, 0, by + 10);
      cbg.addColorStop(0, '#5b84b6'); cbg.addColorStop(1, '#172a44');
      x.fillStyle = cbg; rr(x, xl, by - 7, xr - xl, 15, 4); x.fill();
      x.fillStyle = 'rgba(190,222,252,0.45)'; x.fillRect(xl + 4, by - 7, xr - xl - 8, 2.5);
    }

    // 주탑 꼭대기 연결 캡
    x.fillStyle = '#33527a'; rr(x, cx - 60, topY - 12, 120, 16, 6); x.fill();
    x.fillStyle = 'rgba(190,222,252,0.55)'; rr(x, cx - 54, topY - 11, 108, 2.5, 1); x.fill();

    return c;
  }

  /* ─────────────────────────── 가로등 (lampL / lampR) ───────────────────────────
   * 340×540. 헤일로·빛기둥이 캔버스 가장자리에 잘리지 않도록 여백 확보.
   * 기둥 x = 300(lampR) / 40(lampL), 램프 헤드 y = 128.
   */
  function makeLamp(poleRight) {
    const LW = 340, LH = 540;
    const c = cv(LW, LH), x = c.getContext('2d');
    const px = poleRight ? 300 : 40;
    const dir = poleRight ? -1 : 1;
    const headX = px + dir * 140, headY = 128;
    const baseY = 536;

    // 헤일로 (글로우) — 반지름 120, 여백 안에 안전하게
    const halo = x.createRadialGradient(headX, headY, 2, headX, headY, 120);
    halo.addColorStop(0, 'rgba(225,244,255,0.92)');
    halo.addColorStop(0.16, 'rgba(170,222,255,0.5)');
    halo.addColorStop(0.5, 'rgba(110,172,240,0.14)');
    halo.addColorStop(1, 'rgba(80,140,220,0)');
    x.fillStyle = halo; x.beginPath(); x.arc(headX, headY, 120, 0, Math.PI * 2); x.fill();

    // 아래로 퍼지는 빛기둥 (도로 쪽) — 삼각형이 캔버스 안에 들어오고 가장자리에서 0으로 소멸
    const cone = x.createRadialGradient(headX, headY + 8, 4, headX, headY + 8, 420);
    cone.addColorStop(0, 'rgba(190,232,255,0.30)');
    cone.addColorStop(0.35, 'rgba(120,186,240,0.11)');
    cone.addColorStop(0.7, 'rgba(90,150,220,0.03)');
    cone.addColorStop(1, 'rgba(80,140,220,0)');
    x.save(); x.beginPath(); x.moveTo(headX, headY); x.lineTo(headX - 112, baseY); x.lineTo(headX + 112, baseY); x.closePath(); x.clip();
    x.fillStyle = cone; x.fillRect(0, 0, LW, LH); x.restore();

    // 기둥
    const poleG = x.createLinearGradient(px - 6, 0, px + 6, 0);
    poleG.addColorStop(0, '#0d1624'); poleG.addColorStop(0.5, '#44638a'); poleG.addColorStop(1, '#0c1522');
    x.strokeStyle = poleG; x.lineWidth = 9; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, baseY); x.lineTo(px, 172); x.stroke();
    // 팔
    x.lineWidth = 6.5;
    x.beginPath(); x.moveTo(px, 172); x.quadraticCurveTo(px, headY - 4, px + dir * 92, headY - 2); x.lineTo(headX + dir * 16, headY - 4); x.stroke();
    // 기둥 밑동
    x.fillStyle = '#1b2c46'; rr(x, px - 13, baseY - 22, 26, 26, 4); x.fill();
    x.fillStyle = 'rgba(150,190,235,0.4)'; rr(x, px - 13, baseY - 22, 4, 26, 2); x.fill();
    // 램프 헤드
    x.fillStyle = '#213554'; rr(x, headX - 27, headY - 13, 54, 16, 6); x.fill();
    const hg = x.createLinearGradient(0, headY - 2, 0, headY + 10);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.5, '#d6f0ff'); hg.addColorStop(1, '#7fc4ff');
    x.save(); x.shadowColor = 'rgba(180,225,255,0.95)'; x.shadowBlur = 16;
    x.fillStyle = hg; rr(x, headX - 19, headY - 1, 38, 8, 4); x.fill();
    x.restore();

    return c;
  }

  /* ─────────────────────────── 등대 (lighthouse) ─────────────────────────── */
  function makeLighthouse() {
    const LW = 260, LH = 580;
    const c = cv(LW, LH), x = c.getContext('2d');
    const cx = 130;

    // 바위
    const rg = x.createLinearGradient(0, 470, 0, LH);
    rg.addColorStop(0, '#25364c'); rg.addColorStop(1, '#060d16');
    x.fillStyle = rg;
    x.beginPath();
    x.moveTo(10, 540); x.lineTo(42, 504); x.lineTo(74, 512); x.lineTo(96, 478); x.lineTo(170, 474);
    x.lineTo(196, 506); x.lineTo(232, 500); x.lineTo(250, 540); x.lineTo(258, LH); x.lineTo(4, LH); x.closePath(); x.fill();
    // 파도 거품
    x.fillStyle = 'rgba(205,232,250,0.35)';
    x.beginPath(); x.ellipse(60, 544, 46, 9, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(204, 550, 44, 8, 0, 0, Math.PI * 2); x.fill();

    // 탑 몸통 (위 118..142, 아래 92..168)
    function towerPath(y0, y1, hw0, hw1) { x.beginPath(); x.moveTo(cx - hw0, y0); x.lineTo(cx + hw0, y0); x.lineTo(cx + hw1, y1); x.lineTo(cx - hw1, y1); x.closePath(); }
    const segs = [[474, 380, 40, 35], [380, 292, 35, 31], [292, 204, 31, 27]];
    const cols = ['#e9f0f7', '#c8333b', '#e9f0f7'];
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k];
      towerPath(s[0], s[1], s[2], s[3]);
      const tg = x.createLinearGradient(cx - s[3], 0, cx + s[3], 0);
      tg.addColorStop(0, shade(cols[k], -0.45)); tg.addColorStop(0.4, cols[k]); tg.addColorStop(1, shade(cols[k], -0.3));
      x.fillStyle = tg; x.fill();
    }
    // 창
    x.fillStyle = '#0d1a2c'; rr(x, cx - 5, 320, 10, 16, 4); x.fill(); rr(x, cx - 5, 414, 10, 16, 4); x.fill();

    // 갤러리 데크
    x.fillStyle = '#1c2c44'; rr(x, cx - 40, 190, 80, 14, 5); x.fill();
    x.fillStyle = 'rgba(160,200,240,0.45)'; rr(x, cx - 38, 191, 76, 3, 1.5); x.fill();
    // 랜턴룸
    const lg = x.createLinearGradient(0, 130, 0, 190);
    lg.addColorStop(0, '#fff6c8'); lg.addColorStop(0.5, '#ffd257'); lg.addColorStop(1, '#ff9a2e');
    x.save(); x.shadowColor = 'rgba(255,215,120,0.95)'; x.shadowBlur = 26;
    x.fillStyle = lg; rr(x, cx - 19, 132, 38, 60, 4); x.fill();
    x.restore();
    x.strokeStyle = '#1a2a42'; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(cx - 6, 132); x.lineTo(cx - 6, 192); x.moveTo(cx + 6, 132); x.lineTo(cx + 6, 192); x.stroke();
    // 지붕
    x.fillStyle = '#26384f'; x.beginPath(); x.moveTo(cx - 26, 132); x.lineTo(cx, 100); x.lineTo(cx + 26, 132); x.closePath(); x.fill();
    x.strokeStyle = '#4b678a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, 100); x.lineTo(cx, 82); x.stroke();
    // 거대한 헤일로
    const halo = x.createRadialGradient(cx, 160, 6, cx, 160, 190);
    halo.addColorStop(0, 'rgba(255,226,150,0.75)'); halo.addColorStop(0.25, 'rgba(255,200,110,0.30)'); halo.addColorStop(0.6, 'rgba(255,180,90,0.08)'); halo.addColorStop(1, 'rgba(255,180,90,0)');
    x.fillStyle = halo; x.beginPath(); x.arc(cx, 160, 190, 0, Math.PI * 2); x.fill();

    return c;
  }

  /* ─────────────────────────── 간판 게이트 ─────────────────────────── */
  const SIGN_TEXT = {
    signFinish: { title: 'FINISH', sub: 'STORM COAST CIRCUIT', color: '#eaf4ff', glow: 'rgba(140,200,255,0.9)', accent: '#ffc31e' },
    signBridge: { title: '해안 대교', sub: 'STORM SEA BRIDGE', color: '#dff1ff', glow: 'rgba(110,190,255,0.95)', accent: '#5fd7ff' },
    signTunnel: { title: '해저 터널', sub: 'UNDERSEA TUNNEL  ▼', color: '#c9fbff', glow: 'rgba(40,215,255,0.95)', accent: '#2fe0ff' },
    signBoost: { title: 'BOOST ZONE', sub: '드리프트 게이지를 터뜨려라!', color: '#ffe6fb', glow: 'rgba(255,70,210,0.95)', accent: '#ff4fd8' },
    signCoast: { title: '스톰 코스트', sub: 'STORM COAST · RETURN', color: '#e8f4ff', glow: 'rgba(130,195,255,0.9)', accent: '#ffc31e' }
  };

  function makeSign(kind) {
    const SW = 560, SH = 300;
    const c = cv(SW, SH), x = c.getContext('2d');
    const def = SIGN_TEXT[kind];

    // 기둥
    for (let s = 0; s < 2; s++) {
      const px = s === 0 ? 44 : 488;
      const pg = x.createLinearGradient(px, 0, px + 28, 0);
      pg.addColorStop(0, '#0b1524'); pg.addColorStop(0.5, '#3a577c'); pg.addColorStop(1, '#0a1320');
      x.fillStyle = pg; rr(x, px, 44, 28, SH - 44, 3); x.fill();
      x.fillStyle = '#1c2f49'; rr(x, px - 6, SH - 16, 40, 16, 4); x.fill();
    }
    // 트러스
    const tg = x.createLinearGradient(0, 40, 0, 70);
    tg.addColorStop(0, '#3d5d85'); tg.addColorStop(1, '#12223a');
    x.fillStyle = tg; rr(x, 40, 44, 480, 22, 6); x.fill();
    x.fillStyle = 'rgba(170,210,250,0.45)'; rr(x, 48, 46, 464, 3, 1.5); x.fill();

    // 보드
    x.save(); x.shadowColor = def.glow; x.shadowBlur = 26;
    const bg = x.createLinearGradient(0, 60, 0, 210);
    bg.addColorStop(0, '#0c2138'); bg.addColorStop(0.5, '#071526'); bg.addColorStop(1, '#040b16');
    x.fillStyle = bg; rr(x, 84, 62, 392, 138, 16); x.fill();
    x.restore();
    x.strokeStyle = def.accent; x.lineWidth = 3; rr(x, 84, 62, 392, 138, 16); x.stroke();
    x.strokeStyle = 'rgba(160,220,255,0.25)'; x.lineWidth = 1.5; rr(x, 92, 70, 376, 122, 12); x.stroke();

    // 내부 사선 장식
    x.save(); rr(x, 86, 64, 388, 134, 14); x.clip();
    x.strokeStyle = 'rgba(120,200,255,0.10)'; x.lineWidth = 12;
    for (let k = -2; k < 8; k++) { x.beginPath(); x.moveTo(60 + k * 70, 220); x.lineTo(150 + k * 70, 50); x.stroke(); }
    x.restore();

    // 텍스트
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const isLatin = /^[A-Z0-9 ]+$/.test(def.title);
    x.save();
    x.shadowColor = def.glow; x.shadowBlur = 18;
    x.fillStyle = def.color;
    if (isLatin) {
      x.font = '800 74px "Barlow Condensed", "Black Han Sans", Jua, sans-serif';
      x.fillText(def.title, 280, 118);
    } else if (kind === 'signFinish') {
      x.font = '800 66px "Barlow Condensed", Jua, sans-serif';
      x.fillText(def.title, 280, 116);
    } else {
      x.font = '700 66px Jua, "Black Han Sans", Pretendard, sans-serif';
      x.fillText(def.title, 280, 114);
    }
    x.restore();
    x.fillStyle = def.accent;
    x.font = '600 22px "Barlow Condensed", Jua, Pretendard, sans-serif';
    x.fillText(def.sub, 280, 172);

    // 피니시 체커 장식
    if (kind === 'signFinish') {
      for (let i = 0; i < 18; i++) {
        x.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(10,16,26,0.9)';
        x.fillRect(96 + i * 20.5, 50, 20.5, 12);
      }
    }
    if (kind === 'signTunnel' || kind === 'signBoost') {
      // 양옆 화살표 LED
      x.fillStyle = def.accent;
      for (let s = 0; s < 4; s++) {
        x.globalAlpha = 0.35 + s * 0.18;
        x.beginPath(); x.moveTo(104 - s * 4, 84 + s * 16); x.lineTo(118 - s * 4, 92 + s * 16); x.lineTo(104 - s * 4, 100 + s * 16); x.lineTo(108 - s * 4, 100 + s * 16); x.lineTo(122 - s * 4, 92 + s * 16); x.lineTo(108 - s * 4, 84 + s * 16); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(456 + s * 4, 84 + s * 16); x.lineTo(442 + s * 4, 92 + s * 16); x.lineTo(456 + s * 4, 100 + s * 16); x.lineTo(452 + s * 4, 100 + s * 16); x.lineTo(438 + s * 4, 92 + s * 16); x.lineTo(452 + s * 4, 84 + s * 16); x.closePath(); x.fill();
      }
      x.globalAlpha = 1;
    }
    return c;
  }

  /* ─────────────────────────── 빛 텍스처 (스트릭 / 글로우) ─────────────────────────── */
  function makeStreak(r, g, b) {
    const w = 64, h = 256;
    const c = cv(w, h), x = c.getContext('2d');
    const img = x.createImageData(w, h);
    for (let yy = 0; yy < h; yy++) {
      const v = yy / (h - 1);
      const vert = Math.pow(1 - v, 1.7) * (0.35 + 0.65 * Math.pow(1 - v, 0.6));
      for (let xx = 0; xx < w; xx++) {
        const u = (xx + 0.5) / w - 0.5;
        const horiz = Math.exp(-(u * u) / (2 * 0.13 * 0.13));
        const a = Math.max(0, Math.min(1, vert * horiz));
        const i = (yy * w + xx) * 4;
        img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = Math.round(a * 255);
      }
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  function makeGlow(r, g, b) {
    const s = 96;
    const c = cv(s, s), x = c.getContext('2d');
    const gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)');
    gr.addColorStop(0.2, 'rgba(' + r + ',' + g + ',' + b + ',0.72)');
    gr.addColorStop(0.5, 'rgba(' + r + ',' + g + ',' + b + ',0.22)');
    gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, s, s);
    return c;
  }

  /* ─────────────────────────── 빌드 ─────────────────────────── */
  function build() {
    const cars = [];
    for (let i = 0; i < RACERS.length; i++) cars.push(makeCar(RACERS[i]));

    return {
      racers: RACERS,
      cars: cars,
      carW: 400, carH: 270,
      pylon: makePylon(),
      pylonWorldW: 6800,
      pylonAnchorY: 700 / 900,
      lampR: makeLamp(true),
      lampL: makeLamp(false),
      lampWorldW: 2050,
      lampAnchorR: 300 / 340,
      lampAnchorL: 40 / 340,
      lampAnchorY: 536 / 540,
      lighthouse: makeLighthouse(),
      lighthouseWorldW: 1750,
      signs: {
        signFinish: makeSign('signFinish'),
        signBridge: makeSign('signBridge'),
        signTunnel: makeSign('signTunnel'),
        signBoost: makeSign('signBoost'),
        signCoast: makeSign('signCoast')
      },
      signWorldW: 4200,
      streaks: {
        red: makeStreak(255, 72, 58),
        blue: makeStreak(64, 150, 255),
        cyan: makeStreak(64, 226, 255),
        amber: makeStreak(255, 190, 96),
        white: makeStreak(220, 240, 255),
        magenta: makeStreak(255, 84, 216)
      },
      glows: {
        red: makeGlow(255, 72, 58),
        blue: makeGlow(70, 150, 255),
        cyan: makeGlow(80, 228, 255),
        amber: makeGlow(255, 195, 105),
        white: makeGlow(225, 242, 255),
        magenta: makeGlow(255, 90, 220)
      }
    };
  }

  global.RainSprites = { build: build, RACERS: RACERS, shade: shade, rgba: rgba };
})(typeof window !== 'undefined' ? window : this);
