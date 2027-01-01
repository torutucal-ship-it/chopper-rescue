/* 별빛 연대기 · 클래식 RPG — 픽셀 스프라이트 & 타일 아트 (Canvas 2D 전용, WebGL 미사용) */
(function (root) {
  'use strict';

  var OUT = '#17121f';
  var PAL = {
    o: OUT,
    s: '#f4c99a', S: '#d99a68',
    h: '#b97a2e', H: '#e8b24c',
    w: '#eef2f8', W: '#ffffff', a: '#c0c8d8', A: '#8892a8',
    g: '#f0c040', G: '#a67a1a', y: '#ffe066',
    r: '#d03a3a', R: '#8e2230',
    b: '#3a6fd8', B: '#7fb2ff', D: '#203f86',
    n: '#6b3d1e', N: '#3e2412',
    c: '#5ac8f0', C: '#2a78a8',
    u: '#7a3fd0', U: '#4a2490', x: '#2a1a50',
    p: '#f29bb8', P: '#c2557a',
    t: '#2f9a52', T: '#1d6b3a', l: '#7ac74f', L: '#356b26',
    k: '#6a6a7a', K: '#3a3a48', q: '#9a9aa8', Q: '#c8c8d4',
    z: '#ff8a2a', Z: '#c23c10', v: '#a8ffb0', m: '#c840a8',
    f: '#ffe9c0', e: '#17121f'
  };

  function hash(x, y, s) {
    var h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  }
  function px(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
  function rr(ctx, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    px(ctx, x + 1, y, w - 2, 1, color);
    px(ctx, x + 1, y + h - 1, w - 2, 1, color);
    px(ctx, x, y + 1, 1, h - 2, color);
    px(ctx, x + w - 1, y + 1, 1, h - 2, color);
    if (w > 2 && h > 2) px(ctx, x + 1, y + 1, w - 2, h - 2, color);
  }

  /* ================= 몬스터 픽셀 매트릭스 ================= */
  var SLIME_ROWS = [
    '................',
    '......oooo......',
    '.....oBBBBo.....',
    '....oBBbbbbBo...',
    '...oBBbbbbbbBo..',
    '...oBbbbbbbbBo..',
    '..oBBbbbbbbBBo..',
    '..oBbWbbbbWbBo..',
    '..oBbbbbbbbbbBo.',
    '..oBboobbbbooBo.',
    '..oBboobbbbooBo.',
    '..oBbbbbbbbbbBo.',
    '..obbbboobbbbDo.',
    '...obbbbbbbbDo..',
    '....oDDDDDDDo...',
    '.....oooooo.....'
  ];
  var RABBIT_ROWS = [
    '................',
    '...oo.....oo....',
    '..oWWo...oWWo...',
    '..oWpo...oWpo...',
    '..oWpo...oWpo...',
    '..oWWWooooWWWo..',
    '...oWWWyyWWWo...',
    '..oWWWWWWWWWWo..',
    '..oWWoWWWWoWWo..',
    '..oWWoWWWWoWWo..',
    '..oWWWWppWWWWo..',
    '...oWWWWWWWWo...',
    '....oWWWWWWo....',
    '....oWWWWWWo....',
    '...oWWo..oWWo...',
    '...oooo..oooo...'
  ];
  var BAT_ROWS = [
    '................',
    '................',
    'oo............oo',
    'oWWo...oo...oWWo',
    'oWWWo.oWWo.oWWWo',
    '.oWWWWWWWWWWWWo.',
    '..oWWWWWWWWWWo..',
    '..oWWWrWWrWWWo..',
    '..oWuuuuuuuuWo..',
    '...oWuuuuuuWo...',
    '....oWooooWo....',
    '.....ouuuuo.....',
    '......oooo......',
    '................',
    '................',
    '................'
  ];
  var GOBLIN_ROWS = [
    '................',
    '.....oooooo.....',
    '....otttttto....',
    '...otttttttto...',
    '...otrttttrto...',
    '...otttTTttto...',
    '....otttttto....',
    '..oNNttttttNNo..',
    '.oNnnttttttnnNo.',
    '.oNnnttttttnnNo.',
    '.oNnntggggttnNo.',
    '..oNNttttttNNo..',
    '...oNttttttNo...',
    '...oNtt..ttNo...',
    '..oNNNo..oNNNo..',
    '..oooo...oooo...'
  ];
  var GOLEM_ROWS = [
    '................',
    '.....oooooo.....',
    '....oqqqqqqo....',
    '...oqkkkkkkqo...',
    '...oqzqqqqzqo...',
    '...oqqqqqqqqo...',
    '....oqqkkqqo....',
    '..oqqqkkkkqqqo..',
    '.oqqkkqqqqkkqqo.',
    '.oqqkqqqqqqkqqo.',
    '.oqqkqqkkqqkqqo.',
    '..oqqkqqqqkqqo..',
    '...oqqkkkkqqo...',
    '...oqqo..oqqo...',
    '..oqqqo..oqqqo..',
    '..oooo....oooo..'
  ];
  var SKELETON_ROWS = [
    '................',
    '.....oooooo.....',
    '....oWWWWWWo....',
    '...oWWWWWWWWo...',
    '...oWooWWooWo...',
    '...oWWWWWWWWo...',
    '....oWWooWWo....',
    '..oaaWWWWWWaao..',
    '.oaaWWWWWWWWaao.',
    '.oaaWaaaaaaWaao.',
    '.oaaWaaWWaaWaao.',
    '..oaaWaaaaWaao..',
    '...oaaWWWWaao...',
    '...oaao..oaao...',
    '..oaao....oaao..',
    '..ooo......ooo..'
  ];
  var WRAITH_ROWS = [
    '................',
    '......oooo......',
    '....oouuuuoo....',
    '...ouuuuuuuuo...',
    '..ouucuuuuucuo..',
    '..ouucuuuuucuo..',
    '..ouuuuuuuuuuo..',
    '..ouuxuuuuuxuo..',
    '..ouuuuxxxuuuo..',
    '..ouuuuuuuuuuo..',
    '..ouuxuuuuuxuo..',
    '...ouuuuuuuuo...',
    '..ouuouuuuouuo..',
    '..ouo.ouuo.ouo..',
    '...o...oo...o...',
    '................'
  ];

  var CRAB_ROWS = [
    '................',
    '..o..........o..',
    '.oBo........oBo.',
    '.oBBo......oBBo.',
    '..oBBo....oBBo..',
    '...oBBBBBBBBo...',
    '..oBBBBBBBBBBo..',
    '.oBBWBBBBBBWBBo.',
    '.oBBoBBBBBBoBBo.',
    '.oBBBBBbbBBBBBo.',
    '..oBBBbbbbBBBo..',
    '..oBBBBBBBBBBo..',
    '.oBBo.oooo.oBBo.',
    '.oBBo......oBBo.',
    '..oo........oo..',
    '................'
  ];
  var JELLY_ROWS = [
    '................',
    '.....oooooo.....',
    '....oBBBBBBo....',
    '...oBBBBBBBBo...',
    '..oBBbBBBBbBBo..',
    '..oBBBBBBBBBBo..',
    '..oBcBBBBBBcBo..',
    '..oBBBBBBBBBBo..',
    '...oBBwBBwBBo...',
    '...oBBBBBBBBo...',
    '....oBBBBBBo....',
    '....oBoBoBBo....',
    '....o.o.o.o.o...',
    '................',
    '................',
    '................'
  ];
  var FOX_ROWS = [
    '................',
    '..o..........o..',
    '.oBo........oBo.',
    '.oBBo......oBBo.',
    '..oBBoooooBBBo..',
    '..oBBBBBBBBBBo..',
    '.oBBBbBBBBbBBBo.',
    '.oBBByBBBBByBBo.',
    '.oBBBBBWWBBBBBo.',
    '.oBBBBWWWWBBBBo.',
    '..oBBBWWWWBBBo..',
    '...oBBBBBBBBo...',
    '..oBBBo..oBBBo..',
    '..oBBo....oBBo..',
    '..oDDo....oDDo..',
    '..oooo....oooo..'
  ];
  var TREANT_ROWS = [
    '................',
    '.....oBBBBo.....',
    '....oBBBBBBo....',
    '...oBBcBBcBBo...',
    '...oBBBBBBBBo...',
    '...oBBBbbBBBo...',
    '....oBBBBBBo....',
    '..oNNBBBBBBNNo..',
    '.oNBBNBBBBBNNNo.',
    '.oNBNNBBBBBNNNo.',
    '.oNBBBBBBBBBNNo.',
    '..oNBBBBBBBBNo..',
    '...oNBBBBBBNo...',
    '...oNNo..oNNo...',
    '..oNNNo..oNNNo..',
    '..ooooo..ooooo..'
  ];

  var MONSTER_DEFS = {
    slime:    { rows: SLIME_ROWS, pal: {} },
    redslime: { rows: SLIME_ROWS, pal: { B: '#ff9a8a', b: '#d83a3a', D: '#8e2230', W: '#ffe066' },
                overlay: [[5, 7, 2, 1, OUT], [11, 7, 2, 1, OUT]] },
    slimebes: { rows: SLIME_ROWS, pal: { B: '#ffe066', b: '#e0a020', D: '#9a6a10', W: '#ffffff' },
                overlay: [[4, 0, 8, 1, '#f0c040'], [4, 1, 8, 1, '#a67a1a'], [4, 0, 1, 1, '#fff6b0'], [7, 0, 2, 1, '#fff6b0'], [11, 0, 1, 1, '#fff6b0']] },
    rabbit:   { rows: RABBIT_ROWS, pal: {} },
    bat:      { rows: BAT_ROWS, pal: { W: '#8a5fd8', u: '#5a34a8' } },
    goblin:   { rows: GOBLIN_ROWS, pal: {},
                overlay: [[13, 4, 1, 5, '#dfe6f2'], [12, 9, 3, 1, '#f0c040'], [13, 10, 1, 2, '#6b3d1e']] },
    golem:    { rows: GOLEM_ROWS, pal: {} },
    skeleton: { rows: SKELETON_ROWS, pal: { a: '#c8c8d4', W: '#f2f2f2' },
                overlay: [[13, 4, 1, 6, '#dfe6f2'], [12, 9, 3, 1, '#d03a3a'], [3, 8, 1, 5, '#d03a3a']] },
    wraith:   { rows: WRAITH_ROWS, pal: {} },

    /* ---- 2장 · 푸른항구 ---- */
    crab:        { rows: CRAB_ROWS, pal: {} },
    sandscorpion: { rows: CRAB_ROWS, pal: { B: '#e8b24c', b: '#c98a2a', D: '#8a5a12', W: '#fff6b0' } },
    tideslime:   { rows: SLIME_ROWS, pal: { B: '#7fe0ff', b: '#2a9fd8', D: '#1a5a98', W: '#ffffff' } },
    beachbandit: { rows: GOBLIN_ROWS, pal: { t: '#d8a86a', T: '#a87a48', N: '#2a3f86', n: '#1a2a5a' },
                   overlay: [[4, 2, 8, 1, '#d03a3a'], [13, 4, 1, 5, '#dfe6f2']] },
    jellyfish:   { rows: JELLY_ROWS, pal: { B: '#7fe8f0', b: '#3ab8d8', c: '#ffe066', w: '#ffffff' } },
    coralgolem:  { rows: GOLEM_ROWS, pal: { q: '#f29bb8', k: '#c2557a', z: '#6ff0e0' } },
    sharkman:    { rows: GOBLIN_ROWS, pal: { t: '#7fb2ff', T: '#3a6fd8', N: '#203f86', n: '#122a5a' },
                   overlay: [[4, 9, 8, 1, '#ffffff'], [13, 4, 1, 5, '#dfe6f2']] },
    angler:      { rows: BAT_ROWS, pal: { W: '#5a7a9a', u: '#2a3a5a' },
                   overlay: [[7, 1, 2, 2, '#ffe066'], [6, 2, 1, 1, '#ffb04a']] },

    /* ---- 3장 · 단풍 고갯마을 ---- */
    leafslime:   { rows: SLIME_ROWS, pal: { B: '#ffb04a', b: '#e0702a', D: '#9a3a12', W: '#ffe066' } },
    redfox:      { rows: FOX_ROWS, pal: { B: '#e0702a', b: '#b84a18', D: '#6a2a0a', W: '#ffe9c0', y: '#ffe066' } },
    treant:      { rows: TREANT_ROWS, pal: { B: '#d86a2a', b: '#a83a1a', c: '#ffe066', N: '#5a3a1a' } },
    bandit:      { rows: GOBLIN_ROWS, pal: { t: '#8a6a3a', T: '#5a3a1a', N: '#3a2a1a', n: '#241a10' },
                   overlay: [[4, 2, 8, 1, '#4a2a1a'], [13, 4, 1, 3, '#dfe6f2']] },
    mummy:       { rows: SKELETON_ROWS, pal: { a: '#e8d8a8', W: '#c8b078' },
                   overlay: [[4, 4, 3, 1, '#8a6a3a'], [9, 4, 3, 1, '#8a6a3a'], [5, 8, 6, 1, '#8a6a3a']] },
    runegolem:   { rows: GOLEM_ROWS, pal: { q: '#c8b078', k: '#8a6a3a', z: '#ffe066' } },
    ruinknight:  { rows: SKELETON_ROWS, pal: { a: '#c8a85a', W: '#e8d8a0' },
                   overlay: [[13, 4, 1, 6, '#f0c040'], [12, 9, 3, 1, '#ffe066'], [3, 8, 1, 5, '#a67a1a']] },
    sandwraith:  { rows: WRAITH_ROWS, pal: { u: '#e8c060', U: '#a67a1a', c: '#ffe066', x: '#8a5a12' } },

    /* ---- 4장 · 설원 온천마을 ---- */
    snowslime:     { rows: SLIME_ROWS, pal: { B: '#ffffff', b: '#bfe8ff', D: '#6aa8d8', W: '#5a9aff' } },
    icewolf:       { rows: FOX_ROWS, pal: { B: '#eef6ff', b: '#bfe0ff', D: '#6a9ad0', W: '#ffffff', y: '#5ac8f0' } },
    snowyeti:      { rows: GOLEM_ROWS, pal: { q: '#eef6ff', k: '#a8c8e8', z: '#5ac8f0' } },
    frostimp:      { rows: GOBLIN_ROWS, pal: { t: '#a8e8ff', T: '#4aa8e0', N: '#2a5a9a', n: '#1a3a6a' },
                     overlay: [[13, 4, 1, 5, '#e8f8ff']] },
    iceskeleton:   { rows: SKELETON_ROWS, pal: { a: '#a8d8f0', W: '#e8f8ff' },
                     overlay: [[13, 4, 1, 6, '#ffffff'], [12, 9, 3, 1, '#5ac8f0'], [3, 8, 1, 5, '#5ac8f0']] },
    frostwraith:   { rows: WRAITH_ROWS, pal: { u: '#7fc8ff', U: '#3a78c8', c: '#c8f4ff', x: '#2a5a9a' } },
    glaciergolem:  { rows: GOLEM_ROWS, pal: { q: '#a8d8f0', k: '#5a8ab8', z: '#ffffff' } },
    icemage:       { rows: GOBLIN_ROWS, pal: { t: '#c8e8ff', T: '#6aa8d8', N: '#3a5a8a', n: '#2a3a5a' },
                     overlay: [[4, 1, 8, 1, '#e8f8ff'], [6, 0, 4, 1, '#ffffff'], [13, 4, 1, 6, '#e8f8ff']] },

    /* ---- 5장 · 성광의 요새 ---- */
    magmaslime:  { rows: SLIME_ROWS, pal: { B: '#ff7a3a', b: '#c82a1a', D: '#6a0a0a', W: '#ffe066' } },
    fireimp:     { rows: GOBLIN_ROWS, pal: { t: '#ff6a3a', T: '#c82a1a', N: '#5a1414', n: '#3a0a0a' },
                   overlay: [[13, 4, 1, 5, '#ffe066']] },
    magmagolem:  { rows: GOLEM_ROWS, pal: { q: '#5a3a3a', k: '#2a1a1a', z: '#ff8a2a' } },
    flamehound:  { rows: FOX_ROWS, pal: { B: '#ff8a2a', b: '#c8401a', D: '#6a1a0a', W: '#ffe066', y: '#fff6b0' } },
    demonknight: { rows: SKELETON_ROWS, pal: { a: '#7a4a9a', W: '#c8b0e0' },
                   overlay: [[13, 4, 1, 6, '#ff4a5a'], [12, 9, 3, 1, '#ffe066'], [3, 8, 1, 5, '#2a1a3a'], [4, 4, 2, 1, '#ff4a5a'], [10, 4, 2, 1, '#ff4a5a']] },
    abysswraith: { rows: WRAITH_ROWS, pal: { u: '#7a2a4a', U: '#3a0a1a', c: '#ff4a5a', x: '#ff8a2a' } },
    hellgolem:   { rows: GOLEM_ROWS, pal: { q: '#6a2a2a', k: '#2a0a0a', z: '#ffdd44' } },
    darkmage:    { rows: GOBLIN_ROWS, pal: { t: '#4a2a6a', T: '#2a1240', N: '#1a0a2a', n: '#0e0518' },
                   overlay: [[4, 1, 8, 2, '#2a1240'], [5, 0, 6, 1, '#4a2a6a'], [13, 4, 1, 6, '#c840a8']] },

    /* ---- 6장 · 황금 사막마을 ---- */
    cactoid:       { rows: TREANT_ROWS, pal: { B: '#2f9a52', b: '#1d6b3a', c: '#ffe066', N: '#3a5a1a' },
                     overlay: [[2, 5, 1, 4, '#e8f0a0'], [17, 4, 1, 5, '#e8f0a0'], [7, 0, 1, 2, '#ff9ab0'], [12, 0, 1, 2, '#ff9ab0']] },
    dustwraith:    { rows: WRAITH_ROWS, pal: { u: '#e8c878', U: '#a67a2a', c: '#fff2b0', x: '#8a5a12' } },
    duneserpent:   { rows: FOX_ROWS, pal: { B: '#e8c060', b: '#c08a2a', D: '#7a4a12', W: '#fff6b0', y: '#ff4a4a' } },
    tombguard:     { rows: SKELETON_ROWS, pal: { a: '#d8b86a', W: '#f4e4b0' },
                     overlay: [[13, 4, 1, 6, '#ffe066'], [12, 9, 3, 1, '#2a8ad8'], [3, 8, 1, 5, '#a67a1a'], [4, 4, 2, 1, '#ffe066'], [10, 4, 2, 1, '#ffe066']] },
    sandmummy:     { rows: SKELETON_ROWS, pal: { a: '#e8d8a8', W: '#c8b078' },
                     overlay: [[4, 4, 3, 1, '#8a6a3a'], [9, 4, 3, 1, '#8a6a3a'], [5, 8, 6, 1, '#8a6a3a'], [12, 2, 2, 1, '#ffe066']] },
    scarabknight:  { rows: GOBLIN_ROWS, pal: { t: '#2a8a6a', T: '#145a48', N: '#0e3a30', n: '#082018' },
                     overlay: [[3, 2, 4, 1, '#ffe066'], [9, 2, 4, 1, '#ffe066'], [13, 4, 1, 6, '#ffe066'], [4, 9, 8, 1, '#ffd24a']] },

    /* ---- 7장 · 하늘섬 구름마을 ---- */
    cloudbird:     { rows: BAT_ROWS, pal: { W: '#ffffff', u: '#a8d8ff' },
                     overlay: [[8, 10, 4, 2, '#ffb04a'], [9, 12, 2, 1, '#e08a2a']] },
    windimp:       { rows: GOBLIN_ROWS, pal: { t: '#a8e8d8', T: '#4ab8a0', N: '#2a6a78', n: '#1a4a5a' },
                     overlay: [[13, 4, 1, 5, '#ffffff'], [5, 0, 4, 1, '#ffffff'], [8, 1, 1, 1, '#ffffff']] },
    skylion:       { rows: FOX_ROWS, pal: { B: '#ffe066', b: '#e0b040', D: '#8a6a1a', W: '#ffffff', y: '#7fe0ff' } },
    stormknight:   { rows: SKELETON_ROWS, pal: { a: '#7fb2ff', W: '#e8f4ff' },
                     overlay: [[13, 4, 1, 6, '#ffe066'], [12, 9, 3, 1, '#ffe066'], [3, 8, 1, 5, '#3a6fd8'], [4, 4, 2, 1, '#ffe066'], [10, 4, 2, 1, '#ffe066']] },
    aerowraith:    { rows: WRAITH_ROWS, pal: { u: '#bfe8ff', U: '#5a9fd8', c: '#ffffff', x: '#3a78b8' } },
    thundermage:   { rows: GOBLIN_ROWS, pal: { t: '#c8d8ff', T: '#6a8ad8', N: '#2a3a8a', n: '#1a2a5a' },
                     overlay: [[4, 1, 8, 2, '#2a3a8a'], [5, 0, 6, 1, '#6a8ad8'], [13, 4, 1, 6, '#ffe066']] },

    /* ---- 8장 · 붉은 용암마을 ---- */
    lavahound:     { rows: FOX_ROWS, pal: { B: '#ff8a2a', b: '#c8401a', D: '#6a1a0a', W: '#ffe066', y: '#fff6b0' } },
    slaggiant:     { rows: GOLEM_ROWS, pal: { q: '#6a5a5a', k: '#2a2020', z: '#ff6a1a' } },
    emberbat:      { rows: BAT_ROWS, pal: { W: '#ff9a5a', u: '#c8401a' },
                     overlay: [[7, 4, 2, 1, '#ffe066'], [11, 4, 2, 1, '#ffe066']] },
    obsidianknight: { rows: SKELETON_ROWS, pal: { a: '#3a2a4a', W: '#7a6a9a' },
                     overlay: [[13, 4, 1, 6, '#ff4a5a'], [12, 9, 3, 1, '#ff8a2a'], [3, 8, 1, 5, '#1a1024'], [4, 4, 2, 1, '#ff4a5a'], [10, 4, 2, 1, '#ff4a5a']] },
    magmafiend:    { rows: GOBLIN_ROWS, pal: { t: '#e04a1a', T: '#8a1a0a', N: '#4a0a0a', n: '#2a0505' },
                     overlay: [[13, 4, 1, 6, '#ffe066'], [5, 0, 2, 2, '#ffe066'], [9, 0, 2, 2, '#ffe066']] },
    ashwraith:     { rows: WRAITH_ROWS, pal: { u: '#8a7a7a', U: '#4a3a3a', c: '#ff6a1a', x: '#ffb04a' } },

    /* ---- 9장 · 고대 유적마을 ---- */
    crystalfox:    { rows: FOX_ROWS, pal: { B: '#bff4ff', b: '#6ad0e8', D: '#3a8ab8', W: '#ffffff', y: '#c8a0ff' } },
    prismwraith:   { rows: WRAITH_ROWS, pal: { u: '#d8b8ff', U: '#8a5ad8', c: '#7fe8ff', x: '#ff9ae0' } },
    starturtle:    { rows: GOLEM_ROWS, pal: { q: '#3a6a8a', k: '#1a3a5a', z: '#ffe066' } },
    timeknight:    { rows: SKELETON_ROWS, pal: { a: '#c8b0e0', W: '#f4eaff' },
                     overlay: [[13, 4, 1, 6, '#ffe066'], [12, 9, 3, 1, '#7fe8ff'], [3, 8, 1, 5, '#6a4aa8'], [4, 4, 2, 1, '#ffd24a'], [10, 4, 2, 1, '#ffd24a']] },
    chronomage:    { rows: GOBLIN_ROWS, pal: { t: '#8a7ae8', T: '#4a3aa8', N: '#2a1a6a', n: '#1a0e4a' },
                     overlay: [[4, 1, 8, 2, '#2a1a6a'], [5, 0, 6, 1, '#8a7ae8'], [13, 4, 1, 6, '#ffe066']] },
    voidsentinel:  { rows: GOLEM_ROWS, pal: { q: '#4a4a7a', k: '#1a1a3a', z: '#c840ff' } },

    /* ---- 10장 · 별의 끝 성소 ---- */
    abyssbeast:    { rows: FOX_ROWS, pal: { B: '#5a3aa8', b: '#2a1a6a', D: '#120a3a', W: '#ff5a9a', y: '#c8a0ff' } },
    starweaver:    { rows: WRAITH_ROWS, pal: { u: '#3a2a7a', U: '#1a0e4a', c: '#ffe066', x: '#ffffff' } },
    darkseraph:    { rows: GOBLIN_ROWS, pal: { t: '#2a1a3a', T: '#140a20', N: '#0a0510', n: '#050208' },
                     overlay: [[4, 1, 8, 2, '#4a2a6a'], [6, 0, 4, 1, '#ffe066'], [13, 4, 1, 6, '#ff5a9a']] },
    voidknight:    { rows: SKELETON_ROWS, pal: { a: '#4a2a7a', W: '#b8a0e0' },
                     overlay: [[13, 4, 1, 6, '#ff5a9a'], [12, 9, 3, 1, '#c8a0ff'], [3, 8, 1, 5, '#1a0e3a'], [4, 4, 2, 1, '#ff5a9a'], [10, 4, 2, 1, '#ff5a9a']] },
    astralwraith:  { rows: WRAITH_ROWS, pal: { u: '#4a2a8a', U: '#1a0e4a', c: '#7fe8ff', x: '#ff9ae0' } },
    eclipsegolem:  { rows: GOLEM_ROWS, pal: { q: '#2a2a3a', k: '#0a0a12', z: '#ffb04a' } }
  };

  function buildMonster(def) {
    var rows = def.rows, h = rows.length, w = rows[0].length;
    var pal = Object.assign({}, PAL, def.pal || {});
    var c = mk(w, h), ctx = c.getContext('2d');
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var ch = rows[y][x];
      if (ch === '.') continue;
      px(ctx, x, y, 1, 1, pal[ch] || OUT);
    }
    if (def.overlay) for (var i = 0; i < def.overlay.length; i++) {
      var o = def.overlay[i];
      px(ctx, o[0], o[1], o[2], o[3], o[4]);
    }
    var sil = mk(w, h), sctx = sil.getContext('2d');
    sctx.drawImage(c, 0, 0);
    sctx.globalCompositeOperation = 'source-atop';
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, w, h);
    return { c: c, w: w, h: h, white: sil };
  }

  function buildDragonSprite() {
    var c = mk(20, 20), x = c.getContext('2d');
    function sym(fn) { fn(1); }
    // wings (left then mirrored right)
    for (var s = -1; s <= 1; s += 2) {
      function X(px_) { return s === 1 ? px_ : 19 - px_; }
      px(x, Math.min(X(0), X(5)), 5, 6, 1, '#8e2018'); // placeholder replaced below
    }
    // simpler explicit drawing
    x.clearRect(0, 0, 20, 20);
    // wings dark red membranes
    var wingL = [[2, 4], [1, 5], [0, 6], [0, 7], [0, 8], [1, 9], [2, 10]];
    for (var i = 0; i < wingL.length; i++) {
      var y = wingL[i][1], xl = wingL[i][0], xr = 19 - xl;
      px(x, xl, y, 6 - xl + (xl > 1 ? 1 : 0), 1, '#8e2018');
      px(x, xr - (6 - xl + (xl > 1 ? 1 : 0)) + 1, y, 6 - xl + (xl > 1 ? 1 : 0), 1, '#8e2018');
    }
    // wing edges
    for (var i2 = 0; i2 < wingL.length; i2++) {
      px(x, wingL[i2][0], wingL[i2][1], 1, 1, '#ff8a2a');
      px(x, 19 - wingL[i2][0], wingL[i2][1], 1, 1, '#ff8a2a');
    }
    // tail
    px(x, 15, 16, 4, 2, '#d83a2a'); px(x, 18, 15, 1, 2, '#ff8a2a');
    // body
    var body = [];
    function rowBody(y, x0, x1, col) { px(x, x0, y, x1 - x0 + 1, 1, col); }
    rowBody(10, 6, 13, '#d83a2a');
    rowBody(11, 5, 14, '#d83a2a');
    rowBody(12, 4, 15, '#d83a2a');
    rowBody(13, 4, 15, '#d83a2a');
    rowBody(14, 5, 14, '#d83a2a');
    rowBody(15, 5, 14, '#d83a2a');
    rowBody(16, 6, 13, '#d83a2a');
    rowBody(17, 6, 13, '#c0301f');
    // belly
    rowBody(12, 8, 11, '#ffe9c0'); rowBody(13, 8, 11, '#ffe9c0'); rowBody(14, 8, 11, '#ffe9c0');
    rowBody(15, 8, 11, '#ffe9c0'); rowBody(16, 8, 11, '#ffe9c0'); rowBody(17, 8, 11, '#ffe9c0');
    // body outline
    px(x, 6, 9, 8, 1, OUT);
    px(x, 5, 10, 1, 1, OUT); px(x, 14, 10, 1, 1, OUT);
    px(x, 4, 11, 1, 1, OUT); px(x, 15, 11, 1, 1, OUT);
    px(x, 3, 12, 1, 3, OUT); px(x, 16, 12, 1, 3, OUT);
    px(x, 4, 15, 1, 1, OUT); px(x, 15, 15, 1, 1, OUT);
    px(x, 5, 16, 1, 1, OUT); px(x, 14, 16, 1, 1, OUT);
    px(x, 6, 18, 8, 1, OUT);
    // legs & claws
    px(x, 5, 17, 3, 2, '#c0301f'); px(x, 12, 17, 3, 2, '#c0301f');
    px(x, 4, 19, 1, 1, '#ffe9c0'); px(x, 6, 19, 1, 1, '#ffe9c0'); px(x, 7, 19, 1, 1, '#ffe9c0');
    px(x, 12, 19, 1, 1, '#ffe9c0'); px(x, 13, 19, 1, 1, '#ffe9c0'); px(x, 15, 19, 1, 1, '#ffe9c0');
    // head
    rr(x, 6, 4, 8, 6, '#d83a2a');
    px(x, 5, 4, 10, 1, OUT); px(x, 5, 9, 10, 1, OUT);
    px(x, 6, 3, 8, 1, OUT);
    // snout & nostrils
    px(x, 7, 8, 6, 2, '#e85a3a');
    px(x, 8, 9, 1, 1, OUT); px(x, 11, 9, 1, 1, OUT);
    // eyes
    px(x, 7, 6, 2, 2, '#ffe066'); px(x, 11, 6, 2, 2, '#ffe066');
    px(x, 8, 6, 1, 2, OUT); px(x, 11, 6, 1, 2, OUT);
    // brows
    px(x, 6, 5, 3, 1, '#8e2018'); px(x, 11, 5, 3, 1, '#8e2018');
    // horns
    px(x, 5, 1, 2, 3, '#ffe9c0'); px(x, 4, 2, 1, 1, '#ffe9c0');
    px(x, 13, 1, 2, 3, '#ffe9c0'); px(x, 15, 2, 1, 1, '#ffe9c0');
    px(x, 5, 0, 1, 1, '#ffffff'); px(x, 14, 0, 1, 1, '#ffffff');
    // teeth
    px(x, 8, 10, 1, 1, '#ffffff'); px(x, 11, 10, 1, 1, '#ffffff');
    // outline for head sides
    px(x, 5, 4, 1, 6, OUT); px(x, 14, 4, 1, 6, OUT);
    // embers
    px(x, 1, 3, 1, 1, '#ff8a2a'); px(x, 18, 2, 1, 1, '#ffe066'); px(x, 17, 12, 1, 1, '#ff8a2a');

    var sil = mk(20, 20), sctx = sil.getContext('2d');
    sctx.drawImage(c, 0, 0);
    sctx.globalCompositeOperation = 'source-atop';
    sctx.fillStyle = '#ffffff'; sctx.fillRect(0, 0, 20, 20);
    return { c: c, w: 20, h: 20, white: sil };
  }

  function buildBerzerkSprite() {
    var x_c = mk(20, 20), x = x_c.getContext('2d');
    // dark aura
    var aura = [[2, 5], [17, 6], [1, 10], [18, 11], [3, 15], [16, 16], [0, 13], [19, 8]];
    for (var i = 0; i < aura.length; i++) px(x, aura[i][0], aura[i][1], 1, 1, '#7a3fd0');
    // cape
    rr(x, 3, 8, 14, 11, '#5a1428');
    px(x, 3, 8, 14, 1, '#8e2230');
    px(x, 2, 10, 1, 7, '#3e0d1c'); px(x, 17, 10, 1, 7, '#3e0d1c');
    // armor body
    rr(x, 6, 8, 8, 10, '#4a2490');
    px(x, 7, 9, 6, 1, '#7a3fd0');
    px(x, 9, 9, 2, 8, '#f0c040'); // gold trim
    px(x, 7, 12, 6, 1, '#f0c040');
    px(x, 7, 17, 6, 1, '#2a1a50');
    // pauldrons with spikes
    px(x, 3, 8, 3, 3, '#4a2490'); px(x, 14, 8, 3, 3, '#4a2490');
    px(x, 2, 7, 1, 2, '#f0c040'); px(x, 17, 7, 1, 2, '#f0c040');
    px(x, 3, 7, 3, 1, '#7a3fd0'); px(x, 14, 7, 3, 1, '#7a3fd0');
    // arms
    px(x, 4, 11, 2, 5, '#4a2490'); px(x, 14, 11, 2, 5, '#4a2490');
    px(x, 4, 16, 2, 1, '#17121f'); px(x, 14, 16, 2, 1, '#17121f');
    // legs
    px(x, 7, 18, 2, 1, '#17121f'); px(x, 11, 18, 2, 1, '#17121f');
    // head / crown of horns
    rr(x, 6, 3, 8, 6, '#2a1a50');
    px(x, 5, 4, 1, 5, OUT); px(x, 14, 4, 1, 5, OUT);
    px(x, 6, 2, 8, 1, OUT);
    // helm
    px(x, 7, 3, 6, 2, '#4a2490');
    px(x, 8, 3, 4, 1, '#7a3fd0');
    // horns
    px(x, 4, 1, 1, 3, '#f0c040'); px(x, 3, 0, 2, 2, '#ffe066');
    px(x, 15, 1, 1, 3, '#f0c040'); px(x, 15, 0, 2, 2, '#ffe066');
    px(x, 5, 2, 1, 2, '#a67a1a'); px(x, 14, 2, 1, 2, '#a67a1a');
    // face shadow + eyes
    px(x, 7, 5, 6, 3, '#17121f');
    px(x, 7, 6, 2, 1, '#ff4a3a'); px(x, 11, 6, 2, 1, '#ff4a3a');
    px(x, 8, 7, 4, 1, '#c23c10');
    // chest emblem
    px(x, 9, 10, 2, 2, '#ff4a3a');
    // glowing aura above shoulders
    px(x, 2, 4, 1, 1, '#c840a8'); px(x, 17, 3, 1, 1, '#c840a8');

    var sil = mk(20, 20), sctx = sil.getContext('2d');
    sctx.drawImage(x_c, 0, 0);
    sctx.globalCompositeOperation = 'source-atop';
    sctx.fillStyle = '#ffffff'; sctx.fillRect(0, 0, 20, 20);
    return { c: x_c, w: 20, h: 20, white: sil };
  }

  function makeWhiteSil(c, w, h) {
    var sil = mk(w, h), sctx = sil.getContext('2d');
    sctx.drawImage(c, 0, 0);
    sctx.globalCompositeOperation = 'source-atop';
    sctx.fillStyle = '#ffffff'; sctx.fillRect(0, 0, w, h);
    return sil;
  }

  /* ---- 2장 보스 · 심해 크라켄 (20x20) ---- */
  function buildKrakenSprite() {
    var c = mk(20, 20), x = c.getContext('2d');
    var OUTK = '#120a24';
    function R(px_, py_, w, h, col) { px(x, px_, py_, w, h, col); }
    function tentacle(pts, w) {
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        px(x, p[0], p[1], w || 2, 2, '#5a2f9a');
        px(x, p[0], p[1], 1, 1, '#8a5fd8');
        if (i % 2 === 0) px(x, p[0] + (w > 2 ? 2 : 1), p[1] + 1, 1, 1, '#ff9ab8');
      }
    }
    // back aura (bubbles)
    R(1, 2, 1, 1, '#4aa8d8'); R(18, 4, 1, 1, '#7fe0ff'); R(2, 12, 1, 1, '#4aa8d8'); R(17, 14, 1, 1, '#7fe0ff');
    // tentacles first (behind)
    tentacle([[3, 11], [2, 12], [2, 13], [1, 14], [1, 15], [2, 16], [3, 17], [4, 18], [5, 18]], 2);
    tentacle([[15, 11], [16, 12], [17, 13], [17, 14], [18, 15], [18, 16], [17, 17], [16, 18], [15, 18]], 2);
    tentacle([[6, 12], [6, 13], [5, 14], [5, 15], [4, 16], [5, 17], [6, 18], [7, 18]], 2);
    tentacle([[13, 12], [13, 13], [14, 14], [14, 15], [15, 16], [14, 17], [13, 18], [12, 18]], 2);
    tentacle([[9, 12], [9, 13], [10, 14], [10, 15], [9, 16], [9, 17], [10, 18], [11, 18]], 3);
    // mantle / head
    R(5, 4, 10, 1, OUTK); R(4, 5, 12, 1, OUTK); R(4, 6, 12, 1, OUTK); R(4, 7, 12, 1, OUTK); R(4, 8, 12, 1, OUTK); R(5, 9, 10, 1, OUTK); R(6, 10, 8, 1, OUTK); R(7, 11, 6, 1, OUTK);
    R(5, 5, 10, 1, '#7a4fd0'); R(5, 6, 10, 3, '#5a2f9a'); R(5, 9, 10, 1, '#3a1f6a'); R(6, 10, 8, 1, '#3a1f6a'); R(7, 11, 6, 1, '#3a1f6a');
    // highlight
    R(6, 5, 4, 1, '#b090f0'); R(6, 6, 2, 1, '#9a6fe0'); R(7, 8, 2, 1, '#8a5fd8');
    // big yellow eyes
    R(6, 6, 3, 3, OUTK); R(11, 6, 3, 3, OUTK);
    R(7, 7, 2, 2, '#ffe066'); R(11, 7, 2, 2, '#ffe066');
    R(8, 7, 1, 2, OUTK); R(11, 7, 1, 2, OUTK);
    // beak
    R(9, 9, 2, 2, '#ffe9c0'); R(9, 10, 2, 1, '#c8a878');
    // suckers glint
    R(2, 14, 1, 1, '#ff9ab8'); R(17, 15, 1, 1, '#ff9ab8'); R(10, 14, 1, 1, '#ff9ab8');
    return { c: c, w: 20, h: 20, white: makeWhiteSil(c, 20, 20) };
  }

  /* ---- 3장 보스 · 고대 골렘 왕 (20x20) ---- */
  function buildGolemKingSprite() {
    var c = mk(20, 20), x = c.getContext('2d');
    var OUTG = '#1a1410';
    function R(px_, py_, w, h, col) { px(x, px_, py_, w, h, col); }
    // shoulders / arms
    R(1, 7, 5, 7, OUTG); R(14, 7, 5, 7, OUTG);
    R(2, 8, 3, 5, '#7a6a5a'); R(15, 8, 3, 5, '#7a6a5a');
    R(2, 8, 3, 1, '#a89a8a'); R(15, 8, 3, 1, '#a89a8a');
    R(2, 12, 3, 1, '#5a4a3a'); R(15, 12, 3, 1, '#5a4a3a');
    // fists
    R(1, 13, 5, 3, OUTG); R(14, 13, 5, 3, OUTG);
    R(2, 14, 3, 2, '#8a7a6a'); R(15, 14, 3, 2, '#8a7a6a');
    // legs
    R(5, 16, 4, 3, OUTG); R(11, 16, 4, 3, OUTG);
    R(6, 16, 2, 2, '#6a5a4a'); R(12, 16, 2, 2, '#6a5a4a');
    // body
    R(5, 8, 10, 8, OUTG);
    R(6, 9, 8, 6, '#7a6a5a');
    R(6, 9, 8, 1, '#a89a8a'); R(6, 14, 8, 1, '#5a4a3a');
    // moss / ancient carvings
    R(7, 10, 1, 2, '#6a8a3a'); R(12, 12, 1, 2, '#6a8a3a');
    // glowing rune core
    R(9, 10, 2, 3, '#ff8a2a'); R(9, 11, 2, 1, '#ffe066');
    // head
    R(6, 3, 8, 6, OUTG);
    R(7, 4, 6, 4, '#8a7a6a'); R(7, 4, 6, 1, '#b8aa9a');
    // eyes
    R(8, 5, 2, 2, '#ff4a2a'); R(11, 5, 2, 2, '#ff4a2a'); R(8, 5, 1, 1, '#ffe066'); R(11, 5, 1, 1, '#ffe066');
    // golden crown
    R(5, 2, 10, 1, '#f0c040'); R(5, 1, 1, 1, '#ffe066'); R(9, 0, 2, 2, '#ffe066'); R(14, 1, 1, 1, '#ffe066'); R(7, 1, 1, 1, '#f0c040'); R(12, 1, 1, 1, '#f0c040');
    R(6, 3, 8, 1, '#a67a1a');
    // cracks glow
    R(3, 9, 1, 1, '#ff8a2a'); R(16, 10, 1, 1, '#ff8a2a');
    return { c: c, w: 20, h: 20, white: makeWhiteSil(c, 20, 20) };
  }

  /* ---- 4장 보스 · 서리 와이번 (20x20) ---- */
  function buildWyvernSprite() {
    var c = mk(20, 20), x = c.getContext('2d');
    var OUTC = '#0e2238';
    function R(px_, py_, w, h, col) { px(x, px_, py_, w, h, col); }
    // ice wings (left/right)
    R(0, 4, 6, 3, '#5aa8d8'); R(0, 7, 5, 3, '#7ac8f0'); R(1, 10, 4, 2, '#5aa8d8');
    R(14, 4, 6, 3, '#5aa8d8'); R(15, 7, 5, 3, '#7ac8f0'); R(15, 10, 4, 2, '#5aa8d8');
    R(0, 4, 1, 1, '#d8f4ff'); R(5, 4, 1, 1, '#d8f4ff'); R(19, 4, 1, 1, '#d8f4ff'); R(14, 4, 1, 1, '#d8f4ff');
    R(1, 12, 1, 1, '#b8e8ff'); R(18, 12, 1, 1, '#b8e8ff');
    // tail
    R(15, 15, 4, 2, '#7ab8e0'); R(18, 14, 1, 2, '#b8e8ff');
    // body
    R(6, 9, 8, 2, OUTC); R(5, 11, 10, 1, OUTC); R(4, 12, 12, 2, OUTC); R(5, 14, 10, 2, OUTC); R(6, 16, 8, 2, OUTC);
    R(6, 10, 8, 1, '#d8f0ff'); R(5, 12, 10, 2, '#a8d8f0'); R(5, 14, 10, 2, '#d8f0ff'); R(6, 16, 8, 1, '#7ab8e0');
    // belly scales
    R(8, 12, 4, 4, '#f4fbff'); R(9, 13, 2, 1, '#b8e0f0'); R(9, 15, 2, 1, '#b8e0f0');
    // legs
    R(4, 17, 3, 2, '#7ab8e0'); R(13, 17, 3, 2, '#7ab8e0');
    R(3, 19, 1, 1, '#e8f8ff'); R(6, 19, 1, 1, '#e8f8ff'); R(13, 19, 1, 1, '#e8f8ff'); R(16, 19, 1, 1, '#e8f8ff');
    // crystal back spikes
    R(9, 8, 2, 3, '#b8e8ff'); R(7, 9, 1, 2, '#7fe0ff'); R(12, 9, 1, 2, '#7fe0ff');
    // head
    R(6, 3, 8, 6, OUTC); R(7, 4, 6, 4, '#d8f0ff'); R(7, 4, 6, 1, '#ffffff');
    // snout
    R(7, 7, 6, 2, '#a8d8f0'); R(8, 8, 1, 1, OUTC); R(11, 8, 1, 1, OUTC);
    // eyes
    R(7, 5, 2, 2, '#2a8ad8'); R(11, 5, 2, 2, '#2a8ad8'); R(8, 5, 1, 1, '#e8ffff'); R(11, 5, 1, 1, '#e8ffff');
    // horns (ice crystals)
    R(5, 1, 2, 3, '#b8e8ff'); R(4, 2, 1, 1, '#e8f8ff'); R(13, 1, 2, 3, '#b8e8ff'); R(15, 2, 1, 1, '#e8f8ff');
    // frost breath pixels
    R(1, 3, 1, 1, '#e8f8ff'); R(18, 2, 1, 1, '#b8e8ff'); R(17, 12, 1, 1, '#e8f8ff');
    return { c: c, w: 20, h: 20, white: makeWhiteSil(c, 20, 20) };
  }

  /* ================= 6~10장 중간보스 · 장 보스 (20x20 커스텀 픽셀 아트) ================= */
  function bossArt(drawFn) {
    var c = mk(20, 20), x = c.getContext('2d');
    var P = function (a, b, w, h, col) { px(x, a, b, w, h, col); };
    var M = function (a, b, w, h, col) { px(x, a, b, w, h, col); px(x, 20 - a - w, b, w, h, col); };
    drawFn(x, P, M);
    return { c: c, w: 20, h: 20, white: makeWhiteSil(c, 20, 20) };
  }
  // 사막 전갈 대왕 (중간보스 · 6장)
  function buildScorpionKingSprite() {
    return bossArt(function (x, P, M) {
      P(5, 8, 10, 7, '#e0a030'); P(6, 7, 8, 2, '#ffd060'); P(7, 11, 6, 3, '#a86a18');
      M(1, 7, 4, 3, '#e0a030'); M(0, 8, 2, 2, '#ffd060'); M(1, 5, 2, 2, '#c88a20');
      M(5, 9, 1, 1, OUT); M(4, 12, 1, 2, OUT);
      M(3, 14, 3, 2, '#8a5a12'); M(6, 15, 2, 2, '#8a5a12');
      P(9, 4, 2, 4, '#e0a030'); P(8, 2, 4, 2, '#c88a20'); P(9, 1, 2, 2, '#ff4a3a'); P(9, 0, 2, 1, '#ffe066');
      P(7, 9, 2, 2, '#ff4a3a'); P(11, 9, 2, 2, '#ff4a3a'); P(7, 9, 1, 1, '#ffffff'); P(11, 9, 1, 1, '#ffffff');
      P(5, 8, 10, 1, OUT); P(6, 15, 8, 1, OUT);
    });
  }
  // 모레 폭풍의 스핑크스 (장 보스 · 6장)
  function buildSphinxSprite() {
    return bossArt(function (x, P, M) {
      M(0, 6, 5, 4, '#c89a3a'); M(1, 5, 3, 2, '#ffe066'); M(0, 10, 4, 2, '#a87a2a');
      P(5, 11, 10, 6, '#e0b050'); P(6, 10, 8, 2, '#ffd87a'); P(8, 13, 4, 4, '#fff0c0');
      M(4, 16, 3, 3, '#d0a040'); P(8, 17, 2, 2, '#b88a30');
      P(6, 4, 8, 7, '#ffd87a'); P(5, 3, 10, 2, '#2a5aa8'); M(5, 4, 1, 6, '#2a5aa8');
      P(6, 2, 8, 1, '#ffe066'); P(9, 1, 2, 2, '#ffe066');
      P(7, 6, 2, 2, '#2a5aa8'); P(11, 6, 2, 2, '#2a5aa8'); P(8, 6, 1, 1, '#ffffff');
      P(9, 8, 2, 1, '#a87a2a'); P(8, 9, 4, 1, '#7a4a12');
      P(15, 12, 4, 2, '#e0b050'); P(18, 11, 2, 2, '#ffe066');
      P(5, 3, 10, 1, OUT); P(6, 11, 8, 1, OUT);
    });
  }
  // 폭풍 그리핀 (중간보스 · 7장)
  function buildGriffinSprite() {
    return bossArt(function (x, P, M) {
      M(0, 4, 6, 5, '#8ac8ff'); M(0, 3, 4, 2, '#d8f0ff'); M(1, 9, 4, 3, '#5a9fd8'); M(2, 6, 2, 2, '#5a9fd8');
      P(5, 10, 10, 7, '#c88a3a'); P(7, 11, 6, 4, '#ffe0a0'); P(6, 16, 8, 1, '#8a5a20');
      M(4, 15, 3, 4, '#e0a040'); M(4, 18, 2, 1, '#ffe066'); P(8, 17, 2, 2, '#b87a2a');
      P(6, 4, 8, 6, '#ffffff'); P(7, 3, 4, 2, '#e8f4ff'); P(8, 7, 4, 2, '#ffb04a'); P(9, 9, 2, 1, '#e08a2a');
      P(8, 5, 2, 2, '#2a5a9a'); P(11, 5, 2, 2, '#2a5a9a'); P(10, 2, 3, 2, '#7fb2ff');
      P(15, 13, 4, 2, '#c88a3a'); P(18, 12, 2, 2, '#ffe066');
      P(5, 4, 1, 6, OUT); P(14, 4, 1, 6, OUT);
    });
  }
  // 번개의 천공룡 (장 보스 · 7장)
  function buildThunderDragonSprite() {
    return bossArt(function (x, P, M) {
      M(0, 5, 5, 5, '#3a5fd8'); M(0, 4, 4, 2, '#9fc8ff'); M(1, 10, 4, 2, '#2a3fa0');
      P(15, 16, 4, 2, '#3a6fd8'); P(18, 15, 2, 2, '#ffe066');
      P(6, 10, 8, 4, '#4a8ff0'); P(5, 12, 10, 4, '#4a8ff0'); P(6, 16, 8, 2, '#2a5fc0'); P(8, 12, 4, 5, '#d8f0ff');
      M(5, 17, 3, 2, '#2a5fc0'); P(8, 19, 1, 1, '#ffe066'); P(11, 19, 1, 1, '#ffe066');
      P(6, 4, 8, 6, '#6ab0ff'); P(7, 3, 6, 1, '#9fd0ff'); P(7, 8, 6, 2, '#8ac8ff');
      P(7, 6, 2, 2, '#ffe066'); P(11, 6, 2, 2, '#ffe066'); P(8, 6, 1, 1, OUT); P(11, 6, 1, 1, OUT);
      P(6, 5, 3, 1, '#2a5fc0'); P(11, 5, 3, 1, '#2a5fc0');
      P(5, 1, 2, 3, '#ffe066'); P(13, 1, 2, 3, '#ffe066');
      P(1, 2, 1, 1, '#ffe066'); P(18, 3, 1, 1, '#9fd0ff'); P(17, 12, 1, 1, '#ffe066');
      P(6, 4, 8, 1, OUT); P(5, 10, 1, 5, OUT); P(14, 10, 1, 5, OUT);
    });
  }
  // 용암 거인 이그니스 (중간보스 · 8장)
  function buildIgnisSprite() {
    return bossArt(function (x, P, M) {
      M(4, 14, 4, 5, '#3a1a14'); P(9, 15, 2, 3, '#2a0e0a');
      P(4, 6, 12, 9, '#5a2418'); P(7, 8, 2, 4, '#ff8a2a'); P(11, 10, 2, 3, '#ffb04a'); P(6, 12, 3, 1, '#ffe066');
      M(1, 6, 4, 6, '#4a1a12'); M(0, 11, 4, 3, '#ff6a1a'); P(1, 12, 2, 1, '#ffe066');
      P(7, 1, 6, 5, '#6a2a1a'); P(8, 3, 1, 2, '#ffe066'); P(11, 3, 1, 2, '#ffe066');
      P(6, 0, 1, 2, '#ff6a1a'); P(13, 0, 1, 2, '#ff6a1a'); P(8, 0, 1, 1, '#ffb04a'); P(11, 0, 1, 1, '#ffb04a');
      P(4, 6, 12, 1, OUT); P(4, 14, 12, 1, OUT);
    });
  }
  // 재앙의 마그마 로드 (장 보스 · 8장)
  function buildMagmaLordSprite() {
    return bossArt(function (x, P, M) {
      P(4, 7, 12, 11, '#2a0e1a'); P(6, 10, 8, 7, '#4a1424'); P(9, 10, 2, 7, '#ff8a2a');
      M(2, 6, 3, 4, '#3a1020'); M(1, 10, 3, 4, '#5a2030'); M(1, 13, 2, 2, '#ffb04a');
      P(7, 2, 6, 5, '#5a1a2a'); P(8, 4, 2, 1, '#ffe066'); P(11, 4, 1, 1, '#ffe066');
      M(5, 0, 3, 3, '#ff6a1a'); M(6, 1, 1, 2, '#ffe066');
      P(7, 1, 6, 1, '#ffb04a'); P(8, 0, 1, 1, '#ffe066'); P(11, 0, 1, 1, '#ffe066');
      P(5, 12, 1, 3, '#ff6a1a'); P(14, 11, 1, 3, '#ff8a2a');
      P(4, 7, 12, 1, OUT); P(7, 17, 6, 1, OUT);
    });
  }
  // 수정 수호자 (중간보스 · 9장)
  function buildCrystalGuardianSprite() {
    return bossArt(function (x, P, M) {
      M(4, 15, 4, 4, '#5a7ab8'); P(9, 16, 2, 2, '#3a5a98');
      P(4, 6, 12, 10, '#7fd8f0'); P(6, 8, 3, 4, '#d8f8ff'); P(11, 9, 3, 4, '#4aa8d8'); P(8, 12, 4, 2, '#b8f0ff');
      M(1, 7, 3, 6, '#8ae0ff'); M(0, 5, 2, 3, '#d8f8ff'); M(1, 12, 2, 3, '#4aa8d8');
      P(7, 1, 6, 5, '#b8f0ff'); P(8, 3, 2, 1, '#4a2a9a'); P(11, 3, 1, 1, '#4a2a9a');
      P(6, 0, 1, 2, '#e0d0ff'); P(9, 0, 2, 2, '#ffffff'); P(13, 0, 1, 2, '#e0d0ff');
      P(4, 6, 12, 1, OUT); P(4, 15, 12, 1, OUT);
    });
  }
  // 공허의 아크메이지 (장 보스 · 9장)
  function buildArchmageSprite() {
    return bossArt(function (x, P, M) {
      P(5, 8, 10, 11, '#2a1a5a'); P(7, 9, 6, 9, '#4a2a8a'); P(9, 9, 2, 10, '#ffd24a');
      M(2, 7, 4, 3, '#3a1a6a'); M(1, 9, 3, 5, '#3a1a6a'); M(1, 13, 2, 2, '#c8a0ff');
      P(6, 3, 8, 5, '#3a1a6a'); P(5, 4, 1, 4, '#2a1a5a'); P(7, 4, 6, 3, '#0a0518');
      P(8, 5, 2, 1, '#ff5ae0'); P(11, 5, 1, 1, '#ff5ae0');
      M(4, 1, 2, 3, '#4a2a8a'); P(9, 1, 2, 2, '#8a5ad8');
      P(16, 2, 1, 16, '#8a5ad8'); P(15, 1, 3, 3, '#c8a0ff'); P(16, 0, 1, 1, '#ffffff');
      P(2, 3, 1, 1, '#c8a0ff'); P(17, 12, 1, 1, '#ff9ae0'); P(5, 8, 10, 1, OUT);
    });
  }
  // 타락한 성기사장 (중간보스 · 10장)
  function buildPaladinSprite() {
    return bossArt(function (x, P, M) {
      M(1, 6, 4, 12, '#2a1a3a'); P(15, 6, 4, 12, '#22142e');
      P(4, 8, 12, 8, '#4a4a6a'); P(7, 9, 6, 4, '#8a8ab8'); P(9, 10, 2, 2, '#c840ff'); P(4, 15, 12, 1, '#ffd24a');
      M(4, 16, 4, 4, '#3a3a58'); M(4, 18, 4, 2, '#1a1a2a');
      P(7, 3, 6, 5, '#5a5a8a'); P(7, 5, 6, 2, '#14142a'); P(8, 5, 1, 1, '#ff4a6a'); P(11, 5, 1, 1, '#ff4a6a');
      P(8, 1, 4, 1, '#c840ff'); P(9, 0, 1, 1, '#ff9ae0');
      P(16, 3, 2, 13, '#b8b8e0'); P(17, 3, 1, 10, '#e8e8ff'); P(15, 12, 4, 1, '#ffd24a'); P(16, 16, 1, 3, '#8a2ad8');
      P(7, 3, 6, 1, OUT); P(4, 8, 12, 1, OUT);
    });
  }
  // 별을 삼킨 고대신 아스트라 (최종 보스 · 10장)
  function buildAstraSprite() {
    return bossArt(function (x, P, M) {
      P(1, 3, 1, 1, '#ffe066'); P(17, 4, 1, 1, '#9fd0ff'); P(2, 12, 1, 1, '#ff9ae0'); P(16, 13, 1, 1, '#ffe066');
      M(3, 7, 7, 12, '#2a1a5a'); P(3, 7, 14, 3, '#4a2a9a'); P(7, 9, 6, 9, '#3a2a8a'); P(9, 10, 2, 8, '#7a5ae0');
      P(8, 12, 1, 1, '#ffe066'); P(11, 14, 1, 1, '#9fd0ff'); P(9, 16, 1, 1, '#ff9ae0');
      M(1, 8, 3, 5, '#4a2a9a'); M(0, 12, 3, 2, '#c8b0ff');
      P(7, 1, 6, 5, '#e8e0ff'); P(8, 3, 2, 1, '#ff4a9a'); P(11, 3, 1, 1, '#ff4a9a');
      P(5, 0, 10, 1, '#ffe066'); P(3, 1, 2, 1, '#ffe066'); P(15, 1, 2, 1, '#ffe066');
      P(9, 0, 2, 2, '#ffe066'); P(8, 1, 1, 1, '#ffffff');
      P(3, 7, 14, 1, OUT); P(7, 9, 6, 1, OUT);
    });
  }
  function buildFieldFromBoss(spr) {
    var c = mk(16, 16), x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(spr.c, 0, 0, spr.w, spr.h, 0, 0, 16, 16);
    return c;
  }

  /* ---- 필드 보스 미니 스프라이트 (16x16) ---- */
  function buildKrakenField() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 4, 4, 8, 5, '#5a2f9a'); px(x, 5, 3, 6, 1, '#7a4fd0'); px(x, 5, 5, 6, 2, '#7a4fd0');
    px(x, 5, 5, 2, 2, '#ffe066'); px(x, 9, 5, 2, 2, '#ffe066'); px(x, 6, 5, 1, 1, '#120a24'); px(x, 9, 5, 1, 1, '#120a24');
    px(x, 7, 8, 2, 1, '#ffe9c0');
    px(x, 2, 9, 2, 5, '#5a2f9a'); px(x, 3, 13, 3, 2, '#5a2f9a'); px(x, 2, 9, 1, 1, '#8a5fd8'); px(x, 4, 14, 1, 1, '#ff9ab8');
    px(x, 12, 9, 2, 5, '#5a2f9a'); px(x, 10, 13, 3, 2, '#5a2f9a'); px(x, 13, 9, 1, 1, '#8a5fd8'); px(x, 11, 14, 1, 1, '#ff9ab8');
    px(x, 6, 9, 2, 4, '#4a2480'); px(x, 9, 9, 2, 4, '#4a2480'); px(x, 6, 13, 1, 1, '#ff9ab8'); px(x, 10, 13, 1, 1, '#ff9ab8');
    return c;
  }
  function buildGolemKingField() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 1, 6, 3, 6, '#6a5a4a'); px(x, 12, 6, 3, 6, '#6a5a4a'); px(x, 2, 11, 2, 1, '#a89a8a'); px(x, 12, 11, 2, 1, '#a89a8a');
    px(x, 4, 6, 8, 8, '#7a6a5a'); px(x, 5, 5, 6, 2, '#8a7a6a'); px(x, 4, 6, 8, 1, '#a89a8a');
    px(x, 7, 8, 2, 3, '#ff8a2a'); px(x, 7, 9, 2, 1, '#ffe066');
    px(x, 4, 1, 8, 1, '#f0c040'); px(x, 4, 0, 1, 1, '#ffe066'); px(x, 7, 0, 2, 2, '#ffe066'); px(x, 11, 0, 1, 1, '#ffe066');
    px(x, 5, 3, 2, 1, '#ff4a2a'); px(x, 9, 3, 2, 1, '#ff4a2a');
    px(x, 5, 13, 2, 2, '#6a5a4a'); px(x, 9, 13, 2, 2, '#6a5a4a'); px(x, 5, 15, 2, 1, OUT); px(x, 9, 15, 2, 1, OUT);
    return c;
  }
  function buildWyvernField() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 0, 4, 4, 3, '#5aa8d8'); px(x, 0, 7, 3, 2, '#7ac8f0'); px(x, 12, 4, 4, 3, '#5aa8d8'); px(x, 13, 7, 3, 2, '#7ac8f0');
    px(x, 4, 7, 8, 5, '#a8d8f0'); px(x, 5, 6, 6, 2, '#d8f0ff'); px(x, 6, 8, 4, 3, '#f4fbff');
    px(x, 6, 2, 4, 4, '#d8f0ff'); px(x, 5, 1, 1, 2, '#b8e8ff'); px(x, 10, 1, 1, 2, '#b8e8ff');
    px(x, 6, 3, 1, 1, '#2a8ad8'); px(x, 9, 3, 1, 1, '#2a8ad8');
    px(x, 4, 12, 2, 3, '#7ab8e0'); px(x, 10, 12, 2, 3, '#7ab8e0'); px(x, 12, 12, 2, 2, '#7ab8e0'); px(x, 14, 11, 1, 2, '#b8e8ff');
    px(x, 6, 12, 1, 2, '#b8e8ff'); px(x, 9, 12, 1, 2, '#b8e8ff');
    return c;
  }

  /* ================= 필드 오브젝트 (상자·간판·우물·보스) ================= */
  function buildChest(open) {
    var c = mk(16, 16), x = c.getContext('2d');
    if (!open) {
      px(x, 2, 6, 12, 8, OUT);
      px(x, 3, 7, 10, 6, '#b0652a');
      px(x, 3, 7, 10, 2, '#d9853c');
      px(x, 3, 10, 10, 1, '#7a4218');
      px(x, 6, 6, 1, 8, '#f0c040'); px(x, 9, 6, 1, 8, '#f0c040');
      px(x, 7, 9, 2, 2, '#ffe066'); px(x, 7, 10, 2, 1, '#a67a1a');
      px(x, 3, 13, 10, 1, '#6b3d1e');
    } else {
      px(x, 2, 5, 12, 9, OUT);
      px(x, 3, 6, 10, 4, '#1c1424'); // interior
      px(x, 3, 6, 10, 1, '#d9853c');
      px(x, 2, 2, 12, 4, OUT);
      px(x, 3, 3, 10, 2, '#d9853c');
      px(x, 6, 2, 1, 4, '#f0c040'); px(x, 9, 2, 1, 4, '#f0c040');
      px(x, 3, 10, 10, 4, '#b0652a');
      px(x, 3, 12, 10, 1, '#7a4218');
      px(x, 6, 10, 1, 4, '#f0c040'); px(x, 9, 10, 1, 4, '#f0c040');
      px(x, 7, 10, 2, 2, '#ffe066'); px(x, 7, 10, 2, 1, '#fff6b0');
    }
    return c;
  }
  function buildSign() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 7, 8, 2, 7, OUT); px(x, 8, 8, 1, 7, '#8a5a2a');
    px(x, 1, 2, 14, 8, OUT);
    px(x, 2, 3, 12, 6, '#c9954f');
    px(x, 2, 3, 12, 1, '#e3b26a');
    px(x, 4, 5, 8, 1, '#6b3d1e'); px(x, 4, 7, 6, 1, '#6b3d1e');
    return c;
  }
  function buildWell() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 2, 10, 12, 5, OUT); px(x, 3, 11, 10, 3, '#9a9aa8'); px(x, 3, 11, 10, 1, '#c8c8d4');
    px(x, 4, 12, 8, 1, '#1a2a5a');
    px(x, 4, 6, 1, 5, '#6b3d1e'); px(x, 11, 6, 1, 5, '#6b3d1e');
    px(x, 2, 3, 12, 3, OUT); px(x, 3, 4, 10, 1, '#d9853c'); px(x, 2, 5, 12, 1, '#8a5a2a');
    px(x, 7, 6, 2, 3, '#e8d8b0'); // bucket rope
    px(x, 6, 8, 4, 3, '#b0652a'); px(x, 6, 8, 4, 1, '#f0c040');
    return c;
  }
  /* 격파된 보스 자리에 남는 「재도전」 인장 (룬 비석 + 마법진, 16x16) */
  function buildRematchSeal() {
    var c = mk(16, 16), x = c.getContext('2d');
    // 바닥 마법진 (보랏빛 고리 + 금빛 룬 눈금)
    px(x, 2, 12, 12, 1, '#4a2a90');
    px(x, 1, 13, 14, 1, '#7a4fe0');
    px(x, 1, 14, 14, 1, '#a06cff');
    px(x, 2, 15, 12, 1, '#3a1e78');
    px(x, 4, 12, 1, 1, '#d8b8ff'); px(x, 11, 12, 1, 1, '#d8b8ff');
    px(x, 3, 14, 2, 1, '#ffe066'); px(x, 11, 14, 2, 1, '#ffe066');
    px(x, 7, 13, 2, 1, '#ffe066'); px(x, 7, 15, 2, 1, '#ffe066');
    // 비석 실루엣
    px(x, 5, 3, 6, 10, OUT);
    px(x, 6, 2, 4, 1, OUT);
    // 비석 몸체 (왼쪽 밝음 → 오른쪽 어두움)
    px(x, 6, 3, 4, 2, '#8a84b0');
    px(x, 6, 5, 4, 7, '#5a5478');
    px(x, 6, 3, 1, 9, '#9a94c0');
    px(x, 9, 3, 1, 9, '#3a3550');
    px(x, 7, 4, 2, 1, '#b8b0dc');
    // 금빛 룬무늬
    px(x, 7, 5, 2, 1, '#ffe066');
    px(x, 6, 6, 1, 1, '#ffd75a'); px(x, 9, 6, 1, 1, '#ffd75a');
    px(x, 7, 6, 2, 3, '#fff2b0');
    px(x, 8, 7, 1, 1, '#ffffff');
    px(x, 7, 9, 2, 1, '#ffd75a');
    // 꼭대기 보랏빛 수정
    px(x, 7, 0, 2, 2, '#d8b8ff'); px(x, 7, 0, 1, 1, '#ffffff'); px(x, 8, 1, 1, 1, '#a06cff');
    // 떠도는 빛가루
    px(x, 3, 6, 1, 1, '#d8b8ff'); px(x, 12, 4, 1, 1, '#ffe066');
    px(x, 2, 9, 1, 1, '#ffe066'); px(x, 13, 8, 1, 1, '#d8b8ff');
    return c;
  }
  function buildDragonField() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 2, 5, 4, 4, '#8e2018'); px(x, 10, 5, 4, 4, '#8e2018');
    px(x, 4, 6, 8, 7, '#d83a2a'); px(x, 5, 5, 6, 2, '#d83a2a');
    px(x, 5, 4, 2, 2, '#ffe9c0'); px(x, 9, 4, 2, 2, '#ffe9c0');
    px(x, 5, 8, 2, 2, '#ffe066'); px(x, 9, 8, 2, 2, '#ffe066');
    px(x, 6, 8, 1, 2, OUT); px(x, 9, 8, 1, 2, OUT);
    px(x, 7, 10, 2, 1, '#ffe9c0'); px(x, 6, 12, 4, 2, '#ffe9c0');
    px(x, 4, 14, 3, 2, '#c0301f'); px(x, 9, 14, 3, 2, '#c0301f');
    px(x, 12, 12, 3, 2, '#d83a2a'); px(x, 14, 11, 1, 2, '#ff8a2a'); // tail
    return c;
  }
  function buildBerzerkField() {
    var c = mk(16, 16), x = c.getContext('2d');
    px(x, 2, 5, 12, 10, '#5a1428');
    px(x, 4, 4, 8, 8, '#4a2490'); px(x, 5, 3, 6, 3, '#2a1a50');
    px(x, 2, 2, 2, 3, '#f0c040'); px(x, 12, 2, 2, 3, '#f0c040');
    px(x, 5, 5, 2, 1, '#ff4a3a'); px(x, 9, 5, 2, 1, '#ff4a3a');
    px(x, 7, 8, 2, 4, '#f0c040');
    px(x, 4, 12, 8, 4, '#3a1c78'); px(x, 4, 15, 3, 1, OUT); px(x, 9, 15, 3, 1, OUT);
    px(x, 1, 8, 2, 4, '#4a2490'); px(x, 13, 8, 2, 4, '#4a2490');
    px(x, 0, 4, 1, 1, '#c840a8'); px(x, 15, 5, 1, 1, '#c840a8');
    return c;
  }

  /* ================= 사람 스프라이트 (용사·NPC) ================= */
  var HERO_SPEC = {
    hair: '#b97a2e', hairHi: '#e8b24c', tunic: '#3a6fd8', tunicHi: '#7fb2ff',
    pants: '#203f86', boots: '#6b3d1e', trim: '#f0c040', cape: '#d03a3a', capeShade: '#8e2230', sword: true
  };
  var NPC_SPECS = {
    king: { hair: '#9a9aa8', hairHi: '#c8c8d4', tunic: '#7a3fd0', trim: '#f0c040', robe: '#4a2490', robeTrim: '#f0c040', crown: true, beard: '#eef2f8', longHair: false },
    innkeeper: { hair: '#8a5a2a', hairHi: '#b97a2e', tunic: '#d9853c', tunicHi: '#f0a85a', pants: '#6b3d1e', boots: '#3e2412', trim: '#ffe066', bun: true, apron: '#ffe9c0' },
    healer: { hair: '#c8c8d4', hairHi: '#eef2f8', tunic: '#eef2f8', trim: '#f0c040', robe: '#f2f2f8', robeTrim: '#f0c040', hood: true, hoodColor: '#e8e2c8' },
    weapon_seller: { hair: '#6b3d1e', helmet: true, helmetColor: '#c0c8d8', tunic: '#c8403a', tunicHi: '#ff6a5a', pants: '#3e2412', boots: '#241408', trim: '#f0c040' },
    tool_seller: { hair: '#6b3d1e', straw: true, strawColor: '#e8c060', tunic: '#2f9a52', tunicHi: '#7ac74f', pants: '#6b3d1e', boots: '#3e2412', trim: '#f0c040' },
    villager1: { hair: '#6b3d1e', hairHi: '#9a5a2a', tunic: '#d9853c', tunicHi: '#f0a85a', pants: '#4a3a2a', boots: '#2a1c10', trim: '#8a5a2a' },
    villager2: { hair: '#2a1a50', hairHi: '#5a3fa0', tunic: '#2f8a8a', tunicHi: '#5ac8c8', pants: '#1d3a4a', boots: '#2a1c10', trim: '#ffe066' },
    villager3: { hair: '#9a9aa8', hairHi: '#d8d8e4', tunic: '#d06a8a', tunicHi: '#f29bb8', pants: '#7a3a52', boots: '#3e2412', trim: '#ffe066', bun: true, longHair: true }
  };

  function drawPerson(ctx, dir, step, c) {
    ctx.clearRect(0, 0, 16, 16);
    var skin = c.skin || '#f4c99a';
    var hair = c.hair || '#6b3d1e', hairHi = c.hairHi || '#9a5a2a';
    var tunic = c.tunic || '#3a6fd8', tunicHi = c.tunicHi || '#7fb2ff';
    var pants = c.pants || '#3e2412', boots = c.boots || '#2a1c10';
    var trim = c.trim || '#f0c040';
    var isRobe = !!c.robe;

    if (dir === 'down') {
      // head
      rr(ctx, 4, 1, 8, 8, OUT);
      rr(ctx, 5, 2, 6, 5, hair);
      px(ctx, 5, 2, 6, 1, hairHi);
      px(ctx, 4, 3, 1, 4, hair); px(ctx, 11, 3, 1, 4, hair);
      if (c.longHair) { px(ctx, 3, 5, 1, 5, hair); px(ctx, 12, 5, 1, 5, hair); }
      // face
      px(ctx, 5, 5, 6, 3, skin);
      px(ctx, 5, 4, 6, 1, hair);
      px(ctx, 6, 4, 1, 1, skin); px(ctx, 9, 4, 1, 1, skin);
      px(ctx, 6, 6, 1, 2, OUT); px(ctx, 9, 6, 1, 2, OUT);
      if (c.beard) { px(ctx, 5, 8, 6, 1, c.beard); px(ctx, 6, 9, 4, 1, c.beard); }
      // hats
      if (c.crown) {
        px(ctx, 4, 0, 8, 1, '#f0c040'); px(ctx, 3, 1, 10, 1, '#f0c040');
        px(ctx, 4, 0, 1, 1, '#ffe066'); px(ctx, 7, 0, 2, 1, '#ffe066'); px(ctx, 11, 0, 1, 1, '#ffe066');
        px(ctx, 6, 1, 1, 1, '#d03a3a'); px(ctx, 9, 1, 1, 1, '#3a6fd8');
      }
      if (c.helmet) {
        rr(ctx, 4, 1, 8, 4, c.helmetColor || '#c0c8d8');
        px(ctx, 5, 1, 6, 1, '#eef2f8');
        px(ctx, 5, 4, 6, 1, OUT);
        px(ctx, 5, 5, 6, 3, skin); px(ctx, 6, 6, 1, 2, OUT); px(ctx, 9, 6, 1, 2, OUT);
      }
      if (c.straw) {
        px(ctx, 2, 3, 12, 1, c.strawColor || '#e8c060');
        px(ctx, 3, 4, 10, 1, '#a67a1a');
        rr(ctx, 5, 1, 6, 3, c.strawColor || '#e8c060');
        px(ctx, 6, 1, 1, 2, '#fff0a0');
      }
      if (c.hood) {
        rr(ctx, 3, 1, 10, 8, c.hoodColor || '#e8e2c8');
        px(ctx, 5, 4, 6, 4, skin);
        px(ctx, 6, 6, 1, 1, OUT); px(ctx, 9, 6, 1, 1, OUT);
      }
      if (c.bun) { px(ctx, 6, 0, 4, 2, hair); px(ctx, 6, 0, 4, 1, hairHi); }
      // cape behind shoulders
      if (c.cape) { px(ctx, 3, 8, 2, 3, c.cape); px(ctx, 11, 8, 2, 3, c.cape); }
      // body
      rr(ctx, 2, 8, 12, 6, OUT);
      px(ctx, 3, 9, 10, 4, tunic);
      px(ctx, 4, 9, 3, 1, tunicHi);
      px(ctx, 3, 12, 10, 1, trim);
      if (c.apron) { px(ctx, 5, 9, 6, 4, c.apron); px(ctx, 5, 12, 6, 1, trim); }
      if (isRobe) {
        px(ctx, 4, 13, 8, 2, c.robe); px(ctx, 4, 15, 8, 1, OUT);
        px(ctx, 7, 9, 2, 6, c.robeTrim || trim);
        px(ctx, 3, 15, 10, 1, OUT);
      }
      // arms
      px(ctx, 2, 9, 1, 3, tunic); px(ctx, 13, 9, 1, 3, tunic);
      px(ctx, 1, 10, 1, 2, skin); px(ctx, 14, 10, 1, 2, skin);
      px(ctx, 1, 12, 1, 1, OUT); px(ctx, 14, 12, 1, 1, OUT);
      // sword hilt at side
      if (c.sword) { px(ctx, 13, 5, 1, 3, '#dfe6f2'); px(ctx, 12, 7, 3, 1, '#f0c040'); px(ctx, 13, 8, 1, 1, '#6b3d1e'); }
      // legs
      if (!isRobe) {
        if (step === 0) {
          px(ctx, 5, 14, 2, 1, pants); px(ctx, 9, 14, 2, 1, pants);
          px(ctx, 4, 15, 3, 1, boots); px(ctx, 9, 15, 3, 1, boots);
          px(ctx, 4, 14, 1, 1, OUT); px(ctx, 11, 14, 1, 1, OUT);
        } else {
          px(ctx, 5, 14, 2, 1, pants); px(ctx, 9, 13, 2, 2, pants);
          px(ctx, 4, 14, 3, 1, boots); px(ctx, 9, 15, 3, 1, boots);
        }
      }
      return;
    }

    if (dir === 'up') {
      rr(ctx, 4, 1, 8, 8, OUT);
      rr(ctx, 5, 2, 6, 6, hair);
      px(ctx, 6, 3, 3, 1, hairHi);
      px(ctx, 4, 3, 1, 5, hair); px(ctx, 11, 3, 1, 5, hair);
      if (c.longHair) { px(ctx, 3, 5, 1, 6, hair); px(ctx, 12, 5, 1, 6, hair); }
      if (c.crown) {
        px(ctx, 4, 0, 8, 1, '#f0c040'); px(ctx, 3, 1, 10, 1, '#f0c040');
        px(ctx, 4, 0, 1, 1, '#ffe066'); px(ctx, 7, 0, 2, 1, '#ffe066'); px(ctx, 11, 0, 1, 1, '#ffe066');
      }
      if (c.helmet) { rr(ctx, 4, 1, 8, 7, c.helmetColor || '#c0c8d8'); px(ctx, 5, 2, 6, 1, '#eef2f8'); px(ctx, 7, 3, 2, 5, '#8892a8'); }
      if (c.straw) { px(ctx, 2, 3, 12, 1, c.strawColor || '#e8c060'); px(ctx, 3, 4, 10, 1, '#a67a1a'); rr(ctx, 5, 1, 6, 3, c.strawColor || '#e8c060'); }
      if (c.hood) { rr(ctx, 3, 1, 10, 8, c.hoodColor || '#e8e2c8'); }
      if (c.bun) { px(ctx, 6, 0, 4, 2, hair); px(ctx, 6, 0, 4, 1, hairHi); }
      // body
      rr(ctx, 2, 8, 12, 6, OUT);
      px(ctx, 3, 9, 10, 4, tunic);
      px(ctx, 3, 12, 10, 1, trim);
      if (c.cape) { px(ctx, 4, 9, 8, 4, c.cape); px(ctx, 6, 9, 1, 4, c.capeShade || c.cape); px(ctx, 9, 9, 1, 4, c.capeShade || c.cape); }
      if (isRobe) {
        px(ctx, 4, 13, 8, 2, c.robe); px(ctx, 3, 15, 10, 1, OUT);
        px(ctx, 7, 9, 2, 6, c.robeTrim || trim);
      }
      px(ctx, 2, 9, 1, 3, tunic); px(ctx, 13, 9, 1, 3, tunic);
      px(ctx, 1, 10, 1, 2, skin); px(ctx, 14, 10, 1, 2, skin);
      px(ctx, 1, 12, 1, 1, OUT); px(ctx, 14, 12, 1, 1, OUT);
      if (c.sword) { px(ctx, 12, 4, 1, 4, '#dfe6f2'); px(ctx, 12, 8, 1, 2, '#f0c040'); px(ctx, 11, 5, 1, 1, '#8892a8'); }
      if (!isRobe) {
        if (step === 0) {
          px(ctx, 5, 14, 2, 1, pants); px(ctx, 9, 14, 2, 1, pants);
          px(ctx, 4, 15, 3, 1, boots); px(ctx, 9, 15, 3, 1, boots);
          px(ctx, 4, 14, 1, 1, OUT); px(ctx, 11, 14, 1, 1, OUT);
        } else {
          px(ctx, 5, 13, 2, 2, pants); px(ctx, 9, 14, 2, 1, pants);
          px(ctx, 4, 15, 3, 1, boots); px(ctx, 9, 14, 3, 1, boots);
        }
      }
      return;
    }

    // left (right is mirrored)
    rr(ctx, 3, 1, 9, 8, OUT);
    rr(ctx, 4, 2, 7, 5, hair);
    px(ctx, 5, 2, 4, 1, hairHi);
    px(ctx, 4, 5, 4, 3, skin);
    px(ctx, 4, 4, 4, 1, hair);
    px(ctx, 5, 6, 1, 2, OUT);
    px(ctx, 8, 3, 3, 5, hair);
    if (c.longHair) { px(ctx, 9, 5, 2, 6, hair); }
    if (c.beard) { px(ctx, 4, 8, 4, 1, c.beard); px(ctx, 5, 9, 2, 1, c.beard); }
    if (c.crown) {
      px(ctx, 4, 0, 8, 1, '#f0c040'); px(ctx, 3, 1, 9, 1, '#f0c040');
      px(ctx, 4, 0, 1, 1, '#ffe066'); px(ctx, 7, 0, 2, 1, '#ffe066'); px(ctx, 10, 0, 1, 1, '#ffe066');
    }
    if (c.helmet) { rr(ctx, 3, 1, 9, 4, c.helmetColor || '#c0c8d8'); px(ctx, 4, 1, 6, 1, '#eef2f8'); px(ctx, 4, 4, 5, 1, OUT); px(ctx, 4, 5, 4, 3, skin); px(ctx, 5, 6, 1, 2, OUT); }
    if (c.straw) { px(ctx, 1, 3, 14, 1, c.strawColor || '#e8c060'); px(ctx, 2, 4, 12, 1, '#a67a1a'); rr(ctx, 5, 1, 6, 3, c.strawColor || '#e8c060'); }
    if (c.hood) { rr(ctx, 2, 1, 11, 8, c.hoodColor || '#e8e2c8'); px(ctx, 4, 4, 5, 4, skin); px(ctx, 5, 6, 1, 1, OUT); }
    if (c.bun) { px(ctx, 5, 0, 4, 2, hair); px(ctx, 5, 0, 4, 1, hairHi); }
    // body
    if (c.cape) { px(ctx, 11, 8, 2, 4, c.cape); }
    rr(ctx, 4, 8, 8, 6, OUT);
    px(ctx, 5, 9, 6, 4, tunic);
    px(ctx, 6, 9, 2, 1, tunicHi);
    px(ctx, 5, 12, 6, 1, trim);
    if (c.apron) { px(ctx, 6, 9, 4, 4, c.apron); px(ctx, 6, 12, 4, 1, trim); }
    if (isRobe) {
      px(ctx, 5, 13, 6, 2, c.robe); px(ctx, 4, 15, 8, 1, OUT);
      px(ctx, 7, 9, 2, 6, c.robeTrim || trim);
    }
    px(ctx, 6, 10, 2, 2, tunic); px(ctx, 5, 11, 1, 2, skin);
    px(ctx, 5, 13, 1, 1, OUT);
    if (c.sword) { px(ctx, 12, 6, 1, 4, '#dfe6f2'); px(ctx, 11, 10, 2, 1, '#f0c040'); }
    if (!isRobe) {
      if (step === 0) {
        px(ctx, 5, 13, 3, 1, pants); px(ctx, 8, 14, 3, 1, pants);
        px(ctx, 4, 15, 4, 1, boots); px(ctx, 9, 15, 3, 1, boots);
        px(ctx, 4, 14, 1, 1, OUT); px(ctx, 11, 14, 1, 1, OUT);
      } else {
        px(ctx, 4, 13, 3, 2, pants); px(ctx, 8, 14, 3, 1, pants);
        px(ctx, 3, 14, 4, 1, boots); px(ctx, 9, 15, 3, 1, boots);
      }
    }
  }

  function buildPerson(spec) {
    var res = {};
    var dirs = ['down', 'up', 'left'];
    for (var d = 0; d < dirs.length; d++) {
      res[dirs[d]] = [];
      for (var s = 0; s < 2; s++) {
        var c = mk(16, 16);
        drawPerson(c.getContext('2d'), dirs[d], s, spec);
        res[dirs[d]].push(c);
      }
    }
    res.right = [];
    for (var s2 = 0; s2 < 2; s2++) {
      var rc = mk(16, 16), rctx = rc.getContext('2d');
      rctx.translate(16, 0); rctx.scale(-1, 1);
      rctx.drawImage(res.left[s2], 0, 0);
      res.right.push(rc);
    }
    return res;
  }

  /* ================= 타일 아트 ================= */
  function buildTiles() {
    var T = {};
    function one(fn) { var c = mk(16, 16); fn(c.getContext('2d')); return c; }

    function grassBase(x, seed) {
      x.fillStyle = '#5aa845'; x.fillRect(0, 0, 16, 16);
      for (var i = 0; i < 14; i++) {
        var tx = Math.floor(hash(i, 1, seed) * 15), ty = Math.floor(hash(i, 2, seed) * 15);
        px(x, tx, ty, 1 + (i % 2), 1, i % 3 === 0 ? '#4a9038' : '#6cbc55');
      }
    }
    var grassA = one(function (x) { grassBase(x, 1); px(x, 3, 5, 1, 2, '#4a9038'); px(x, 9, 11, 2, 1, '#6cbc55'); });
    var grassB = one(function (x) { grassBase(x, 2); px(x, 11, 4, 1, 2, '#4a9038'); px(x, 5, 12, 1, 1, '#8ad06a'); });
    var grassFlower1 = one(function (x) {
      grassBase(x, 4);
      function flower(fx, fy, col) { px(x, fx, fy, 1, 1, col); px(x, fx - 1, fy, 1, 1, '#ffffff'); px(x, fx + 1, fy, 1, 1, '#ffffff'); px(x, fx, fy - 1, 1, 1, '#ffffff'); px(x, fx, fy + 1, 1, 1, '#ffffff'); }
      flower(5, 5, '#ffe066'); flower(11, 10, '#ff9ab0');
    });
    var grassFlower2 = one(function (x) {
      grassBase(x, 5);
      px(x, 4, 10, 1, 1, '#ffe066'); px(x, 3, 10, 1, 1, '#fff6b0'); px(x, 5, 10, 1, 1, '#fff6b0');
      px(x, 10, 4, 1, 1, '#b8a0ff'); px(x, 9, 4, 1, 1, '#e0d4ff'); px(x, 11, 4, 1, 1, '#e0d4ff');
    });
    T[','] = { list: [grassA, grassB, grassFlower1, grassFlower2], mode: 'variant' };

    // forest floor
    function forestBase(x, seed) {
      x.fillStyle = '#2f7a3e'; x.fillRect(0, 0, 16, 16);
      for (var i = 0; i < 12; i++) {
        var tx = Math.floor(hash(i, 3, seed) * 14), ty = Math.floor(hash(i, 4, seed) * 14);
        px(x, tx, ty, 2, 1, i % 3 === 0 ? '#266634' : '#3a8f4a');
      }
    }
    var forestA = one(function (x) { forestBase(x, 8); px(x, 4, 6, 1, 2, '#1d5a2c'); px(x, 10, 11, 1, 2, '#1d5a2c'); });
    var forestB = one(function (x) {
      forestBase(x, 9);
      px(x, 4, 10, 2, 2, '#a67a1a'); px(x, 4, 10, 2, 1, '#d03a3a'); px(x, 5, 12, 1, 1, '#ffe9c0');
      px(x, 11, 4, 2, 1, '#7ac74f');
    });
    T['"'] = { list: [forestA, forestB], mode: 'variant' };

    // wasteland sand
    function sandBase(x, seed) {
      x.fillStyle = '#b98a55'; x.fillRect(0, 0, 16, 16);
      for (var i = 0; i < 12; i++) {
        var tx = Math.floor(hash(i, 5, seed) * 15), ty = Math.floor(hash(i, 6, seed) * 15);
        px(x, tx, ty, 1 + (i % 2), 1, i % 3 === 0 ? '#a67a49' : '#cfa06a');
      }
    }
    var sandA = one(function (x) { sandBase(x, 21); px(x, 4, 8, 5, 1, '#a67a49'); px(x, 8, 9, 1, 1, '#a67a49'); });
    var sandB = one(function (x) { sandBase(x, 22); px(x, 9, 3, 3, 1, '#cfa06a'); px(x, 6, 12, 2, 2, '#8a6a42'); px(x, 6, 12, 2, 1, '#cfa06a'); });
    T['s'] = { list: [sandA, sandB], mode: 'variant' };

    // road
    function roadBase(x, seed) {
      x.fillStyle = '#c9a86a'; x.fillRect(0, 0, 16, 16);
      for (var i = 0; i < 10; i++) {
        var tx = Math.floor(hash(i, 7, seed) * 15), ty = Math.floor(hash(i, 8, seed) * 15);
        px(x, tx, ty, 1, 1, i % 2 ? '#b89355' : '#dcc088');
      }
      px(x, 0, 0, 16, 1, '#b89355'); px(x, 0, 15, 16, 1, '#b89355');
    }
    var roadA = one(function (x) { roadBase(x, 31); px(x, 3, 6, 2, 2, '#b89355'); px(x, 10, 11, 2, 1, '#dcc088'); });
    var roadB = one(function (x) { roadBase(x, 32); px(x, 11, 5, 2, 2, '#dcc088'); px(x, 4, 10, 1, 2, '#b89355'); });
    T['='] = { list: [roadA, roadB], mode: 'variant' };

    // water (2 frames)
    function water(frame) {
      return one(function (x) {
        x.fillStyle = '#2a6fd6'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 3, '#3a80e4');
        for (var i = 0; i < 3; i++) {
          var wy = 3 + i * 4 + ((frame + i) % 2);
          var wx = (i * 5 + frame * 3) % 10;
          px(x, wx, wy, 4, 1, '#6fa8f5'); px(x, wx + 1, wy - 1, 2, 1, '#8cc0ff');
          px(x, (wx + 8) % 16, wy + 2, 2, 1, '#1d4fa8');
        }
        px(x, 2 + frame * 4, 13, 3, 1, '#8cc0ff');
      });
    }
    T['W'] = { list: [water(0), water(1)], mode: 'anim' };

    // bridge
    var bridge = one(function (x) {
      x.fillStyle = '#9a6a3a'; x.fillRect(0, 0, 16, 16);
      for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#6b4423'); px(x, 0, y + 1, 16, 1, '#b98550'); }
      px(x, 0, 0, 2, 16, '#6b4423'); px(x, 14, 0, 2, 16, '#6b4423');
      px(x, 1, 0, 1, 16, '#d4a36a'); px(x, 14, 0, 1, 16, '#d4a36a');
      px(x, 4, 2, 1, 1, '#4a2c14'); px(x, 11, 6, 1, 1, '#4a2c14'); px(x, 5, 10, 1, 1, '#4a2c14'); px(x, 10, 14, 1, 1, '#4a2c14');
    });
    T['B'] = { list: [bridge], mode: 'single' };

    // tree
    var tree = one(function (x) {
      grassBase(x, 11);
      px(x, 6, 10, 4, 5, '#6b3d1e'); px(x, 6, 10, 1, 5, '#8a5a2a');
      px(x, 8, 9, 1, 1, '#6b3d1e'); px(x, 9, 8, 1, 1, '#6b3d1e');
      rr(x, 2, 1, 12, 9, '#17121f');
      rr(x, 3, 2, 10, 7, '#1f6b34');
      px(x, 4, 3, 6, 2, '#2f8a44'); px(x, 5, 5, 6, 2, '#48a85a'); px(x, 4, 4, 2, 1, '#7ac74f');
      px(x, 9, 6, 3, 2, '#185a2a');
      px(x, 2, 9, 12, 1, '#17121f');
    });
    T['T'] = { list: [tree], mode: 'single' };

    // mountain
    var mountain = one(function (x) {
      x.fillStyle = '#4a4a5e'; x.fillRect(0, 0, 16, 16);
      px(x, 7, 1, 2, 1, '#e8ecf5'); px(x, 6, 2, 4, 1, '#e8ecf5'); px(x, 5, 3, 3, 1, '#c8d0e0'); px(x, 8, 3, 3, 1, '#a8b0c8');
      // triangle
      var rows = [[4, 7, 9, '#6a6a80'], [3, 8, 9, '#7a7a90'], [2, 9, 10, '#6a6a80'], [1, 10, 10, '#7a7a90'], [1, 6, 10, '#5a5a70'], [0, 1, 15, '#8a8a9a'], [0, 2, 14, '#6a6a80'], [0, 3, 13, '#7a7a90'], [0, 4, 12, '#5a5a70'], [0, 5, 11, '#6a6a80'], [0, 6, 10, '#4a4a5e'], [0, 7, 9, '#5a5a70']];
      for (var i = 0; i < rows.length; i++) px(x, rows[i][1], 3 + i, rows[i][2] - rows[i][1], 1, rows[i][3]);
      px(x, 2, 4, 2, 1, '#9a9ab0'); px(x, 12, 7, 2, 1, '#4a4a5e'); px(x, 12, 14, 3, 2, '#3a3a4e');
      px(x, 3, 12, 2, 1, '#3a3a4e'); px(x, 0, 15, 16, 1, '#2a2a3a');
    });
    T['M'] = { list: [mountain], mode: 'single' };

    // wasteland rock
    var rock = one(function (x) {
      sandBase(x, 44);
      rr(x, 2, 5, 12, 10, '#2a2030');
      rr(x, 3, 6, 10, 8, '#7a6a5a');
      px(x, 4, 7, 5, 2, '#9a8a78'); px(x, 10, 9, 3, 3, '#5e5044'); px(x, 5, 11, 3, 1, '#5e5044');
      px(x, 3, 13, 10, 1, '#4a3e34');
    });
    T['R'] = { list: [rock], mode: 'single' };

    // castle outer wall K
    var castleK = one(function (x) {
      x.fillStyle = '#2e2650'; x.fillRect(0, 0, 16, 16);
      for (var yy = 0; yy < 16; yy += 4) {
        px(x, 0, yy, 16, 1, '#1c1638'); px(x, 0, yy + 1, 16, 1, '#463a78');
        var off = (yy / 4) % 2 ? 0 : 8;
        px(x, off, yy, 1, 4, '#1c1638'); px(x, (off + 8) % 16, yy, 1, 4, '#1c1638');
      }
      px(x, 3, 6, 2, 1, '#5a4a9a'); px(x, 10, 10, 2, 1, '#5a4a9a');
      px(x, 0, 0, 2, 2, '#1c1638'); px(x, 14, 0, 2, 2, '#1c1638');
    });
    T['K'] = { list: [castleK], mode: 'single' };

    // gate g (both overworld gate and castle exit)
    var gate = one(function (x) {
      x.fillStyle = '#2e2650'; x.fillRect(0, 0, 16, 16);
      px(x, 0, 0, 16, 2, '#463a78');
      rr(x, 3, 2, 10, 14, '#17121f');
      px(x, 4, 4, 8, 12, '#120c1e');
      px(x, 4, 3, 8, 2, '#6a5a9a');
      // portcullis bars
      px(x, 5, 4, 1, 10, '#4a3a2a'); px(x, 8, 4, 1, 10, '#4a3a2a'); px(x, 10, 4, 1, 10, '#4a3a2a');
      px(x, 4, 8, 8, 1, '#4a3a2a');
      px(x, 2, 3, 1, 12, '#f0c040'); px(x, 13, 3, 1, 12, '#f0c040');
      px(x, 0, 15, 16, 1, '#1c1638');
    });
    T['g'] = { list: [gate], mode: 'single' };

    // cave mouth C
    var caveMouth = one(function (x) {
      x.fillStyle = '#4a4a5e'; x.fillRect(0, 0, 16, 16);
      px(x, 2, 1, 12, 2, '#7a7a90'); px(x, 0, 3, 16, 2, '#6a6a80');
      rr(x, 2, 4, 12, 12, '#17121f');
      px(x, 3, 6, 10, 10, '#07050c');
      px(x, 3, 6, 10, 2, '#3a3a4e');
      px(x, 5, 6, 2, 2, '#3a3a4e'); px(x, 10, 6, 2, 3, '#3a3a4e');
      px(x, 2, 15, 12, 1, '#2a2a3a');
      // torch beside
      px(x, 1, 7, 1, 3, '#d9853c'); px(x, 1, 6, 1, 1, '#ffb04a');
    });
    T['C'] = { list: [caveMouth], mode: 'single' };

    // village portal v (wooden gate arch on road)
    var villageGate = one(function (x) {
      roadBase(x, 61);
      px(x, 1, 2, 3, 13, '#17121f'); px(x, 2, 3, 1, 12, '#8a5a2a');
      px(x, 12, 2, 3, 13, '#17121f'); px(x, 13, 3, 1, 12, '#8a5a2a');
      px(x, 1, 1, 14, 3, '#17121f'); px(x, 2, 2, 12, 1, '#b0652a');
      px(x, 4, 3, 8, 2, '#d03a3a'); px(x, 5, 4, 3, 1, '#ffe066'); px(x, 9, 4, 2, 1, '#ffe066');
      px(x, 3, 14, 10, 1, '#8a6a42');
    });
    T['v'] = { list: [villageGate], mode: 'single' };

    // cave floor d
    function caveFloor(seed) {
      return one(function (x) {
        x.fillStyle = '#3a3a52'; x.fillRect(0, 0, 16, 16);
        for (var i = 0; i < 12; i++) {
          var tx = Math.floor(hash(i, 9, seed) * 15), ty = Math.floor(hash(i, 10, seed) * 15);
          px(x, tx, ty, 1 + (i % 2), 1, i % 3 === 0 ? '#2c2c40' : '#4a4a66');
        }
        px(x, 2, 12, 2, 1, '#26263a'); px(x, 11, 4, 2, 1, '#55557a');
      });
    }
    T['d'] = { list: [caveFloor(71), caveFloor(72), caveFloor(73)], mode: 'variant' };

    // cave wall X
    function caveWall(seed) {
      return one(function (x) {
        x.fillStyle = '#15131f'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, '#2a2840');
        px(x, 3, 1, 2, 1, '#4a466a'); px(x, 10, 1, 3, 1, '#3a3658');
        px(x, 4, 6, 4, 1, '#242238'); px(x, 9, 11, 3, 1, '#242238');
        px(x, 1, 9, 1, 4, '#242238'); px(x, 12, 5, 1, 3, '#242238');
        px(x, 13, 13, 2, 1, '#2a2840');
      });
    }
    T['X'] = { list: [caveWall(81), caveWall(82)], mode: 'variant' };

    // torch t (3 frames)
    function torch(frame) {
      return one(function (x) {
        x.fillStyle = '#1e1a30'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, '#332d50');
        px(x, 4, 3, 8, 10, '#17121f');
        px(x, 5, 4, 6, 8, '#3a2c4a');
        px(x, 6, 9, 4, 3, '#6b4423'); px(x, 7, 10, 2, 2, '#8a5a2a');
        // flame
        var f = frame % 3;
        px(x, 6, 4, 4, 4, '#ff8a2a');
        px(x, 7, 2 + (f === 1 ? 1 : 0), 2, 3, '#ffd24a');
        px(x, 8, 1 + (f === 2 ? 1 : 0), 1, 2, '#fff6b0');
        px(x, 5 + f, 5, 1, 2, '#ffb04a');
        px(x, 10 - f, 6, 1, 1, '#ff5a1a');
        px(x, 6, 2, 1, 1, '#ff5a1a'); px(x, 9, 3, 1, 1, '#ffb04a');
      });
    }
    T['t'] = { list: [torch(0), torch(1), torch(2)], mode: 'anim' };

    // cave rock r
    var caveRock = one(function (x) {
      caveFloor(74).getContext && x.drawImage(caveFloor(74), 0, 0);
      rr(x, 2, 4, 12, 11, '#101018');
      rr(x, 3, 5, 10, 9, '#55556e');
      px(x, 4, 6, 4, 2, '#7a7a98'); px(x, 10, 9, 2, 3, '#3c3c52'); px(x, 5, 12, 3, 1, '#3c3c52');
    });
    T['r'] = { list: [caveRock], mode: 'single' };

    // castle floor c
    function castleFloor(seed) {
      return one(function (x) {
        x.fillStyle = '#474160'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 1, '#363048'); px(x, 0, 0, 1, 16, '#363048');
        px(x, 0, 8, 16, 1, '#363048'); px(x, 8, 0, 1, 8, '#363048');
        px(x, 8, 8, 1, 8, '#363048');
        px(x, 2 + Math.floor(hash(1, 1, seed) * 4), 3, 2, 1, '#5a5478');
        px(x, 10, 11, 2, 1, '#3a3450');
      });
    }
    T['c'] = { list: [castleFloor(91), castleFloor(92)], mode: 'variant' };

    // carpet p
    var carpet = one(function (x) {
      x.fillStyle = '#3a2440'; x.fillRect(0, 0, 16, 16);
      px(x, 1, 0, 14, 16, '#7a2340');
      px(x, 2, 0, 1, 16, '#d4a03c'); px(x, 13, 0, 1, 16, '#d4a03c');
      px(x, 6, 6, 4, 4, '#8e2a4a'); px(x, 7, 4, 2, 8, '#a63a5a'); px(x, 4, 7, 8, 2, '#a63a5a');
      px(x, 7, 7, 2, 2, '#d4a03c');
    });
    T['p'] = { list: [carpet], mode: 'single' };

    // castle wall #
    function castleWall(seed) {
      return one(function (x) {
        x.fillStyle = '#1e1732'; x.fillRect(0, 0, 16, 16);
        for (var yy = 0; yy < 16; yy += 4) {
          px(x, 0, yy, 16, 1, '#120e22'); px(x, 0, yy + 1, 16, 1, '#2e2650');
          var off = (yy / 4) % 2 ? 0 : 8;
          px(x, off, yy, 1, 4, '#120e22'); px(x, (off + 8) % 16, yy, 1, 4, '#120e22');
        }
        px(x, 3, 5, 3, 1, '#463a78'); px(x, 10, 10, 2, 1, '#463a78');
      });
    }
    T['#'] = { list: [castleWall(101), castleWall(102)], mode: 'variant' };

    // pillar |
    var pillar = one(function (x) {
      x.fillStyle = '#1e1732'; x.fillRect(0, 0, 16, 16);
      px(x, 3, 0, 10, 16, '#151020');
      px(x, 4, 1, 8, 14, '#5a4a8a');
      px(x, 5, 1, 2, 14, '#9a8ad0'); px(x, 10, 1, 2, 14, '#3a2f68');
      px(x, 2, 0, 12, 2, '#f0c040'); px(x, 3, 1, 8, 1, '#ffe066');
      px(x, 2, 14, 12, 2, '#a67a1a');
    });
    T['|'] = { list: [pillar], mode: 'single' };

    // roofs
    function roofTile(base, dark, light) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        for (var yy = 0; yy < 16; yy += 4) {
          px(x, 0, yy, 16, 1, dark);
          px(x, 0, yy + 1, 16, 1, light);
          var off = (yy / 4) % 2 ? 4 : 0;
          for (var xx = off; xx < 16; xx += 8) px(x, xx, yy + 1, 1, 3, dark);
        }
        px(x, 6, 2, 4, 1, light);
      });
    }
    T['*'] = { list: [roofTile('#3a6fd8', '#203f86', '#7fb2ff')], mode: 'single' };
    T['^'] = { list: [roofTile('#c8403a', '#8e2230', '#ff8a6a')], mode: 'single' };
    T['+'] = { list: [roofTile('#a05a2a', '#6b3818', '#d9853c')], mode: 'single' };
    T['!'] = { list: [roofTile('#e8e2c8', '#a67a1a', '#fff6e0')], mode: 'single' };
    T['%'] = { list: [roofTile('#2f8a5a', '#1d5a3a', '#7ac74f')], mode: 'single' };

    // house wall H
    var wallH = one(function (x) {
      x.fillStyle = '#e8d8b0'; x.fillRect(0, 0, 16, 16);
      px(x, 0, 0, 16, 2, '#6b3d1e');
      px(x, 0, 14, 16, 2, '#6b3d1e');
      px(x, 0, 0, 2, 16, '#8a5a2a'); px(x, 14, 0, 2, 16, '#8a5a2a');
      // window
      px(x, 5, 5, 6, 6, '#6b3d1e'); px(x, 6, 6, 4, 4, '#7fb2ff');
      px(x, 6, 6, 4, 1, '#b8d8ff'); px(x, 8, 6, 1, 4, '#6b3d1e'); px(x, 6, 8, 4, 1, '#6b3d1e');
      px(x, 3, 12, 2, 1, '#c8b488'); px(x, 11, 3, 2, 1, '#c8b488');
    });
    T['H'] = { list: [wallH], mode: 'single' };

    // door D
    var door = one(function (x) {
      x.fillStyle = '#d9853c'; x.fillRect(0, 0, 16, 16);
      px(x, 0, 0, 16, 2, '#8a5a2a');
      rr(x, 2, 2, 12, 14, '#17121f');
      px(x, 3, 4, 10, 11, '#8a5a2a');
      px(x, 3, 3, 10, 2, '#b0652a');
      px(x, 7, 5, 2, 10, '#6b3d1e');
      px(x, 4, 6, 2, 4, '#a06a34'); px(x, 10, 6, 2, 4, '#a06a34');
      px(x, 10, 10, 2, 2, '#f0c040');
      px(x, 2, 15, 12, 1, '#2a1c10');
    });
    T['D'] = { list: [door], mode: 'single' };

    // extra default tiles (L lava, I ice, F fence) for completeness
    function lavaFrame(frame) {
      return one(function (x) {
        x.fillStyle = '#c82a0a'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, '#ff6a1a');
        for (var i = 0; i < 4; i++) {
          var wx = (i * 5 + frame * 3) % 12, wy = 3 + i * 3 + ((frame + i) % 2);
          px(x, wx, wy, 4, 2, '#ff8a2a'); px(x, wx + 1, wy, 2, 1, '#ffe066');
        }
        px(x, 1 + frame * 5, 13, 3, 1, '#ffb04a');
      });
    }
    T['L'] = { list: [lavaFrame(0), lavaFrame(1)], mode: 'anim' };
    var iceBlock = one(function (x) {
      x.fillStyle = '#3a6a9a'; x.fillRect(0, 0, 16, 16);
      rr(x, 2, 3, 12, 11, '#0e2238');
      px(x, 3, 4, 5, 5, '#a8d8f0'); px(x, 8, 6, 4, 6, '#7ab8e0'); px(x, 4, 5, 2, 2, '#ffffff');
    });
    T['I'] = { list: [iceBlock], mode: 'single' };
    var fence = one(function (x) {
      grassBase(x, 33);
      px(x, 2, 5, 2, 9, '#6b3d1e'); px(x, 12, 5, 2, 9, '#6b3d1e'); px(x, 0, 7, 16, 2, '#8a5a2a'); px(x, 0, 11, 16, 2, '#8a5a2a');
    });
    T['F'] = { list: [fence], mode: 'single' };

    return T;
  }

  /* ================= 테마별 타일 세트 (항구·단풍·설원·화산) ================= */
  function buildThemes() {
    var OUTL = '#17121f';
    function one(fn) { var c = mk(16, 16); fn(c.getContext('2d')); return c; }
    function roof(base, dark, light) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        for (var yy = 0; yy < 16; yy += 4) {
          px(x, 0, yy, 16, 1, dark); px(x, 0, yy + 1, 16, 1, light);
          var off = (yy / 4) % 2 ? 4 : 0;
          for (var xx = off; xx < 16; xx += 8) px(x, xx, yy + 1, 1, 3, dark);
        }
        px(x, 6, 2, 4, 1, light);
      });
    }
    function ground(base, d1, d2, seed, acc) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        for (var i = 0; i < 13; i++) {
          var tx = Math.floor(hash(i, 1, seed) * 15), ty = Math.floor(hash(i, 2, seed) * 15);
          px(x, tx, ty, 1 + (i % 2), 1, i % 3 === 0 ? d1 : d2);
        }
        if (acc) { for (var k = 0; k < 3; k++) px(x, Math.floor(hash(k, 5, seed) * 15), Math.floor(hash(k, 6, seed) * 15), 1, 1, acc); }
      });
    }
    function road(base, dark, light, seed, line) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        if (line) {
          for (var yy = 0; yy < 16; yy += 4) { px(x, 0, yy, 16, 1, dark); px(x, 0, yy + 1, 16, 1, light); }
          for (var xx = 0; xx < 16; xx += 8) px(x, xx + ((seed % 2) ? 4 : 0), 0, 1, 16, dark);
        } else {
          for (var i = 0; i < 8; i++) {
            var tx = Math.floor(hash(i, 7, seed) * 15), ty = Math.floor(hash(i, 8, seed) * 15);
            px(x, tx, ty, 1, 1, i % 2 ? dark : light);
          }
          px(x, 0, 0, 16, 1, dark); px(x, 0, 15, 16, 1, dark);
        }
      });
    }
    function waterPair(base, mid, light, dark) {
      function frame(f) {
        return one(function (x) {
          x.fillStyle = base; x.fillRect(0, 0, 16, 16);
          px(x, 0, 0, 16, 2, mid);
          for (var i = 0; i < 3; i++) {
            var wy = 3 + i * 4 + ((f + i) % 2), wx = (i * 5 + f * 3) % 10;
            px(x, wx, wy, 4, 1, light); px(x, wx + 1, wy - 1, 2, 1, light);
            px(x, (wx + 8) % 16, wy + 2, 2, 1, dark);
          }
          px(x, 2 + f * 4, 13, 3, 1, light);
        });
      }
      return [frame(0), frame(1)];
    }
    function wall(base, beam, win, winHi) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, beam); px(x, 0, 14, 16, 2, beam);
        px(x, 0, 0, 2, 16, beam); px(x, 14, 0, 2, 16, beam);
        px(x, 5, 5, 6, 6, beam); px(x, 6, 6, 4, 4, win);
        px(x, 6, 6, 4, 1, winHi); px(x, 8, 6, 1, 4, beam); px(x, 6, 8, 4, 1, beam);
        px(x, 3, 12, 2, 1, beam); px(x, 11, 3, 2, 1, beam);
      });
    }
    function doorTile(base, dark, light, knob) {
      return one(function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, dark);
        rr(x, 2, 2, 12, 14, OUTL);
        px(x, 3, 4, 10, 11, dark); px(x, 3, 3, 10, 2, light);
        px(x, 7, 5, 2, 10, OUTL); px(x, 4, 6, 2, 4, light); px(x, 10, 6, 2, 4, light);
        px(x, 10, 10, 2, 2, knob); px(x, 2, 15, 12, 1, OUTL);
      });
    }
    function caveMouth(rockBase, rockLight, rockDark, glow) {
      return one(function (x) {
        x.fillStyle = rockBase; x.fillRect(0, 0, 16, 16);
        px(x, 2, 1, 12, 2, rockLight); px(x, 0, 3, 16, 2, rockDark);
        rr(x, 2, 4, 12, 12, OUTL); px(x, 3, 6, 10, 10, '#07050c'); px(x, 3, 6, 10, 2, '#2a2a3e');
        px(x, 5, 6, 2, 2, rockLight); px(x, 10, 6, 2, 3, rockDark); px(x, 4, 8, 1, 1, glow); px(x, 11, 10, 1, 1, glow);
        px(x, 2, 15, 12, 1, rockDark); px(x, 1, 7, 1, 3, '#d9853c'); px(x, 1, 6, 1, 1, glow);
      });
    }
    function gateTile(roadBase, roadDark, post, postHi, banner) {
      return one(function (x) {
        x.fillStyle = roadBase; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 1, roadDark); px(x, 0, 15, 16, 1, roadDark);
        px(x, 1, 2, 3, 13, OUTL); px(x, 2, 3, 1, 12, post);
        px(x, 12, 2, 3, 13, OUTL); px(x, 13, 3, 1, 12, post);
        px(x, 1, 1, 14, 3, OUTL); px(x, 2, 2, 12, 1, postHi);
        px(x, 4, 3, 8, 2, banner); px(x, 5, 4, 3, 1, postHi); px(x, 9, 4, 2, 1, postHi);
        px(x, 3, 14, 10, 1, roadDark);
      });
    }
    function torchTile(wallBase, wallTop, flame1, flame2, flame3, glow) {
      return [0, 1, 2].map(function (f) {
        return one(function (x) {
          x.fillStyle = wallBase; x.fillRect(0, 0, 16, 16);
          px(x, 0, 0, 16, 2, wallTop);
          px(x, 4, 3, 8, 10, OUTL); px(x, 5, 4, 6, 8, '#3a2c4a');
          px(x, 6, 9, 4, 3, '#6b4423'); px(x, 7, 10, 2, 2, '#8a5a2a');
          px(x, 6, 4, 4, 4, flame1); px(x, 7, 2 + (f === 1 ? 1 : 0), 2, 3, flame2); px(x, 8, 1 + (f === 2 ? 1 : 0), 1, 2, flame3);
          px(x, 5 + f, 5, 1, 2, flame2); px(x, 10 - f, 6, 1, 1, flame1); px(x, 6, 2, 1, 1, glow); px(x, 9, 3, 1, 1, flame2);
        });
      });
    }
    function rockTile(gFloor, out, mid, hi, shade) {
      return one(function (x) {
        x.drawImage(gFloor, 0, 0);
        rr(x, 2, 4, 12, 11, out); rr(x, 3, 5, 10, 9, mid);
        px(x, 4, 6, 4, 2, hi); px(x, 10, 9, 2, 3, shade); px(x, 5, 12, 3, 1, shade);
      });
    }
    function dungeonSet(o) {
      // generic dungeon overrides: floor d, wall X, torch t, rock r
      var fl = [o.floor(0), o.floor(1), o.floor(2)];
      var wl = [o.wall(0), o.wall(1)];
      return {
        d: { list: fl, mode: 'variant' },
        X: { list: wl, mode: 'variant' },
        t: { list: torchTile(o.wallBase, o.wallTop, o.f1, o.f2, o.f3, o.glow), mode: 'anim' },
        r: { list: [rockTile(fl[0], o.rockOut, o.rockMid, o.rockHi, o.rockShade)], mode: 'single' }
      };
    }
    var TH = {};

    /* ---------- 항구 (푸른 바다·모래·산호) ---------- */
    (function () {
      var sandA = ground('#f0d9a0', '#e0c480', '#ffe8b8', 201, '#f29bb8');
      var sandB = ground('#f0d9a0', '#e0c480', '#ffe8b8', 202, '#7ac74f');
      var wetA = ground('#d8c58a', '#c4b078', '#e8d8a8', 203, '#7ac74f');
      var wetB = one(function (x) { x.drawImage(wetA, 0, 0); px(x, 4, 5, 1, 3, '#4a9a5a'); px(x, 9, 11, 1, 3, '#4a9a5a'); px(x, 10, 10, 1, 1, '#a8e0a0'); });
      var plankA = road('#c9954f', '#8a5a2a', '#e3b26a', 211, true);
      var plankB = one(function (x) { x.drawImage(plankA, 0, 0); px(x, 2, 4, 1, 1, '#5a3a1a'); px(x, 13, 12, 1, 1, '#5a3a1a'); });
      var sea = waterPair('#1f8fd8', '#3fb0f0', '#9fe8ff', '#12589a');
      var foamA = one(function (x) { x.fillStyle = '#1f8fd8'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 3, '#7fd8ff'); px(x, 2, 5, 5, 1, '#d8f4ff'); px(x, 9, 10, 5, 1, '#7fe0ff'); px(x, 4, 13, 3, 1, '#3fb0f0'); });
      var foamB = one(function (x) { x.fillStyle = '#1f8fd8'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 3, '#7fd8ff'); px(x, 7, 6, 5, 1, '#d8f4ff'); px(x, 1, 11, 5, 1, '#7fe0ff'); px(x, 10, 14, 3, 1, '#3fb0f0'); });
      var pier = one(function (x) { x.drawImage(plankA, 0, 0); px(x, 6, 0, 4, 2, '#6b4423'); px(x, 6, 14, 4, 2, '#6b4423'); px(x, 7, 11, 2, 2, '#f0c040'); });
      var palm = one(function (x) {
        x.drawImage(sandA, 0, 0);
        px(x, 6, 12, 3, 4, '#8a5a2a'); px(x, 7, 9, 3, 4, '#a06a34'); px(x, 8, 7, 2, 3, '#8a5a2a');
        px(x, 2, 4, 5, 2, '#2f9a52'); px(x, 9, 4, 5, 2, '#2f9a52'); px(x, 4, 6, 8, 2, '#1d6b3a');
        px(x, 1, 2, 3, 2, '#48b86a'); px(x, 12, 2, 3, 2, '#48b86a'); px(x, 7, 1, 2, 3, '#48b86a');
        px(x, 3, 5, 2, 1, '#7ac74f'); px(x, 10, 5, 2, 1, '#7ac74f'); px(x, 7, 3, 1, 1, '#ffe066'); px(x, 8, 3, 1, 1, '#ffe066');
      });
      var cliff = one(function (x) {
        x.fillStyle = '#8a7a5a'; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 3, '#a89a7a'); px(x, 2, 4, 5, 2, '#b8aa8a'); px(x, 9, 6, 4, 3, '#6a5a42'); px(x, 0, 11, 16, 2, '#6a5a42'); px(x, 5, 13, 6, 1, '#a89a7a');
      });
      var bRock = one(function (x) { x.drawImage(sandA, 0, 0); rr(x, 2, 5, 12, 10, OUTL); rr(x, 3, 6, 10, 8, '#8a8a9a'); px(x, 4, 7, 5, 2, '#b0b0c0'); px(x, 10, 9, 2, 3, '#5e5e6a'); px(x, 5, 11, 3, 1, '#5e5e6a'); });
      var mouth = caveMouth('#3a6a8a', '#5a9ab8', '#1f4a6a', '#7ff0e0');
      var gate = gateTile('#c9954f', '#8a5a2a', '#3a6fd8', '#9fd0ff', '#ffe066');
      var fl0 = one(function (x) { x.fillStyle = '#2f7290'; x.fillRect(0, 0, 16, 16); px(x, 2, 3, 2, 1, '#3a8aa8'); px(x, 9, 6, 3, 1, '#1f4a6a'); px(x, 5, 11, 2, 1, '#3a8aa8'); px(x, 12, 12, 1, 1, '#f29bb8'); px(x, 3, 8, 1, 1, '#7ff0e0'); });
      var fl1 = one(function (x) { x.fillStyle = '#2f7290'; x.fillRect(0, 0, 16, 16); px(x, 6, 2, 3, 1, '#3a8aa8'); px(x, 1, 9, 2, 1, '#1f4a6a'); px(x, 10, 11, 3, 1, '#3a8aa8'); px(x, 4, 13, 1, 1, '#f29bb8'); px(x, 13, 4, 1, 1, '#7ff0e0'); });
      var fl2 = one(function (x) { x.fillStyle = '#2f7290'; x.fillRect(0, 0, 16, 16); px(x, 11, 2, 2, 1, '#3a8aa8'); px(x, 4, 6, 3, 1, '#1f4a6a'); px(x, 8, 13, 2, 1, '#3a8aa8'); px(x, 2, 11, 1, 1, '#f29bb8'); px(x, 12, 8, 1, 1, '#7ff0e0'); });
      var wl0 = one(function (x) { x.fillStyle = '#0b2538'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#1f6a8a'); px(x, 3, 1, 3, 1, '#4a9ab8'); px(x, 10, 1, 2, 1, '#2f7a9a'); px(x, 4, 6, 4, 1, '#0e2e48'); px(x, 9, 11, 3, 1, '#0e2e48'); px(x, 12, 5, 1, 1, '#f29bb8'); px(x, 2, 10, 1, 1, '#7ff0e0'); });
      var wl1 = one(function (x) { x.fillStyle = '#0b2538'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#1f6a8a'); px(x, 3, 1, 2, 1, '#4a9ab8'); px(x, 9, 1, 3, 1, '#2f7a9a'); px(x, 8, 6, 4, 1, '#0e2e48'); px(x, 3, 12, 3, 1, '#0e2e48'); px(x, 5, 8, 1, 1, '#f29bb8'); px(x, 11, 10, 1, 1, '#7ff0e0'); });
      var T = {
        ',': { list: [sandA, sandB], mode: 'variant' },
        '"': { list: [wetA, wetB], mode: 'variant' },
        '=': { list: [plankA, plankB], mode: 'variant' },
        'W': { list: sea, mode: 'anim' },
        'B': { list: [pier], mode: 'single' },
        'T': { list: [palm], mode: 'single' },
        'M': { list: [cliff], mode: 'single' },
        'R': { list: [bRock], mode: 'single' },
        'C': { list: [mouth], mode: 'single' },
        'v': { list: [gate], mode: 'single' },
        '*': { list: [roof('#2a6fd8', '#1a4a9a', '#7fb2ff')], mode: 'single' },
        '^': { list: [roof('#c8403a', '#8e2230', '#ff8a6a')], mode: 'single' },
        '+': { list: [roof('#a05a2a', '#6b3818', '#d9853c')], mode: 'single' },
        '!': { list: [roof('#d8e8f0', '#6aa8c8', '#ffffff')], mode: 'single' },
        '%': { list: [roof('#2a9a9a', '#1a6a6a', '#7fe0d8')], mode: 'single' },
        'H': { list: [wall('#eef4f8', '#3a6fd8', '#7fb2ff', '#d8f0ff')], mode: 'single' },
        'D': { list: [doorTile('#c9954f', '#2a6fb8', '#7fb2ff', '#ffe066')], mode: 'single' }
      };
      var ds = dungeonSet({
        wallBase: '#0b2538', wallTop: '#1a5470', f1: '#2ab8c8', f2: '#7ff0e0', f3: '#e8ffff', glow: '#7ff0e0',
        floor: function (k) { return [fl0, fl1, fl2][k % 3]; },
        wall: function (k) { return k ? wl1 : wl0; },
        rockOut: '#0e2238', rockMid: '#c2557a', rockHi: '#ff9ab8', rockShade: '#8a3050'
      });
      for (var k in ds) T[k] = ds[k];
      TH.port = T;
    })();

    /* ---------- 단풍 (붉은 단풍·황금 들판·고대 유적) ---------- */
    (function () {
      var gA = ground('#c98a3a', '#a86a24', '#e8b05a', 301, '#d03a3a');
      var gB = ground('#c98a3a', '#a86a24', '#e8b05a', 302, '#ffb04a');
      var leafA = ground('#b85a2a', '#8e3a18', '#d87a3a', 303, '#ffe066');
      var leafB = one(function (x) { x.drawImage(leafA, 0, 0); px(x, 3, 4, 2, 1, '#d03a3a'); px(x, 10, 9, 2, 1, '#ffe066'); px(x, 6, 12, 1, 1, '#ff8a2a'); });
      var dirt = road('#b07a4a', '#8a5a30', '#cfa06a', 311, false);
      var dirtB = road('#b07a4a', '#8a5a30', '#cfa06a', 312, false);
      var lake = waterPair('#2a7a8a', '#3a9aaa', '#7fd8e0', '#1a4a5a');
      var bridge = one(function (x) { x.fillStyle = '#9a6a3a'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#6b4423'); px(x, 0, y + 1, 16, 1, '#b98550'); } px(x, 0, 0, 2, 16, '#6b4423'); px(x, 14, 0, 2, 16, '#6b4423'); px(x, 1, 0, 1, 16, '#d4a36a'); px(x, 14, 0, 1, 16, '#d4a36a'); });
      var maple = one(function (x) {
        x.drawImage(gA, 0, 0);
        px(x, 6, 10, 4, 5, '#5a3a1a'); px(x, 6, 10, 1, 5, '#7a4a24'); px(x, 8, 9, 1, 1, '#5a3a1a'); px(x, 9, 8, 1, 1, '#5a3a1a');
        rr(x, 2, 1, 12, 9, OUTL); rr(x, 3, 2, 10, 7, '#b83a2a');
        px(x, 4, 3, 6, 2, '#e05a3a'); px(x, 5, 5, 6, 2, '#ff8a4a'); px(x, 4, 4, 2, 1, '#ffd06a'); px(x, 9, 6, 3, 2, '#8e2230');
        px(x, 2, 9, 12, 1, OUTL); px(x, 8, 2, 2, 2, '#ffb04a');
      });
      var mountain = one(function (x) {
        x.fillStyle = '#6a4a3a'; x.fillRect(0, 0, 16, 16);
        px(x, 7, 1, 2, 1, '#ffd06a'); px(x, 6, 2, 4, 1, '#e8b05a'); px(x, 5, 3, 3, 1, '#c9884a'); px(x, 8, 3, 3, 1, '#a87a4a');
        var rows = [[4, 7, 9, '#8a5a3a'], [3, 8, 9, '#7a4a2a'], [2, 9, 10, '#8a5a3a'], [1, 10, 10, '#7a4a2a'], [1, 6, 10, '#6a3a1a'], [0, 1, 15, '#9a6a4a'], [0, 2, 14, '#8a5a3a'], [0, 3, 13, '#7a4a2a'], [0, 4, 12, '#6a3a2a'], [0, 5, 11, '#8a5a3a'], [0, 6, 10, '#6a4a3a'], [0, 7, 9, '#7a4a2a']];
        for (var i = 0; i < rows.length; i++) px(x, rows[i][1], 3 + i, rows[i][2] - rows[i][1], 1, rows[i][3]);
        px(x, 2, 4, 2, 1, '#b88a5a'); px(x, 12, 7, 2, 1, '#5a3a2a'); px(x, 0, 15, 16, 1, '#3a2a1a');
      });
      var aRock = one(function (x) { x.drawImage(gA, 0, 0); rr(x, 2, 5, 12, 10, OUTL); rr(x, 3, 6, 10, 8, '#9a6a4a'); px(x, 4, 7, 5, 2, '#c08a5a'); px(x, 10, 9, 3, 3, '#6a4a34'); px(x, 5, 11, 3, 1, '#6a4a34'); });
      var mouth = caveMouth('#7a5a3a', '#a8865a', '#4a3420', '#ffb04a');
      var gate = gateTile('#b07a4a', '#8a5a30', '#6b4423', '#d9853c', '#d03a3a');
      var fence = one(function (x) { x.drawImage(gA, 0, 0); px(x, 2, 5, 2, 9, '#5a3a1a'); px(x, 12, 5, 2, 9, '#5a3a1a'); px(x, 0, 7, 16, 2, '#8a5a30'); px(x, 0, 11, 16, 2, '#8a5a30'); px(x, 0, 7, 16, 1, '#b07a4a'); });
      var fl0 = one(function (x) { x.fillStyle = '#b89a6a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#8a6a3a'); px(x, 0, 8, 16, 1, '#8a6a3a'); px(x, 8, 0, 1, 8, '#8a6a3a'); px(x, 4, 8, 1, 8, '#8a6a3a'); px(x, 2, 3, 2, 1, '#d8b87a'); px(x, 10, 11, 2, 1, '#a8865a'); px(x, 12, 4, 1, 1, '#ffe066'); });
      var fl1 = one(function (x) { x.fillStyle = '#b0946a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#8a6a3a'); px(x, 0, 8, 16, 1, '#8a6a3a'); px(x, 8, 0, 1, 8, '#8a6a3a'); px(x, 4, 8, 1, 8, '#8a6a3a'); px(x, 5, 12, 2, 1, '#d8b87a'); px(x, 11, 2, 1, 1, '#ffe066'); px(x, 2, 9, 2, 1, '#6a8a3a'); });
      var fl2 = one(function (x) { x.fillStyle = '#b89a6a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#8a6a3a'); px(x, 0, 8, 16, 1, '#8a6a3a'); px(x, 8, 0, 1, 8, '#8a6a3a'); px(x, 4, 8, 1, 8, '#8a6a3a'); px(x, 11, 12, 1, 1, '#ffe066'); px(x, 3, 2, 1, 1, '#6a8a3a'); px(x, 9, 11, 2, 2, '#8a6a3a'); });
      var wl0 = one(function (x) { x.fillStyle = '#5a4a3a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#8a7a5a'); px(x, 0, 7, 16, 1, '#3a2a1a'); px(x, 0, 15, 16, 1, '#3a2a1a'); px(x, 8, 0, 1, 16, '#3a2a1a'); px(x, 2, 4, 2, 1, '#6a8a3a'); px(x, 11, 11, 2, 1, '#6a8a3a'); px(x, 5, 12, 2, 1, '#ffb04a'); });
      var wl1 = one(function (x) { x.fillStyle = '#54443a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#8a7a5a'); px(x, 0, 7, 16, 1, '#3a2a1a'); px(x, 0, 15, 16, 1, '#3a2a1a'); px(x, 8, 0, 1, 16, '#3a2a1a'); px(x, 4, 3, 2, 1, '#ffb04a'); px(x, 10, 9, 2, 1, '#6a8a3a'); px(x, 2, 12, 2, 1, '#6a8a3a'); });
      var T = {
        ',': { list: [gA, gB], mode: 'variant' },
        '"': { list: [leafA, leafB], mode: 'variant' },
        '=': { list: [dirt, dirtB], mode: 'variant' },
        'W': { list: lake, mode: 'anim' },
        'B': { list: [bridge], mode: 'single' },
        'T': { list: [maple], mode: 'single' },
        'M': { list: [mountain], mode: 'single' },
        'R': { list: [aRock], mode: 'single' },
        'C': { list: [mouth], mode: 'single' },
        'v': { list: [gate], mode: 'single' },
        'F': { list: [fence], mode: 'single' },
        '*': { list: [roof('#a82a2a', '#6a1414', '#e85a4a')], mode: 'single' },
        '^': { list: [roof('#d86a2a', '#8a3a12', '#ffa04a')], mode: 'single' },
        '+': { list: [roof('#8a5a2a', '#5a3414', '#c9884a')], mode: 'single' },
        '!': { list: [roof('#e8b24c', '#a67a1a', '#fff0b0')], mode: 'single' },
        '%': { list: [roof('#b83a4a', '#7a1a2a', '#ff8a8a')], mode: 'single' },
        'H': { list: [wall('#e8c888', '#7a4a24', '#ffd88a', '#fff0c0')], mode: 'single' },
        'D': { list: [doorTile('#c98a4a', '#8a4a24', '#d9853c', '#ffe066')], mode: 'single' }
      };
      var ds = dungeonSet({
        wallBase: '#3a2e22', wallTop: '#6a5a3a', f1: '#ff8a2a', f2: '#ffd24a', f3: '#fff6b0', glow: '#ffd24a',
        floor: function (k) { return [fl0, fl1, fl2][k % 3]; },
        wall: function (k) { return k ? wl1 : wl0; },
        rockOut: '#1a1410', rockMid: '#8a7a5a', rockHi: '#b8a882', rockShade: '#5a4a34'
      });
      for (var k in ds) T[k] = ds[k];
      TH.autumn = T;
    })();

    /* ---------- 설원 (하얀 눈·온천 김·얼음 동굴) ---------- */
    (function () {
      var snowA = ground('#eaf2ff', '#d0e0f8', '#ffffff', 401, '#bfe0ff');
      var snowB = ground('#eaf2ff', '#d0e0f8', '#ffffff', 402, '#ffffff');
      var deepA = ground('#d8e8fa', '#b8d0f0', '#f4faff', 403, '#9fc8ea');
      var deepB = one(function (x) { x.drawImage(deepA, 0, 0); px(x, 4, 5, 2, 1, '#ffffff'); px(x, 10, 11, 2, 1, '#ffffff'); });
      var path = road('#c8d8f0', '#a8bce0', '#f4faff', 411, false);
      var pathB = road('#c8d8f0', '#a8bce0', '#f4faff', 412, false);
      var hot = waterPair('#4aa8d8', '#7fd0f0', '#c8f4ff', '#2a6aa8');
      var hot2 = one(function (x) { x.fillStyle = '#4aa8d8'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#7fd0f0'); px(x, 2, 4, 5, 1, '#e8fbff'); px(x, 9, 8, 4, 1, '#c8f4ff'); px(x, 3, 10, 4, 2, 'rgba(255,255,255,0.75)'); px(x, 10, 2, 4, 2, 'rgba(255,255,255,0.65)'); });
      var iceBridge = one(function (x) { x.fillStyle = '#9ab8d8'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#5a7aa8'); px(x, 0, y + 1, 16, 1, '#d8ecff'); } px(x, 0, 0, 2, 16, '#5a7aa8'); px(x, 14, 0, 2, 16, '#5a7aa8'); px(x, 4, 2, 1, 1, '#ffffff'); px(x, 11, 9, 1, 1, '#ffffff'); });
      var pine = one(function (x) {
        x.drawImage(snowA, 0, 0);
        px(x, 7, 11, 2, 4, '#5a3a1a');
        px(x, 4, 8, 8, 3, '#1d5a4a'); px(x, 5, 5, 6, 3, '#2a7a5a'); px(x, 6, 2, 4, 3, '#2f8a6a');
        px(x, 5, 8, 6, 1, '#ffffff'); px(x, 6, 5, 4, 1, '#eaf6ff'); px(x, 7, 2, 2, 1, '#ffffff'); px(x, 8, 0, 1, 2, '#2f8a6a');
        px(x, 3, 10, 2, 1, '#d8e8fa'); px(x, 11, 10, 2, 1, '#d8e8fa');
      });
      var mountain = one(function (x) {
        x.fillStyle = '#4a5a7a'; x.fillRect(0, 0, 16, 16);
        px(x, 6, 1, 4, 1, '#ffffff'); px(x, 5, 2, 6, 1, '#eef6ff'); px(x, 4, 3, 3, 1, '#d8ecff'); px(x, 9, 3, 3, 1, '#c8e0f8');
        var rows = [[4, 7, 9, '#6a7a9a'], [3, 8, 9, '#5a6a8a'], [2, 9, 10, '#6a7a9a'], [1, 10, 10, '#5a6a8a'], [1, 6, 10, '#4a5a7a'], [0, 1, 15, '#8a9ab8'], [0, 2, 14, '#6a7a9a'], [0, 3, 13, '#7a8aa8'], [0, 4, 12, '#5a6a8a'], [0, 5, 11, '#6a7a9a'], [0, 6, 10, '#4a5a7a'], [0, 7, 9, '#5a6a8a']];
        for (var i = 0; i < rows.length; i++) px(x, rows[i][1], 3 + i, rows[i][2] - rows[i][1], 1, rows[i][3]);
        px(x, 2, 4, 2, 1, '#eef6ff'); px(x, 12, 7, 2, 1, '#3a4a6a'); px(x, 0, 15, 16, 1, '#2a3a5a');
      });
      var sRock = one(function (x) { x.drawImage(snowA, 0, 0); rr(x, 2, 5, 12, 10, OUTL); rr(x, 3, 6, 10, 8, '#8a9ab8'); px(x, 4, 6, 8, 2, '#ffffff'); px(x, 10, 9, 3, 3, '#5a6a8a'); px(x, 5, 11, 3, 1, '#5a6a8a'); });
      var mouth = one(function (x) {
        x.fillStyle = '#4a6a8a'; x.fillRect(0, 0, 16, 16);
        px(x, 2, 1, 12, 2, '#7fa8d0'); px(x, 0, 3, 16, 2, '#5a7a9a');
        rr(x, 2, 4, 12, 12, OUTL); px(x, 3, 6, 10, 10, '#07050c'); px(x, 3, 6, 10, 2, '#2a3a5a');
        px(x, 4, 8, 2, 3, '#7fe0ff'); px(x, 11, 7, 2, 3, '#b8e8ff'); px(x, 5, 6, 2, 2, '#d8f4ff'); px(x, 1, 7, 1, 3, '#b8e8ff');
        px(x, 2, 15, 12, 1, '#3a5a7a');
      });
      var gate = gateTile('#c8d8f0', '#a8bce0', '#2a6a5a', '#7ac74f', '#d03a3a');
      var iceBlock = one(function (x) { x.fillStyle = '#5a8ab8'; x.fillRect(0, 0, 16, 16); rr(x, 2, 3, 12, 11, '#0e2238'); px(x, 3, 4, 5, 5, '#c8f0ff'); px(x, 8, 6, 4, 6, '#8fd0f0'); px(x, 4, 5, 2, 2, '#ffffff'); px(x, 11, 3, 1, 1, '#ffffff'); });
      var fl0 = one(function (x) { x.fillStyle = '#9fd0ec'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#7ab8e0'); px(x, 3, 3, 5, 1, '#e8f8ff'); px(x, 9, 7, 4, 1, '#7ab8e0'); px(x, 2, 11, 6, 1, '#c8ecff'); px(x, 7, 4, 1, 4, '#e8f8ff'); });
      var fl1 = one(function (x) { x.fillStyle = '#a8d8f0'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#7ab8e0'); px(x, 10, 2, 4, 1, '#e8f8ff'); px(x, 2, 6, 5, 1, '#7ab8e0'); px(x, 6, 9, 1, 4, '#e8f8ff'); px(x, 8, 12, 5, 1, '#c8ecff'); });
      var fl2 = one(function (x) { x.fillStyle = '#9fd0ec'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#7ab8e0'); px(x, 5, 2, 6, 1, '#e8f8ff'); px(x, 11, 10, 3, 1, '#7ab8e0'); px(x, 2, 13, 4, 1, '#c8ecff'); px(x, 8, 4, 1, 5, '#e8f8ff'); });
      var wl0 = one(function (x) { x.fillStyle = '#1a3a5a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#3a6a9a'); px(x, 3, 1, 3, 1, '#8fd0f0'); px(x, 10, 1, 2, 1, '#4a7ab0'); px(x, 4, 6, 4, 1, '#12304a'); px(x, 9, 11, 3, 1, '#12304a'); px(x, 12, 5, 1, 6, '#8fd0f0'); px(x, 5, 12, 1, 1, '#d8f4ff'); });
      var wl1 = one(function (x) { x.fillStyle = '#16344f'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#3a6a9a'); px(x, 3, 1, 2, 1, '#8fd0f0'); px(x, 9, 1, 3, 1, '#4a7ab0'); px(x, 8, 6, 4, 1, '#12304a'); px(x, 3, 12, 3, 1, '#12304a'); px(x, 4, 5, 1, 7, '#8fd0f0'); px(x, 11, 11, 1, 1, '#d8f4ff'); });
      var T = {
        ',': { list: [snowA, snowB], mode: 'variant' },
        '"': { list: [deepA, deepB], mode: 'variant' },
        '=': { list: [path, pathB], mode: 'variant' },
        'W': { list: hot2 ? [hot[0], hot2] : hot, mode: 'anim' },
        'B': { list: [iceBridge], mode: 'single' },
        'T': { list: [pine], mode: 'single' },
        'M': { list: [mountain], mode: 'single' },
        'R': { list: [sRock], mode: 'single' },
        'C': { list: [mouth], mode: 'single' },
        'v': { list: [gate], mode: 'single' },
        'I': { list: [iceBlock], mode: 'single' },
        '*': { list: [roof('#5a8ac8', '#2a4a8a', '#ffffff')], mode: 'single' },
        '^': { list: [roof('#a84a3a', '#6a2a1a', '#e8eef8')], mode: 'single' },
        '+': { list: [roof('#8a5a2a', '#5a3414', '#e8f4ff')], mode: 'single' },
        '!': { list: [roof('#eef6ff', '#9ab8d8', '#ffffff')], mode: 'single' },
        '%': { list: [roof('#2a6a5a', '#174a3e', '#c8ecff')], mode: 'single' },
        'H': { list: [wall('#b07a4a', '#6a3f20', '#8fd0f0', '#d8f4ff')], mode: 'single' },
        'D': { list: [doorTile('#9a5a2a', '#7a3f1a', '#d9853c', '#ffe066')], mode: 'single' }
      };
      var ds = dungeonSet({
        wallBase: '#1a3a5a', wallTop: '#3a6a9a', f1: '#2a8ad8', f2: '#7fe0ff', f3: '#e8ffff', glow: '#7fe0ff',
        floor: function (k) { return [fl0, fl1, fl2][k % 3]; },
        wall: function (k) { return k ? wl1 : wl0; },
        rockOut: '#0e2238', rockMid: '#8fd0f0', rockHi: '#e8fbff', rockShade: '#4a8ab8'
      });
      for (var k in ds) T[k] = ds[k];
      TH.snow = T;
    })();

    /* ---------- 화산 (용암·흑요석·마왕성) ---------- */
    (function () {
      var gA = ground('#3a2a34', '#2a1a24', '#5a3a44', 501, '#ff8a2a');
      var gB = ground('#3a2a34', '#2a1a24', '#5a3a44', 502, '#c8402a');
      var emberA = ground('#4a2a2a', '#3a1a1a', '#6a3a3a', 503, '#ffb04a');
      var emberB = one(function (x) { x.drawImage(emberA, 0, 0); px(x, 3, 4, 2, 1, '#ff6a1a'); px(x, 10, 10, 1, 1, '#ffe066'); });
      var basalt = road('#5a4a52', '#3a2a32', '#7a6a72', 511, false);
      var basaltB = one(function (x) { x.drawImage(basalt, 0, 0); px(x, 3, 5, 4, 1, '#2a1a22'); px(x, 9, 10, 3, 1, '#2a1a22'); px(x, 6, 8, 1, 1, '#ff6a1a'); });
      function lavaFrame(f) {
        return one(function (x) {
          x.fillStyle = '#c82a0a'; x.fillRect(0, 0, 16, 16);
          px(x, 0, 0, 16, 2, '#ff6a1a');
          for (var i = 0; i < 4; i++) {
            var wx = (i * 5 + f * 3) % 12, wy = 3 + i * 3 + ((f + i) % 2);
            px(x, wx, wy, 4, 2, '#ff8a2a'); px(x, wx + 1, wy, 2, 1, '#ffe066');
            px(x, (wx + 7) % 16, wy + 1, 2, 1, '#6a0a0a');
          }
          px(x, 1 + f * 5, 13, 3, 1, '#ffb04a');
        });
      }
      var lava = [lavaFrame(0), lavaFrame(1)];
      var bridge = one(function (x) { x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#1a0e18'); px(x, 0, y + 1, 16, 1, '#5a465a'); } px(x, 0, 0, 2, 16, '#1a0e18'); px(x, 14, 0, 2, 16, '#1a0e18'); px(x, 4, 5, 3, 1, '#ff6a1a'); px(x, 10, 11, 3, 1, '#ff8a2a'); });
      var deadTree = one(function (x) {
        x.drawImage(gA, 0, 0);
        px(x, 7, 5, 2, 10, '#2a1a22'); px(x, 6, 11, 1, 3, '#1a0e14'); px(x, 9, 12, 1, 2, '#1a0e14');
        px(x, 3, 5, 4, 1, '#2a1a22'); px(x, 9, 4, 4, 1, '#2a1a22'); px(x, 2, 4, 2, 1, '#2a1a22'); px(x, 11, 3, 2, 1, '#2a1a22');
        px(x, 3, 5, 1, 1, '#ff8a2a'); px(x, 12, 3, 1, 1, '#ffb04a'); px(x, 8, 2, 1, 1, '#ff6a1a');
      });
      var volcanoPeak = one(function (x) {
        x.fillStyle = '#4a2a3a'; x.fillRect(0, 0, 16, 16);
        px(x, 6, 0, 4, 2, '#ff6a1a'); px(x, 7, 1, 2, 1, '#ffe066');
        var rows = [[5, 6, 10, '#6a3a4a'], [4, 7, 9, '#5a2e3e'], [3, 8, 9, '#6a3a4a'], [2, 9, 10, '#5a2e3e'], [1, 10, 10, '#4a2434'], [1, 6, 10, '#3a1e2a'], [0, 1, 15, '#7a4a5a'], [0, 2, 14, '#5a2e3e'], [0, 3, 13, '#6a3a4a'], [0, 4, 12, '#4a2434'], [0, 5, 11, '#5a2e3e'], [0, 6, 10, '#3a1e2a'], [0, 7, 9, '#4a2434']];
        for (var i = 0; i < rows.length; i++) px(x, rows[i][1], 3 + i, rows[i][2] - rows[i][1], 1, rows[i][3]);
        px(x, 5, 6, 1, 4, '#ff6a1a'); px(x, 10, 9, 1, 4, '#ff8a2a'); px(x, 2, 4, 2, 1, '#8a5a6a'); px(x, 0, 15, 16, 1, '#1e0e18');
      });
      var vRock = one(function (x) { x.drawImage(gA, 0, 0); rr(x, 2, 5, 12, 10, OUTL); rr(x, 3, 6, 10, 8, '#5a4652'); px(x, 4, 7, 5, 2, '#8a6a78'); px(x, 10, 9, 3, 3, '#2a1a24'); px(x, 5, 11, 3, 1, '#ff6a1a'); });
      var mouth = one(function (x) {
        x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 16, 16);
        px(x, 2, 1, 12, 2, '#6a3a4a'); px(x, 0, 3, 16, 2, '#4a2434');
        rr(x, 2, 4, 12, 12, OUTL); px(x, 3, 6, 10, 10, '#0a0408'); px(x, 3, 6, 10, 2, '#2a0e18');
        px(x, 4, 8, 2, 4, '#ff4a2a'); px(x, 11, 7, 2, 4, '#ff8a2a'); px(x, 5, 6, 2, 2, '#ffb04a'); px(x, 1, 7, 1, 3, '#ff6a1a');
        px(x, 2, 15, 12, 1, '#1e0e18');
      });
      var gate = gateTile('#5a4a52', '#3a2a32', '#4a2a6a', '#9a7ad0', '#d03a4a');
      var fl0 = one(function (x) { x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#22141e'); px(x, 0, 8, 16, 1, '#22141e'); px(x, 7, 0, 1, 16, '#22141e'); px(x, 3, 4, 2, 1, '#5a4652'); px(x, 10, 11, 2, 1, '#5a4652'); px(x, 11, 4, 1, 1, '#ff6a1a'); });
      var fl1 = one(function (x) { x.fillStyle = '#3e2c3e'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#22141e'); px(x, 0, 8, 16, 1, '#22141e'); px(x, 7, 0, 1, 16, '#22141e'); px(x, 4, 11, 2, 1, '#5a4652'); px(x, 2, 3, 1, 1, '#ff8a2a'); px(x, 11, 12, 2, 1, '#5a4652'); });
      var fl2 = one(function (x) { x.fillStyle = '#382634'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#22141e'); px(x, 0, 8, 16, 1, '#22141e'); px(x, 7, 0, 1, 16, '#22141e'); px(x, 11, 4, 2, 1, '#5a4652'); px(x, 3, 12, 2, 1, '#5a4652'); px(x, 12, 12, 1, 1, '#ff6a1a'); });
      var wl0 = one(function (x) { x.fillStyle = '#1a1018'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#2e1e2a'); px(x, 0, 7, 16, 1, '#0e080e'); px(x, 0, 15, 16, 1, '#0e080e'); px(x, 8, 0, 1, 16, '#0e080e'); px(x, 2, 4, 2, 1, '#3e2c3e'); px(x, 11, 11, 2, 1, '#ff4a2a'); });
      var wl1 = one(function (x) { x.fillStyle = '#1c121c'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#2e1e2a'); px(x, 0, 7, 16, 1, '#0e080e'); px(x, 0, 15, 16, 1, '#0e080e'); px(x, 8, 0, 1, 16, '#0e080e'); px(x, 4, 3, 2, 1, '#3e2c3e'); px(x, 11, 12, 1, 1, '#ff8a2a'); px(x, 3, 11, 2, 1, '#3e2c3e'); });
      var demonFloor = one(function (x) { x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#2a1a2a'); px(x, 0, 0, 1, 16, '#2a1a2a'); px(x, 0, 8, 16, 1, '#2a1a2a'); px(x, 8, 0, 1, 8, '#2a1a2a'); px(x, 8, 8, 1, 8, '#2a1a2a'); px(x, 3, 4, 2, 1, '#5a3a4a'); px(x, 10, 10, 2, 2, '#2a1a2a'); px(x, 12, 4, 1, 1, '#ff6a1a'); });
      var demonCarpet = one(function (x) { x.fillStyle = '#3a1a2a'; x.fillRect(0, 0, 16, 16); px(x, 1, 0, 14, 16, '#7a1a2a'); px(x, 2, 0, 1, 16, '#d4a03c'); px(x, 13, 0, 1, 16, '#d4a03c'); px(x, 6, 6, 4, 4, '#8e2a3a'); px(x, 7, 4, 2, 8, '#a63a4a'); px(x, 4, 7, 8, 2, '#a63a4a'); px(x, 7, 7, 2, 2, '#ff8a2a'); });
      var demonWall = one(function (x) { x.fillStyle = '#1a1018'; x.fillRect(0, 0, 16, 16); for (var yy = 0; yy < 16; yy += 4) { px(x, 0, yy, 16, 1, '#0e080e'); px(x, 0, yy + 1, 16, 1, '#2e1e2a'); var off = (yy / 4) % 2 ? 0 : 8; px(x, off, yy, 1, 4, '#0e080e'); px(x, (off + 8) % 16, yy, 1, 4, '#0e080e'); } px(x, 3, 5, 3, 1, '#5a3a4a'); px(x, 10, 10, 2, 1, '#ff4a2a'); });
      var pillar = one(function (x) { x.fillStyle = '#1a1018'; x.fillRect(0, 0, 16, 16); px(x, 3, 0, 10, 16, '#150c14'); px(x, 4, 1, 8, 14, '#4a2a5a'); px(x, 5, 1, 2, 14, '#8a6ab8'); px(x, 10, 1, 2, 14, '#2a1a3a'); px(x, 2, 0, 12, 2, '#d03a4a'); px(x, 3, 1, 8, 1, '#ff8a8a'); px(x, 2, 14, 12, 2, '#7a1a2a'); });
      var demonGate = one(function (x) { x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 1, '#22141e'); px(x, 0, 15, 16, 1, '#22141e'); px(x, 1, 2, 3, 13, OUTL); px(x, 2, 3, 1, 12, '#4a2a5a'); px(x, 12, 2, 3, 13, OUTL); px(x, 13, 3, 1, 12, '#4a2a5a'); px(x, 1, 1, 14, 3, OUTL); px(x, 2, 2, 12, 1, '#8a6ab8'); px(x, 4, 3, 8, 2, '#d03a4a'); px(x, 5, 4, 3, 1, '#ffe066'); px(x, 9, 4, 2, 1, '#ffe066'); });
      var T = {
        ',': { list: [gA, gB], mode: 'variant' },
        '"': { list: [emberA, emberB], mode: 'variant' },
        '=': { list: [basalt, basaltB], mode: 'variant' },
        'W': { list: lava, mode: 'anim' },
        'L': { list: lava, mode: 'anim' },
        'B': { list: [bridge], mode: 'single' },
        'T': { list: [deadTree], mode: 'single' },
        'M': { list: [volcanoPeak], mode: 'single' },
        'R': { list: [vRock], mode: 'single' },
        'C': { list: [mouth], mode: 'single' },
        'v': { list: [gate], mode: 'single' },
        'g': { list: [demonGate], mode: 'single' },
        'c': { list: [demonFloor], mode: 'single' },
        'p': { list: [demonCarpet], mode: 'single' },
        '#': { list: [demonWall], mode: 'single' },
        '|': { list: [pillar], mode: 'single' },
        '*': { list: [roof('#4a3a6a', '#2a1a4a', '#8a7ab8')], mode: 'single' },
        '^': { list: [roof('#8a2a2a', '#4a0a0a', '#ff5a4a')], mode: 'single' },
        '+': { list: [roof('#5a4a52', '#3a2a32', '#8a7a82')], mode: 'single' },
        '!': { list: [roof('#8a8a9a', '#4a4a5a', '#c8c8d8')], mode: 'single' },
        '%': { list: [roof('#c84a1a', '#7a1a0a', '#ffb04a')], mode: 'single' },
        'H': { list: [wall('#3a2a3a', '#6a3a5a', '#ff8a2a', '#ffe066')], mode: 'single' },
        'D': { list: [doorTile('#4a2a3a', '#1a0e14', '#7a2a3a', '#ffe066')], mode: 'single' }
      };
      var ds = dungeonSet({
        wallBase: '#1a1018', wallTop: '#3a2a3a', f1: '#ff4a2a', f2: '#ffb04a', f3: '#ffe066', glow: '#ff6a1a',
        floor: function (k) { return [fl0, fl1, fl2][k % 3]; },
        wall: function (k) { return k ? wl1 : wl0; },
        rockOut: '#0e080e', rockMid: '#6a4a4a', rockHi: '#a87a6a', rockShade: '#3a2a2a'
      });
      for (var k in ds) T[k] = ds[k];
      T['t'] = { list: torchTile('#1a1018', '#3a2a3a', '#ff4a2a', '#ff8a2a', '#ffe066', '#ff6a1a'), mode: 'anim' };
      TH.volcano = T;
    })();

    /* ================= 6~10장 신규 테마 (사막 · 하늘 · 용암 · 수정 · 심연) ================= */
    function dfloor(base, line, hi, seed) {
      return function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 1, line); px(x, 0, 8, 16, 1, line); px(x, 8, 0, 1, 8, line); px(x, 4, 8, 1, 8, line);
        for (var i = 0; i < 3; i++) px(x, 2 + Math.floor(hash(i, 3, seed) * 11), 2 + Math.floor(hash(i, 4, seed) * 11), 2, 1, hi);
      };
    }
    function dwall(base, top, dot, seed) {
      return function (x) {
        x.fillStyle = base; x.fillRect(0, 0, 16, 16);
        px(x, 0, 0, 16, 2, top); px(x, 0, 7, 16, 1, dot); px(x, 0, 15, 16, 1, dot); px(x, 8, 0, 1, 16, dot);
        px(x, 3 + Math.floor(hash(1, 2, seed) * 7), 3, 2, 1, top); px(x, 11 - Math.floor(hash(2, 4, seed) * 6), 11, 2, 1, top);
      };
    }
    function makeNewTheme(o) {
      var s = o.seed;
      var gA = ground(o.g[0], o.g[1], o.g[2], s + 1, o.g[3]);
      var gB = ground(o.g[0], o.g[1], o.g[2], s + 2, o.g[4] || o.g[3]);
      var aA = ground(o.a[0], o.a[1], o.a[2], s + 3, o.a[3]);
      var aB = one(function (x) { x.drawImage(aA, 0, 0); px(x, 4, 5, 2, 1, o.a[4] || o.a[3]); px(x, 11, 10, 1, 1, o.a[4] || o.a[3]); });
      var pathA = road(o.p[0], o.p[1], o.p[2], s + 11, !!o.p[3]);
      var pathB = road(o.p[0], o.p[1], o.p[2], s + 12, !!o.p[3]);
      var wat = waterPair(o.w[0], o.w[1], o.w[2], o.w[3]);
      var watB = one(function (x) { x.drawImage(wat[0], 0, 0); px(x, 4, 4, 3, 1, o.w[2]); px(x, 10, 10, 3, 1, o.w[1]); });
      var bridge = one(function (x) { o.bridge(x, gA); });
      var tree = one(function (x) { o.tree(x, gA); });
      var mount = one(function (x) { o.mount(x, gA); });
      var rock = one(function (x) { x.drawImage(gA, 0, 0); rr(x, 2, 5, 12, 10, OUTL); rr(x, 3, 6, 10, 8, o.r[0]); px(x, 4, 7, 5, 2, o.r[1]); px(x, 10, 9, 3, 3, o.r[2]); px(x, 5, 11, 3, 1, o.r[2]); });
      var mouth = caveMouth(o.mo[0], o.mo[1], o.mo[2], o.mo[3]);
      var gate = gateTile(o.p[0], o.p[1], o.gt[0], o.gt[1], o.gt[2]);
      var T = {
        ',': { list: [gA, gB], mode: 'variant' },
        '"': { list: [aA, aB], mode: 'variant' },
        '=': { list: [pathA, pathB], mode: 'variant' },
        'W': { list: [wat[0], watB], mode: 'anim' },
        'L': { list: [wat[0], watB], mode: 'anim' },
        'B': { list: [bridge], mode: 'single' },
        'T': { list: [tree], mode: 'single' },
        'M': { list: [mount], mode: 'single' },
        'R': { list: [rock], mode: 'single' },
        'C': { list: [mouth], mode: 'single' },
        'v': { list: [gate], mode: 'single' },
        'n': { list: [gate], mode: 'single' },
        'p': { list: [gate], mode: 'single' },
        '*': { list: [roof(o.rf[0], o.rf[1], o.rf[2])], mode: 'single' },
        '^': { list: [roof(o.rf[3], o.rf[4], o.rf[5])], mode: 'single' },
        '+': { list: [roof(o.rf[6], o.rf[7], o.rf[8])], mode: 'single' },
        '!': { list: [roof(o.rf[9], o.rf[10], o.rf[11])], mode: 'single' },
        '%': { list: [roof(o.rf[12], o.rf[13], o.rf[14])], mode: 'single' },
        'H': { list: [wall(o.hw[0], o.hw[1], o.hw[2], o.hw[3])], mode: 'single' },
        'D': { list: [doorTile(o.dr[0], o.dr[1], o.dr[2], o.dr[3])], mode: 'single' }
      };
      var dfn = o.df, dwn = o.dwl, dwc = o.dw, drc = o.drk;
      var fl = [one(dfloor(dfn[0], dfn[1], dfn[2], s + 21)), one(dfloor(dfn[0], dfn[1], dfn[2], s + 22)), one(dfloor(dfn[0], dfn[1], dfn[2], s + 23))];
      var wl = [one(dwall(dwn[0], dwn[1], dwn[2], s + 31)), one(dwall(dwn[0], dwn[1], dwn[2], s + 32))];
      var ds = dungeonSet({
        wallBase: dwc[0], wallTop: dwc[1], f1: dwc[2], f2: dwc[3], f3: dwc[4], glow: dwc[5],
        floor: function (k) { return fl[k % 3]; }, wall: function (k) { return k ? wl[1] : wl[0]; },
        rockOut: drc[0], rockMid: drc[1], rockHi: drc[2], rockShade: drc[3]
      });
      for (var k in ds) T[k] = ds[k];
      T['t'] = { list: torchTile(dwc[0], dwc[1], dwc[2], dwc[3], dwc[4], dwc[5]), mode: 'anim' };
      return T;
    }

    /* ---------- 6장 황금 사막 (모래·오아시스·피라미드) ---------- */
    TH.desert = makeNewTheme({
      seed: 601, g: ['#e8c878', '#d8b060', '#f4dc98', '#c8a45a', '#8ac06a'],
      a: ['#e6c97c', '#d4ac5c', '#f4dc9a', '#b8904a'],
      p: ['#d4a85c', '#b0823c', '#efcc84', false], w: ['#2a9ad8', '#4ab4f0', '#a8e4ff', '#1a6aa8'],
      bridge: function (x) { x.fillStyle = '#c9954f'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#8a5a2a'); px(x, 0, y + 1, 16, 1, '#e3b26a'); } px(x, 0, 0, 2, 16, '#8a5a2a'); px(x, 14, 0, 2, 16, '#8a5a2a'); },
      tree: function (x, g) { x.drawImage(g, 0, 0); px(x, 6, 12, 3, 4, '#8a5a2a'); px(x, 7, 8, 3, 5, '#a06a34'); px(x, 2, 5, 5, 2, '#2f9a52'); px(x, 9, 5, 5, 2, '#2f9a52'); px(x, 4, 7, 8, 2, '#1d6b3a'); px(x, 7, 2, 2, 3, '#48b86a'); px(x, 1, 3, 3, 2, '#48b86a'); px(x, 12, 3, 3, 2, '#48b86a'); },
      mount: function (x) { x.fillStyle = '#a8864a'; x.fillRect(0, 0, 16, 16); px(x, 7, 1, 2, 2, '#ffe066'); px(x, 6, 2, 4, 2, '#e0b860'); px(x, 4, 5, 8, 2, '#c8a45a'); px(x, 3, 7, 10, 2, '#b08a4a'); px(x, 2, 9, 12, 2, '#9a7840'); px(x, 1, 11, 14, 2, '#b08a4a'); px(x, 0, 13, 16, 3, '#7a5e34'); px(x, 0, 13, 16, 1, '#c8a45a'); px(x, 3, 6, 1, 2, '#8a6a3a'); px(x, 11, 8, 1, 3, '#8a6a3a'); },
      r: ['#a8864a', '#d8b86a', '#6a4e28'], mo: ['#a8863a', '#d8b860', '#6a4a1a', '#ffd24a'], gt: ['#7a5a2a', '#ffe066', '#c8403a'],
      rf: ['#c8643a', '#8a3a1a', '#f0a060', '#e0b040', '#a87a1a', '#ffe9a0', '#b07a4a', '#7a4e28', '#e0aa6a', '#f4ead0', '#b8a888', '#ffffff', '#2a9a9a', '#1a6a6a', '#7fe0d8'],
      hw: ['#f0dcb0', '#a87a3a', '#2a8ad8', '#7fd0ff'], dr: ['#c8643a', '#8a3a1a', '#e08a4a', '#ffe066'],
      df: ['#d8b468', '#a8782a', '#f4dc98'], dwl: ['#c89848', '#f0d488', '#8a5a20'],
      dw: ['#7a5a2a', '#c89848', '#ffb84a', '#ffe066', '#fff6b0', '#ffd24a'], drk: ['#6a4a20', '#e0b860', '#ffe9a0', '#a8782a']
    });

    /* ---------- 7장 하늘섬 구름마을 (구름·부유섬·천공 회랑) ---------- */
    TH.sky = makeNewTheme({
      seed: 701, g: ['#cfe8ff', '#b8d8f8', '#eaf6ff', '#ffffff', '#ffe9a0'],
      a: ['#dff0ff', '#c0dcf8', '#ffffff', '#a8d8ff'],
      p: ['#a8c8e8', '#7aa8d0', '#e8f6ff', true], w: ['#4ab8f0', '#7fd8ff', '#d8f6ff', '#2a88c8'],
      bridge: function (x) { x.fillStyle = '#e8f4ff'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#7fd8ff'); px(x, 0, 14, 16, 2, '#7fd8ff'); px(x, 0, 0, 2, 16, '#4ab8f0'); px(x, 14, 0, 2, 16, '#4ab8f0'); px(x, 5, 5, 6, 1, '#ffe066'); px(x, 5, 10, 6, 1, '#ffb0d8'); },
      tree: function (x, g) { x.drawImage(g, 0, 0); px(x, 7, 10, 3, 6, '#8aa8c8'); px(x, 2, 4, 12, 5, '#ffffff'); px(x, 4, 2, 8, 3, '#e8f4ff'); px(x, 3, 8, 10, 2, '#c0dcf8'); px(x, 5, 5, 3, 1, '#a8e0ff'); px(x, 9, 6, 3, 1, '#ffe9a0'); },
      mount: function (x) { x.fillStyle = '#8ab8e0'; x.fillRect(0, 0, 16, 16); px(x, 5, 2, 6, 2, '#ffffff'); px(x, 3, 4, 10, 3, '#eaf6ff'); px(x, 1, 7, 14, 3, '#c0dcf8'); px(x, 0, 10, 16, 3, '#a8c8e8'); px(x, 0, 13, 16, 3, '#7aa8d0'); px(x, 4, 6, 2, 1, '#7fd8ff'); px(x, 10, 9, 2, 1, '#ffffff'); },
      r: ['#8aa8c8', '#c8e0f8', '#5a7a9a'], mo: ['#6a9ac8', '#a8d0f0', '#3a6a98', '#7fe8ff'], gt: ['#3a7ac8', '#ffffff', '#ffe066'],
      rf: ['#5a9ae8', '#2a5aa8', '#b8e0ff', '#f0c040', '#b08a1a', '#fff2b0', '#8a7ab8', '#5a4a88', '#c8b8f0', '#eef6ff', '#9ab8d8', '#ffffff', '#e08aa8', '#a84a6a', '#ffd0e0'],
      hw: ['#eef6ff', '#5a9ae8', '#7fd8ff', '#d8f6ff'], dr: ['#a8c8e8', '#3a6aa8', '#7fd8ff', '#ffe066'],
      df: ['#b8d8f4', '#7aa8d8', '#e8f6ff'], dwl: ['#8ab8e0', '#e0f2ff', '#4a88c0'],
      dw: ['#3a6aa8', '#8ab8e0', '#7fd8ff', '#c8f4ff', '#ffffff', '#9fe8ff'], drk: ['#2a5888', '#c8e8ff', '#ffffff', '#6aa8d8']
    });

    /* ---------- 8장 붉은 용암마을 (화산 지대·흑요석 동굴) ---------- */
    TH.magma = makeNewTheme({
      seed: 801, g: ['#2a2630', '#1a1620', '#463a44', '#ff7a2a', '#c8402a'],
      a: ['#3a2a2a', '#2a1a1a', '#5a3a3a', '#ffb04a'],
      p: ['#4a3a42', '#2a1a22', '#6a5a62', false], w: ['#c82a0a', '#ff6a1a', '#ffe066', '#6a0a0a'],
      bridge: function (x) { x.fillStyle = '#2a2430'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#120e18'); px(x, 0, y + 1, 16, 1, '#4a3e52'); } px(x, 0, 0, 2, 16, '#120e18'); px(x, 14, 0, 2, 16, '#120e18'); px(x, 4, 5, 3, 1, '#ff6a1a'); px(x, 10, 11, 3, 1, '#ffb04a'); },
      tree: function (x, g) { x.drawImage(g, 0, 0); px(x, 7, 5, 2, 10, '#2a1a22'); px(x, 6, 11, 1, 3, '#1a0e14'); px(x, 9, 12, 1, 2, '#1a0e14'); px(x, 3, 5, 4, 1, '#2a1a22'); px(x, 9, 4, 4, 1, '#2a1a22'); px(x, 3, 5, 1, 1, '#ff8a2a'); px(x, 12, 3, 1, 1, '#ffb04a'); px(x, 8, 2, 1, 1, '#ff6a1a'); },
      mount: function (x) { x.fillStyle = '#3a2030'; x.fillRect(0, 0, 16, 16); px(x, 6, 0, 4, 2, '#ff6a1a'); px(x, 7, 1, 2, 1, '#ffe066'); px(x, 5, 3, 6, 2, '#6a3a4a'); px(x, 3, 5, 10, 2, '#4a2434'); px(x, 2, 7, 12, 2, '#5a2e3e'); px(x, 1, 9, 14, 2, '#3a1e2a'); px(x, 0, 11, 16, 4, '#2a1420'); px(x, 7, 5, 2, 6, '#ff6a1a'); px(x, 7, 9, 1, 3, '#ffe066'); },
      r: ['#3a3040', '#6a5a78', '#1a1424'], mo: ['#4a2a2a', '#7a4a3a', '#2a1414', '#ff8a2a'], gt: ['#2a2430', '#ff8a2a', '#ffe066'],
      rf: ['#4a2a3a', '#2a141e', '#8a4a5a', '#8a3a1a', '#4a1a0a', '#ff8a4a', '#3a3440', '#1a141e', '#6a6470', '#6a5a6a', '#3a2a3a', '#a89aa8', '#c84a1a', '#7a1a0a', '#ffb04a'],
      hw: ['#2a2430', '#6a3a2a', '#ff8a2a', '#ffe066'], dr: ['#3a2a3a', '#1a0e14', '#7a2a3a', '#ffe066'],
      df: ['#2a2238', '#4a2a58', '#c840a8'], dwl: ['#1a1424', '#3a2a48', '#6a2a8a'],
      dw: ['#1a1018', '#3a2a3a', '#ff4a2a', '#ff8a2a', '#ffe066', '#ff6a1a'], drk: ['#0e0810', '#5a3a4a', '#9a6a7a', '#2a1a24']
    });

    /* ---------- 9장 고대 유적마을 (수정림·시간의 미궁) ---------- */
    TH.crystal = makeNewTheme({
      seed: 901, g: ['#3a7a7a', '#2a5a5a', '#5a9a9a', '#bff4ff', '#c8a0ff'],
      a: ['#4a5a8a', '#3a4a7a', '#6a7aa8', '#ffd24a'],
      p: ['#8a9ac8', '#5a6a98', '#c8d4f0', true], w: ['#5a4ab8', '#8a7ae8', '#d8d0ff', '#2a1a78'],
      bridge: function (x) { x.fillStyle = '#7fd8f0'; x.fillRect(0, 0, 16, 16); for (var y = 0; y < 16; y += 4) { px(x, 0, y, 16, 1, '#3a88b8'); px(x, 0, y + 1, 16, 1, '#d8f8ff'); } px(x, 0, 0, 2, 16, '#3a88b8'); px(x, 14, 0, 2, 16, '#3a88b8'); px(x, 5, 4, 2, 2, '#ffffff'); px(x, 9, 10, 2, 2, '#c8a0ff'); },
      tree: function (x, g) { x.drawImage(g, 0, 0); px(x, 7, 10, 2, 6, '#3a5a7a'); px(x, 5, 4, 6, 6, '#7fd8f0'); px(x, 6, 2, 4, 3, '#d8f8ff'); px(x, 8, 1, 2, 2, '#ffffff'); px(x, 3, 6, 2, 3, '#c8a0ff'); px(x, 11, 5, 2, 3, '#c8a0ff'); px(x, 7, 7, 2, 2, '#4aa8d8'); },
      mount: function (x) { x.fillStyle = '#4a4a8a'; x.fillRect(0, 0, 16, 16); px(x, 6, 1, 3, 4, '#c8a0ff'); px(x, 9, 2, 3, 3, '#7fd8f0'); px(x, 3, 5, 4, 4, '#8a7ad8'); px(x, 10, 6, 4, 4, '#5a8ad8'); px(x, 4, 9, 8, 4, '#6a6ab8'); px(x, 0, 13, 16, 3, '#2a2a5a'); px(x, 6, 3, 1, 2, '#ffffff'); },
      r: ['#7fd8f0', '#d8f8ff', '#4a78b8'], mo: ['#4a3a8a', '#8a7ad8', '#2a1a5a', '#c8a0ff'], gt: ['#5a4a9a', '#bff4ff', '#ffd24a'],
      rf: ['#6a4ab8', '#3a2a78', '#b8a0ff', '#2a8ab8', '#1a5a78', '#7fe8ff', '#5a5a9a', '#2a2a5a', '#9a9ae0', '#e8e0ff', '#8a9ad0', '#ffffff', '#b84a9a', '#6a2a5a', '#ffb0e0'],
      hw: ['#e8e0ff', '#5a4a9a', '#7fd8f0', '#d8f8ff'], dr: ['#8a7ad8', '#4a3a98', '#9fd8f0', '#ffe066'],
      df: ['#3a4a6a', '#7a6ab8', '#ffe066'], dwl: ['#2a2a5a', '#6a6ab8', '#ffd24a'],
      dw: ['#1a1a3a', '#3a3a6a', '#7fe8ff', '#c8f4ff', '#ffffff', '#a8f0ff'], drk: ['#1a1438', '#6a8ac8', '#d8f8ff', '#3a5a98']
    });

    /* ---------- 10장 별의 끝 성소 (별빛 심연 대륙·심연의 왕좌) ---------- */
    TH.abyss = makeNewTheme({
      seed: 1001, g: ['#1a1838', '#12102a', '#2a2850', '#ffe066', '#9fd0ff'],
      a: ['#241a4a', '#1a1238', '#3a2a6a', '#ff9ae0', '#c8a0ff'],
      p: ['#3a3468', '#201c44', '#6a62a8', true], w: ['#1a2a6a', '#3a4ab8', '#9fd0ff', '#0e1640'],
      bridge: function (x) { x.fillStyle = '#e8e0ff'; x.fillRect(0, 0, 16, 16); px(x, 0, 0, 16, 2, '#ffe066'); px(x, 0, 14, 16, 2, '#ffe066'); px(x, 0, 0, 2, 16, '#c8a0ff'); px(x, 14, 0, 2, 16, '#c8a0ff'); px(x, 5, 5, 2, 2, '#9fd0ff'); px(x, 9, 9, 2, 2, '#ff9ae0'); },
      tree: function (x, g) { x.drawImage(g, 0, 0); px(x, 6, 3, 4, 12, '#2a2058'); px(x, 7, 2, 2, 14, '#4a3a98'); px(x, 7, 1, 2, 2, '#ffe066'); px(x, 5, 4, 1, 2, '#9fd0ff'); px(x, 10, 7, 1, 2, '#ff9ae0'); px(x, 6, 11, 4, 1, '#ffe066'); },
      mount: function (x) { x.fillStyle = '#1a1640'; x.fillRect(0, 0, 16, 16); px(x, 6, 1, 4, 3, '#3a2a7a'); px(x, 3, 4, 10, 3, '#2a2060'); px(x, 1, 7, 14, 3, '#3a2a7a'); px(x, 0, 10, 16, 3, '#221a50'); px(x, 0, 13, 16, 3, '#120e34'); px(x, 7, 2, 1, 1, '#ffe066'); px(x, 4, 6, 1, 1, '#9fd0ff'); px(x, 11, 9, 1, 1, '#ff9ae0'); px(x, 8, 12, 1, 1, '#ffe066'); },
      r: ['#3a2a5a', '#7a5aa8', '#1a1030'], mo: ['#2a2058', '#5a4a98', '#140e34', '#ffe066'], gt: ['#2a2058', '#ffe066', '#ff9ae0'],
      rf: ['#2a2a6a', '#14143a', '#6a6ab8', '#6a2a7a', '#3a104a', '#c86ad8', '#3a3a5a', '#1a1a30', '#7a7aa8', '#4a4a8a', '#2a2a5a', '#9a9ad8', '#8a2a6a', '#4a123a', '#e06aa8'],
      hw: ['#2a2658', '#6a5ab8', '#ffe066', '#fff2b0'], dr: ['#3a3478', '#1a1448', '#5a4ab8', '#ffe066'],
      df: ['#1e1a44', '#4a3a8a', '#ffe066'], dwl: ['#14103a', '#3a2a7a', '#9fd0ff'],
      dw: ['#0e0a24', '#2a2058', '#ff9ae0', '#ffe066', '#c8a0ff', '#ffe066'], drk: ['#0e0a24', '#4a3a8a', '#9a8ad8', '#2a2058']
    });

    return TH;
  }

  /* ================= 공개 API ================= */
  function build() {
    var monsters = {};
    for (var id in MONSTER_DEFS) if (Object.prototype.hasOwnProperty.call(MONSTER_DEFS, id)) {
      monsters[id] = buildMonster(MONSTER_DEFS[id]);
    }
    monsters.dragon = buildDragonSprite();
    monsters.berzerk = buildBerzerkSprite();
    monsters.kraken = buildKrakenSprite();
    monsters.golemking = buildGolemKingSprite();
    monsters.wyvern = buildWyvernSprite();
    monsters.midboss_scorpion = buildScorpionKingSprite();
    monsters.boss_sphinx = buildSphinxSprite();
    monsters.midboss_griffin = buildGriffinSprite();
    monsters.boss_thunderdragon = buildThunderDragonSprite();
    monsters.midboss_ignis = buildIgnisSprite();
    monsters.boss_magmalord = buildMagmaLordSprite();
    monsters.midboss_crystal = buildCrystalGuardianSprite();
    monsters.boss_archmage = buildArchmageSprite();
    monsters.midboss_paladin = buildPaladinSprite();
    monsters.boss_astra = buildAstraSprite();

    var npcs = {};
    for (var nid in NPC_SPECS) if (Object.prototype.hasOwnProperty.call(NPC_SPECS, nid)) {
      npcs[nid] = buildPerson(NPC_SPECS[nid]);
    }

    var field = {
      chest: buildChest(false),
      chestOpen: buildChest(true),
      sign: buildSign(),
      well: buildWell(),
      rematchSeal: buildRematchSeal(),
      dragon: buildDragonField(),
      berzerk: buildBerzerkField(),
      kraken: buildKrakenField(),
      golemking: buildGolemKingField(),
      wyvern: buildWyvernField(),
      midboss_scorpion: buildFieldFromBoss(monsters.midboss_scorpion),
      boss_sphinx: buildFieldFromBoss(monsters.boss_sphinx),
      midboss_griffin: buildFieldFromBoss(monsters.midboss_griffin),
      boss_thunderdragon: buildFieldFromBoss(monsters.boss_thunderdragon),
      midboss_ignis: buildFieldFromBoss(monsters.midboss_ignis),
      boss_magmalord: buildFieldFromBoss(monsters.boss_magmalord),
      midboss_crystal: buildFieldFromBoss(monsters.midboss_crystal),
      boss_archmage: buildFieldFromBoss(monsters.boss_archmage),
      midboss_paladin: buildFieldFromBoss(monsters.midboss_paladin),
      boss_astra: buildFieldFromBoss(monsters.boss_astra)
    };

    var tiles = buildTiles();
    return {
      hero: buildPerson(HERO_SPEC),
      npcs: npcs,
      monsters: monsters,
      field: field,
      tiles: tiles,
      themes: buildThemes()
    };
  }

  root.DQRPG_SPRITES = { build: build, PAL: PAL };
})(typeof window !== 'undefined' ? window : globalThis);
