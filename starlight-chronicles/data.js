/* 별빛 연대기 · 클래식 RPG — 게임 데이터 (순수 데이터, DOM 의존 없음) */
(function (root) {
  'use strict';

  var MAPS = (typeof module === 'object' && module.exports) ? require('./maps.js') : root.DQRPG_MAPS;
  var EXP_TABLE = [12, 28, 48, 72, 100, 130, 165, 205, 250, 300, 355, 420, 490, 570, 660, 760, 870, 990, 1120, 1260, 1410, 1570, 1740, 1920, 2080, 2260, 2450, 2660, 2890, 3140, 3410, 3700, 4010, 4350, 4720, 5120, 5560, 6030, 6540, 7100, 7600, 8130, 8700, 9310, 9960, 10660, 11410, 12210, 13060, 13970, 14950, 16000, 17120, 18320, 19600, 20970, 22440, 24010, 25690];

  var DATA = {
    title: '별빛 연대기',
    subtitle: '클래식 RPG',
    maxLevel: 60,

    /* ---- 타일 규칙 ---- */
    blockedTiles: 'TMWRKH*^+!%#X|trLIF',
    walkableTiles: ',"=BgCvdpc',
    portalChars: 'vgCpn',
    encounterTile: { ',': 'field', '"': 'forest', 's': 'wasteland', 'd': 'cave' },
    encounterRate: {
      field: 0.10, forest: 0.11, wasteland: 0.12, cave: 0.12,
      coast: 0.11, coral: 0.12, autumn: 0.11, ruins: 0.12,
      snow: 0.11, ice: 0.12, volcano: 0.12, demon: 0.13,
      desert: 0.11, pyramid: 0.12, sky: 0.11, skyhall: 0.12,
      lava: 0.12, obsidian: 0.13, crystal: 0.11, labyrinth: 0.13,
      abyss: 0.13, throne: 0.14
    },

    /* ---- 10개 장(1~10판) 구성 ---- */
    chapters: [
      {
        id: 1, short: '별빛 마을', townName: '별빛 마을', townMap: 'village', fieldMap: 'overworld', dungeonMap: 'cave',
        fieldName: '별빛 대륙', dungeonName: '어둠의 동굴', bossId: 'dragon', bossFlag: 'dragonDown', bossName: '화염 드래곤',
        nextTown: 'port_town', nextTownName: '푸른항구',
        clearLine: '제1장 클리어! 푸른항구로 가는 길이 열렸습니다!'
      },
      {
        id: 2, short: '푸른항구', townName: '푸른항구 마을', townMap: 'port_town', fieldMap: 'port_field', dungeonMap: 'coral_cave',
        fieldName: '푸른 해변', dungeonName: '산호 동굴', bossId: 'kraken', bossFlag: 'krakenDown', bossName: '심해 크라켄',
        nextTown: 'maple_town', nextTownName: '단풍 고갯마을',
        clearLine: '제2장 클리어! 단풍 고갯마을로 가는 길이 열렸습니다!'
      },
      {
        id: 3, short: '단풍 고갯마을', townName: '단풍 고갯마을', townMap: 'maple_town', fieldMap: 'maple_field', dungeonMap: 'ancient_ruins',
        fieldName: '가을 숲', dungeonName: '고대 유적', bossId: 'golemking', bossFlag: 'golemKingDown', bossName: '고대 골렘 왕',
        nextTown: 'snow_town', nextTownName: '설원 온천마을',
        clearLine: '제3장 클리어! 설원 온천마을로 가는 길이 열렸습니다!'
      },
      {
        id: 4, short: '설원 온천마을', townName: '설원 온천마을', townMap: 'snow_town', fieldMap: 'snow_field', dungeonMap: 'ice_cave',
        fieldName: '설원', dungeonName: '얼음 동굴', bossId: 'wyvern', bossFlag: 'wyvernDown', bossName: '서리 와이번',
        nextTown: 'fortress', nextTownName: '성광의 요새',
        clearLine: '제4장 클리어! 성광의 요새로 가는 길이 열렸습니다!'
      },
      {
        id: 5, short: '성광의 요새', townName: '성광의 요새', townMap: 'fortress', fieldMap: 'volcano_field', dungeonMap: 'demon_castle',
        fieldName: '화산 협곡', dungeonName: '마왕성', bossId: 'berzerk', bossFlag: 'berzerkDown', bossName: '암흑 마왕 베르제르크',
        nextTown: 'gold_sand_town', nextTownName: '황금 사막마을',
        clearLine: '제5장 클리어! 암흑 마왕 베르제르크가 쓰러졌습니다!'
      },
      {
        id: 6, short: '황금 사막마을', townName: '황금 사막마을', townMap: 'gold_sand_town', fieldMap: 'gold_desert', dungeonMap: 'pyramid_temple',
        fieldName: '황금 사막', dungeonName: '피라미드 신전', bossId: 'boss_sphinx', bossFlag: 'sphinxDown', bossName: '모래 폭풍의 스핑크스',
        midbossId: 'midboss_scorpion', midbossFlag: 'midScorpionDown', midbossName: '사막 전갈 대왕', midbossSprite: 'midboss_scorpion',
        nextTown: 'sky_town', nextTownName: '하늘섬 구름마을',
        clearLine: '제6장 클리어! 모래 폭풍의 스핑크스가 쓰러졌습니다!'
      },
      {
        id: 7, short: '하늘섬 구름마을', townName: '하늘섬 구름마을', townMap: 'sky_town', fieldMap: 'cloud_bridge', dungeonMap: 'sky_corridor',
        fieldName: '구름다리 대륙', dungeonName: '천공 회랑', bossId: 'boss_thunderdragon', bossFlag: 'thunderDragonDown', bossName: '번개의 천공룡',
        midbossId: 'midboss_griffin', midbossFlag: 'midGriffinDown', midbossName: '폭풍 그리핀', midbossSprite: 'midboss_griffin',
        nextTown: 'lava_town', nextTownName: '붉은 용암마을',
        clearLine: '제7장 클리어! 번개의 천공룡이 쓰러졌습니다!'
      },
      {
        id: 8, short: '붉은 용암마을', townName: '붉은 용암마을', townMap: 'lava_town', fieldMap: 'lava_fields', dungeonMap: 'obsidian_cave',
        fieldName: '화산 지대', dungeonName: '흑요석 동굴', bossId: 'boss_magmalord', bossFlag: 'magmaLordDown', bossName: '재앙의 마그마 로드',
        midbossId: 'midboss_ignis', midbossFlag: 'midIgnisDown', midbossName: '용암 거인 이그니스', midbossSprite: 'midboss_ignis',
        nextTown: 'ruin_town', nextTownName: '고대 유적마을',
        clearLine: '제8장 클리어! 재앙의 마그마 로드가 쓰러졌습니다!'
      },
      {
        id: 9, short: '고대 유적마을', townName: '고대 유적마을', townMap: 'ruin_town', fieldMap: 'crystal_forest', dungeonMap: 'time_labyrinth',
        fieldName: '수정림 유적', dungeonName: '시간의 미궁', bossId: 'boss_archmage', bossFlag: 'archmageDown', bossName: '공허의 아크메이지',
        midbossId: 'midboss_crystal', midbossFlag: 'midCrystalDown', midbossName: '수정 수호자', midbossSprite: 'midboss_crystal',
        nextTown: 'star_sanctum', nextTownName: '별의 끝 성소',
        clearLine: '제9장 클리어! 공허의 아크메이지가 쓰러졌습니다!'
      },
      {
        id: 10, short: '별의 끝 성소', townName: '별의 끝 성소', townMap: 'star_sanctum', fieldMap: 'starlight_abyss', dungeonMap: 'abyss_throne',
        fieldName: '별빛 심연 대륙', dungeonName: '심연의 왕좌', bossId: 'boss_astra', bossFlag: 'astraDown', bossName: '별을 삼킨 고대신 아스트라',
        midbossId: 'midboss_paladin', midbossFlag: 'midPaladinDown', midbossName: '타락한 성기사장', midbossSprite: 'midboss_paladin',
        nextTown: null, nextTownName: null, final: true,
        clearLine: '제10장 클리어! 별을 삼킨 고대신 아스트라가 쓰러졌습니다!'
      }
    ],
    mapChapter: {
      village: 1, overworld: 1, cave: 1,
      port_town: 2, port_field: 2, coral_cave: 2,
      maple_town: 3, maple_field: 3, ancient_ruins: 3,
      snow_town: 4, snow_field: 4, ice_cave: 4,
      fortress: 5, volcano_field: 5, demon_castle: 5,
      gold_sand_town: 6, gold_desert: 6, pyramid_temple: 6,
      sky_town: 7, cloud_bridge: 7, sky_corridor: 7,
      lava_town: 8, lava_fields: 8, obsidian_cave: 8,
      ruin_town: 9, crystal_forest: 9, time_labyrinth: 9,
      star_sanctum: 10, starlight_abyss: 10, abyss_throne: 10
    },

    /* ---- 용사 ---- */
    hero: {
      name: '용사',
      startLevel: 1,
      startGold: 30,
      startWeapon: 'club',
      startArmor: 'cloth',
      startShield: 'none',
      startItems: { herb: 2 },
      reviveGoldLoss: 0.5,
      stoneMax: 3,
      stoneBonus: 10
    },

    /* ---- 장비 (1~5장 단계별 업그레이드) ---- */
    weapons: {
      club:         { name: '나무 몽둥이', atk: 4,  price: 0 },
      bronze_sword: { name: '청동 검',     atk: 12, price: 90 },
      steel_sword:  { name: '강철 검',     atk: 22, price: 240 },
      knight_sword: { name: '기사도의 검', atk: 34, price: 460 },
      coral_blade:  { name: '산호 검',     atk: 46, price: 520 },
      tide_sword:   { name: '조수의 검',   atk: 58, price: 900 },
      maple_glaive: { name: '단풍 글레이브', atk: 74, price: 1100 },
      golden_axe:   { name: '황금 도끼',   atk: 90, price: 1900 },
      frost_saber:  { name: '서리 세이버', atk: 108, price: 2200 },
      glacier_blade: { name: '빙하의 대검', atk: 128, price: 3600 },
      obsidian_sword: { name: '흑요석 검', atk: 152, price: 4500 },
      starlight_sword: { name: '성광의 검', atk: 178, price: 7500 },
      sun_blade:     { name: '태양의 검', atk: 214, price: 10500 },
      duneslayer:    { name: '사막을 가르는 검', atk: 238, price: 15000 },
      sky_sword:     { name: '하늘의 검', atk: 262, price: 19000 },
      storm_glaive:  { name: '폭풍의 글레이브', atk: 288, price: 25000 },
      magma_blade:   { name: '용암의 검', atk: 316, price: 30000 },
      obsidian_gs:   { name: '흑요석 대검', atk: 346, price: 39000 },
      crystal_sword: { name: '수정의 검', atk: 380, price: 46000 },
      chrono_blade:  { name: '시간을 베는 검', atk: 418, price: 58000 },
      abyss_sword:   { name: '심연의 검', atk: 460, price: 68000 },
      astral_blade:  { name: '별을 삼킨 대검', atk: 520, price: 85000 }
    },
    armors: {
      cloth:   { name: '면 천옷',     def: 2,  price: 0 },
      leather: { name: '가죽 갑옷',   def: 8,  price: 70 },
      chain:   { name: '사슬 갑옷',   def: 16, price: 200 },
      mithril: { name: '미스릴 갑옷', def: 26, price: 400 },
      coral_mail: { name: '산호 비늘 갑옷', def: 36, price: 500 },
      tide_armor: { name: '조수의 갑옷', def: 46, price: 850 },
      maple_robe: { name: '단풍 두루마기', def: 58, price: 1000 },
      golden_plate: { name: '황금 판금 갑옷', def: 72, price: 1700 },
      fur_coat: { name: '설원 털가죽 갑옷', def: 88, price: 2000 },
      glacier_armor: { name: '빙하 갑옷', def: 106, price: 3200 },
      obsidian_plate: { name: '흑요석 판금', def: 128, price: 4200 },
      starlight_armor: { name: '성광의 갑옷', def: 152, price: 6800 },
      sand_plate:    { name: '사막 전갈 판금', def: 182, price: 9500 },
      sun_armor:     { name: '태양의 갑옷', def: 200, price: 14000 },
      cloud_robe:    { name: '구름 두루마기', def: 222, price: 17000 },
      sky_armor:     { name: '천공의 갑옷', def: 244, price: 23000 },
      lava_plate:    { name: '용암 판금', def: 268, price: 27000 },
      magma_armor:   { name: '마그마 갑옷', def: 294, price: 35000 },
      crystal_mail:  { name: '수정 미늘 갑옷', def: 320, price: 41000 },
      chrono_armor:  { name: '시공의 갑옷', def: 348, price: 52000 },
      void_plate:    { name: '공허 판금', def: 378, price: 61000 },
      astral_armor:  { name: '별빛 신성 갑옷', def: 410, price: 76000 }
    },
    shields: {
      none:          { name: '맨손',       def: 0,  price: 0 },
      wood_shield:   { name: '나무 방패',  def: 5,  price: 40 },
      bronze_shield: { name: '청동 방패',  def: 10, price: 150 },
      legend_shield: { name: '전설의 방패', def: 20, price: 0 },
      coral_shield:  { name: '산호 방패',  def: 28, price: 380 },
      pearl_shield:  { name: '진주 방패',  def: 38, price: 650 },
      maple_shield:  { name: '단풍 방패',  def: 50, price: 800 },
      gold_shield:   { name: '황금 방패',  def: 64, price: 1300 },
      frost_shield:  { name: '서리 방패',  def: 80, price: 1500 },
      glacier_shield: { name: '빙하 방패', def: 98, price: 2400 },
      obsidian_shield: { name: '흑요석 방패', def: 120, price: 3200 },
      starlight_shield: { name: '성광의 방패', def: 145, price: 5000 },
      oasis_shield:   { name: '오아시스 방패', def: 172, price: 8500 },
      sun_shield:     { name: '태양 방패', def: 190, price: 12500 },
      wind_shield:    { name: '바람 방패', def: 208, price: 15500 },
      storm_shield:   { name: '폭풍 방패', def: 230, price: 21000 },
      ember_shield:   { name: '불씨 방패', def: 252, price: 24000 },
      magma_shield:   { name: '용암 방패', def: 278, price: 32000 },
      prism_shield:   { name: '수정 방패', def: 300, price: 37000 },
      time_shield:    { name: '시간 방패', def: 328, price: 47000 },
      void_shield:    { name: '공허 방패', def: 354, price: 55000 },
      astral_shield:  { name: '별빛 성역 방패', def: 386, price: 68000 }
    },

    /* ---- 도구 ---- */
    items: {
      herb:     { name: '약초',       price: 8,  target: 'hp',   heal: 30,  usableBattle: true,  usableField: true,  desc: 'HP를 30 회복한다' },
      herb2:    { name: '상급 약초',  price: 35, target: 'hp',   heal: 90,  usableBattle: true,  usableField: true,  desc: 'HP를 90 회복한다' },
      herb3:    { name: '왕실 약초',  price: 140, target: 'hp',  heal: 240, usableBattle: true,  usableField: true,  desc: 'HP를 240 회복한다' },
      mpwater:  { name: '마법의 물',  price: 45, target: 'mp',   mp: 20,    usableBattle: true,  usableField: true,  desc: 'MP를 20 회복한다' },
      mpwater2: { name: '정령의 샘물', price: 120, target: 'mp', mp: 50,    usableBattle: true,  usableField: true,  desc: 'MP를 50 회복한다' },
      elixir:   { name: '엘릭서',     price: 400, target: 'full', usableBattle: true, usableField: true, desc: 'HP와 MP를 완전히 회복한다' },
      holy:     { name: '성수',       price: 30, target: 'holy', steps: 100, usableBattle: false, usableField: true, desc: '100걸음 동안 몬스터를 피한다' },
      herb4:    { name: '만능 약초',  price: 520, target: 'hp',  heal: 620, usableBattle: true, usableField: true, desc: 'HP를 620 회복한다' },
      mpwater3: { name: '별의 샘물', price: 360, target: 'mp',  mp: 120,   usableBattle: true, usableField: true, desc: 'MP를 120 회복한다' },
      wing:     { name: '날개의 깃털', price: 25, target: 'wing', usableBattle: true,  usableField: true,  desc: '해금된 마을로 날아간다 (전투 중에는 도망)' },
      stone:    { name: '검 강화석',  price: 0,  target: 'stone', usableBattle: false, usableField: true,  desc: '무기의 공격력을 영구히 +10 (최대 3회)' }
    },
    itemShopStock: ['herb', 'herb2', 'mpwater', 'holy', 'wing'],
    weaponShopStock: {
      weapons: ['bronze_sword', 'steel_sword', 'knight_sword'],
      armors: ['leather', 'chain', 'mithril'],
      shields: ['wood_shield', 'bronze_shield']
    },

    /* ---- 마을별 상점 ---- */
    shops: {
      weapon_ch1: { kind: 'weapon', title: '별빛 무기점', weapons: ['bronze_sword', 'steel_sword', 'knight_sword'], armors: ['leather', 'chain', 'mithril'], shields: ['wood_shield', 'bronze_shield'] },
      item_ch1:   { kind: 'item', title: '별빛 도구점', items: ['herb', 'herb2', 'mpwater', 'holy', 'wing'] },
      weapon_ch2: { kind: 'weapon', title: '푸른항구 무기점', weapons: ['coral_blade', 'tide_sword'], armors: ['coral_mail', 'tide_armor'], shields: ['coral_shield', 'pearl_shield'] },
      item_ch2:   { kind: 'item', title: '푸른항구 도구점', items: ['herb', 'herb2', 'herb3', 'mpwater', 'mpwater2', 'holy', 'wing', 'elixir'] },
      weapon_ch3: { kind: 'weapon', title: '단풍 고갯마을 무기점', weapons: ['maple_glaive', 'golden_axe'], armors: ['maple_robe', 'golden_plate'], shields: ['maple_shield', 'gold_shield'] },
      item_ch3:   { kind: 'item', title: '단풍 고갯마을 도구점', items: ['herb2', 'herb3', 'mpwater', 'mpwater2', 'holy', 'wing', 'elixir'] },
      weapon_ch4: { kind: 'weapon', title: '설원 무기점', weapons: ['frost_saber', 'glacier_blade'], armors: ['fur_coat', 'glacier_armor'], shields: ['frost_shield', 'glacier_shield'] },
      item_ch4:   { kind: 'item', title: '설원 도구점', items: ['herb2', 'herb3', 'mpwater2', 'holy', 'wing', 'elixir'] },
      weapon_ch5: { kind: 'weapon', title: '성광의 최종 무기점', weapons: ['obsidian_sword', 'starlight_sword'], armors: ['obsidian_plate', 'starlight_armor'], shields: ['obsidian_shield', 'starlight_shield'] },
      item_ch5:   { kind: 'item', title: '성광의 도구점', items: ['herb3', 'mpwater2', 'holy', 'wing', 'elixir'] },
      weapon_ch6: { kind: 'weapon', title: '황금 사막 무기점', weapons: ['sun_blade', 'duneslayer'], armors: ['sand_plate', 'sun_armor'], shields: ['oasis_shield', 'sun_shield'] },
      item_ch6:   { kind: 'item', title: '황금 사막 도구점', items: ['herb3', 'herb4', 'mpwater2', 'mpwater3', 'holy', 'wing', 'elixir'] },
      weapon_ch7: { kind: 'weapon', title: '구름마을 무기점', weapons: ['sky_sword', 'storm_glaive'], armors: ['cloud_robe', 'sky_armor'], shields: ['wind_shield', 'storm_shield'] },
      item_ch7:   { kind: 'item', title: '구름마을 도구점', items: ['herb3', 'herb4', 'mpwater2', 'mpwater3', 'holy', 'wing', 'elixir'] },
      weapon_ch8: { kind: 'weapon', title: '용암마을 대장간', weapons: ['magma_blade', 'obsidian_gs'], armors: ['lava_plate', 'magma_armor'], shields: ['ember_shield', 'magma_shield'] },
      item_ch8:   { kind: 'item', title: '용암마을 도구점', items: ['herb3', 'herb4', 'mpwater2', 'mpwater3', 'holy', 'wing', 'elixir'] },
      weapon_ch9: { kind: 'weapon', title: '유적마을 무기점', weapons: ['crystal_sword', 'chrono_blade'], armors: ['crystal_mail', 'chrono_armor'], shields: ['prism_shield', 'time_shield'] },
      item_ch9:   { kind: 'item', title: '유적마을 도구점', items: ['herb4', 'mpwater3', 'holy', 'wing', 'elixir'] },
      weapon_ch10: { kind: 'weapon', title: '별의 끝 무기점', weapons: ['abyss_sword', 'astral_blade'], armors: ['void_plate', 'astral_armor'], shields: ['void_shield', 'astral_shield'] },
      item_ch10:   { kind: 'item', title: '별의 끝 도구점', items: ['herb4', 'mpwater3', 'holy', 'wing', 'elixir'] }
    },

    /* ---- 주문 ---- */
    spells: {
      hoimi:   { name: '호이미',   mp: 3,  lv: 2,  type: 'heal',   base: 30, per: 2.0, fx: 'heal',  desc: '상처를 조금 회복한다' },
      mera:    { name: '메라',     mp: 4,  lv: 3,  type: 'attack', base: 12, per: 2.5, fx: 'fire',  desc: '작은 화염으로 공격한다' },
      gira:    { name: '기라',     mp: 7,  lv: 7,  type: 'attack', base: 35, per: 3.2, fx: 'bolt',  desc: '강한 번개로 공격한다' },
      behoimi: { name: '베호이미', mp: 8,  lv: 10, type: 'heal',   base: 90, per: 4.5, fx: 'heal',  desc: '큰 상처를 회복한다' },
      raidein: { name: '라이데인', mp: 16, lv: 13, type: 'attack', base: 85, per: 4.5, fx: 'thunder', desc: '최강의 번개로 공격한다' },
      begirama: { name: '베기라마', mp: 14, lv: 15, type: 'attack', base: 110, per: 5.0, fx: 'fire', desc: '거대한 화염으로 공격한다' },
      beahoimi: { name: '베아호이미', mp: 12, lv: 17, type: 'heal', base: 150, per: 6.0, fx: 'heal', desc: '큰 상처를 거의 완전히 회복한다' },
      gigadein: { name: '기가데인', mp: 22, lv: 20, type: 'attack', base: 160, per: 6.2, fx: 'thunder', desc: '천둥의 심판으로 공격한다' },
      behoma:   { name: '베호마',   mp: 28, lv: 26, type: 'heal',   base: 300, per: 9.0, fx: 'heal',  desc: '큰 상처를 크게 회복한다' },
      merazoma: { name: '메라조마', mp: 32, lv: 30, type: 'attack', base: 280, per: 7.8, fx: 'fire',  desc: '타오르는 대화염으로 공격한다' },
      behomara: { name: '베호마라', mp: 46, lv: 38, type: 'heal',   base: 520, per: 12.0, fx: 'heal',  desc: '상처를 거의 완전히 회복한다' },
      begiragon: { name: '베기라곤', mp: 58, lv: 44, type: 'attack', base: 420, per: 12.5, fx: 'fire', desc: '지옥의 불길로 모든 것을 태운다' }
    },
    spellOrder: ['hoimi', 'mera', 'gira', 'behoimi', 'raidein', 'begirama', 'beahoimi', 'gigadein', 'behoma', 'merazoma', 'behomara', 'begiragon'],

    /* ---- 몬스터 ---- */
    monsters: {
      /* 1장 */
      slime: {
        name: '블루 슬라임', hp: 9, atk: 10, def: 2, agi: 3, exp: 3, gold: 3,
        sprite: 'slime', bg: 'field', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 10 }]
      },
      redslime: {
        name: '레드 슬라임', hp: 16, atk: 14, def: 4, agi: 4, exp: 5, gold: 4,
        sprite: 'redslime', bg: 'field', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'fire', min: 6, max: 10, name: '불꽃을 뿜었다', w: 3, fx: 'fire' }]
      },
      rabbit: {
        name: '뿔토끼', hp: 12, atk: 12, def: 2, agi: 10, exp: 4, gold: 4,
        sprite: 'rabbit', bg: 'field', scale: 4, evade: 0.06,
        moves: [{ type: 'attack', w: 8 }, { type: 'attack', mult: 1.4, name: '뿔로 들이받았다', w: 3 }]
      },
      bat: {
        name: '동굴 박쥐', hp: 18, atk: 16, def: 3, agi: 14, exp: 6, gold: 5,
        sprite: 'bat', bg: 'cave', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 8 }, { type: 'drain', mult: 1.0, ratio: 0.5, name: '피를 빨았다', w: 3 }]
      },
      goblin: {
        name: '고블린 전사', hp: 30, atk: 24, def: 8, agi: 6, exp: 10, gold: 9,
        sprite: 'goblin', bg: 'forest', scale: 4, evade: 0.03,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '연속 베기', w: 3 }]
      },
      slimebes: {
        name: '슬라임 베스', hp: 42, atk: 30, def: 8, agi: 6, exp: 13, gold: 12,
        sprite: 'slimebes', bg: 'forest', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'attack', mult: 1.5, name: '몸을 부풀려 돌진', w: 3 }, { type: 'heal', amount: 12, name: '몸을 웅크려 상처를 회복했다', w: 2 }]
      },
      golem: {
        name: '스톤 골렘', hp: 72, atk: 48, def: 24, agi: 1, exp: 18, gold: 15,
        sprite: 'golem', bg: 'wasteland', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'attack', mult: 1.3, name: '바위 주먹을 내리쳤다', w: 4 }]
      },
      skeleton: {
        name: '해골 기사', hp: 64, atk: 54, def: 16, agi: 9, exp: 20, gold: 17,
        sprite: 'skeleton', bg: 'wasteland', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'attack', mult: 1.5, name: '어둠의 참격', w: 3 }, { type: 'guard', name: '방패를 세웠다', w: 1 }]
      },
      wraith: {
        name: '그림자 망령', hp: 68, atk: 56, def: 12, agi: 14, exp: 28, gold: 22,
        sprite: 'wraith', bg: 'cave', scale: 4, evade: 0.12,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 26, max: 34, name: '검은 불꽃을 날렸다', w: 4, fx: 'darkfire' }]
      },
      dragon: {
        name: '화염 드래곤', hp: 180, atk: 58, def: 22, agi: 10, exp: 150, gold: 200,
        sprite: 'dragon', bg: 'caveboss', scale: 6, evade: 0.0, boss: true,
        moves: [{ type: 'attack', w: 6 }, { type: 'fire', min: 24, max: 32, name: '화염 브레스를 뿜었다', w: 5, fx: 'fire' }, { type: 'double', mult: 0.65, name: '날카로운 발톱', w: 3 }]
      },

      /* 2장 · 푸른항구 (해변 / 산호 동굴) */
      crab: {
        name: '모래 게', hp: 60, atk: 66, def: 14, agi: 8, exp: 14, gold: 12,
        sprite: 'crab', bg: 'coast', scale: 4, evade: 0.03,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.7, name: '집게를 연달아 휘둘렀다', w: 3 }, { type: 'guard', name: '단단한 껍데기에 숨었다', w: 1 }]
      },
      tideslime: {
        name: '파도 슬라임', hp: 74, atk: 70, def: 12, agi: 8, exp: 15, gold: 13,
        sprite: 'tideslime', bg: 'coast', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'fire', min: 22, max: 28, name: '거품을 뿜었다', w: 3, fx: 'water' }]
      },
      beachbandit: {
        name: '해적 견습생', hp: 88, atk: 78, def: 18, agi: 12, exp: 18, gold: 16,
        sprite: 'beachbandit', bg: 'coast', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '연속 베기', w: 3 }]
      },
      sandscorpion: {
        name: '모래 전갈', hp: 80, atk: 74, def: 20, agi: 14, exp: 17, gold: 14,
        sprite: 'sandscorpion', bg: 'coast', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '독침을 찔렀다', w: 3 }]
      },
      jellyfish: {
        name: '독 해파리', hp: 96, atk: 84, def: 16, agi: 16, exp: 24, gold: 20,
        sprite: 'jellyfish', bg: 'coral', scale: 4, evade: 0.06,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 28, max: 36, name: '독침을 쏘았다', w: 4, fx: 'water' }, { type: 'drain', mult: 0.9, ratio: 0.5, name: '촉수로 감아 빨아들였다', w: 2 }]
      },
      coralgolem: {
        name: '산호 골렘', hp: 136, atk: 96, def: 34, agi: 4, exp: 30, gold: 25,
        sprite: 'coralgolem', bg: 'coral', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '산호 주먹을 내리쳤다', w: 3 }, { type: 'guard', name: '산호 껍질을 세웠다', w: 1 }]
      },
      sharkman: {
        name: '상어 인간', hp: 118, atk: 100, def: 24, agi: 14, exp: 30, gold: 26,
        sprite: 'sharkman', bg: 'coral', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '물보라 연격', w: 3 }]
      },
      angler: {
        name: '심해 아귀', hp: 110, atk: 98, def: 20, agi: 12, exp: 28, gold: 23,
        sprite: 'angler', bg: 'coral', scale: 4, evade: 0.03,
        moves: [{ type: 'attack', w: 8 }, { type: 'drain', mult: 1.1, ratio: 0.5, name: '날카로운 이빨로 물었다', w: 3 }, { type: 'fire', min: 26, max: 34, name: '미끼를 터뜨렸다', w: 2, fx: 'water' }]
      },
      kraken: {
        name: '심해 크라켄', hp: 440, atk: 108, def: 30, agi: 12, exp: 320, gold: 450,
        sprite: 'kraken', bg: 'coralboss', scale: 7, evade: 0.0, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'fire', min: 32, max: 42, name: '거대한 촉수로 내리쳤다', w: 5, fx: 'water' },
          { type: 'double', mult: 0.6, name: '촉수 연타', w: 3 },
          { type: 'guard', name: '먹물을 뿌리며 몸을 웅크렸다', w: 1 }
        ]
      },

      /* 3장 · 단풍 고갯마을 (가을 숲 / 고대 유적) */
      leafslime: {
        name: '단풍 슬라임', hp: 125, atk: 96, def: 24, agi: 12, exp: 34, gold: 28,
        sprite: 'leafslime', bg: 'autumn', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'heal', amount: 20, name: '낙엽을 감고 상처를 회복했다', w: 2 }]
      },
      redfox: {
        name: '붉은 여우', hp: 135, atk: 104, def: 22, agi: 22, exp: 36, gold: 30,
        sprite: 'redfox', bg: 'autumn', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '날렵한 연속 할퀴기', w: 3 }]
      },
      treant: {
        name: '고목 정령', hp: 175, atk: 110, def: 36, agi: 6, exp: 42, gold: 34,
        sprite: 'treant', bg: 'autumn', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '뿌리 채찍', w: 3 }, { type: 'guard', name: '가지로 몸을 감쌌다', w: 1 }, { type: 'heal', amount: 25, name: '뿌리로 대지를 감싸 회복했다', w: 2 }]
      },
      bandit: {
        name: '산길 산적', hp: 150, atk: 112, def: 30, agi: 14, exp: 40, gold: 38,
        sprite: 'bandit', bg: 'autumn', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.7, name: '약탈의 연격', w: 3 }]
      },
      mummy: {
        name: '유적 미라', hp: 190, atk: 122, def: 34, agi: 10, exp: 52, gold: 42,
        sprite: 'mummy', bg: 'ruins', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'drain', mult: 1.0, ratio: 0.5, name: '붕대를 감아 생기를 빨았다', w: 3 }, { type: 'guard', name: '붕대를 칭칭 감았다', w: 1 }]
      },
      runegolem: {
        name: '유적 골렘', hp: 240, atk: 130, def: 52, agi: 4, exp: 60, gold: 48,
        sprite: 'runegolem', bg: 'ruins', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '룬 주먹을 내리쳤다', w: 3 }, { type: 'guard', name: '룬 문자를 새겼다', w: 1 }]
      },
      ruinknight: {
        name: '유적 기사', hp: 210, atk: 136, def: 44, agi: 16, exp: 58, gold: 50,
        sprite: 'ruinknight', bg: 'ruins', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '고대의 참격', w: 3 }, { type: 'guard', name: '낡은 방패를 세웠다', w: 1 }]
      },
      sandwraith: {
        name: '모래 망령', hp: 185, atk: 134, def: 32, agi: 22, exp: 56, gold: 46,
        sprite: 'sandwraith', bg: 'ruins', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 42, max: 52, name: '모래 폭풍을 일으켰다', w: 4, fx: 'earth' }]
      },
      golemking: {
        name: '고대 골렘 왕', hp: 1050, atk: 168, def: 46, agi: 8, exp: 560, gold: 750,
        sprite: 'golemking', bg: 'ruinsboss', scale: 7, evade: 0.0, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.7, name: '왕의 주먹', w: 3 },
          { type: 'fire', min: 52, max: 64, name: '대지 진동', w: 4, fx: 'earth' },
          { type: 'guard', name: '단단히 몸을 웅크렸다', w: 1 }
        ]
      },

      /* 4장 · 설원 온천마을 (설원 / 얼음 동굴) */
      snowslime: {
        name: '눈 슬라임', hp: 230, atk: 150, def: 40, agi: 14, exp: 70, gold: 60,
        sprite: 'snowslime', bg: 'snow', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'heal', amount: 40, name: '눈을 뭉쳐 상처를 덮었다', w: 2 }]
      },
      icewolf: {
        name: '서리 늑대', hp: 250, atk: 162, def: 38, agi: 30, exp: 76, gold: 64,
        sprite: 'icewolf', bg: 'snow', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '서리 이빨 연격', w: 3 }]
      },
      snowyeti: {
        name: '설인', hp: 310, atk: 172, def: 56, agi: 10, exp: 88, gold: 72,
        sprite: 'snowyeti', bg: 'snow', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '거대한 주먹을 휘둘렀다', w: 3 }, { type: 'guard', name: '팔을 교차해 막았다', w: 1 }]
      },
      frostimp: {
        name: '서리 임프', hp: 240, atk: 160, def: 42, agi: 24, exp: 74, gold: 66,
        sprite: 'frostimp', bg: 'snow', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 50, max: 60, name: '눈보라를 일으켰다', w: 4, fx: 'ice' }]
      },
      iceskeleton: {
        name: '얼음 해골', hp: 340, atk: 182, def: 52, agi: 18, exp: 108, gold: 84,
        sprite: 'iceskeleton', bg: 'ice', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '얼음 검 연격', w: 3 }, { type: 'guard', name: '얼음 방패를 세웠다', w: 1 }]
      },
      frostwraith: {
        name: '서리 망령', hp: 310, atk: 188, def: 46, agi: 28, exp: 104, gold: 80,
        sprite: 'frostwraith', bg: 'ice', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 62, max: 74, name: '냉기 폭풍을 일으켰다', w: 4, fx: 'ice' }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '생기를 얼려 빨았다', w: 2 }]
      },
      glaciergolem: {
        name: '빙하 골렘', hp: 420, atk: 196, def: 76, agi: 4, exp: 120, gold: 92,
        sprite: 'glaciergolem', bg: 'ice', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '빙하 주먹', w: 3 }, { type: 'guard', name: '얼음 껍질을 두르렀다', w: 1 }]
      },
      icemage: {
        name: '서리 마법사', hp: 300, atk: 186, def: 48, agi: 22, exp: 110, gold: 86,
        sprite: 'icemage', bg: 'ice', scale: 4, evade: 0.04,
        moves: [{ type: 'fire', min: 64, max: 78, name: '절대 냉기를 쏟아냈다', w: 5, fx: 'ice' }, { type: 'heal', amount: 60, name: '얼음을 뒤집어쓰고 회복했다', w: 2 }, { type: 'attack', w: 5 }]
      },
      wyvern: {
        name: '서리 와이번', hp: 1900, atk: 228, def: 60, agi: 22, exp: 1000, gold: 1200,
        sprite: 'wyvern', bg: 'iceboss', scale: 7, evade: 0.0, boss: true, novaEvery: 4,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'fire', min: 72, max: 86, name: '서리 브레스를 뿜었다', w: 5, fx: 'ice' },
          { type: 'double', mult: 0.65, name: '얼음 발톱', w: 3 },
          { type: 'guard', name: '얼음 날개를 감았다', w: 1 },
          { type: 'nova', min: 84, max: 98, name: '절대 영도의 폭풍을 일으켰다!', w: 0, fx: 'nova' }
        ]
      },

      /* 5장 · 성광의 요새 (화산 협곡 / 마왕성) */
      magmaslime: {
        name: '용암 슬라임', hp: 400, atk: 240, def: 56, agi: 18, exp: 160, gold: 130,
        sprite: 'magmaslime', bg: 'volcano', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'fire', min: 70, max: 84, name: '용암을 끓여 뿜었다', w: 4, fx: 'lava' }, { type: 'heal', amount: 60, name: '굳은 껍질을 녹였다', w: 1 }]
      },
      fireimp: {
        name: '화염 임프', hp: 370, atk: 250, def: 54, agi: 32, exp: 155, gold: 125,
        sprite: 'fireimp', bg: 'volcano', scale: 4, evade: 0.06,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 72, max: 86, name: '화염 덩어리를 던졌다', w: 4, fx: 'lava' }]
      },
      magmagolem: {
        name: '용암 골렘', hp: 520, atk: 262, def: 92, agi: 6, exp: 190, gold: 150,
        sprite: 'magmagolem', bg: 'volcano', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '용암 주먹', w: 3 }, { type: 'guard', name: '굳은 암석이 되었다', w: 1 }]
      },
      flamehound: {
        name: '화염 사냥개', hp: 380, atk: 246, def: 58, agi: 34, exp: 160, gold: 128,
        sprite: 'flamehound', bg: 'volcano', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '불꽃 연격', w: 3 }]
      },
      demonknight: {
        name: '마왕 친위기사', hp: 600, atk: 310, def: 84, agi: 26, exp: 260, gold: 200,
        sprite: 'demonknight', bg: 'demon', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '어둠의 연격', w: 3 }, { type: 'guard', name: '어둠의 방패를 세웠다', w: 1 }]
      },
      abysswraith: {
        name: '심연 망령', hp: 540, atk: 320, def: 74, agi: 36, exp: 250, gold: 195,
        sprite: 'abysswraith', bg: 'demon', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 96, max: 112, name: '심연의 불꽃을 날렸다', w: 4, fx: 'darkfire' }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '영혼을 빨아들였다', w: 2 }]
      },
      hellgolem: {
        name: '지옥 골렘', hp: 720, atk: 332, def: 110, agi: 8, exp: 300, gold: 230,
        sprite: 'hellgolem', bg: 'demon', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '지옥불 주먹', w: 3 }, { type: 'guard', name: '지옥의 장벽을 세웠다', w: 1 }]
      },
      darkmage: {
        name: '흑마법사', hp: 560, atk: 330, def: 78, agi: 30, exp: 270, gold: 210,
        sprite: 'darkmage', bg: 'demon', scale: 4, evade: 0.05,
        moves: [{ type: 'fire', min: 104, max: 120, name: '어둠의 폭발을 일으켰다', w: 5, fx: 'dark' }, { type: 'heal', amount: 90, name: '어둠을 삼키고 회복했다', w: 2 }, { type: 'attack', w: 5 }]
      },
      berzerk: {
        name: '암흑 마왕 베르제르크', hp: 2600, atk: 334, def: 92, agi: 38, exp: 2500, gold: 5000,
        sprite: 'berzerk', bg: 'finalboss', scale: 7, evade: 0.0, boss: true,
        novaEvery: 3,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.6, name: '어둠의 연격', w: 4 },
          { type: 'fire', min: 108, max: 128, name: '어둠의 파동을 쏘았다', w: 4, fx: 'darkfire' },
          { type: 'drain', mult: 1.0, ratio: 0.4, name: '생명력을 빨아들였다', w: 2 },
          { type: 'guard', name: '어둠의 장막을 두르며 웃었다', w: 1 },
          { type: 'nova', min: 128, max: 148, name: '대폭발을 일으켰다!', w: 0, fx: 'nova' }
        ]
      },

      /* 6장 · 황금 사막마을 (황금 사막 / 피라미드 신전) */
      cactoid: {
        name: '선인장 괴물', hp: 520, atk: 330, def: 74, agi: 16, exp: 220, gold: 175,
        sprite: 'cactoid', bg: 'desert', scale: 4, evade: 0.03,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.7, name: '가시를 연달아 쐈다', w: 3 }, { type: 'guard', name: '가시 몸을 웅크렸다', w: 1 }]
      },
      dustwraith: {
        name: '모래 망령', hp: 480, atk: 340, def: 68, agi: 34, exp: 230, gold: 185,
        sprite: 'dustwraith', bg: 'desert', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 88, max: 104, name: '모래 회오리를 일으켰다', w: 4, fx: 'earth' }]
      },
      duneserpent: {
        name: '모래뱀', hp: 590, atk: 355, def: 80, agi: 26, exp: 255, gold: 200,
        sprite: 'duneserpent', bg: 'desert', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '독니 연격', w: 3 }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '독을 맹렬히 뿜었다', w: 2 }]
      },
      tombguard: {
        name: '무덤 수호병', hp: 760, atk: 395, def: 108, agi: 20, exp: 320, gold: 250,
        sprite: 'tombguard', bg: 'pyramid', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '황금 창 연격', w: 3 }, { type: 'guard', name: '거대한 방패를 세웠다', w: 1 }]
      },
      sandmummy: {
        name: '사막 미라', hp: 700, atk: 400, def: 96, agi: 24, exp: 310, gold: 245,
        sprite: 'sandmummy', bg: 'pyramid', scale: 4, evade: 0.02,
        moves: [{ type: 'attack', w: 8 }, { type: 'drain', mult: 1.0, ratio: 0.45, name: '저주 받은 붕대를 감았다', w: 3 }, { type: 'fire', min: 96, max: 112, name: '저주의 모래를 날렸다', w: 2, fx: 'darkfire' }]
      },
      scarabknight: {
        name: '성갑 기사', hp: 860, atk: 425, def: 122, agi: 22, exp: 360, gold: 285,
        sprite: 'scarabknight', bg: 'pyramid', scale: 4, evade: 0.04,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.7, name: '성갑 돌진', w: 3 }, { type: 'guard', name: '단단한 성갑을 여폈다', w: 1 }]
      },
      midboss_scorpion: {
        name: '사막 전갈 대왕', hp: 4200, atk: 440, def: 110, agi: 30, exp: 1600, gold: 1200,
        sprite: 'midboss_scorpion', bg: 'pyramid', scale: 7, evade: 0.0, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.6, name: '거대 집게 연타', w: 4 },
          { type: 'fire', min: 120, max: 140, name: '맹독 꼬리침을 쑤셔 박었다', w: 4, fx: 'earth' },
          { type: 'drain', mult: 1.0, ratio: 0.35, name: '독을 빨아들였다', w: 2 },
          { type: 'guard', name: '단단한 껍질을 여폈다', w: 1 }
        ]
      },
      boss_sphinx: {
        name: '모래 폭풍의 스핑크스', hp: 5600, atk: 470, def: 118, agi: 34, exp: 5200, gold: 9000,
        sprite: 'boss_sphinx', bg: 'desertboss', scale: 7, evade: 0.0, boss: true, novaEvery: 4,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.65, name: '강대한 발톱', w: 3 },
          { type: 'fire', min: 120, max: 142, name: '모래 폭풍을 일으켰다', w: 4, fx: 'earth' },
          { type: 'fire', min: 108, max: 130, name: '수수께끼의 저주를 걸었다', w: 3, fx: 'darkfire' },
          { type: 'guard', name: '고개를 돌렸다', w: 1 },
          { type: 'nova', min: 160, max: 185, name: '거대 모래 폭풍을 일으켰다!', w: 0, fx: 'earth' }
        ]
      },

      /* 7장 · 하늘섬 구름마을 (구름다리 대륙 / 천공 회랑) */
      cloudbird: {
        name: '구름새', hp: 640, atk: 430, def: 96, agi: 44, exp: 285, gold: 230,
        sprite: 'cloudbird', bg: 'sky', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '구름 날개 연격', w: 3 }]
      },
      windimp: {
        name: '바람 임프', hp: 690, atk: 445, def: 94, agi: 40, exp: 300, gold: 240,
        sprite: 'windimp', bg: 'sky', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 110, max: 128, name: '돌풍을 일으켰다', w: 4, fx: 'ice' }]
      },
      skylion: {
        name: '하늘 사자', hp: 780, atk: 475, def: 104, agi: 38, exp: 330, gold: 265,
        sprite: 'skylion', bg: 'sky', scale: 4, evade: 0.06,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.7, name: '천공의 사자 발톱', w: 3 }, { type: 'guard', name: '구름을 두르고 으르렁거렸다', w: 1 }]
      },
      stormknight: {
        name: '폭풍 기사', hp: 1000, atk: 520, def: 140, agi: 34, exp: 420, gold: 330,
        sprite: 'stormknight', bg: 'skyhall', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '뗨번개 연격', w: 3 }, { type: 'guard', name: '번개 방패를 세웠다', w: 1 }]
      },
      aerowraith: {
        name: '바람 망령', hp: 900, atk: 535, def: 124, agi: 46, exp: 410, gold: 325,
        sprite: 'aerowraith', bg: 'skyhall', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 130, max: 150, name: '되돌이 바람을 일으켰다', w: 4, fx: 'ice' }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '바람을 빨아들였다', w: 2 }]
      },
      thundermage: {
        name: '번개 마법사', hp: 860, atk: 545, def: 120, agi: 36, exp: 430, gold: 340,
        sprite: 'thundermage', bg: 'skyhall', scale: 4, evade: 0.04,
        moves: [{ type: 'fire', min: 136, max: 156, name: '번개의 창을 날렸다', w: 5, fx: 'thunder' }, { type: 'heal', amount: 110, name: '번개를 삼키고 회복했다', w: 2 }, { type: 'attack', w: 5 }]
      },
      midboss_griffin: {
        name: '폭풍 그리핀', hp: 6200, atk: 540, def: 132, agi: 46, exp: 2400, gold: 2000,
        sprite: 'midboss_griffin', bg: 'skyhall', scale: 7, evade: 0.05, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.62, name: '거대한 발톱 연격', w: 4 },
          { type: 'fire', min: 150, max: 172, name: '폭풍의 날개를 휘든렀다', w: 4, fx: 'thunder' },
          { type: 'guard', name: '폭풍의 장막을 펼쳤다', w: 1 }
        ]
      },
      boss_thunderdragon: {
        name: '번개의 천공룡', hp: 7800, atk: 580, def: 140, agi: 44, exp: 8000, gold: 14000,
        sprite: 'boss_thunderdragon', bg: 'skyhall', scale: 7, evade: 0.0, boss: true, novaEvery: 4,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.6, name: '천공의 발톱', w: 3 },
          { type: 'fire', min: 160, max: 184, name: '뗨번개 브레스를 뿚었다', w: 5, fx: 'thunder' },
          { type: 'guard', name: '번개 날개를 감았다', w: 1 },
          { type: 'nova', min: 190, max: 218, name: '하늘을 가르는 천둥을 일으켰다!', w: 0, fx: 'thunder' }
        ]
      },

      /* 8장 · 붉은 용암마을 (화산 지대 / 흑요석 동굴) */
      lavahound: {
        name: '용암 사냥개', hp: 920, atk: 570, def: 128, agi: 44, exp: 385, gold: 315,
        sprite: 'lavahound', bg: 'lava', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '불꽃 연격', w: 3 }]
      },
      slaggiant: {
        name: '슬래그 거인', hp: 1350, atk: 610, def: 172, agi: 14, exp: 440, gold: 355,
        sprite: 'slaggiant', bg: 'lava', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.8, name: '용암 주먹을 내리쳤다', w: 3 }, { type: 'guard', name: '굳은 슬래그가 되었다', w: 1 }]
      },
      emberbat: {
        name: '불씨 박쥐', hp: 880, atk: 585, def: 118, agi: 50, exp: 390, gold: 320,
        sprite: 'emberbat', bg: 'lava', scale: 4, evade: 0.12,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 140, max: 160, name: '불씨를 뿌렸다', w: 4, fx: 'lava' }]
      },
      obsidianknight: {
        name: '흑요석 기사', hp: 1400, atk: 680, def: 188, agi: 36, exp: 560, gold: 440,
        sprite: 'obsidianknight', bg: 'obsidian', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '흑요석 연격', w: 3 }, { type: 'guard', name: '흑요석 방패를 세웠다', w: 1 }]
      },
      magmafiend: {
        name: '마그마 악마', hp: 1300, atk: 700, def: 168, agi: 42, exp: 570, gold: 450,
        sprite: 'magmafiend', bg: 'obsidian', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 160, max: 184, name: '용암을 끓여 뿚었다', w: 4, fx: 'lava' }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '열기를 빨아들였다', w: 2 }]
      },
      ashwraith: {
        name: '재의 망령', hp: 1200, atk: 710, def: 158, agi: 50, exp: 580, gold: 460,
        sprite: 'ashwraith', bg: 'obsidian', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 166, max: 190, name: '재의 폭풍을 일으켰다', w: 4, fx: 'darkfire' }]
      },
      midboss_ignis: {
        name: '용암 거인 이그니스', hp: 8600, atk: 700, def: 175, agi: 22, exp: 3400, gold: 2800,
        sprite: 'midboss_ignis', bg: 'obsidian', scale: 7, evade: 0.0, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.78, name: '용암 주먹 연타', w: 4 },
          { type: 'fire', min: 186, max: 210, name: '지하 용암을 끓여 올렸다', w: 4, fx: 'lava' },
          { type: 'guard', name: '용암 몸을 굳쳤다', w: 1 }
        ]
      },
      boss_magmalord: {
        name: '재앙의 마그마 로드', hp: 11000, atk: 750, def: 186, agi: 40, exp: 11500, gold: 20000,
        sprite: 'boss_magmalord', bg: 'obsidian', scale: 7, evade: 0.0, boss: true, novaEvery: 4,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.6, name: '재앙의 연격', w: 3 },
          { type: 'fire', min: 190, max: 220, name: '마그마의 파도를 일으켰다', w: 5, fx: 'lava' },
          { type: 'drain', mult: 1.0, ratio: 0.35, name: '지열을 빨아들였다', w: 2 },
          { type: 'guard', name: '마그마 갑옷을 두르며 웃었다', w: 1 },
          { type: 'nova', min: 220, max: 255, name: '화산을 폭발시켰다!', w: 0, fx: 'lava' }
        ]
      },

      /* 9장 · 고대 유적마을 (수정림 유적 / 시간의 미궁) */
      crystalfox: {
        name: '수정 여우', hp: 1220, atk: 710, def: 156, agi: 58, exp: 505, gold: 405,
        sprite: 'crystalfox', bg: 'crystal', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '수정 발톱 연격', w: 3 }]
      },
      prismwraith: {
        name: '프리즘 망령', hp: 1180, atk: 730, def: 150, agi: 60, exp: 515, gold: 415,
        sprite: 'prismwraith', bg: 'crystal', scale: 4, evade: 0.12,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 176, max: 200, name: '무지개 빛을 쏘았다', w: 4, fx: 'thunder' }]
      },
      starturtle: {
        name: '별거북', hp: 1780, atk: 760, def: 232, agi: 18, exp: 560, gold: 450,
        sprite: 'starturtle', bg: 'crystal', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.78, name: '별빛 등껍질을 내리쳤다', w: 3 }, { type: 'heal', amount: 140, name: '별빛을 받아 회복했다', w: 2 }]
      },
      timeknight: {
        name: '시간 기사', hp: 1900, atk: 850, def: 234, agi: 44, exp: 740, gold: 590,
        sprite: 'timeknight', bg: 'labyrinth', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '시공의 연격', w: 3 }, { type: 'guard', name: '시간의 방패를 세웠다', w: 1 }]
      },
      chronomage: {
        name: '시공 마법사', hp: 1650, atk: 880, def: 200, agi: 50, exp: 760, gold: 610,
        sprite: 'chronomage', bg: 'labyrinth', scale: 4, evade: 0.04,
        moves: [{ type: 'fire', min: 200, max: 226, name: '시간의 파동을 쏘았다', w: 5, fx: 'darkfire' }, { type: 'heal', amount: 180, name: '시간을 되돌려 회복했다', w: 2 }, { type: 'attack', w: 5 }]
      },
      voidsentinel: {
        name: '공허 파수꾼', hp: 2100, atk: 890, def: 248, agi: 42, exp: 800, gold: 650,
        sprite: 'voidsentinel', bg: 'labyrinth', scale: 5, evade: 0.03,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.75, name: '공허 주먹', w: 3 }, { type: 'guard', name: '공허의 방벽을 세웠다', w: 1 }]
      },
      midboss_crystal: {
        name: '수정 수호자', hp: 12000, atk: 880, def: 230, agi: 36, exp: 4600, gold: 3800,
        sprite: 'midboss_crystal', bg: 'labyrinth', scale: 7, evade: 0.03, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.75, name: '수정 파편 연사', w: 4 },
          { type: 'fire', min: 220, max: 246, name: '수정 빚을 쏟아냈다', w: 4, fx: 'ice' },
          { type: 'guard', name: '수정 벽을 세웠다', w: 1 }
        ]
      },
      boss_archmage: {
        name: '공허의 아크메이지', hp: 15000, atk: 930, def: 230, agi: 50, exp: 16000, gold: 28000,
        sprite: 'boss_archmage', bg: 'labyrinth', scale: 7, evade: 0.04, boss: true, novaEvery: 4,
        moves: [
          { type: 'attack', w: 5 },
          { type: 'double', mult: 0.62, name: '공허의 칼날', w: 3 },
          { type: 'fire', min: 224, max: 252, name: '공허의 섬광을 쏟아냈다', w: 5, fx: 'darkfire' },
          { type: 'fire', min: 236, max: 264, name: '별을 부수는 주문을 외웠다', w: 3, fx: 'dark' },
          { type: 'heal', amount: 380, name: '공허를 삼키고 회복했다', w: 2 },
          { type: 'guard', name: '공허의 결계를 두렀다', w: 1 },
          { type: 'nova', min: 270, max: 310, name: '공허가 세계를 삼키다!', w: 0, fx: 'dark' }
        ]
      },

      /* 10장 · 별의 끝 성소 (별빛 심연 대륙 / 심연의 왕좌) */
      abyssbeast: {
        name: '심연 야수', hp: 1650, atk: 890, def: 200, agi: 52, exp: 660, gold: 510,
        sprite: 'abyssbeast', bg: 'abyss', scale: 4, evade: 0.08,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '심연의 발톱', w: 3 }]
      },
      starweaver: {
        name: '별을 엮는 자', hp: 1600, atk: 920, def: 195, agi: 58, exp: 680, gold: 530,
        sprite: 'starweaver', bg: 'abyss', scale: 4, evade: 0.06,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 236, max: 262, name: '별가루를 쏟아냈다', w: 4, fx: 'darkfire' }, { type: 'guard', name: '별의 실타래를 감았다', w: 1 }]
      },
      darkseraph: {
        name: '타락한 천사', hp: 1900, atk: 950, def: 215, agi: 56, exp: 720, gold: 560,
        sprite: 'darkseraph', bg: 'abyss', scale: 4, evade: 0.10,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 244, max: 270, name: '타락한 빛을 내리쬈다', w: 4, fx: 'darkfire' }, { type: 'heal', amount: 160, name: '어둠의 날개를 접고 회복했다', w: 1 }]
      },
      voidknight: {
        name: '공허 기사', hp: 2500, atk: 1050, def: 290, agi: 46, exp: 900, gold: 720,
        sprite: 'voidknight', bg: 'throne', scale: 4, evade: 0.05,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.65, name: '공허의 연격', w: 3 }, { type: 'guard', name: '공허의 대방패를 세웠다', w: 1 }]
      },
      astralwraith: {
        name: '성운 망령', hp: 2250, atk: 1080, def: 260, agi: 60, exp: 930, gold: 750,
        sprite: 'astralwraith', bg: 'throne', scale: 4, evade: 0.12,
        moves: [{ type: 'attack', w: 7 }, { type: 'fire', min: 272, max: 300, name: '성운의 불꽃을 날렸다', w: 4, fx: 'darkfire' }, { type: 'drain', mult: 1.0, ratio: 0.4, name: '영혼을 빨아들였다', w: 2 }]
      },
      eclipsegolem: {
        name: '일식 골렘', hp: 2900, atk: 1100, def: 310, agi: 20, exp: 1000, gold: 810,
        sprite: 'eclipsegolem', bg: 'throne', scale: 5, evade: 0.0,
        moves: [{ type: 'attack', w: 8 }, { type: 'double', mult: 0.78, name: '일식 주먹', w: 3 }, { type: 'guard', name: '일식의 몸을 여폈다', w: 1 }]
      },
      midboss_paladin: {
        name: '타락한 성기사장', hp: 17000, atk: 1040, def: 290, agi: 48, exp: 6600, gold: 5400,
        sprite: 'midboss_paladin', bg: 'throne', scale: 7, evade: 0.04, boss: true,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.65, name: '타락한 성검 연격', w: 4 },
          { type: 'fire', min: 280, max: 312, name: '심연의 심판을 내렸다', w: 4, fx: 'darkfire' },
          { type: 'guard', name: '심연의 성방패를 세웠다', w: 2 }
        ]
      },
      boss_astra: {
        name: '별을 삼킨 고대신 아스트라', hp: 16000, atk: 1080, def: 240, agi: 56, exp: 40000, gold: 60000,
        sprite: 'boss_astra', bg: 'throne', scale: 8, evade: 0.0, boss: true, final: true, novaEvery: 3,
        moves: [
          { type: 'attack', w: 6 },
          { type: 'double', mult: 0.62, name: '고대신의 연격', w: 4 },
          { type: 'fire', min: 300, max: 340, name: '삼켜 버린 별빛을 쏟아냈다', w: 5, fx: 'darkfire' },
          { type: 'fire', min: 320, max: 360, name: '공허의 눈을 떴다', w: 3, fx: 'dark' },
          { type: 'drain', mult: 1.0, ratio: 0.4, name: '별과 생명을 빨아들였다', w: 2 },
          { type: 'guard', name: '우주의 장막을 두르며 내려다보았다', w: 1 },
          { type: 'nova', min: 360, max: 410, name: '별을 삼키는 대재앙을 일으켰다!', w: 0, fx: 'dark' }
        ]
      }
    },

    /* ---- 지역별 출현 몬스터 ---- */
    zones: {
      field: [{ id: 'slime', w: 5 }, { id: 'rabbit', w: 4 }, { id: 'redslime', w: 2 }],
      forest: [{ id: 'bat', w: 4 }, { id: 'goblin', w: 4 }, { id: 'redslime', w: 2 }, { id: 'slimebes', w: 2 }],
      wasteland: [{ id: 'golem', w: 4 }, { id: 'skeleton', w: 4 }, { id: 'slimebes', w: 1 }],
      cave: [{ id: 'bat', w: 3 }, { id: 'golem', w: 3 }, { id: 'skeleton', w: 4 }],
      coast: [{ id: 'crab', w: 4 }, { id: 'tideslime', w: 3 }, { id: 'beachbandit', w: 3 }, { id: 'sandscorpion', w: 2 }],
      coral: [{ id: 'jellyfish', w: 4 }, { id: 'coralgolem', w: 3 }, { id: 'sharkman', w: 3 }, { id: 'angler', w: 3 }],
      autumn: [{ id: 'leafslime', w: 4 }, { id: 'redfox', w: 3 }, { id: 'treant', w: 3 }, { id: 'bandit', w: 3 }],
      ruins: [{ id: 'mummy', w: 3 }, { id: 'runegolem', w: 3 }, { id: 'ruinknight', w: 4 }, { id: 'sandwraith', w: 3 }],
      snow: [{ id: 'snowslime', w: 3 }, { id: 'icewolf', w: 4 }, { id: 'snowyeti', w: 3 }, { id: 'frostimp', w: 3 }],
      ice: [{ id: 'iceskeleton', w: 4 }, { id: 'frostwraith', w: 3 }, { id: 'glaciergolem', w: 3 }, { id: 'icemage', w: 3 }],
      volcano: [{ id: 'magmaslime', w: 3 }, { id: 'fireimp', w: 4 }, { id: 'magmagolem', w: 3 }, { id: 'flamehound', w: 3 }],
      demon: [{ id: 'demonknight', w: 4 }, { id: 'abysswraith', w: 3 }, { id: 'hellgolem', w: 3 }, { id: 'darkmage', w: 3 }],
      desert: [{ id: 'cactoid', w: 4 }, { id: 'dustwraith', w: 3 }, { id: 'duneserpent', w: 3 }],
      pyramid: [{ id: 'tombguard', w: 4 }, { id: 'sandmummy', w: 3 }, { id: 'scarabknight', w: 3 }],
      sky: [{ id: 'cloudbird', w: 4 }, { id: 'windimp', w: 3 }, { id: 'skylion', w: 3 }],
      skyhall: [{ id: 'stormknight', w: 4 }, { id: 'aerowraith', w: 4 }, { id: 'thundermage', w: 3 }],
      lava: [{ id: 'lavahound', w: 3 }, { id: 'slaggiant', w: 4 }, { id: 'emberbat', w: 3 }],
      obsidian: [{ id: 'obsidianknight', w: 4 }, { id: 'magmafiend', w: 3 }, { id: 'ashwraith', w: 3 }],
      crystal: [{ id: 'crystalfox', w: 4 }, { id: 'prismwraith', w: 4 }, { id: 'starturtle', w: 3 }],
      labyrinth: [{ id: 'timeknight', w: 4 }, { id: 'chronomage', w: 4 }, { id: 'voidsentinel', w: 3 }],
      abyss: [{ id: 'abyssbeast', w: 4 }, { id: 'starweaver', w: 4 }, { id: 'darkseraph', w: 3 }],
      throne: [{ id: 'voidknight', w: 4 }, { id: 'astralwraith', w: 4 }, { id: 'eclipsegolem', w: 3 }]
    },

    /* ---- 맵 (30개: 마을 10 · 필드 10 · 던전 10) ---- */
    maps: MAPS
  };

  /* ---- 성장 곡선 ---- */
  DATA.heroStats = {
    maxHp: function (L) { return 20 + 7 * (L - 1) + Math.floor(0.3 * L * L); },
    maxMp: function (L) { return 8 + 4 * (L - 1); },
    atk: function (L) { return 5 + 3 * (L - 1); },
    def: function (L) { return 3 + 2 * (L - 1); },
    agi: function (L) { return 4 + 2 * (L - 1); },
    nextExp: function (L) { return EXP_TABLE[Math.min(L - 1, EXP_TABLE.length - 1)]; }
  };
  DATA.EXP_TABLE = EXP_TABLE;

  if (typeof module === 'object' && module.exports) module.exports = DATA;
  else root.DQRPG_DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
