/* 🏝️ 표류기 · 무인도 생존 — 픽셀 도트 아트 스프라이트 (Canvas 2D, 외부 이미지 없음) */
(function () {
  "use strict";

  var PAL = {
    k: "#141420", w: "#ffffff", s: "#f2c18d", S: "#d99b68", h: "#2e1f17", b: "#5a3b24",
    B: "#8a5a34", c: "#d9573f", C: "#f08a5d", g: "#4fa85a", G: "#2f7a45", p: "#3f5d8c",
    P: "#2b3f63", y: "#f2d16b", Y: "#c9a13b", r: "#b23a48", m: "#8c3b3b", x: "#7d8597",
    X: "#4b5263", l: "#c7d0dd", o: "#e8d29a", e: "#e85a3a", u: "#7ad0e8", v: "#b07ae8",
    0: "#1a2a4a", 1: "#35558a", 2: "#0e1626", 3: "#3a2a5a", 4: "#f5b971", 5: "#6b4f2a",
    6: "#2b6e4f", 7: "#8fd16b", 8: "#a13a2a", 9: "#d9c48a"
  };

  var DEFS = {
    /* ---------- 주인공 (12 x 15) ---------- */
    player_down: [
      "...hhhhhh...",
      "..hhhhhhhh..",
      "..hssssssh..",
      "..skssssks..",
      "..sssmmsss..",
      "...ssssss...",
      "..cccccccc..",
      ".sccccccccs.",
      ".sccccccccs.",
      "..pppppppp..",
      "..pppppppp..",
      "..ppp..ppp..",
      "..ppp..ppp..",
      "..bbb..bbb..",
      "..bbb..bbb.."
    ],
    player_up: [
      "...hhhhhh...",
      "..hhhhhhhh..",
      "..hhhhhhhh..",
      "..hhhhhhhh..",
      "..hhhhhhhh..",
      "...hhhhhh...",
      "..cccccccc..",
      ".sccccccccs.",
      ".sccccccccs.",
      "..pppppppp..",
      "..pppppppp..",
      "..ppp..ppp..",
      "..ppp..ppp..",
      "..bbb..bbb..",
      "..bbb..bbb.."
    ],
    player_side: [
      "...hhhhhh...",
      "..hhhhhhhh..",
      "..hhhhhsss..",
      "..hhhhskss..",
      "..hhhhssss..",
      "...hhssss...",
      "..ccccccc...",
      "..cccccccs..",
      "..cccccccs..",
      "..ppppppp...",
      "..ppppppp...",
      "..pppppp....",
      "..ppp.ppp...",
      "..bbb.bbb...",
      "..bbb.bbb..."
    ],

    /* ---------- 야생동물 ---------- */
    crab: [
      ".k........k.",
      "kxk......kxk",
      ".kxxk..kxxk.",
      "..kxxxxxxk..",
      ".kxxxxxxxxk.",
      "kxxkxxxxkxxk",
      "kxk.kxxk.kxk",
      ".k...kk...k.",
      ".....kk....."
    ],
    boar: [
      "....bbbbbb......",
      "...bBBBBBBb.....",
      "..bBBbBBBBBb....",
      "..bBBkBBkBBb....",
      "..bBBBBBBBBbk...",
      "..bBBkwBBwkBb...",
      "..bBBBBBBBBb....",
      "...bBBBBBBb.....",
      "..bBb....bBb....",
      ".bBb......bBb...",
      ".bb........bb..."
    ],
    bat: [
      "k..........k",
      "kk..k..k..kk",
      "kxkkxxxxkkxk",
      ".kxxxxxxxxk.",
      ".kxrxxxxrxk.",
      "..kxxxxxxk..",
      "...kxkxk....",
      "....k.k....."
    ],
    golem: [
      "....xxxxxx....",
      "...xXXXXxx....",
      "...xxrxxrxx...",
      "...xxxxxxx....",
      "....xxxxx.....",
      "..xxxxxxxxx...",
      ".xxlxxxxxlxx..",
      "xxkxxxxxxxkxx.",
      "xxxkxxxxxkxxx.",
      ".xx.xxxxx.xx..",
      "....xxxxx.....",
      "...xxx.xxx....",
      "...xx...xx....",
      "..xxx...xxx...",
      "..xxx...xxx...",
      "..xx.....xx..."
    ],

    /* ---------- 보스 ---------- */
    king_crab: [
      "..kk............kk..",
      ".kxxk..........kxxk.",
      ".kxxxk........kxxxk.",
      "..kxxkkkkkkkkkkxxk..",
      "..kxxxxxxxxxxxxxxk..",
      ".kxxxxkxxxxxxkxxxxk.",
      "kxxxkkxxxxxxxxkkxxxk",
      "kxk.kxxxkkkxxxxk.kxk",
      "kxxk.xxxxxxxxxx.kxxk",
      ".kxk..kxxxxxxk..kxk.",
      "..k...kxxkkxxk...k..",
      "......kkk..kkk......"
    ],
    boar_chief: [
      ".....bbbbbbbb.......",
      "...bbBBBBBBBBbb.....",
      "..bBBBBBBBBBBBBb....",
      ".bBBbbBBBBBBbbBBb...",
      ".bBBkBBBBBBBBkBBb...",
      ".bBBBBBBBBBBBBBBb...",
      "..bBBkwBBBBwkBBb....",
      "..bBBBBBBBBBBBBb....",
      "...bBBBBBBBBBBb.....",
      "..bBBb......bBBb....",
      ".bBBb........bBBb...",
      ".bBb..........bBb...",
      ".bb............bb..."
    ],
    bat_king: [
      "k................k",
      "kk....k....k....kk",
      "kxk..kxxkkxxk..kxk",
      ".kxxkxxxxxxxxkxxk.",
      "..kxxxxxxxxxxxxk..",
      "..kxrxxxkkxxxrxk..",
      "..kxxxxxxxxxxxxk..",
      "...kxxxkxxkxxxk...",
      "....kxk.kk.kxk....",
      ".....k..kk..k.....",
      "........kk........"
    ],
    ruin_guardian: [
      ".....xxxxxx.....",
      "....xXXXXXx.....",
      "....xXyyyx......",
      "....xXyyyx......",
      ".....xxxxx......",
      "...xxxxxxxxx....",
      "..xxlxxxlxxxx...",
      ".xxkxxxxxxkxx...",
      ".xxkxuuuxxkxx...",
      ".xxkxuvuxxkxx...",
      "..xxkxxuxxxkxx..",
      "..xxxkkkkxxxx...",
      "...xxxxxxxxx....",
      "....xxx.xxx.....",
      "....xxx.xxx.....",
      "...xxxx.xxxx....",
      "...xxx...xxx....",
      "..xxxx...xxxx...",
      "..xxx.....xxx...",
      "..xxx.....xxx..."
    ],

    /* ---------- 자연물/채집 ---------- */
    palm: [
      "......gggggg........",
      "....ggGGGGGGgg......",
      "...gGGgGGGGgGGg.....",
      "..gGG...gG...GGg....",
      "..gG..g.gG.g..Gg....",
      "...g..gGggGg..g.....",
      "......ggbBgg........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bBBBBb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".....bBBBBBBb.......",
      "....bbbbbbbbbb......"
    ],
    tree: [
      ".....gggggggg.......",
      "...ggGGGGGGGGgg.....",
      "..gGGGGGGGGGGGGg....",
      ".gGGGgggGGGgggGGg...",
      ".gGGggggGGggggGGg...",
      "gGGGGggGGGGggGGGGg..",
      "gGGGGGGGGGGGGGGGGg..",
      "gGGGgGGGGGGGgGGGGg..",
      ".gGGGGGGGGGGGGGGg...",
      "..ggGGgGGGGgGGgg....",
      "....gggGGGGggg......",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".......bBBb.........",
      ".......bBBb.........",
      "......bBBBBb........",
      ".......bBBb.........",
      "......bbBBbb........",
      ".....bBBBBBBb.......",
      "....bbbbbbbbbb......"
    ],
    rock: [
      "....xxxxxx....",
      "..xxxllxxxx...",
      ".xxllxxxxxxx..",
      ".xlxxxxxxxxxX.",
      "xxxxxxxxxxxxXX",
      "xxxxxxXXXXXXX.",
      "xxXXXXXXXxXXX.",
      ".XXXXXXXXXXX..",
      "..XXXXXXXXX...",
      "...XXXXXXX....",
      "....XXXXX.....",
      ".....XXX......"
    ],
    iron: [
      "....xxxxxx....",
      "..xxxllxxxx...",
      ".xxllxxCxxxx..",
      ".xlxxxxxCCxxX.",
      "xxxxxCxxxxxxXX",
      "xxxxCCxxXXXXXX",
      "xxXXXXXCCCXXXX",
      ".XXXXXXXCCXX..",
      "..XXXXXXXXX...",
      "...XXXXXXX....",
      "....XXXXX.....",
      ".....XXX......"
    ],
    ancient: [
      "....llllll....",
      "..llxxxxxxll..",
      ".lxxyxxxxyxxx.",
      ".lxxxyxxyxxxX.",
      "lxxxxyxxyxxxxX",
      "lxxxxxxxxxxxxX",
      "lxxxyxxxxyxxxX",
      "lxxxxyxxyxxxXX",
      ".lxxxyxxyxxxX.",
      "..XXXXXXXXXX..",
      "...XXXXXXX....",
      "....XXXXX....."
    ],
    crystal: [
      ".....uu.....",
      "....uuuu....",
      "...uuvvuu...",
      "..uuvwvuuu..",
      "..uvwwvuuu..",
      ".uuvwvvvuuu.",
      ".uvvvvvvuuu.",
      ".uvvvvvuuuu.",
      "..uvvvuuuu..",
      "..uvvvuuuu..",
      "...uvuuuu...",
      "...vuuuu....",
      "....uuu.....",
      ".....u......"
    ],
    herb: [
      "...g..g...",
      "..gG.gGg..",
      ".gGGgGGGg.",
      "..gGgGGg..",
      "...gGGg...",
      "....GG....",
      "....gG....",
      "....gG....",
      "...bgGb...",
      "...bbb...."
    ],
    berry: [
      "..ggg.ggg...",
      ".gGGGgGGGg..",
      "gGGrrGGrrGG.",
      "gGGrrGGrrGGg",
      ".gGGGGGGGGg.",
      "..gGrGGrGg..",
      "...gGGGGg...",
      "....gGGg....",
      ".....bb.....",
      "....bbbb...."
    ],
    shell: [
      "..llll..",
      ".lwllwl.",
      "lwlwwlwl",
      "llwwwwll",
      ".llwwll.",
      "..lrrl..",
      "...rr...",
      "....r..."
    ],
    wreck: [
      "............................",
      "...........b................",
      "...........bB...............",
      "...........bB......l........",
      "..........bbBB....l.........",
      ".........bbBBb...l..........",
      "....bbbbbbBBBb..l...........",
      "...bBBBBBBBBbb.l............",
      "..bBBbbBBBbbBBb.l...........",
      "..bBb..bbB..bBBb.ll.........",
      ".bBb....bB...bBBb..ll.......",
      ".bb.....bB....bBBb...ll.....",
      "........bB.....bbbb....ll...",
      ".......bBb......bBBbbbb.....",
      "..bbbbbbBb.......bBBBBb.....",
      ".bBBBBBBBb........bbbb......"
    ],
    fishspot: [
      "....uuuuuu....",
      "..uu......uu..",
      ".u...xxxx...u.",
      ".u..xxXXxx..u.",
      "..u..xXXx..u..",
      "...uu....uu...",
      ".....uuuu.....",
      "..............",
      "..............",
      ".............."
    ],
    chest: [
      "..bbbbbbbb..",
      ".bBBBBBBBBb.",
      "bBBBBBBBBBBb",
      "bBBByyyyBBBb",
      "bbbbbyybbbbb",
      "bBBBBkykBBBb",
      "bBBBBByBBBBb",
      "bBBBBBBBBBBb",
      ".bbbbbbbbbb.",
      "..bbbbbbbb.."
    ],
    chest_open: [
      "..bbbbbbbb..",
      ".bBBBBBBBBb.",
      "bBBBBBBBBBBb",
      "bbbbbbbbbbbb",
      "b..........b",
      "bB.yyyy...Bb",
      "bB..yy....Bb",
      "bBB.....BBBb",
      ".bbbbbbbbbb.",
      "..bbbbbbbb.."
    ],
    campfire: [
      "............",
      "............",
      "............",
      "............",
      ".....kk.....",
      "...xx..xx...",
      "..xXXXXXXx..",
      ".bBBbXXbBBb.",
      ".bbbBbBBbbb.",
      "..bBBBBBBb..",
      ".xxxXXXXxxx.",
      "..x.x..x.x.."
    ],
    catcher: [
      "..bbbbbbbbbb..",
      ".bBBBBBBBBBBb.",
      ".bBuuuuuuuuBb.",
      ".bBuwwwwwwuBb.",
      "..bBuuuuuuBb..",
      "bbbbbbbbbbbbbb",
      ".b..........b.",
      ".b..........b.",
      "..b........b..",
      "..b........b..",
      "..b........b..",
      "...b......b...",
      "...b......b...",
      "..bbb....bbb.."
    ],
    shelter: [
      "........gggggggg........",
      "......ggGGGGGGGGgg......",
      "....ggGGgGGGGGGgGGgg....",
      "..ggGGggGGGGGGGGggGGgg..",
      ".gGGGGGGGGGGGGGGGGGGGGg.",
      "gGGgGGGGGGGGGGGGGGGGgGGg",
      "bbbbbbbbbbbbbbbbbbbbbbbb",
      "bBBBBBBBBBBBBBBBBBBBBBBb",
      "bBBBBBbbbbbbbbbbbbBBBBBb",
      "bBBBBbBBBBBBBBBBBBbBBBBb",
      "bBBBBbBBbBBBBBBbBBbBBBBb",
      "bBBBBbBBbBBBBBBbBBbBBBBb",
      "bBBBBbBBbBBBBBBbBBbBBBBb",
      "bBBBBbBBbBBBBBBbBBbBBBBb",
      "bBBBBbBBbbbbbbbbBBbBBBBb",
      "bBBBBbBBBBBBBBBBBBbBBBBb",
      "bBBBBbBBBBBBBBBBBBbBBBBb",
      "bbbbbbbbbbbbbbbbbbbbbbbb",
      ".bBBBBBBBBBBBBBBBBBBBBb.",
      "..bbbbbbbbbbbbbbbbbbbb.."
    ],
    beacon: [
      ".......bb.......",
      "......bBBb......",
      ".....bbBBbb.....",
      "....xxbbbbxx....",
      "...xXXxxxxXXx...",
      "...xxxxxxxxxx...",
      "..xxyxxxxxxyxx..",
      "..xxxxxxxxxxxx..",
      "..xXXxxxxxxXXx..",
      ".xxxyxxxxxxyxxx.",
      ".xxXxxxxxxxxXxx.",
      "..xxxxxxxxxxxx..",
      "..xxXxxxxxxXxx..",
      "..xxxxxxxxxxxx..",
      ".xxxyxxxxxxyxxx.",
      ".xxXxxxxxxxxXxx.",
      "..xxxxxxxxxxxx..",
      "..xxXxxxxxxXxx..",
      "..xxxxxxxxxxxx..",
      ".xxxXxxxxxxXxxx.",
      ".xxXxxxxxxxxXxx.",
      "..xxxxxxxxxxxx..",
      "..xXxxxxxxxxXx..",
      ".xxXxxxxxxxxXxx.",
      ".xxxxxxxxxxxxxx.",
      "xxxxxxxxxxxxxxxx"
    ],
    tombstone: [
      "....xxxx....",
      "...xxxxxx...",
      "..xxllxxxx..",
      "..xllxxxxx..",
      "..xlxxxxxx..",
      "..xxxxxxXx..",
      "..xxxXxxxX..",
      "..xlxxxxxx..",
      "..xxxxxxXx..",
      "..xxxXxxxX..",
      "..xxxxxxxx..",
      "..xxxxxxxx..",
      ".xxxxxxxxxx.",
      "xxxxxxxxxxxx"
    ],
    sign: [
      "....bbbbbb....",
      "...bBBBBBBb...",
      "..bBBkBBkBBb..",
      "..bBBBBBBBBb..",
      "..bBkkkkkkBb..",
      "..bBBBBBBBBb..",
      "...bbbbbbbb...",
      "....bBBb......",
      "....bBBb......",
      "....bBBb......",
      "....bBBb......",
      "....bBBb......",
      "...bbBBbb.....",
      "...bbbbbb....."
    ],
    raft: [
      "........b...............",
      "........bB..............",
      "........bBB.....rrrr....",
      "........bBBB...rrrrrr...",
      "........bBBBB.rrrrrrrr..",
      "........bBBBBBwwwwwww...",
      "bbbbbbbbBBBBBBwwwwwwww..",
      "bBBBBBBBBBBBBBwwwwwww...",
      "bBBbBBbBBbBBbBBrrrrr....",
      "bBBbBBbBBbBBbBBBrrr.....",
      "bbbbbbbbbbbbbbbb........",
      ".bBBbBBbBBbBBbBb........",
      "..bbbbbbbbbbbbbb........",
      "........................"
    ],
    beaconPad: [
      ".xxxxxxxxxxxxxx.",
      "xXXllxxxxxxllXXx",
      "xXllxxxxxxxxllXx",
      "xXxxyyxxxxyyxxXx",
      "xXllxxxxxxxxllXx",
      "xXXllxxxxxxllXXx",
      ".xxxxxxxxxxxxxx.",
      "..XXXXXXXXXXXX.."
    ]
  };

  var cache = {};

  function build(name) {
    var rows = DEFS[name];
    if (!rows) return null;
    var w = 0, i, j;
    for (i = 0; i < rows.length; i++) w = Math.max(w, rows[i].length);
    var h = rows.length;
    var cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    var c = cv.getContext("2d");
    for (j = 0; j < h; j++) {
      var row = rows[j];
      for (i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch === "." || ch === " ") continue;
        var col = PAL[ch];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(i, j, 1, 1);
      }
    }
    cache[name] = { canvas: cv, w: w, h: h };
    return cache[name];
  }

  function get(name) {
    return cache[name] || build(name);
  }

  /**
   * 스프라이트를 (cx, by) 기준으로 그린다: 가로 중앙 cx, 세로 아래끝 by.
   * opts: {scale, flip, alpha}
   */
  function draw(ctx, name, cx, by, opts) {
    var sp = get(name);
    if (!sp) return;
    opts = opts || {};
    var sc = opts.scale || 2;
    var w = sp.w * sc, h = sp.h * sc;
    var x = Math.round(cx - w / 2), y = Math.round(by - h);
    var prevA = ctx.globalAlpha;
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    if (opts.flip) {
      ctx.save();
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(sp.canvas, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(sp.canvas, x, y, w, h);
    }
    ctx.globalAlpha = prevA;
  }

  function size(name, scale) {
    var sp = get(name);
    if (!sp) return { w: 0, h: 0 };
    scale = scale || 2;
    return { w: sp.w * scale, h: sp.h * scale };
  }

  /** 홍보/검증용: 모든 스프라이트를 한 장에 그린다 */
  function gallery(canvas) {
    var names = Object.keys(DEFS);
    var ctx = canvas.getContext("2d");
    canvas.width = 600;
    canvas.height = 460;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#22303c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    var x = 10, y = 10, rowH = 0;
    names.forEach(function (n) {
      var sp = get(n);
      var sc = 2;
      var w = sp.w * sc + 10, h = sp.h * sc + 10;
      if (x + w > canvas.width) { x = 10; y += rowH; rowH = 0; }
      draw(ctx, n, x + w / 2 - 5, y + h - 5, { scale: sc });
      ctx.fillStyle = "#cfe";
      ctx.font = "9px sans-serif";
      ctx.fillText(n, x, y + h + 8);
      x += w;
      rowH = Math.max(rowH, h + 16);
    });
  }

  window.ISLAND_SPRITES = { defs: DEFS, palette: PAL, get: get, draw: draw, size: size, gallery: gallery };
})();
