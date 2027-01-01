/* 🏝️ 표류기 · 무인도 생존 — 게임 데이터 (아이템·제작·자원·몹·보스·엔딩) */
(function () {
  "use strict";

  var ZONES = {
    beach: { name: "표류 해변", sub: "난파선이 밀려온 모래사장", music: "beach", tint: "#e8c274" },
    jungle: { name: "야자숲", sub: "이끼 냄새 가득한 밀림", music: "jungle", tint: "#3f7f4e" },
    cave: { name: "석회 동굴", sub: "물방울 떨어지는 어두운 굴", music: "cave", tint: "#2c3340" },
    ruins: { name: "절벽 유적", sub: "덩굴에 덮인 고대 신전", music: "cave", tint: "#6b6a52" },
    summit: { name: "산 정상 봉화대", sub: "구름 위 마지막 희망", music: "summit", tint: "#8b9bb0" }
  };
  var ZONE_ORDER = ["beach", "jungle", "cave", "ruins", "summit"];

  /* ---------------------------------------------------------------- items */
  var ITEMS = {
    wood: { name: "나무", icon: "🪵", kind: "mat", desc: "가지와 통나무" },
    stone: { name: "돌", icon: "🪨", kind: "mat", desc: "단단한 바윗돌" },
    coconut: { name: "야자열매", icon: "🥥", kind: "food", eat: { hunger: 16, thirst: 22 }, desc: "배고픔+16 목마름+22" },
    shell: { name: "조개", icon: "🐚", kind: "food", eat: { hunger: 6 }, desc: "배고픔+6" },
    berry: { name: "열매", icon: "🍓", kind: "food", eat: { hunger: 10, thirst: 4 }, desc: "배고픔+10 목마름+4" },
    herb: { name: "약초", icon: "🌿", kind: "mat", desc: "약초찜 재료" },
    raw_fish: { name: "생선", icon: "🐟", kind: "food", eat: { hunger: 10, hp: -2 }, desc: "구워 먹으면 더 좋다" },
    raw_meat: { name: "멧돼지 고기", icon: "🥩", kind: "food", eat: { hunger: 18, hp: -2 }, desc: "배고픔+18 (배탈 주의)" },
    cooked_fish: { name: "구운 생선", icon: "🍤", kind: "food", eat: { hunger: 36, hp: 6 }, desc: "배고픔+36 체력+6" },
    herb_steam: { name: "약초찜", icon: "🍲", kind: "food", eat: { hunger: 20, hp: 30 }, desc: "배고픔+20 체력+30" },
    clean_water: { name: "맑은 물", icon: "💧", kind: "food", eat: { thirst: 55, hp: 2 }, desc: "목마름+55 체력+2" },
    plank: { name: "나무판자", icon: "🪜", kind: "mat", desc: "난파선에서 뜯어낸 판자" },
    rope: { name: "로프", icon: "🪢", kind: "mat", desc: "난파선의 밧줄" },
    iron: { name: "철광석", icon: "⚙️", kind: "mat", desc: "동굴의 철광석" },
    ancient: { name: "고대 석재", icon: "🏛️", kind: "mat", desc: "유적의 신전 석재" },
    crystal: { name: "수정", icon: "💎", kind: "rare", desc: "동굴 깊은 곳의 수정" },
    shell_hard: { name: "단단한 껍질", icon: "🦀", kind: "rare", desc: "거대 왕게의 껍질" },
    tusk: { name: "멧돼지 엄니", icon: "🦷", kind: "rare", desc: "멧돼지 대장의 엄니" },
    wing: { name: "박쥐 날개", icon: "🦇", kind: "rare", desc: "동굴 박쥐왕의 날개" },
    golem_core: { name: "유적 핵", icon: "🔮", kind: "rare", desc: "유적 수호자의 핵" },
    wood_axe: { name: "나무 도끼", icon: "🪓", kind: "tool", desc: "벌목 수확 2배 · 더 빠르게" },
    stone_pick: { name: "돌 곡괭이", icon: "⛏️", kind: "tool", desc: "채굴 수확 2배 · 더 빠르게" },
    spear: { name: "사냥창", icon: "🔱", kind: "tool", atk: 14, desc: "공격력 14" },
    fishing_rod: { name: "낚싯대", icon: "🎣", kind: "tool", desc: "낚시터에서 생선을 낚는다" },
    coconut_cup: { name: "코코넛 물통", icon: "🥤", kind: "tool", desc: "빗물 받이에서 맑은 물을 받는다" },
    shell_shield: { name: "껍질 방패", icon: "🛡️", kind: "tool", armor: 4, desc: "받는 피해 -4" },
    tusk_spear: { name: "엄니 창", icon: "🗡️", kind: "tool", atk: 21, desc: "공격력 21" },
    wing_cloak: { name: "날개 망토", icon: "🧣", kind: "tool", warm: true, desc: "추위로 인한 체온 하락 절반" }
  };
  var ITEM_ORDER = [
    "wood", "stone", "coconut", "shell", "berry", "herb", "raw_fish", "raw_meat",
    "cooked_fish", "herb_steam", "clean_water", "plank", "rope", "iron", "ancient",
    "crystal", "shell_hard", "tusk", "wing", "golem_core",
    "wood_axe", "stone_pick", "spear", "fishing_rod", "coconut_cup", "shell_shield", "tusk_spear", "wing_cloak"
  ];

  /* -------------------------------------------------------------- recipes */
  /* group: tool | food | build | ending */
  var RECIPES = [
    { id: "wood_axe", name: "나무 도끼", icon: "🪓", group: "tool", cost: { wood: 3, stone: 2, rope: 1 }, give: { wood_axe: 1 }, desc: "벌목 수확 2배 · 채집 속도 향상" },
    { id: "stone_pick", name: "돌 곡괭이", icon: "⛏️", group: "tool", cost: { wood: 2, stone: 3, rope: 1 }, give: { stone_pick: 1 }, desc: "채굴 수확 2배 · 철광석/고대석재 캐기" },
    { id: "spear", name: "사냥창", icon: "🔱", group: "tool", cost: { wood: 3, stone: 2, rope: 2 }, give: { spear: 1 }, desc: "공격력 14 — 야생동물과 보스에 맞선다" },
    { id: "fishing_rod", name: "낚싯대", icon: "🎣", group: "tool", cost: { wood: 3, rope: 2 }, give: { fishing_rod: 1 }, desc: "낚시터에서 생선을 낚는다" },
    { id: "coconut_cup", name: "코코넛 물통", icon: "🥤", group: "tool", cost: { coconut: 2, rope: 1 }, give: { coconut_cup: 1 }, desc: "빗물 받이에서 맑은 물을 받는다" },
    { id: "shell_shield", name: "껍질 방패", icon: "🛡️", group: "tool", cost: { shell_hard: 2, rope: 2 }, give: { shell_shield: 1 }, desc: "받는 피해 -4" },
    { id: "tusk_spear", name: "엄니 창", icon: "🗡️", group: "tool", cost: { tusk: 1, wood: 3, rope: 2 }, give: { tusk_spear: 1 }, desc: "공격력 21" },
    { id: "wing_cloak", name: "날개 망토", icon: "🧣", group: "tool", cost: { wing: 2, rope: 2 }, give: { wing_cloak: 1 }, desc: "추위로 인한 체온 하락 절반" },

    { id: "herb_steam", name: "약초찜", icon: "🍲", group: "food", cost: { herb: 2, coconut: 1 }, give: { herb_steam: 1 }, desc: "배고픔+20 체력+30" },
    { id: "cooked_fish", name: "구운 생선", icon: "🍤", group: "food", cost: { raw_fish: 1, wood: 1 }, give: { cooked_fish: 1 }, desc: "배고픔+36 체력+6" },

    { id: "campfire", name: "모닥불", icon: "🔥", group: "build", cost: { wood: 4, stone: 3, rope: 1 }, place: "fire", desc: "필드에 설치 — 체온 회복·야생동물 기피·밤을 밝힌다" },
    { id: "rain_catcher", name: "빗물 받이", icon: "🪣", group: "build", cost: { wood: 3, plank: 2, rope: 1 }, place: "catcher", desc: "비를 모아 두었다가 물통으로 받는다" },
    { id: "shelter", name: "오두막", icon: "🏠", group: "build", cost: { wood: 6, plank: 4, rope: 3 }, place: "shelter", desc: "휴식 — 체력 회복·아침까지 수면·자동 저장" },
    { id: "beacon", name: "봉화대 세우기", icon: "🗼", group: "build", cost: { ancient: 4, wood: 6, rope: 2 }, place: "beacon", desc: "고대 석재로 봉화대를 세운다 (산 정상 봉화대 터)" },

    { id: "beacon_light", name: "봉화대 점화", icon: "🔥", group: "ending", cost: { wood: 2 }, ending: "B", desc: "봉화대에 불을 지펴 구조 신호 (ENDING B)" },
    { id: "raft", name: "탈출용 뗏목", icon: "🛶", group: "ending", cost: { plank: 4, rope: 4, wood: 4 }, ending: "A", desc: "해변에서 뗏목을 띄워 탈출 (ENDING A)" }
  ];
  var RECIPE_MAP = {};
  RECIPES.forEach(function (r) { RECIPE_MAP[r.id] = r; });

  /* ------------------------------------------------------------ resources */
  var RESOURCES = {
    palm: { name: "야자나무", verb: "벌목", sprite: "palm", block: true, yields: [["wood", 2], ["coconut", 1]], tool: "wood_axe", need: null, respawn: 55, cooldown: 0.8, scale: 2 },
    tree: { name: "나무", verb: "벌목", sprite: "tree", block: true, yields: [["wood", 3]], tool: "wood_axe", need: null, respawn: 60, cooldown: 0.8, scale: 2 },
    rock: { name: "바위", verb: "채석", sprite: "rock", block: true, yields: [["stone", 2]], tool: "stone_pick", need: null, respawn: 60, cooldown: 0.8, scale: 2 },
    iron: { name: "철광석", verb: "캐기", sprite: "iron", block: true, yields: [["iron", 1]], tool: "stone_pick", need: "stone_pick", respawn: 110, cooldown: 0.8, scale: 2 },
    ancient: { name: "고대 석재", verb: "캐기", sprite: "ancient", block: true, yields: [["ancient", 1]], tool: "stone_pick", need: "stone_pick", respawn: 120, cooldown: 0.8, scale: 2 },
    crystal: { name: "수정", verb: "캐기", sprite: "crystal", block: true, yields: [["crystal", 1]], tool: "stone_pick", need: "stone_pick", respawn: 140, cooldown: 0.8, scale: 2 },
    herb: { name: "약초", verb: "채집", sprite: "herb", block: false, yields: [["herb", 2]], tool: null, need: null, respawn: 50, cooldown: 0.45, scale: 2 },
    berry: { name: "열매 덤불", verb: "따기", sprite: "berry", block: false, yields: [["berry", 2]], tool: null, need: null, respawn: 50, cooldown: 0.45, scale: 2 },
    shell: { name: "조개", verb: "줍기", sprite: "shell", block: false, yields: [["shell", 1]], tool: null, need: null, respawn: 45, cooldown: 0.45, scale: 2 },
    wreck: { name: "난파선 잔해", verb: "뜯기", sprite: "wreck", block: true, yields: [["plank", 1], ["rope", 1]], tool: null, need: null, uses: 5, respawn: 60, cooldown: 0.9, scale: 2 },
    fishspot: { name: "낚시터", verb: "낚시", sprite: "fishspot", block: false, yields: [["raw_fish", 1]], tool: null, need: "fishing_rod", respawn: 40, cooldown: 1.0, scale: 2 }
  };

  /* --------------------------------------------------------------- enemies */
  var ENEMIES = {
    crab: { name: "해변 게", sprite: "crab", hp: 24, atk: [3, 5], speed: 30, aggro: 90, reach: 24, cooldown: 1.25, scale: 2, drop: { shell: 1 } },
    boar: { name: "멧돼지", sprite: "boar", hp: 40, atk: [5, 8], speed: 52, aggro: 125, reach: 26, cooldown: 1.1, scale: 2, drop: { raw_meat: 1 } },
    bat: { name: "동굴 박쥐", sprite: "bat", hp: 30, atk: [4, 7], speed: 64, aggro: 130, reach: 24, cooldown: 1.0, scale: 2, drop: {} },
    golem: { name: "유적 골렘", sprite: "golem", hp: 62, atk: [8, 12], speed: 34, aggro: 110, reach: 28, cooldown: 1.35, scale: 2, drop: { stone: 2 } }
  };
  var BOSSES = {
    king_crab: { name: "거대 왕게", epithet: "해변의 집게", sprite: "king_crab", hp: 130, atk: [8, 12], speed: 48, aggro: 190, reach: 36, cooldown: 1.2, scale: 3, drop: { shell_hard: 2 } },
    boar_chief: { name: "멧돼지 대장", epithet: "밀림의 돌진", sprite: "boar_chief", hp: 160, atk: [11, 15], speed: 64, aggro: 200, reach: 38, cooldown: 1.15, scale: 3, drop: { tusk: 2 } },
    bat_king: { name: "동굴 박쥐왕", epithet: "심층의 그림자", sprite: "bat_king", hp: 190, atk: [12, 17], speed: 74, aggro: 210, reach: 36, cooldown: 1.05, scale: 3, drop: { wing: 2 } },
    ruin_guardian: { name: "유적 수호자", epithet: "잠들지 않는 파수꾼", sprite: "ruin_guardian", hp: 230, atk: [14, 19], speed: 44, aggro: 200, reach: 40, cooldown: 1.35, scale: 3, drop: { golem_core: 1 } }
  };

  /* ------------------------------------------------------------ chest loot */
  var CHEST_LOOT = [
    { rope: 3, plank: 3, cooked_fish: 1 },
    { ancient: 2, herb_steam: 1, clean_water: 1 },
    { shell_hard: 1, crystal: 1, berry: 3 }
  ];

  /* -------------------------------------------------------------- survival */
  var SURVIVAL = {
    DAY_SECONDS: 240,          // 하루(24시간) = 240초 → 게임 1시간 = 10초
    HUNGER_PER_HOUR: 3.2,
    THIRST_PER_HOUR: 4.2,
    STARVE_HP_PER_HOUR: 5,
    DEHYDRATE_HP_PER_HOUR: 7,
    COLD_HP_PER_HOUR: 3,
    NIGHT_WARMTH: -8,          // 밤 야외 체온/시간
    RAIN_WARMTH: -5,           // 비/폭풍 추가
    DAWN_WARMTH: -4,
    DAY_WARMTH_REGEN: 12,
    FIRE_WARMTH: 26,
    FIRE_RADIUS: 96,           // 모닥불 체온/빛 반경(px)
    FIRE_AVOID: 78,            // 야생동물이 피하는 반경
    FIRE_FUEL_START: 150,      // 초
    FIRE_FUEL_PER_WOOD: 70,
    FIRE_FUEL_MAX: 320,
    CATCHER_RATE: 0.55,        // 초당 모이는 빗물(최대 2잔)
    CATCHER_MAX: 2,
    SHELTER_REST_HUNGER: 10,
    SHELTER_REST_THIRST: 12,
    FAINT_HP: 55,
    BLACKOUT_START: 19.5,
    BLACKOUT_END: 5.0,
    SUNSET_START: 17.5,
    SUNSET_END: 19.5,
    DAWN_END: 7.0,
    DAY_START_HOUR: 7.0
  };

  var ENDINGS = {
    A: {
      tag: "ENDING A",
      title: "뗏목을 띄우다",
      icon: "🛶",
      text: "나무판자를 엮고 밧줄을 동여맨 뗏목이 파도 위에 떠올랐다.\n\n닷새도 아니고, 해 지는 섬을 뒤로하고 노를 저었다. \n저 멀리 수평선 위로 희미한 배의 불빛이 번쩍인다.\n\n표류는 끝났다. 이제 돌아가는 일만 남았다."
    },
    B: {
      tag: "ENDING B",
      title: "하늘로 오른 봉화",
      icon: "🔥",
      text: "마른 장작에 불이 붙자 정상의 봉화가 밤하늘을 붉게 갈랐다.\n\n멀리 바다 위, 수평선 너머에서 구조선의 불빛이 깜빡인다.\n구름을 뚫고 피어오른 연기를 따라 배가 다가온다.\n\n드디어 구조 신호가 닿았다."
    }
  };

  var TITLE_HINT = "A 버튼 하나로 채집·사냥·제작·건설까지 — 무인도에서 살아남아 탈출하라!";

  window.ISLAND_DATA = {
    ZONES: ZONES,
    ZONE_ORDER: ZONE_ORDER,
    ITEMS: ITEMS,
    ITEM_ORDER: ITEM_ORDER,
    RECIPES: RECIPES,
    RECIPE_MAP: RECIPE_MAP,
    RESOURCES: RESOURCES,
    ENEMIES: ENEMIES,
    BOSSES: BOSSES,
    CHEST_LOOT: CHEST_LOOT,
    SURVIVAL: SURVIVAL,
    ENDINGS: ENDINGS,
    TITLE_HINT: TITLE_HINT
  };
})();
