/* 🌃 터보 하이웨이 — sprites.js : 절차적 스프라이트(오프스크린 캔버스) 생성 */
(function () {
  'use strict';

  const SS = 2; // supersample
  const KFONT = '"Pretendard","Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * SS);
    c.height = Math.round(h * SS);
    const x = c.getContext('2d');
    x.scale(SS, SS);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    return { c, x, w, h };
  }

  function rr(x, X, Y, W, H, R) {
    const r = Math.min(R, W / 2, H / 2);
    x.beginPath();
    x.moveTo(X + r, Y);
    x.arcTo(X + W, Y, X + W, Y + H, r);
    x.arcTo(X + W, Y + H, X, Y + H, r);
    x.arcTo(X, Y + H, X, Y, r);
    x.arcTo(X, Y, X + W, Y, r);
    x.closePath();
  }

  function glow(x, cx, cy, r, col0, col1) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col0);
    g.addColorStop(0.45, col1);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // ============================================================
  // 플레이어 스포츠카 (후면)
  // ============================================================
  function makePlayer() {
    const o = mk(240, 140), x = o.x;

    // 타이어
    for (const tx of [10, 186]) {
      x.fillStyle = '#07090f';
      rr(x, tx, 84, 44, 46, 9); x.fill();
      x.fillStyle = '#161b28';
      rr(x, tx + 4, 88, 36, 30, 6); x.fill();
      x.strokeStyle = 'rgba(140,170,220,0.22)';
      x.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        x.beginPath();
        x.moveTo(tx + 6, 98 + i * 7);
        x.lineTo(tx + 38, 98 + i * 7);
        x.stroke();
      }
    }

    // 리어 디퓨저
    x.fillStyle = '#05070d';
    x.beginPath();
    x.moveTo(50, 104); x.lineTo(190, 104); x.lineTo(182, 130); x.lineTo(58, 130); x.closePath();
    x.fill();
    x.strokeStyle = '#1b2233';
    x.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const fx = 66 + i * 18;
      x.beginPath(); x.moveTo(fx, 108); x.lineTo(fx - 2, 128); x.stroke();
    }

    // 차체
    const bodyGrad = x.createLinearGradient(0, 30, 0, 120);
    bodyGrad.addColorStop(0, '#4a6ec8');
    bodyGrad.addColorStop(0.3, '#2c47a0');
    bodyGrad.addColorStop(0.68, '#16265c');
    bodyGrad.addColorStop(1, '#080e24');
    x.fillStyle = bodyGrad;
    x.beginPath();
    x.moveTo(8, 104);
    x.lineTo(6, 84);
    x.quadraticCurveTo(6, 70, 24, 64);
    x.lineTo(56, 56);
    x.lineTo(72, 32);
    x.lineTo(168, 32);
    x.lineTo(184, 56);
    x.lineTo(216, 64);
    x.quadraticCurveTo(234, 70, 234, 84);
    x.lineTo(232, 104);
    x.lineTo(202, 108);
    x.lineTo(196, 96);
    x.lineTo(44, 96);
    x.lineTo(38, 108);
    x.closePath();
    x.fill();

    // 어깨 하이라이트 (시안 림라이트)
    x.strokeStyle = 'rgba(150,230,255,0.8)';
    x.lineWidth = 1.8;
    x.beginPath();
    x.moveTo(24, 64.5); x.lineTo(56, 56.5); x.lineTo(72, 32.5); x.lineTo(168, 32.5); x.lineTo(184, 56.5); x.lineTo(216, 64.5);
    x.stroke();

    // 리어 펜더 벌크
    x.fillStyle = 'rgba(8,14,36,0.55)';
    x.beginPath(); x.ellipse(30, 82, 20, 16, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(210, 82, 20, 16, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(120,215,255,0.3)';
    x.lineWidth = 1.4;
    x.beginPath(); x.ellipse(30, 82, 20, 16, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
    x.beginPath(); x.ellipse(210, 82, 20, 16, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();

    // 리어 윈도우
    const glass = x.createLinearGradient(0, 36, 0, 58);
    glass.addColorStop(0, '#0b1736');
    glass.addColorStop(0.55, '#1c3a74');
    glass.addColorStop(1, '#0d1c40');
    x.fillStyle = glass;
    x.beginPath();
    x.moveTo(76, 37); x.lineTo(164, 37); x.lineTo(172, 56); x.lineTo(68, 56); x.closePath();
    x.fill();
    x.fillStyle = 'rgba(190,235,255,0.16)';
    x.beginPath(); x.moveTo(92, 37); x.lineTo(112, 37); x.lineTo(88, 56); x.lineTo(70, 56); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(128, 37); x.lineTo(136, 37); x.lineTo(112, 56); x.lineTo(104, 56); x.closePath(); x.fill();

    // 루프 리어 스포일러 멀티핀
    x.fillStyle = '#1a2138';
    rr(x, 26, 12, 188, 11, 4); x.fill();
    x.fillStyle = 'rgba(120,215,255,0.4)';
    x.fillRect(28, 12, 184, 1.6);
    x.fillStyle = '#ff3d5e';
    rr(x, 16, 8, 12, 22, 3); x.fill();
    rr(x, 212, 8, 12, 22, 3); x.fill();
    x.fillStyle = '#141a2e';
    x.beginPath(); x.moveTo(78, 22); x.lineTo(86, 22); x.lineTo(90, 44); x.lineTo(82, 44); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(154, 22); x.lineTo(162, 22); x.lineTo(158, 44); x.lineTo(150, 44); x.closePath(); x.fill();

    // 테일램프 바
    x.save();
    x.shadowColor = '#ff2448';
    x.shadowBlur = 12;
    const lampG = x.createLinearGradient(0, 62, 0, 82);
    lampG.addColorStop(0, '#ff8a9a');
    lampG.addColorStop(0.35, '#ff2d50');
    lampG.addColorStop(1, '#a80d28');
    x.fillStyle = lampG;
    rr(x, 14, 66, 52, 15, 6); x.fill();
    rr(x, 174, 66, 52, 15, 6); x.fill();
    x.fillStyle = 'rgba(255,60,92,0.85)';
    rr(x, 60, 70, 120, 4, 2); x.fill();
    x.restore();
    // 램프 하이라이트
    x.fillStyle = 'rgba(255,230,235,0.85)';
    rr(x, 22, 69, 16, 4, 2); x.fill();
    rr(x, 182, 69, 16, 4, 2); x.fill();
    x.fillStyle = 'rgba(255,190,200,0.5)';
    rr(x, 44, 69, 10, 4, 2); x.fill();
    rr(x, 186 + 14, 69, 10, 4, 2); x.fill();

    // 데크 벤트 & 배지
    x.strokeStyle = 'rgba(8,12,28,0.8)';
    x.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      x.beginPath(); x.moveTo(96 + i * 14, 58); x.lineTo(98 + i * 14, 64); x.stroke();
    }
    x.fillStyle = 'rgba(200,235,255,0.75)';
    x.font = '700 7px ' + KFONT;
    x.textAlign = 'center';
    x.fillText('TURBO', 120, 62.5);

    // 번호판
    x.fillStyle = '#e8edf7';
    rr(x, 103, 86, 34, 13, 3); x.fill();
    x.fillStyle = '#0c1430';
    x.font = '800 7.5px ' + KFONT;
    x.fillText('토루 01', 120, 95.4);

    // 배기구 (듀얼)
    for (const ex of [86, 154]) {
      const eg = x.createLinearGradient(0, 108, 0, 122);
      eg.addColorStop(0, '#8fa0c4'); eg.addColorStop(0.5, '#2a3350'); eg.addColorStop(1, '#0a0e1a');
      x.fillStyle = eg;
      x.beginPath(); x.ellipse(ex, 115, 9, 6.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#020308';
      x.beginPath(); x.ellipse(ex, 115, 6, 4.2, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#3ff0ff';
      x.beginPath(); x.ellipse(ex, 115, 3, 2, 0, 0, Math.PI * 2); x.fill();
    }

    return { img: o.c, w: 240, h: 140 };
  }

  // ============================================================
  // AI 교통 차량
  // ============================================================
  function tailLamps(x, xs, y, w, h, r) {
    x.save();
    x.shadowColor = '#ff2448';
    x.shadowBlur = 10;
    const g = x.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ff8f9e');
    g.addColorStop(0.4, '#ff2a4c');
    g.addColorStop(1, '#9c0c26');
    x.fillStyle = g;
    for (const lx of xs) { rr(x, lx, y, w, h, r); x.fill(); }
    x.restore();
  }

  function wheels(x, pairs) {
    for (const [tx, ty, tw, th] of pairs) {
      x.fillStyle = '#07090f';
      rr(x, tx, ty, tw, th, 8); x.fill();
      x.fillStyle = '#141926';
      rr(x, tx + 4, ty + 4, tw - 8, th - 12, 5); x.fill();
    }
  }

  function makeSedan(bodyA, bodyB, accent) {
    const o = mk(190, 122), x = o.x;
    wheels(x, [[8, 78, 36, 42], [146, 78, 36, 42]]);

    // 차체
    const g = x.createLinearGradient(0, 26, 0, 108);
    g.addColorStop(0, bodyA);
    g.addColorStop(0.6, bodyB);
    g.addColorStop(1, '#060912');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(8, 88); x.lineTo(6, 72); x.quadraticCurveTo(8, 60, 24, 56);
    x.lineTo(42, 52); x.lineTo(56, 26); x.lineTo(134, 26); x.lineTo(148, 52);
    x.lineTo(166, 56); x.quadraticCurveTo(182, 60, 184, 72); x.lineTo(182, 88);
    x.lineTo(168, 92); x.lineTo(20, 92); x.closePath();
    x.fill();

    // 윈도우
    const gl = x.createLinearGradient(0, 30, 0, 52);
    gl.addColorStop(0, '#0a1530'); gl.addColorStop(0.5, '#26406f'); gl.addColorStop(1, '#0c1730');
    x.fillStyle = gl;
    x.beginPath();
    x.moveTo(60, 30); x.lineTo(130, 30); x.lineTo(140, 50); x.lineTo(50, 50); x.closePath();
    x.fill();
    x.fillStyle = 'rgba(200,235,255,0.14)';
    x.beginPath(); x.moveTo(74, 30); x.lineTo(88, 30); x.lineTo(72, 50); x.lineTo(58, 50); x.closePath(); x.fill();

    // 트렁크 라인
    x.strokeStyle = 'rgba(0,0,0,0.35)';
    x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(28, 58); x.lineTo(162, 58); x.stroke();

    // 테일램프
    tailLamps(x, [14, 152], 62, 24, 14, 5);
    // 차체 컬러 액센트 스트립
    x.fillStyle = accent;
    x.fillRect(12, 80, 166, 2.4);

    // 범퍼 / 번호판 / 배기
    x.fillStyle = 'rgba(6,9,18,0.85)';
    rr(x, 14, 86, 162, 12, 5); x.fill();
    x.fillStyle = '#dfe6f2';
    rr(x, 80, 70, 30, 12, 2.5); x.fill();
    x.fillStyle = '#101830';
    x.font = '800 7px ' + KFONT; x.textAlign = 'center';
    x.fillText('서울 82', 95, 79);
    x.fillStyle = '#222a40';
    x.beginPath(); x.ellipse(34, 100, 7, 4, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0a0e18';
    x.beginPath(); x.ellipse(34, 100, 4, 2.2, 0, 0, Math.PI * 2); x.fill();

    // 하이라이트
    x.strokeStyle = 'rgba(255,255,255,0.28)';
    x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(56, 26.5); x.lineTo(134, 26.5); x.stroke();
    return { img: o.c, w: 190, h: 122 };
  }

  function makeSUV() {
    const o = mk(194, 142), x = o.x;
    wheels(x, [[8, 96, 40, 44], [146, 96, 40, 44]]);

    const g = x.createLinearGradient(0, 14, 0, 130);
    g.addColorStop(0, '#8a2740');
    g.addColorStop(0.45, '#4c1428');
    g.addColorStop(1, '#14060c');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(8, 110); x.lineTo(6, 60); x.quadraticCurveTo(8, 46, 24, 42);
    x.lineTo(30, 16); x.lineTo(164, 16); x.lineTo(170, 42);
    x.quadraticCurveTo(186, 46, 188, 60); x.lineTo(186, 110); x.lineTo(168, 114); x.lineTo(26, 114); x.closePath();
    x.fill();

    // 루프 레일
    x.fillStyle = '#1a2032';
    rr(x, 30, 10, 134, 6, 3); x.fill();
    // 루프 스포일러
    x.fillStyle = '#1c2336';
    rr(x, 26, 14, 142, 7, 3); x.fill();

    // 리어 윈도우 (넓은 SUV 창)
    const gl = x.createLinearGradient(0, 26, 0, 62);
    gl.addColorStop(0, '#0a1530'); gl.addColorStop(0.5, '#213a68'); gl.addColorStop(1, '#0a142c');
    x.fillStyle = gl;
    rr(x, 36, 26, 122, 36, 6); x.fill();
    x.fillStyle = 'rgba(200,235,255,0.12)';
    x.beginPath(); x.moveTo(56, 26); x.lineTo(78, 26); x.lineTo(54, 62); x.lineTo(36, 62); x.closePath(); x.fill();

    // 세로형 테일램프
    tailLamps(x, [14, 166], 58, 14, 30, 5);
    // 범퍼 & 머드가드
    x.fillStyle = 'rgba(8,10,18,0.9)';
    rr(x, 12, 92, 170, 20, 6); x.fill();
    x.fillStyle = 'rgba(150,160,185,0.5)';
    rr(x, 18, 96, 60, 4, 2); x.fill();
    rr(x, 116, 96, 60, 4, 2); x.fill();
    // 번호판
    x.fillStyle = '#e3e8f2';
    rr(x, 82, 76, 30, 13, 2.5); x.fill();
    x.fillStyle = '#101830';
    x.font = '800 7.5px ' + KFONT; x.textAlign = 'center';
    x.fillText('경기 304', 97, 85.5);
    // 안개등
    x.fillStyle = '#ff5a4a';
    rr(x, 40, 104, 14, 5, 2); x.fill();
    rr(x, 140, 104, 14, 5, 2); x.fill();
    return { img: o.c, w: 194, h: 142 };
  }

  function makeBus() {
    const o = mk(212, 246), x = o.x;
    wheels(x, [[8, 196, 44, 46], [160, 196, 44, 46]]);

    // 차체
    const g = x.createLinearGradient(0, 8, 0, 230);
    g.addColorStop(0, '#1a7c9c');
    g.addColorStop(0.5, '#0d4a66');
    g.addColorStop(1, '#051a2a');
    x.fillStyle = g;
    rr(x, 6, 8, 200, 218, 14); x.fill();

    // 지붕 유닛
    x.fillStyle = '#232c44';
    rr(x, 56, 2, 100, 10, 4); x.fill();

    // LED 행선판
    x.fillStyle = '#090d16';
    rr(x, 52, 16, 108, 22, 5); x.fill();
    x.fillStyle = '#ffab3c';
    x.font = '700 16px "Barlow Condensed","Noto Sans CJK KR",sans-serif';
    x.textAlign = 'center';
    x.fillText('N701  고가순환', 106, 33);

    // 뒷유리 (따뜻하게 불 켜진 실내)
    const wg = x.createLinearGradient(0, 48, 0, 132);
    wg.addColorStop(0, '#4a3314'); wg.addColorStop(0.35, '#ffd27c'); wg.addColorStop(1, '#8a5a20');
    x.fillStyle = wg;
    rr(x, 20, 48, 172, 84, 8); x.fill();
    // 실내 천장등 줄
    x.fillStyle = 'rgba(255,250,225,0.9)';
    for (let i = 0; i < 5; i++) { rr(x, 30 + i * 32, 54, 22, 5, 2.5); x.fill(); }
    // 승객 실루엣
    x.fillStyle = 'rgba(40,22,8,0.62)';
    const seats = [[34, 40], [62, 36], [92, 42], [122, 36], [150, 40]];
    for (const [sx, sh] of seats) {
      x.beginPath(); x.ellipse(sx + 8, 118, 11, sh * 0.42, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(sx + 8, 118 - sh * 0.42 - 6, 7, 0, Math.PI * 2); x.fill();
    }
    // 창 프레임
    x.strokeStyle = 'rgba(4,12,22,0.85)';
    x.lineWidth = 4;
    rr(x, 20, 48, 172, 84, 8); x.stroke();
    x.beginPath(); x.moveTo(106, 48); x.lineTo(106, 132); x.stroke();

    // 측면 띠 (흰색 + 주황)
    x.fillStyle = '#eaf2ff';
    x.fillRect(6, 148, 200, 8);
    x.fillStyle = '#ff9a3c';
    x.fillRect(6, 158, 200, 4);

    // 엔진 그릴
    x.strokeStyle = 'rgba(3,10,18,0.7)';
    x.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(28, 170 + i * 6); x.lineTo(184, 170 + i * 6); x.stroke(); }

    // 테일램프
    tailLamps(x, [12, 172], 168, 26, 34, 6);
    // 상단 마커등
    x.fillStyle = '#ff6a4a';
    rr(x, 20, 12, 12, 5, 2); x.fill();
    rr(x, 180, 12, 12, 5, 2); x.fill();

    // 번호판
    x.fillStyle = '#f2f4f8';
    rr(x, 86, 204, 40, 13, 3); x.fill();
    x.fillStyle = '#101830';
    x.font = '800 8px ' + KFONT; x.textAlign = 'center';
    x.fillText('서울 70사', 106, 214);

    return { img: o.c, w: 212, h: 246 };
  }

  function makeTruck() {
    const o = mk(220, 224), x = o.x;
    wheels(x, [[6, 172, 46, 48], [162, 172, 46, 48]]);

    // 화물 적재함
    const g = x.createLinearGradient(0, 8, 0, 160);
    g.addColorStop(0, '#dfe6f2');
    g.addColorStop(0.55, '#aeb9d0');
    g.addColorStop(1, '#5f6a84');
    x.fillStyle = g;
    rr(x, 8, 8, 204, 152, 6); x.fill();
    // 골판지 주름
    x.strokeStyle = 'rgba(60,72,98,0.35)';
    x.lineWidth = 2;
    for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(18 + i * 17, 12); x.lineTo(18 + i * 17, 156); x.stroke(); }
    // 도어 분할선 & 잠금바
    x.strokeStyle = 'rgba(24,32,52,0.75)';
    x.lineWidth = 3;
    x.beginPath(); x.moveTo(110, 8); x.lineTo(110, 160); x.stroke();
    x.fillStyle = '#2a3348';
    x.fillRect(104, 40, 4, 112);
    x.fillRect(112, 40, 4, 112);
    // 로고
    x.fillStyle = '#1b64d6';
    x.font = '900 22px "Barlow Condensed",' + KFONT;
    x.textAlign = 'center';
    x.fillText('TURBO CARGO', 110, 54);
    x.fillStyle = '#0f2148';
    x.font = '700 11px ' + KFONT;
    x.fillText('야간 고가 전용 물류', 110, 70);

    // 반사 스트라이프
    for (let i = 0; i < 12; i++) {
      x.fillStyle = i % 2 ? '#ff3b3b' : '#f5f7fb';
      x.fillRect(12 + i * 16.4, 136, 16.4, 10);
    }
    // 하단 도어 프레임
    x.fillStyle = '#3a435c';
    rr(x, 8, 152, 204, 14, 4); x.fill();

    // 테일램프
    tailLamps(x, [14, 178], 168, 26, 12, 4);
    // 상단 마커등
    x.fillStyle = '#ff6a4a';
    for (let i = 0; i < 5; i++) { rr(x, 22 + i * 44, 10, 10, 5, 2); x.fill(); }

    // 번호판 & 하부 범퍼
    x.fillStyle = '#e9edf6';
    rr(x, 86, 186, 46, 14, 3); x.fill();
    x.fillStyle = '#101830';
    x.font = '800 8px ' + KFONT; x.textAlign = 'center';
    x.fillText('인천 88바', 109, 196.5);
    // 머드플랩
    x.fillStyle = '#0a0d16';
    rr(x, 56, 190, 26, 30, 4); x.fill();
    rr(x, 138, 190, 26, 30, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)';
    x.font = '800 8px ' + KFONT;
    x.fillText('TURBO', 69, 208);
    x.fillText('TURBO', 151, 208);

    return { img: o.c, w: 220, h: 224 };
  }

  // ============================================================
  // 가로등 (좌/우)
  // ============================================================
  function makeLamp(left) {
    const o = mk(180, 420), x = o.x;
    const px = left ? 42 : 138;      // 기둥 x
    const armEnd = left ? 158 : 22;  // 램프 머리 x

    // 빛 번짐 (뒤에 먼저)
    x.save();
    x.globalCompositeOperation = 'lighter';
    const lg = x.createRadialGradient(armEnd, 58, 0, armEnd, 58, 86);
    lg.addColorStop(0, 'rgba(255,214,150,0.95)');
    lg.addColorStop(0.22, 'rgba(255,166,74,0.62)');
    lg.addColorStop(0.55, 'rgba(255,120,40,0.2)');
    lg.addColorStop(1, 'rgba(255,110,30,0)');
    x.fillStyle = lg;
    x.fillRect(armEnd - 90, -32, 180, 180);
    // 아래로 퍼지는 빛기둥
    const cg = x.createLinearGradient(0, 66, 0, 300);
    cg.addColorStop(0, 'rgba(255,190,110,0.3)');
    cg.addColorStop(1, 'rgba(255,150,60,0)');
    x.fillStyle = cg;
    x.beginPath();
    x.moveTo(armEnd - 12, 62); x.lineTo(armEnd + 12, 62);
    x.lineTo(armEnd + 78, 300); x.lineTo(armEnd - 78, 300); x.closePath();
    x.fill();
    x.restore();

    // 기둥
    const pg = x.createLinearGradient(px - 7, 0, px + 7, 0);
    pg.addColorStop(0, '#1b2338');
    pg.addColorStop(0.45, '#4d5f8c');
    pg.addColorStop(1, '#141b2e');
    x.fillStyle = pg;
    x.beginPath();
    x.moveTo(px - 5, 420); x.lineTo(px - 3.2, 74); x.lineTo(px + 3.2, 74); x.lineTo(px + 5, 420); x.closePath();
    x.fill();
    // 베이스
    x.fillStyle = '#2a3450';
    rr(x, px - 11, 388, 22, 32, 4); x.fill();
    x.fillStyle = 'rgba(130,170,235,0.35)';
    x.fillRect(px - 11, 388, 22, 2);

    // 암 (팔)
    x.strokeStyle = '#4a5c88';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(px, 84);
    x.quadraticCurveTo(px + (armEnd - px) * 0.55, 50, armEnd, 58);
    x.stroke();
    x.strokeStyle = 'rgba(160,200,255,0.4)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(px, 80);
    x.quadraticCurveTo(px + (armEnd - px) * 0.55, 46, armEnd, 54);
    x.stroke();

    // 램프 헤드
    x.fillStyle = '#1a2236';
    rr(x, armEnd - 16, 52, 32, 10, 5); x.fill();
    const hg = x.createLinearGradient(0, 60, 0, 68);
    hg.addColorStop(0, '#fff7de'); hg.addColorStop(1, '#ffb057');
    x.fillStyle = hg;
    rr(x, armEnd - 13, 60, 26, 7, 3.5); x.fill();

    return { img: o.c, w: 180, h: 420 };
  }

  // ============================================================
  // 표지판 간판 (고가 위 Г자형 / 터널 명판)
  // ============================================================
  function makeGantry(opt) {
    const W = 480, H = opt.h || 168;
    const o = mk(W, H), x = o.x;

    if (opt.posts !== false) {
      // 트러스 기둥
      for (const px of [22, 446]) {
        x.fillStyle = '#37425f';
        x.fillRect(px, 40, 12, H - 40);
        x.strokeStyle = 'rgba(150,180,235,0.32)';
        x.lineWidth = 1.5;
        for (let y = 52; y < H - 10; y += 22) {
          x.beginPath(); x.moveTo(px + 1, y); x.lineTo(px + 11, y + 14); x.moveTo(px + 11, y); x.lineTo(px + 1, y + 14); x.stroke();
        }
      }
      // 상부 빔
      const bg = x.createLinearGradient(0, 26, 0, 46);
      bg.addColorStop(0, '#5b6c94'); bg.addColorStop(1, '#2a3450');
      x.fillStyle = bg;
      rr(x, 10, 26, W - 20, 18, 4); x.fill();
      x.strokeStyle = 'rgba(190,220,255,0.35)';
      x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(14, 28); x.lineTo(W - 14, 28); x.stroke();
    }

    // 간판 본문
    if (opt.title) {
      const bx = opt.bx || 80, bw = opt.bw || 320, by = 46, bh = opt.bh || 78;
      const g = x.createLinearGradient(0, by, 0, by + bh);
      if (opt.orange) { g.addColorStop(0, '#ff9a3c'); g.addColorStop(1, '#c2550f'); }
      else if (opt.blue) { g.addColorStop(0, '#1c6fd8'); g.addColorStop(1, '#0e3a8a'); }
      else { g.addColorStop(0, '#12744a'); g.addColorStop(1, '#08472c'); }
      x.fillStyle = g;
      rr(x, bx, by, bw, bh, 9); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.9)';
      x.lineWidth = 3;
      rr(x, bx + 4, by + 4, bw - 8, bh - 8, 6); x.stroke();

      x.textAlign = 'center';
      x.fillStyle = '#ffffff';
      x.shadowColor = 'rgba(0,0,0,0.45)';
      x.shadowBlur = 4;
      x.font = '800 ' + (opt.titleSize || 30) + 'px ' + KFONT;
      x.fillText(opt.title, bx + bw / 2, by + (opt.sub ? 40 : bh / 2 + 11));
      if (opt.sub) {
        x.font = '700 18px ' + KFONT;
        x.fillStyle = opt.orange ? '#fff5de' : '#d8ffe9';
        x.fillText(opt.sub, bx + bw / 2, by + 64);
      }
      x.shadowBlur = 0;
      if (opt.sub2) {
        x.font = '700 14px ' + KFONT;
        x.fillStyle = '#d8e8ff';
        x.fillText(opt.sub2, bx + bw / 2, by + 92);
      }
    }

    if (opt.checker) {
      // 흑백 체커 띠
      const cy = 50, ch = 22, cw = 20;
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i * cw < W - 24; i++) {
          x.fillStyle = (i + r) % 2 ? '#f5f8ff' : '#0b1020';
          x.fillRect(12 + i * cw, cy + r * (ch / 2), cw, ch / 2);
        }
      }
      x.textAlign = 'center';
      x.font = '900 46px "Black Han Sans",' + KFONT;
      x.lineWidth = 6;
      x.strokeStyle = '#050a18';
      x.strokeText(opt.checker, W / 2, 134);
      const tg = x.createLinearGradient(0, 96, 0, 140);
      tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#ffc95c');
      x.fillStyle = tg;
      x.fillText(opt.checker, W / 2, 134);
    }
    return { img: o.c, w: W, h: H };
  }

  // ============================================================
  // 원근 패럴랙스 — 야간 도시 스카이라인 타일
  // ============================================================
  function prng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeSkyline(opt) {
    const W = opt.w, H = opt.h;
    const o = mk(W, H), x = o.x;
    const R = prng(opt.seed);
    const cols = opt.cols;
    const wins = opt.winCols;

    let bx = -30;
    const buildings = [];
    while (bx < W + 40) {
      const bw = opt.minW + R() * (opt.maxW - opt.minW);
      const bh = opt.minH + Math.pow(R(), opt.hPow || 1.3) * (opt.maxH - opt.minH);
      buildings.push({ x: bx, w: bw, h: bh, seed: R(), neon: R() });
      bx += bw + (opt.gap || 2) + R() * 6;
    }

    for (const b of buildings) {
      for (const shift of [-W, 0, W]) {
        const X = b.x + shift;
        if (X > W + 20 || X + b.w < -20) continue;
        const top = H - b.h;
        // 몸통
        const bg = x.createLinearGradient(0, top, 0, H);
        bg.addColorStop(0, cols[0]);
        bg.addColorStop(1, cols[1]);
        x.fillStyle = bg;
        x.fillRect(X, top, b.w, b.h + 4);
        // 윗면 하이라이트
        x.fillStyle = cols[2];
        x.fillRect(X, top, b.w, 2.4);
        // 창문
        const cw = opt.cellW, ch = opt.cellH;
        const gapX = opt.gapX, gapY = opt.gapY;
        const c0 = opt.cellPad;
        const r = prng(Math.floor(b.seed * 1e9));
        for (let wy = top + c0 + 4; wy < H - ch - 2; wy += ch + gapY) {
          for (let wx = X + c0; wx < X + b.w - cw - c0 + 1; wx += cw + gapX) {
            const lit = r();
            if (lit < opt.litChance) {
              const k = r();
              x.fillStyle = k < 0.55 ? wins[0] : (k < 0.82 ? wins[1] : (k < 0.94 ? wins[2] : wins[3]));
              x.globalAlpha = 0.55 + r() * 0.45;
              x.fillRect(wx, wy, cw, ch);
            } else if (opt.dimUnlit) {
              x.fillStyle = opt.dimUnlit;
              x.globalAlpha = 0.6;
              x.fillRect(wx, wy, cw, ch);
            }
          }
        }
        x.globalAlpha = 1;
        // 옥상 안테나 / 경광등
        if (b.seed > 0.55) {
          const ax = X + b.w * (0.25 + b.seed * 0.5);
          x.strokeStyle = cols[2];
          x.lineWidth = 1.4;
          x.beginPath(); x.moveTo(ax, top); x.lineTo(ax, top - 10 - b.seed * 12); x.stroke();
          x.fillStyle = '#ff4d5e';
          x.beginPath(); x.arc(ax, top - 10 - b.seed * 12, 1.8, 0, Math.PI * 2); x.fill();
        }
        // 네온 간판
        if (opt.signs && b.neon > 0.66 && b.w > 26 && b.h > 50) {
          const sc = opt.signs[Math.floor(b.seed * 7) % opt.signs.length];
          const sw = Math.min(b.w * 0.62, 34), sh = sw * 0.42;
          const sx = X + b.w * 0.5 - sw / 2, sy = top + 10 + (b.seed * 30);
          x.save();
          x.shadowColor = sc; x.shadowBlur = 8;
          x.fillStyle = sc;
          x.globalAlpha = 0.9;
          rr(x, sx, sy, sw, sh, 2); x.fill();
          x.restore();
        }
      }
    }
    return o.c;
  }

  // 강물 반사 타일
  function makeRiver() {
    const W = 900, H = 84;
    const o = mk(W, H), x = o.x;
    const R = prng(9917);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(10,20,48,0.0)');
    g.addColorStop(0.18, 'rgba(12,26,62,0.85)');
    g.addColorStop(1, 'rgba(4,10,28,0.95)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const cols = ['rgba(255,180,90,', 'rgba(110,210,255,', 'rgba(255,110,170,', 'rgba(190,220,255,'];
    for (let i = 0; i < 150; i++) {
      const rx = R() * W;
      const ry = 6 + R() * (H - 12);
      const rw = 1 + R() * 2.6;
      const rh = 3 + R() * 16;
      const c = cols[Math.floor(R() * cols.length)];
      const a = 0.1 + R() * 0.34;
      x.fillStyle = c + a.toFixed(3) + ')';
      for (const sh of [-W, 0, W]) x.fillRect(rx + sh, ry, rw, rh);
    }
    return o.c;
  }

  // ============================================================
  // 공개 빌더
  // ============================================================
  function build() {
    const S = {};
    S.player = makePlayer();

    S.cars = [
      { img: makeSedan('#c9d3e6', '#7c8aa8', '#ff9a3c').img, w: 760, kind: 'sedan' },
      { img: makeSedan('#3f8ec2', '#1a4468', '#eaf4ff').img, w: 760, kind: 'sedan' },
      { img: makeSUV().img, w: 820, kind: 'suv' },
      { img: makeBus().img, w: 1000, kind: 'bus' },
      { img: makeTruck().img, w: 1060, kind: 'truck' },
    ];

    S.lampL = { img: makeLamp(true).img, w: 180, h: 420 };
    S.lampR = { img: makeLamp(false).img, w: 180, h: 420 };

    S.gantries = {
      enter: makeGantry({ title: '도심 고가 진입', sub: '↑ 강남 · 여의도', titleSize: 28 }),
      tunnelFar: makeGantry({ title: '강변 터널 600m', sub: '→ 서행 주의', blue: true, titleSize: 28 }),
      junction: makeGantry({ title: '고가 분기점 500m', sub: '↑ 서울역 · 강남', titleSize: 26 }),
      finishFar: makeGantry({ title: '결승선 300m', sub: '→ FINISH', orange: true, titleSize: 28 }),
      checkpoint1: makeGantry({ title: 'CHECKPOINT 1', sub: '구간 통과 · 시간 연장', orange: true, titleSize: 30 }),
      checkpoint2: makeGantry({ title: 'CHECKPOINT 2', sub: '구간 통과 · 시간 연장', orange: true, titleSize: 30 }),
      finish: makeGantry({ checker: 'FINISH', h: 152 }),
      portal: makeGantry({ title: '강변 터널', sub: 'GANGBYEON TUNNEL', blue: true, posts: false, h: 140, bx: 24, bw: 432, bh: 88, titleSize: 30 }),
    };

    S.skyFar = makeSkyline({
      w: 900, h: 190, seed: 11, cols: ['#141d46', '#0a1230', '#2a3a72'],
      minW: 16, maxW: 44, minH: 34, maxH: 150, hPow: 1.5, gap: 2,
      cellW: 2.4, cellH: 3, gapX: 3.2, gapY: 3.4, cellPad: 3, litChance: 0.34,
      winCols: ['rgba(255,214,140,0.9)', 'rgba(150,210,255,0.85)', 'rgba(255,150,190,0.8)', 'rgba(210,235,255,0.9)'],
      dimUnlit: 'rgba(28,42,84,0.55)',
    });

    S.skyMid = makeSkyline({
      w: 900, h: 230, seed: 29, cols: ['#101a3e', '#070d24', '#34447e'],
      minW: 24, maxW: 62, minH: 48, maxH: 190, hPow: 1.35, gap: 3,
      cellW: 4, cellH: 5, gapX: 5, gapY: 5.5, cellPad: 5, litChance: 0.4,
      winCols: ['rgba(255,205,120,0.95)', 'rgba(130,205,255,0.9)', 'rgba(255,120,170,0.85)', 'rgba(235,245,255,0.95)'],
      dimUnlit: 'rgba(22,34,70,0.6)',
      signs: ['#ff4fa3', '#3ee6ff', '#ff9a3c', '#7dff9e', '#c68bff'],
    });

    S.skyNear = makeSkyline({
      w: 900, h: 260, seed: 53, cols: ['#0c1430', '#04081a', '#3c508e'],
      minW: 44, maxW: 108, minH: 70, maxH: 235, hPow: 1.15, gap: 4,
      cellW: 7, cellH: 10, gapX: 8, gapY: 9, cellPad: 7, litChance: 0.46,
      winCols: ['rgba(255,196,104,0.95)', 'rgba(140,220,255,0.9)', 'rgba(255,120,175,0.9)', 'rgba(238,246,255,0.95)'],
      dimUnlit: 'rgba(16,26,56,0.7)',
      signs: ['#ff4fa3', '#3ee6ff', '#ff9a3c', '#7dff9e', '#ffd35a'],
    });

    S.river = makeRiver();
    return S;
  }

  window.TurboSprites = { build };
})();
