/* 별빛 연대기 · 클래식 RPG — 10개 장(마을·필드·던전) 맵 데이터 (build_chapters.js 생성) */
(function (root) {
  'use strict';
  var MAPS = {
    "village": {
      "name": "별빛 마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,===========,,,,,,T",
        "T,,,,,,,,,,,=,,,,,,,WWWW,T",
        "T,,,,,,,,,,,=,,,,,,,WWWW,T",
        "T,,,,,,,,,,,=,,,,,,,WWWW,T",
        "TT,,,,,,T,,,=,,,T,,,,,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "bgm": "village",
      "safe": true,
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "overworld",
          "x": 7,
          "y": 27,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "king",
          "role": "king",
          "sprite": "king",
          "name": "촌장",
          "x": 5,
          "y": 4
        },
        {
          "type": "npc",
          "id": "innkeeper",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4
        },
        {
          "type": "npc",
          "id": "healer",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4
        },
        {
          "type": "npc",
          "id": "weapon",
          "role": "weapon_shop",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "toolshop",
          "role": "item_shop",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "어둠의 동굴 깊은 곳에 전설의 방패가 잠들어 있다더군.",
            "드래곤이 지키고 있으니 단단히 준비해서 가야 할 걸세."
          ]
        },
        {
          "type": "npc",
          "id": "v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "모험가",
          "x": 15,
          "y": 13,
          "lines": [
            "황무지의 골렘은 껍질이 단단해서 칼이 잘 들지 않아.",
            "주문을 쓰거나, 방어를 잘 받아 내는 게 좋지."
          ]
        },
        {
          "type": "npc",
          "id": "v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "아주머니",
          "x": 21,
          "y": 13,
          "lines": [
            "여관에서 푹 자면 기운이 회복되고 여정도 기록된대.",
            "성수를 뿌리면 한동안 몬스터가 보이지 않는다지 뭐야."
          ]
        },
        {
          "type": "npc",
          "id": "v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "소년",
          "x": 9,
          "y": 16,
          "lines": [
            "동굴의 드래곤은 무시무시해...",
            "하지만 전설의 방패가 있으면 마왕도 두렵지 않을 거야!"
          ]
        },
        {
          "type": "npc",
          "id": "v5",
          "role": "plain",
          "sprite": "villager2",
          "name": "행상인",
          "x": 14,
          "y": 8,
          "lines": [
            "검 강화석을 모으면 무기를 더 단단하게 벼릴 수 있어.",
            "하나 쓰면 무기의 공격력이 영구히 10 올라간다!"
          ]
        },
        {
          "type": "npc",
          "id": "v6",
          "role": "plain",
          "sprite": "villager3",
          "name": "아이",
          "x": 10,
          "y": 12,
          "lines": [
            "마을 밖 초원에는 슬라임이 많아.",
            "귀엽지만 방심하면 안 돼!"
          ]
        },
        {
          "type": "npc",
          "id": "well",
          "role": "plain",
          "sprite": "well",
          "name": "우물",
          "x": 15,
          "y": 12,
          "lines": [
            "우물 속에 별빛이 반짝인다.",
            "물을 한 모금 마시니 기분이 좋아졌다."
          ]
        },
        {
          "type": "sign",
          "id": "sign_v",
          "x": 13,
          "y": 17,
          "lines": [
            "「별빛 마을」",
            "남쪽 길로 나가면 별빛 대륙이 펼쳐진다."
          ]
        },
        {
          "type": "chest",
          "id": "v_chest1",
          "x": 22,
          "y": 5,
          "item": "herb",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "v_chest2",
          "x": 3,
          "y": 16,
          "gold": 15
        }
      ],
      "theme": "grass",
      "chapter": 1
    },
    "cave": {
      "name": "어둠의 동굴",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXtXXXXXXXtXXXXXXtXX",
        "XXXXtdddddddtXXddddddXdddX",
        "XXXXXdddddddXXXddddddXdrdX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXddrrdddXXXddddddddddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXXXtXXdXXtXddddddtdddX",
        "XXXXXXXXXXdddddddddddXdddX",
        "XXXXXXXXXtdXXXXddddddXdrdX",
        "XXXXXtXtXtdXXXXddrrddXdddX",
        "XXXXdddddddXXXXddddddXdddX",
        "XXXXdXXXXXXXXXXXXXXXtXXXXX",
        "XXXXdXXXXXXXXXXXXXXXXXXXXX",
        "XtdddddXXXXXXXXXXXXXXXXXXX",
        "XtdddddXXXXXXXXXXXXXXXXXXX",
        "XXddddrXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XXdCdddXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "bgm": "cave",
      "spawn": null,
      "portals": {
        "C": {
          "to": "overworld",
          "x": 34,
          "y": 7,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "chest",
          "id": "c_chest1",
          "x": 5,
          "y": 18,
          "item": "herb2",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "c_chest2",
          "x": 8,
          "y": 5,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "c_chest3",
          "x": 23,
          "y": 5,
          "gear": "shield:legend_shield"
        },
        {
          "type": "chest",
          "id": "c_chest4",
          "x": 23,
          "y": 8,
          "item": "mpwater",
          "qty": 1
        },
        {
          "type": "boss",
          "id": "dragon_ent",
          "bossId": "dragon",
          "sprite": "dragon",
          "flag": "dragonDown",
          "x": 21,
          "y": 6,
          "lines": [
            "동굴 깊은 곳, 거대한 화염 드래곤이 잠을 깨며 고개를 든다!",
            "보물을 지키는 드래곤과의 싸움이 시작된다!"
          ],
          "chapter": 1
        }
      ],
      "theme": "grass",
      "chapter": 1,
      "dark": true,
      "darkColor": "4,4,14"
    },
    "overworld": {
      "name": "별빛 대륙",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKKKMMMMMMM",
        "TMMMMMM,,,,,W,,,\"\"\"\"\"\"MMMKKKKKKKKMMMM\"\"M",
        "TMMMMM,,,,,,W,,T\"T\"\"\"\"MTMKKKKKKKKMMMMMMM",
        "TMMMMTTT,,,,W,,,\"\"\"\"\"\"MTMKKKKKKKKMMMMMMM",
        "TMMMTTTT,,,,W,,,\"\"\"\"\"\"\"\"\"KKKgKKKKMMMMMMM",
        "TMM,,,,,,,T,W,,,\"T\"\"\"\"T\"\"\"\"\"\"\"MMMMMMMMMM",
        "T,,,,,,,,,,,W,,,\"\"\"TT\"TT\"\"\"\"=\"MMMMCMMMMM",
        "T,,,,,,,,,,,W,,,\"\"\"T\"\"\"\"\"\"\"\"=\"MMMM=MMMMM",
        "T,,,,,,,,T,,W,T,\"\"\"\"\"\"=============MMMMM",
        "TT,,,,,,,,,,WWWWW\"\"\"T\"=T\"\"\"\"\"\"MMMM=MMMMM",
        "T,,,,,T,,,,,,,,,WT\"\"\"\"=\"\"\"T\"\"\"MMMM=MMMMM",
        "TT,,,,,,,,,,,,,,WT\"\"\"\"=\"T\"\"\"\"\"\"\"MMMTM\"\"M",
        "T,,,,,,,,,,,,,T,W\"\"\"\"\"=\"\"\"\"\"\"\"T\"\"MMM\"\"MM",
        "T,,T,,,,,,,,,,,,W\"\"\"\"\"=\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"M",
        "T,,,,,,,,,======B======\"\"\"\"\"\"\"\"\"\"\"T\"\"\"\"M",
        "T,,,T,,,,,=,,,,,W\"\"\"\"\"=T\"T\"\"\"\"\"\"\"\"\"\"\"\"\"M",
        "T,,T,,,,,,=,,,,,W\"\"\"\"\"=\"\"\"\"\"\"\"\"T\"\"\"\"\"\"\"M",
        "T,,,,,,,,,=,,,,,W\"\"\"\"\"=\"\"\"\"T\"T\"T\"\"\"\"\"\"\"M",
        "T,,,,,,,,T=,T,,,W\"\"\"\"\"=\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"M",
        "R,,,,,,,,,=,,,,,WWWWWW=ssssssssssssssssR",
        "R,,T,,,T,,=,,,,,\"T\"\"\"W=ssssssssssssssssR",
        "R,,,,,,,,,=,,,,,\"T\"\"\"W=sssssssRssssssssR",
        "R,,,,,,,,,=,,,,,\"\"T\"TW=ssssssssssRsssssR",
        "R,,,,,,,,,=,,,,,\"\"\"\"\"W=========ssssssssR",
        "RT,,,,,,,,=,,,,,\"\"\"T\"WsssssRssRsssssRRsR",
        "R,T,,,,=,,=,,,TTT\"\"\"TWssssRsssssssssRRsR",
        "R,,,,,,v===,,,,,\"\"\"\"\"WsssssRsssssRRRRRRR",
        "R,,,,,,=,,,,,,,,\"\"\"\"TWsssssssssssRRRRRsR",
        "R,,,,,,,,,,,,,,,\"\"\"\"\"WsssRsssssRsRRRRRsR",
        "R,,,,,,,,,,,,,,,\"\"\"\"\"WssssssssssssssssRR",
        "R,T,,,T,,,,,,,,T\"\"\"\"\"WsssssRsssssssssssR",
        "RTTTTTTTTTTTTTTTTTTTTWRRRRRRRRRRRRRRRRRR"
      ],
      "bgm": "field",
      "spawn": null,
      "portals": {
        "v": {
          "to": "village",
          "x": 12,
          "y": 17,
          "dir": "up"
        },
        "C": {
          "to": "cave",
          "x": 4,
          "y": 18,
          "dir": "up"
        },
        "g": {
          "to": "port_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 2,
          "lockedMsg": "굳게 닫힌 동쪽 관문이다. 어둠의 동굴의 화염 드래곤을 물리치면 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "sign_o1",
          "x": 9,
          "y": 25,
          "lines": [
            "← 별빛 마을 · 동쪽 다리를 건너면 중부 숲",
            "북동쪽 산속에 어둠의 동굴, 북쪽 끝 동쪽 관문 너머에는 푸른항구가 있다."
          ]
        },
        {
          "type": "sign",
          "id": "sign_o2",
          "x": 21,
          "y": 13,
          "lines": [
            "「중부 숲」",
            "숲 너머 북쪽에는 푸른항구로 통하는 동쪽 관문이 있다.",
            "관문은 제1장 보스를 물리쳐야 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "sign_o3",
          "x": 23,
          "y": 22,
          "lines": [
            "「남부 황무지」",
            "바위 골렘과 해골 기사가 출몰한다. 조심하라."
          ]
        },
        {
          "type": "chest",
          "id": "o_chest1",
          "x": 26,
          "y": 17,
          "item": "herb2",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "o_chest2",
          "x": 30,
          "y": 28,
          "gold": 120
        }
      ],
      "theme": "grass",
      "chapter": 1
    },
    "port_town": {
      "name": "푸른항구 마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,====B,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "port",
      "bgm": "port",
      "safe": true,
      "chapter": 2,
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "port_field",
          "x": 5,
          "y": 19,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_2",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 20
        },
        {
          "type": "npc",
          "id": "healer_2",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 12
        },
        {
          "type": "npc",
          "id": "weapon_2",
          "role": "weapon_shop",
          "shop": "weapon_ch2",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_2",
          "role": "item_shop",
          "shop": "item_ch2",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_2",
          "role": "plain",
          "sprite": "king",
          "name": "항구 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "푸른항구에 온 것을 환영하네! 별빛 드래곤을 물리친 용사라니 대단하군.",
            "동쪽 산호 동굴 깊은 곳에 심해 크라켄이 고요히 잠들어 있다네.",
            "새로 들여온 산호 검과 비늘 갑옷으로 무장하고 도전하게."
          ]
        },
        {
          "type": "sign",
          "id": "sign_2",
          "x": 13,
          "y": 17,
          "lines": [
            "「푸른항구 마을」",
            "남쪽 길로 나가면 푸른 해변과 산호 동굴이 펼쳐진다."
          ]
        },
        {
          "type": "npc",
          "id": "p_v1",
          "role": "plain",
          "sprite": "villager2",
          "name": "뱃사공",
          "x": 8,
          "y": 6,
          "lines": [
            "해변에는 게와 파도 슬라임이 많아.",
            "산호 동굴의 해파리 독침은 아파! 단단히 막고 가야 해."
          ]
        },
        {
          "type": "npc",
          "id": "p_v2",
          "role": "plain",
          "sprite": "villager1",
          "name": "어부",
          "x": 15,
          "y": 13,
          "lines": [
            "항구 여관에서 푹 쉬면 기운이 회복되고 여정이 기록돼.",
            "상점에 새로 들어온 산호 검은 정말 훌륭하지."
          ]
        },
        {
          "type": "npc",
          "id": "p_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "등대지기",
          "x": 21,
          "y": 13,
          "lines": [
            "저 바다 너머 단풍 고갯마을로 가는 길은 크라켄을 물리쳐야 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "p_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "아이",
          "x": 9,
          "y": 16,
          "lines": [
            "등대 불빛이 바다를 환하게 비추고 있어!"
          ]
        },
        {
          "type": "npc",
          "id": "p_well",
          "role": "plain",
          "sprite": "well",
          "name": "등대 우물",
          "x": 15,
          "y": 12,
          "lines": [
            "우물 속에 푸른 별빛이 반짝인다."
          ]
        },
        {
          "type": "chest",
          "id": "p_chest1",
          "x": 22,
          "y": 5,
          "gold": 150
        },
        {
          "type": "chest",
          "id": "p_chest2",
          "x": 3,
          "y": 16,
          "item": "herb2",
          "qty": 2
        }
      ]
    },
    "port_field": {
      "name": "푸른 해변",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,,,\",,,R,,,,,,T,,,,T,,,\",,,,,,M",
        "M,,\",,,,,,,,,,,T,,,WWWWW,,,,,,,M",
        "M,,,,T\",,WWWWWW,,,,WWWWW,,,,,R,M",
        "M,,,T,T,WWWWWWWW,,,WWWWW,,C,,,,M",
        "M,,,,,,WWWWWWWWWW,,,,,T,,,=,T,,M",
        "M,,,\",,WWWWWWWWWW,,\"T,,,,,=,T,,M",
        "M\",,,T,,WWWWWWWW,,,,,\"R,,,=,,,,M",
        "MT,,,,T,,WWWWWW\"T,,,,,,,,,=\",,,M",
        "MT,,,,,,,,,,,,R\"R\",,,,,,,,=\",,\"M",
        "M,RT,,T,,,,,,,T,,,\"T,,\"T\",=,\",,M",
        "MT,,,,\",,R,,,,,,,,,,,,,,,,=T,,,M",
        "M,,,,,,\"\",,,,,T,T,,,,,,,,T=,,,,M",
        "M,,,,,,,,,,,,,,,,T,,T,,TR,=,,,,M",
        "M,p========================,,=,M",
        "M,,,T=,,,,,,,\",,,,,,,,,,,,,,,=,M",
        "M,,T,=,,,,T,,,,,,,,,T,,,,,,T,=,M",
        "M,,R\"=,,,T,,,,,,,,T,,,,,,,\",\"=,M",
        "MR,,\"=,,,T,,T,,,,,,,,,,,,,T,,=,M",
        "M,,,,=,,,\",,,,,,,,,,,\",T,,,,,=,M",
        "M,\"T,v=======================n,M",
        "M,,,,,,,,,,,,,,,,,,,,,,,,T,,,,,M",
        "M,,,,T,,,,,,,,,,,T,,,,,T,,,RT,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "port",
      "bgm": "coast",
      "chapter": 2,
      "spawn": null,
      "encounters": {
        ",": "coast",
        "\"": "coast"
      },
      "portals": {
        "v": {
          "to": "port_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "coral_cave",
          "x": 4,
          "y": 18,
          "dir": "up"
        },
        "p": {
          "to": "overworld",
          "x": 28,
          "y": 5,
          "dir": "down"
        },
        "n": {
          "to": "maple_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 3,
          "lockedMsg": "굳게 닫힌 관문이다. 제2장 보스를 격파하면 단풍 고갯마을(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "trav_2",
          "role": "plain",
          "sprite": "villager2",
          "name": "해변 여행자",
          "x": 6,
          "y": 18,
          "lines": [
            "해변의 몬스터는 산호 동굴보다 약해. 실력을 쌓고 들어가게.",
            "성수를 뿌리면 한동안 몬스터를 피할 수 있어."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_2",
          "x": 6,
          "y": 19,
          "lines": [
            "「푸른 해변」",
            "남쪽으로 가면 푸른항구 마을, 오른쪽 위 동굴이 산호 동굴이다.",
            "서쪽 끝 길은 별빛 대륙으로 이어진다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_2",
          "x": 28,
          "y": 19,
          "lines": [
            "동쪽 관문",
            "제2장 보스를 물리치면 단풍 고갯마을으로 가는 길이 열린다."
          ]
        },
        {
          "type": "chest",
          "id": "pf_chest1",
          "x": 24,
          "y": 16,
          "item": "herb2",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "pf_chest2",
          "x": 8,
          "y": 22,
          "gold": 120
        },
        {
          "type": "chest",
          "id": "pf_chest3",
          "x": 28,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "coral_cave": {
      "name": "산호 동굴",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXtXXXXXXXXXXXXXtXXXXtX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXdddddddXXXddddddtdddX",
        "XXXXXdddddddtXXddddddXdddX",
        "XXXXXddrrdddXXXddddddddddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXtdddddddXXXddddddtdddX",
        "XXXXXXXtXXdXXXXddddddXdddX",
        "XXXXXXXXXXdddddddddddtddrX",
        "XXXXXXXXXXdXXXXddddddXdrdX",
        "XXXXXXXXXXdXXXXddrrddXdddX",
        "XXXXdddddddXXXXddddddXdddX",
        "XXXXdXXXXXXXXXXXXtXXXXXXXX",
        "XXXXdXXXXXXXXXXXXXXXXXXXXX",
        "XXdddddtXXXXXXXXXXXXXXXXXX",
        "XXdddddtXXXXXXXXXXXXXXXXXX",
        "XXddddrXXXXXXXXXXXXXXXXXXX",
        "XtdddddXXXXXXXXXXXXXXXXXXX",
        "XXdCdddXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "port",
      "bgm": "coral",
      "chapter": 2,
      "spawn": null,
      "encounters": {
        "d": "coral"
      },
      "portals": {
        "C": {
          "to": "port_field",
          "x": 26,
          "y": 5,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "chest",
          "id": "cc_chest1",
          "x": 5,
          "y": 18,
          "item": "herb2",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "cc_chest2",
          "x": 7,
          "y": 4,
          "item": "mpwater",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "cc_chest3",
          "x": 23,
          "y": 5,
          "gear": "weapon:coral_blade"
        },
        {
          "type": "chest",
          "id": "cc_chest4",
          "x": 23,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "cc_chest5",
          "x": 24,
          "y": 11,
          "item": "elixir",
          "qty": 1
        },
        {
          "type": "boss",
          "id": "kraken_ent",
          "bossId": "kraken",
          "sprite": "kraken",
          "flag": "krakenDown",
          "chapter": 2,
          "x": 21,
          "y": 6,
          "lines": [
            "산호 동굴 깊은 곳, 거대한 촉수가 어둠 속에서 꿈틀거린다!",
            "심해의 지배자 크라켄이 모습을 드러냈다!"
          ]
        }
      ]
    },
    "maple_town": {
      "name": "단풍 고갯마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T\"\"=,,T,,,,,,,T,T",
        "T,+++++,,,\",=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,\"\",FWWWWWF,T",
        "T,,,,,,,,,,,=,,,,FWWWWW,,T",
        "T,,,,,,,,,,,=,,,,FWWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "autumn",
      "bgm": "autumn",
      "safe": true,
      "chapter": 3,
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "maple_field",
          "x": 5,
          "y": 19,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_3",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 30
        },
        {
          "type": "npc",
          "id": "healer_3",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 20
        },
        {
          "type": "npc",
          "id": "weapon_3",
          "role": "weapon_shop",
          "shop": "weapon_ch3",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_3",
          "role": "item_shop",
          "shop": "item_ch3",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_3",
          "role": "plain",
          "sprite": "king",
          "name": "고갯마을 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "단풍 고갯마을에 잘 왔네. 크라켄을 물리친 용사라는 소문이 자자하군.",
            "고대 유적 깊은 곳에는 고대 골렘 왕이 잠들어 있다네.",
            "단풍 철이 한창일 때의 붉은 숲은 장관이지. 무리하지 말고 준비하게."
          ]
        },
        {
          "type": "sign",
          "id": "sign_3",
          "x": 13,
          "y": 17,
          "lines": [
            "「단풍 고갯마을」",
            "남쪽 길로 나가면 가을 숲과 고대 유적이 이어진다."
          ]
        },
        {
          "type": "npc",
          "id": "m_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "단풍지기",
          "x": 8,
          "y": 6,
          "lines": [
            "가을 숲의 붉은 여우는 몹시 빠르다네.",
            "방어 자세를 잘 활용하게."
          ]
        },
        {
          "type": "npc",
          "id": "m_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "유적 탐험가",
          "x": 15,
          "y": 13,
          "lines": [
            "고대 유적의 미라는 물기를 빨아들이는 무서운 상대야.",
            "성직자의 축복을 미리 받아 두면 좋아."
          ]
        },
        {
          "type": "npc",
          "id": "m_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "단풍 고갯마을을 지나 설원 온천마을으로 가는 길은 골렘 왕을 쓰러뜨려야 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "m_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "아이",
          "x": 9,
          "y": 16,
          "lines": [
            "낙엽을 밟으면 바스락 소리가 나!"
          ]
        },
        {
          "type": "npc",
          "id": "m_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘터 우물",
          "x": 15,
          "y": 12,
          "lines": [
            "우물 속에 노란 단풍잎이 떠 있다."
          ]
        },
        {
          "type": "chest",
          "id": "m_chest1",
          "x": 22,
          "y": 5,
          "gold": 300
        },
        {
          "type": "chest",
          "id": "m_chest2",
          "x": 3,
          "y": 16,
          "item": "herb3",
          "qty": 2
        }
      ]
    },
    "maple_field": {
      "name": "가을 숲",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "MT,,,T,,,,\",,,,R,,,,,,,,,T,\",,,M",
        "M,,,\",,,R,,\",,,\",T,WWWWW,,,,,T,M",
        "M,T,,,,T,WWWWWW,,,,WWWWW,,,,,,,M",
        "M,,,,,,,WWWWWWWW,,,WWWWW\",C,,,,M",
        "M\",,,\",WWWWWWWWWWTR,,,\"\",,=,,,,M",
        "M,,,T,,WWWWWWWWWW,,TT,,T,,=\"\",,M",
        "M,,,,T,,WWWWWWWW,,,T\"R,,R,=,,\",M",
        "M,,,T,\",,WWWWWW,,,,,,,,\"\",=,\",RM",
        "M,\",,,,T,,,\",,,,,,,,T,,\",,=,,,,M",
        "M,,,,,,,,,TT,,,,,T,,,\"T\",,=,,,,M",
        "M\"\",,,\",,,,,,,,,,T,\",,,,T,=,,,,M",
        "M,,,,,,,T,,TR,,,\"\",,\",,,,,=R,,TM",
        "M,,,\",,,,,,,T,,\",\"R,,,T,,,=,\",,M",
        "M,p========================,,=\"M",
        "M,,,,=,T,,,T,,,T,,,,,,\"T,T\",,=,M",
        "M,,\",=,T,,,R,,\",,,,,,\",,,,R,,=,M",
        "M,,,,=,,,,,,,,,\",,,\",,,\",,,\",=,M",
        "M,,\",=,,\",,T,,,,,,,,,,,,,,,\",=,M",
        "M\",,,=,,,T\"\",,,,,,,,,,,\",,,,,=,M",
        "M,\"\",v=======================n,M",
        "M,,T,,,,,,,T\",T,,T,,,,T,,T,,,,,M",
        "M,,\",,\",,,,,T,,,,,T,TRT,,,T,,,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "autumn",
      "bgm": "autumnfield",
      "chapter": 3,
      "spawn": null,
      "encounters": {
        ",": "autumn",
        "\"": "autumn"
      },
      "portals": {
        "v": {
          "to": "maple_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "ancient_ruins",
          "x": 4,
          "y": 18,
          "dir": "up"
        },
        "p": {
          "to": "port_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "snow_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 4,
          "lockedMsg": "굳게 닫힌 관문이다. 제3장 보스를 격파하면 설원 온천마을(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "trav_3",
          "role": "plain",
          "sprite": "villager2",
          "name": "단풍 수집가",
          "x": 6,
          "y": 18,
          "lines": [
            "가을 숲의 단풍 슬라임은 자꾸 회복하니 주문으로 단번에 끝내게.",
            "유적의 골렘은 단단해. 방어구를 잘 갖추고 가게."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_3",
          "x": 6,
          "y": 19,
          "lines": [
            "「가을 숲」",
            "남쪽으로 가면 단풍 고갯마을, 오른쪽 위가 고대 유적이다.",
            "서쪽 끝 길은 푸른항구로 이어진다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_3",
          "x": 28,
          "y": 19,
          "lines": [
            "동쪽 관문",
            "제3장 보스를 물리치면 설원 온천마을으로 가는 길이 열린다."
          ]
        },
        {
          "type": "chest",
          "id": "mf_chest1",
          "x": 24,
          "y": 16,
          "item": "herb3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "mf_chest2",
          "x": 8,
          "y": 22,
          "gold": 260
        },
        {
          "type": "chest",
          "id": "mf_chest3",
          "x": 28,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "ancient_ruins": {
      "name": "고대 유적",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXtXXXXXXXXXXXttXXXtX",
        "XXXXXdddddddXXtddddddXdddX",
        "XXXXXdddddddXXXddddddXdrdX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXddrrdddXXXddddddddddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXdddddddXXXdrddddXdddX",
        "XXXXXXXXXXdXXXXddddddXdddX",
        "XXXXXXXXXXdddddddddddXdddX",
        "XXXXXXXXXXdXXXXddddddXdrdX",
        "XXXXttXXttdXXXtdddrddXdddX",
        "XXXXdddddddXXXXddddddXdddX",
        "XXXXdXXXXtXXXXXXXXtXXXXXXX",
        "XXXXdXXXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XXddddrXXXXXXXXXXXXXXXXXXX",
        "XtdddddXXXXXXXXXXXXXXXXXXX",
        "XXdCdddXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "autumn",
      "bgm": "ruins",
      "chapter": 3,
      "spawn": null,
      "encounters": {
        "d": "ruins"
      },
      "portals": {
        "C": {
          "to": "maple_field",
          "x": 26,
          "y": 5,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "chest",
          "id": "ar_chest1",
          "x": 5,
          "y": 18,
          "item": "herb3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "ar_chest2",
          "x": 7,
          "y": 4,
          "item": "mpwater2",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "ar_chest3",
          "x": 23,
          "y": 5,
          "gear": "weapon:maple_glaive"
        },
        {
          "type": "chest",
          "id": "ar_chest4",
          "x": 23,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "ar_chest5",
          "x": 24,
          "y": 11,
          "item": "elixir",
          "qty": 1
        },
        {
          "type": "boss",
          "id": "golemking_ent",
          "bossId": "golemking",
          "sprite": "golemking",
          "flag": "golemKingDown",
          "chapter": 3,
          "x": 21,
          "y": 6,
          "lines": [
            "고대 유적의 가장 깊은 방, 거대한 골렘이 천천히 눈을 뜬다!",
            "고대 골렘 왕이 오래된 분노로 이를 갈았다!"
          ]
        }
      ]
    },
    "snow_town": {
      "name": "설원 온천마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "snow",
      "bgm": "snow",
      "safe": true,
      "chapter": 4,
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "snow_field",
          "x": 5,
          "y": 19,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_4",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 40
        },
        {
          "type": "npc",
          "id": "healer_4",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 30
        },
        {
          "type": "npc",
          "id": "weapon_4",
          "role": "weapon_shop",
          "shop": "weapon_ch4",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_4",
          "role": "item_shop",
          "shop": "item_ch4",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_4",
          "role": "plain",
          "sprite": "king",
          "name": "온천마을 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "설원 온천마을에 온 것을 환영하네. 몸을 녹이고 가게나.",
            "얼음 동굴의 서리 와이번은 차가운 숨결로 모든 것을 얼려 버린다네.",
            "온천 여관에서 푹 쉬면 기운이 가득해질 걸세."
          ]
        },
        {
          "type": "sign",
          "id": "sign_4",
          "x": 13,
          "y": 17,
          "lines": [
            "「설원 온천마을」",
            "남쪽 길로 나가면 눈밭과 얼음 동굴이 이어진다."
          ]
        },
        {
          "type": "npc",
          "id": "s_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "온천 주인",
          "x": 8,
          "y": 6,
          "lines": [
            "온천 여관에 한 번 들어가면 HP와 MP가 모두 회복돼.",
            "요금은 조금 비싸지만 그만한 값어치는 하지."
          ]
        },
        {
          "type": "npc",
          "id": "s_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "사냥꾼",
          "x": 15,
          "y": 13,
          "lines": [
            "눈 늑대와 설인은 무리 지어 나타나.",
            "서리 임프의 눈보라는 아주 차가워."
          ]
        },
        {
          "type": "npc",
          "id": "s_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "마을 처녀",
          "x": 21,
          "y": 13,
          "lines": [
            "성광의 요새로 가는 길은 와이번을 물리쳐야 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "s_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "아이",
          "x": 9,
          "y": 16,
          "lines": [
            "눈사람이랑 눈싸움하고 싶다!"
          ]
        },
        {
          "type": "npc",
          "id": "s_well",
          "role": "plain",
          "sprite": "well",
          "name": "온천 샘",
          "x": 15,
          "y": 12,
          "lines": [
            "온천 샘에서 김이 모락모락 피어오른다."
          ]
        },
        {
          "type": "chest",
          "id": "s_chest1",
          "x": 22,
          "y": 5,
          "gold": 480
        },
        {
          "type": "chest",
          "id": "s_chest2",
          "x": 3,
          "y": 16,
          "item": "mpwater2",
          "qty": 2
        }
      ]
    },
    "snow_field": {
      "name": "설원",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,,,T,\",,TT\",,,,T,,,,,,,,,,,,,,M",
        "M,,,,T,,,,\"R,T,,,,\"WWWWW,,,,,,,M",
        "M,,,T,,,,WWWWWW,,,,WWWWW,,,,T,,M",
        "M,,\",R,,WWWWWWWW,,\"WWWWW,,C,,,\"M",
        "M,,,,,TWWWWWWWWWW,,,,T,,,,=,,,,M",
        "M,,T,,,WWWWWWWWWW,T,,\",,,,=R,,TM",
        "M,,,\",,,WWWWWWWW,T,,,,,,T,=,TT\"M",
        "M,,,,,,,\"WWWWWW,,\",,,,,,,,=,,,\"M",
        "MR,,,,,,,,,\"T\",,,\",,,,,T,,=,,,,M",
        "M,,,,,,,,,,,T,,\",,,T,,,,,,=,,,,M",
        "M,,,,,,,,,T,,T,,,,,,,,T,,T=,,,,M",
        "M,T,T,,\",,T,,,,,,,,,,,,,,,=,,R,M",
        "M,,,,,,,R,,,,,,,,,,,,,,,T\"=,,,,M",
        "M,p========================,,=,M",
        "M,,,,=R,,,\",,,,,,,\"T\",,,,,,\",=,M",
        "M,\",,=,,R,,T,,,\"\",,,,,,,,,TT,=,M",
        "M,,,,=,,,,,T,,,TT,,\"\"T,,,,,,,=,M",
        "M,,,,=,,,,\"R,\"T\",,,,T,,T,\",\"T=,M",
        "M,,,,=,,\",,,,,,,,\",\",,,,,,,,,=,M",
        "M,,,,v=======================n,M",
        "M,,,,,,\",T\"T,,,,,,,,,,,,\"T,,,,,M",
        "M,,,R,,,,,,,,,,,,,,,T,,,,T,,,,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "snow",
      "bgm": "snowfield",
      "chapter": 4,
      "spawn": null,
      "encounters": {
        ",": "snow",
        "\"": "snow"
      },
      "portals": {
        "v": {
          "to": "snow_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "ice_cave",
          "x": 4,
          "y": 18,
          "dir": "up"
        },
        "p": {
          "to": "maple_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "fortress",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 5,
          "lockedMsg": "굳게 닫힌 관문이다. 제4장 보스를 격파하면 성광의 요새(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "trav_4",
          "role": "plain",
          "sprite": "villager2",
          "name": "설원 순례자",
          "x": 6,
          "y": 18,
          "lines": [
            "눈 늑대는 두 번 연달아 덮쳐 와. 체력을 잘 챙기게.",
            "얼음 동굴의 서리 마법사는 눈보라로 광역 공격을 해."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_4",
          "x": 6,
          "y": 19,
          "lines": [
            "「설원」",
            "남쪽으로 가면 설원 온천마을, 오른쪽 위가 얼음 동굴이다.",
            "서쪽 끝 길은 단풍 고갯마을로 이어진다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_4",
          "x": 28,
          "y": 19,
          "lines": [
            "동쪽 관문",
            "제4장 보스를 물리치면 성광의 요새로 가는 길이 열린다."
          ]
        },
        {
          "type": "chest",
          "id": "sf_chest1",
          "x": 24,
          "y": 16,
          "item": "herb3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "sf_chest2",
          "x": 8,
          "y": 22,
          "gold": 420
        },
        {
          "type": "chest",
          "id": "sf_chest3",
          "x": 28,
          "y": 16,
          "item": "elixir",
          "qty": 1
        }
      ]
    },
    "ice_cave": {
      "name": "얼음 동굴",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXtXXXXXXXtXXXXXXttX",
        "XXXXXdddddddtXXddddddXdddX",
        "XXXXXdddddddXXXddIdddXdddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXddrrdddXXXddddddddddX",
        "XXXXXdddddddXXXddddddXdddX",
        "XXXXXdddddddXXXdrddddXdddX",
        "XXXXXtXXtXdttXXddddddXdddX",
        "XXXXXXXXXXdddddddddddXdddX",
        "XXXXXXXXXtdXXXXddddddXdddX",
        "XXXXXXtXXXdXXXXdddrddtdIdX",
        "XXXtdddddddtXXXddddddXdddX",
        "XXXXdXXXXXXXXXXXXXtttXXXXX",
        "XXXtdXXXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XXdddddXXXXXXXXXXXXXXXXXXX",
        "XtdddddXXXXXXXXXXXXXXXXXXX",
        "XXdCdddXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "snow",
      "bgm": "ice",
      "chapter": 4,
      "spawn": null,
      "encounters": {
        "d": "ice"
      },
      "portals": {
        "C": {
          "to": "snow_field",
          "x": 26,
          "y": 5,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "chest",
          "id": "ic_chest1",
          "x": 5,
          "y": 18,
          "item": "herb3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "ic_chest2",
          "x": 7,
          "y": 4,
          "item": "mpwater2",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "ic_chest3",
          "x": 23,
          "y": 5,
          "gear": "weapon:frost_saber"
        },
        {
          "type": "chest",
          "id": "ic_chest4",
          "x": 23,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "ic_chest5",
          "x": 24,
          "y": 11,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "boss",
          "id": "wyvern_ent",
          "bossId": "wyvern",
          "sprite": "wyvern",
          "flag": "wyvernDown",
          "chapter": 4,
          "x": 21,
          "y": 6,
          "lines": [
            "얼음 동굴의 심장부, 서리의 날개가 거대하게 펼쳐진다!",
            "서리 와이번이 차가운 포효를 내질렀다!"
          ]
        }
      ]
    },
    "fortress": {
      "name": "성광의 요새",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,TRR=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,RR,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "volcano",
      "bgm": "fortress",
      "safe": true,
      "chapter": 5,
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "volcano_field",
          "x": 5,
          "y": 19,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_5",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 60
        },
        {
          "type": "npc",
          "id": "healer_5",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 40
        },
        {
          "type": "npc",
          "id": "weapon_5",
          "role": "weapon_shop",
          "shop": "weapon_ch5",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_5",
          "role": "item_shop",
          "shop": "item_ch5",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_5",
          "role": "plain",
          "sprite": "king",
          "name": "요새 사령관",
          "x": 5,
          "y": 4,
          "lines": [
            "여기까지 오다니... 정말 강한 용사로군.",
            "화산 협곡 너머 마왕성에 암흑 마왕 베르제르크가 다시 힘을 키우고 있다.",
            "성광의 요새에 모인 최후의 장비로 마왕을 쓰러뜨려 주게!"
          ]
        },
        {
          "type": "sign",
          "id": "sign_5",
          "x": 13,
          "y": 17,
          "lines": [
            "「성광의 요새」",
            "남쪽 길로 나가면 화산 협곡과 마왕성이 있다."
          ]
        },
        {
          "type": "npc",
          "id": "f_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "왕국 기사",
          "x": 8,
          "y": 6,
          "lines": [
            "최종 장비 상점에는 성광의 검과 갑옷이 준비되어 있다네.",
            "검 강화석이 있다면 무기를 더 벼릴 수 있지."
          ]
        },
        {
          "type": "npc",
          "id": "f_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "성기사",
          "x": 15,
          "y": 13,
          "lines": [
            "성스러운 여관에서는 큰 상처도 단번에 낫는다.",
            "마왕은 세 번째 턴마다 거대한 폭발을 일으킨다. 방어가 중요해!"
          ]
        },
        {
          "type": "npc",
          "id": "f_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "요새 주민",
          "x": 21,
          "y": 13,
          "lines": [
            "마왕성을 정복하면 온 대륙에 별빛이 돌아올 거야."
          ]
        },
        {
          "type": "npc",
          "id": "f_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "소년",
          "x": 9,
          "y": 16,
          "lines": [
            "전설의 용사님이다! 멋져!"
          ]
        },
        {
          "type": "npc",
          "id": "f_well",
          "role": "plain",
          "sprite": "well",
          "name": "성광의 샘",
          "x": 15,
          "y": 12,
          "lines": [
            "샘물에서 별빛이 솟아나고 있다."
          ]
        },
        {
          "type": "chest",
          "id": "f_chest1",
          "x": 22,
          "y": 5,
          "gold": 900
        },
        {
          "type": "chest",
          "id": "f_chest2",
          "x": 3,
          "y": 16,
          "item": "elixir",
          "qty": 2
        }
      ]
    },
    "volcano_field": {
      "name": "화산 협곡",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,,,,,,T,,,,,T,,,,,,,,,,T\",T,,RM",
        "M,,,,,,,T,,,,,,T\"T,LLLLL,,,,,R,M",
        "MTT,,,,\",WWWWWW,,\"TLLLLLR,,,,,,M",
        "MT,,,,T,WWWWWWWW,,,LLLLLT,C,,,,M",
        "MT,,,,,WWWWWWWWWWTT,,,,T,,=,,\"RM",
        "M,,,,,,WWWWWWWWWW,,,,,,,,,=,,,,M",
        "M,,,,,,,WWWWWWWW,,,\",,,,,,=,,,,M",
        "M,,,,T\",,WWWWWW,,,,,\"R,R,\"=,,,,M",
        "M,,,,,T,,,,,,,,,T,,,,,,,,,=,,,,M",
        "M,,,,T,,,\"\",,\",,\"\",,,,\",,,=,,\",M",
        "M,T,T,R,,,,,,,,T,,,\",,,\",,=,,,,M",
        "M,,,,,T,,,,,T,,,,T,,,,,,T,=\",,\"M",
        "M,,,,,,,,T\"R,,T,,,,,,,,,,,=,T,,M",
        "M,p========================,,=,M",
        "M,,,,=,\"T,,\"T,,,,,,,,\",\",,T,,=,M",
        "M,,T,=R\",,,,,,,,,\",,,,,,,,,,,=TM",
        "M,\",,=,,,R,,\",,,,,,,,,,,,,,,,=,M",
        "M,,T,=,,T,,,,,,,TR,,,,,,,,,,,=,M",
        "MR,,,=,,,,RT,,\",\",,,,,,T,,,,,=,M",
        "MT,,,v=======================n,M",
        "M,,,,,,,,,,,,,,T,\",,,,R,,,,,,,,M",
        "M,,,,,,,,,,,,,,,T,\",,,\",,,\",,,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "volcano",
      "bgm": "volcano",
      "chapter": 5,
      "spawn": null,
      "encounters": {
        ",": "volcano",
        "\"": "volcano"
      },
      "portals": {
        "v": {
          "to": "fortress",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "demon_castle",
          "x": 10,
          "y": 18,
          "dir": "up"
        },
        "p": {
          "to": "snow_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "gold_sand_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 6,
          "lockedMsg": "굳게 닫힌 관문이다. 제5장 보스를 격파하면 황금 사막마을로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "trav_5",
          "role": "plain",
          "sprite": "villager2",
          "name": "요새 정찰병",
          "x": 6,
          "y": 18,
          "lines": [
            "화산 협곡의 몬스터는 매우 강해. 성광의 요새에서 장비를 단단히 갖추게.",
            "마왕성은 이 협곡 오른쪽 위, 용암 위에 우뚝 서 있다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_5",
          "x": 6,
          "y": 19,
          "lines": [
            "「화산 협곡」",
            "남쪽으로 가면 성광의 요새, 오른쪽 위가 마왕성이다.",
            "서쪽 끝 길은 설원 온천마을로 이어진다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_5",
          "x": 28,
          "y": 19,
          "lines": [
            "마왕성으로 가는 길",
            "용암 너머 최후의 결전이 기다린다."
          ]
        },
        {
          "type": "chest",
          "id": "vf_chest1",
          "x": 24,
          "y": 16,
          "item": "herb3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "vf_chest2",
          "x": 8,
          "y": 22,
          "gold": 700
        },
        {
          "type": "chest",
          "id": "vf_chest3",
          "x": 28,
          "y": 16,
          "item": "elixir",
          "qty": 2
        }
      ]
    },
    "demon_castle": {
      "name": "마왕성",
      "rows": [
        "######################",
        "####ccccccpccccccc####",
        "####ccccccpccccccc####",
        "###tcc|ccpppcc|ccc####",
        "####ccccccpccccccc####",
        "###tcc|cccpccc|ccc####",
        "####ccccccpccccccct###",
        "##########p###t#######",
        "###tccccccpccccccct###",
        "#ccccc|cccpcccc|ccccc#",
        "#cccccccpppppcccccccc#",
        "#cccccccccpcccccccccc#",
        "#t##ccccccpccccccc#tt#",
        "########t#p#t#########",
        "##########p###########",
        "##########p###########",
        "#########tp###########",
        "#######cccccccc#######",
        "#######cccccccc#######",
        "#######cccccccc#######",
        "######tcccgcccc#######",
        "######################"
      ],
      "theme": "volcano",
      "bgm": "demon",
      "chapter": 5,
      "spawn": null,
      "encounters": {
        "c": "demon",
        "p": "demon"
      },
      "portals": {
        "g": {
          "to": "volcano_field",
          "x": 26,
          "y": 5,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "chest",
          "id": "dc_chest1",
          "x": 2,
          "y": 10,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "dc_chest2",
          "x": 19,
          "y": 10,
          "item": "mpwater2",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "dc_chest3",
          "x": 19,
          "y": 9,
          "gear": "shield:obsidian_shield"
        },
        {
          "type": "chest",
          "id": "dc_chest4",
          "x": 20,
          "y": 10,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "boss",
          "id": "berzerk_ent",
          "bossId": "berzerk",
          "sprite": "berzerk",
          "flag": "berzerkDown",
          "chapter": 5,
          "x": 10,
          "y": 3,
          "lines": [
            "옥좌에 앉아 있던 암흑 마왕 베르제르크가 천천히 일어선다.",
            "「별빛 따위를 되찾으러 왔는가... 어리석은 인간이여.」",
            "「이 몸의 어둠 속에서 영원히 사라져라!」"
          ]
        }
      ],
      "dark": true,
      "darkColor": "26,4,10"
    },
    "gold_sand_town": {
      "name": "황금 사막마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "desert",
      "chapter": 6,
      "safe": true,
      "bgm": "desert_town",
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "gold_desert",
          "x": 8,
          "y": 29,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_6",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 90
        },
        {
          "type": "npc",
          "id": "healer_6",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 60
        },
        {
          "type": "npc",
          "id": "weapon_6",
          "role": "weapon_shop",
          "shop": "weapon_ch6",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_6",
          "role": "item_shop",
          "shop": "item_ch6",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_6",
          "role": "plain",
          "sprite": "king",
          "name": "사막 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "황금 사막마을에 온 것을 환영하네! 마왕을 넘어 여기까지 오다니 대단하군.",
            "피라미드 신전에는 사막 전갈 대왕과 모래 폭풍의 스핑크스가 잠들어 있다네.",
            "신전 안쪽 길은 전갈 대왕을 물리쳐야 열린다네. 준비를 단단히 하게."
          ]
        },
        {
          "type": "sign",
          "id": "sign_6",
          "x": 13,
          "y": 17,
          "lines": [
            "「황금 사막마을」",
            "남쪽 길로 나가면 황금 사막과 피라미드 신전이 펼쳐진다."
          ]
        },
        {
          "type": "npc",
          "id": "t6_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "오아시스 물은 어디서나 반짝인다네.",
            "전갈 대왕의 독침은 아주 사납지."
          ]
        },
        {
          "type": "npc",
          "id": "t6_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "주민",
          "x": 15,
          "y": 13,
          "lines": [
            "신전의 미라는 생기를 빨아들인다네.",
            "성수를 뿌리면 한동안 몬스터를 피할 수 있어."
          ]
        },
        {
          "type": "npc",
          "id": "t6_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "스핑크스의 수수께끼를 풀면 7장 하늘섬으로 가는 길이 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "t6_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 9,
          "y": 16,
          "lines": [
            "모래성이랑 노는 게 제일 재밌어!"
          ]
        },
        {
          "type": "npc",
          "id": "t6_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘",
          "x": 15,
          "y": 12,
          "lines": [
            "오아시스 물속에 별빛이 반짝인다."
          ]
        },
        {
          "type": "chest",
          "id": "t6_chest1",
          "x": 22,
          "y": 5,
          "gold": 1200
        },
        {
          "type": "chest",
          "id": "t6_chest2",
          "x": 3,
          "y": 16,
          "item": "herb4",
          "qty": 2
        }
      ]
    },
    "gold_desert": {
      "name": "황금 사막",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,\"\",,,,,,,,T,,,,,,,,,,,WWWW,,,,\",,,,,,,,,T,R,,,,,,M",
        "M,,,,,,,,\",T,,,,,,,,T\",,WWWW,,,R,TTT,T,,T,,,,,,,,,\"M",
        "M,,,,,T,,,,,,,,,T,,,T,,,WWWW,,,,,,,,TT,,,,,,,,,,,,,M",
        "M,,,,,,,,,,,,,,,T,,,,,,TWWWW,\",,,,,,,,,,,,,\",,,,T,,M",
        "MR,,,,R,,,,,,,,T,,,,,\",,WWWW,,,,,,,,,,,R,R,,,,R,,,\"M",
        "M,,,,T,,,,=,\"\",,,,,,\",\",WWWW,,\",,R,,,,,,,,,,C,,,,,,M",
        "M,,,T,,\",,=\",,,,,\",,,,,,WWWW,,T,,,,,T,,,,,,,=,,\",,RM",
        "M,\"\",,,,,,=,,T\",,,,,,,,,WWWW,,,,,,,T,R,,,,,,=,,,,\",M",
        "MT\"T,,,,,R=,,,,,,,,,,,T,WWWW,,,,,,,,,,,,,\",T=,,,,,RM",
        "M,,,,,\",,,==============BBBB=================,,,,,,M",
        "M,R,,,,,\",=,,,\",T,,,=,,TWWWW,,,,,,,T,,,,T,,,,,T,,,,M",
        "M,\"\",,,,\",=,,\",T,,,,=,,,WWWW,T,,,,,T,,,,,,,,,,,,,,,M",
        "M,,,,T,,,,=,,,,,T,,,=,,,WWWW,,,,,,,,,,,T,WWWWWWW,,,M",
        "M,,,,R,T\",=,,,,,\",,\"=\",,WWWW,T,,,\",,,,,,TWWWWWWW,,,M",
        "M,\"\",,T,,,,,,,T,,,,R=,,TWWWW,,,,,,,,,,,,,WWWWWWW,,,M",
        "M,,,,,T,,,,\",TT,,,,,=,,,WWBB=============,,R,,,\",,,M",
        "M,,,,,,,,T\",,,,,,R,,=,,,WWBW,,,,,,,,,,,,=,,,,,,,,,,M",
        "MT,,T,,,,,,T,,,T,,,,=,,,WWBW,,,,,,,,,,,,=\"\",,,,,\",TM",
        "M,,,,,,\",,T,,\",,,,,,=,,,WWBWT,,,T,,,,,,,=,,T\"T,,,,\"M",
        "M,,,,,,,,,,,,,,,,,,,=,T,WWBW,,,,,,,,,,,,=,T,,,,,,,TM",
        "M,,,TTT,,,,,,,,,,,,,=,,,WWBW,,\",T,,,\",,,=,,,T,,,,,,M",
        "M,p=====================BBBB=====================n,M",
        "M,,,,,,,=,,,,,,,,,R,,,,,WWWW,,=,T,,,,,,,\",,,,,,,,,,M",
        "M,,,,,T,=,,,,,,\",\"T,,,,,WWWW,,=,,,,,TT,,T,,,,RR,,\"TM",
        "M,,,,,,,=,,WWWWWWW,,,,,,WWWW,,=T,,,,,,,R,,,,,,,,,\",M",
        "M,,,,,,R=,,WWWWWWW,,,,,,WWWW,,=,,,,,\",\",,,,,,,,,,T,M",
        "M\",,,T\",=,,WWWWWWW,,,,\",WWWW,,=,,,,,,,,,,,,,,,,\"\",RM",
        "M,,,,,,,=,,,,,,,T,,,T,,,WWWW,R=,,,T,\",,,,,,,T,T\",,,M",
        "M,,,,,,,=,,,,T\",,,,,,,\",WWWW,,=T,,\"\",,,\",,,,,,,T,\",M",
        "MTT,,,,,v,,,,,,,,T,,,T,\"WWWW,,===========,,,,,,,R,\"M",
        "M,,,,TT,,,,,,,,T,,,\",,,,WWWW,,,\",T,,,,,T,,,,,,,,,,,M",
        "M\",,,,,,,,\",,,,,,T,,,,,,WWWW,,,,,,,,,,\",,,,,,,,,T,,M",
        "MT,,,T,,,,\",\"TT,TR,,,,,,WWWW,,,,,T,,,,,,\",,\"\"\",,,,,M",
        "M,,,R,,R,R,,,,,,,,,TT,,,WWWWT,,,,,,,,\",,,\",,,,,,\",,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "desert",
      "chapter": 6,
      "bgm": "desert_field",
      "spawn": null,
      "encounters": {
        ",": "desert",
        "\"": "desert"
      },
      "portals": {
        "v": {
          "to": "gold_sand_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "pyramid_temple",
          "x": 6,
          "y": 29,
          "dir": "up"
        },
        "p": {
          "to": "fortress",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "sky_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 7,
          "lockedMsg": "굳게 닫힌 관문이다. 제6장 보스를 격파하면 하늘섬 구름마을(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "fs_trav_6",
          "role": "plain",
          "sprite": "villager2",
          "name": "여행자",
          "x": 11,
          "y": 21,
          "lines": [
            "이정표를 따라가게. 왼쪽 끝은 성광의 요새, 오른쪽 위가 피라미드 신전이다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_6",
          "x": 12,
          "y": 21,
          "lines": [
            "「황금 사막」",
            "왼쪽 끝은 성광의 요새, 오른쪽 위가 피라미드 신전이다.",
            "오른쪽 끝 관문은 제6장 보스를 물리쳐야 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_6",
          "x": 47,
          "y": 21,
          "lines": [
            "동쪽 관문",
            "제6장 보스를 물리치면 하늘섬 구름마을로 가는 길이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign3_6",
          "x": 43,
          "y": 6,
          "lines": [
            "「피라미드 신전」",
            "전갈 대왕을 물리치면 안쪽 보스 방이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign4_6",
          "x": 29,
          "y": 21,
          "lines": [
            "「모래 언덕」",
            "오른쪽 아래 오아시스를 지나면 옛 제단이 있다."
          ]
        },
        {
          "type": "chest",
          "id": "f6_chest1",
          "x": 10,
          "y": 5,
          "gear": "weapon:sun_blade"
        },
        {
          "type": "chest",
          "id": "f6_chest2",
          "x": 10,
          "y": 15,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f6_chest3",
          "x": 30,
          "y": 31,
          "gold": 3000
        },
        {
          "type": "chest",
          "id": "f6_chest4",
          "x": 40,
          "y": 15,
          "gear": "armor:sand_plate"
        },
        {
          "type": "chest",
          "id": "f6_chest5",
          "x": 41,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "pyramid_temple": {
      "name": "피라미드 신전",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXtdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddtXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdXtXXXtXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXtXXXdXXttXXXXXXXXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXtddddddrdddddddddddddrddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXXtXXXXXXXXXXdtXXXXXXXtXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXtdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXtXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXtXXXttdXXXXtXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXtdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXtXXXXXXXXXddddddddddddrXXXXXXXXXXXX",
        "XXtdddddddddXXXddddddddddrddXXXXXXXXXXXX",
        "XXXdddddddddddddddddddddddddXXXXXXXXXXXX",
        "XXtdrdddddddXXtdddddddddddddtXXXXXXXXXXX",
        "XXXdddddddddXXXXXXttXXXXXXtXXXXXXXXXXXXX",
        "XXXdddCdddddXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "desert",
      "chapter": 6,
      "bgm": "pyramid",
      "spawn": null,
      "dark": true,
      "darkColor": "10,8,20",
      "encounters": {
        "d": "pyramid"
      },
      "portals": {
        "C": {
          "to": "gold_desert",
          "x": 44,
          "y": 7,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "dsign_6",
          "x": 8,
          "y": 29,
          "lines": [
            "피라미드 신전에 발을 들였다.",
            "안쪽 깊은 곳에서 강대한 기운이 느껴진다."
          ]
        },
        {
          "type": "chest",
          "id": "d6_chest1",
          "x": 5,
          "y": 27,
          "item": "herb4",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d6_chest2",
          "x": 26,
          "y": 27,
          "item": "mpwater3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d6_chest3",
          "x": 10,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "d6_chest4",
          "x": 30,
          "y": 11,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d6_chest5",
          "x": 22,
          "y": 10,
          "gold": 6900
        },
        {
          "type": "chest",
          "id": "d6_bosschest",
          "x": 20,
          "y": 1,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "midboss",
          "id": "midboss_scorpion_ent",
          "bossId": "midboss_scorpion",
          "sprite": "midboss_scorpion",
          "flag": "midScorpionDown",
          "chapter": 6,
          "x": 21,
          "y": 15,
          "lines": [
            "거대한 집게 소리가 신전 회랑을 울린다!",
            "사막 전갈 대왕이 맹독 꼬리를 치켜들었다!"
          ]
        },
        {
          "type": "boss",
          "id": "boss_sphinx_ent",
          "bossId": "boss_sphinx",
          "sprite": "boss_sphinx",
          "flag": "sphinxDown",
          "chapter": 6,
          "x": 20,
          "y": 3,
          "lines": [
            "황금빛 석상이 천천히 고개를 돌렸다.",
            "「수수께끼를 풀지 못한 자여, 모래 폭풍에 스러지리라.」",
            "모래 폭풍의 스핑크스가 거대한 날개를 펼쳤다!"
          ]
        }
      ]
    },
    "sky_town": {
      "name": "하늘섬 구름마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "sky",
      "chapter": 7,
      "safe": true,
      "bgm": "sky_town",
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "cloud_bridge",
          "x": 8,
          "y": 29,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_7",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 120
        },
        {
          "type": "npc",
          "id": "healer_7",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 80
        },
        {
          "type": "npc",
          "id": "weapon_7",
          "role": "weapon_shop",
          "shop": "weapon_ch7",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_7",
          "role": "item_shop",
          "shop": "item_ch7",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_7",
          "role": "plain",
          "sprite": "king",
          "name": "구름마을 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "하늘섬 구름마을에 잘 왔네! 스핑크스를 이겼다니 정말 대단하군.",
            "천공 회랑의 폭풍 그리핀과 번개의 천공룡을 조심하게.",
            "천공 회랑의 안쪽 길은 폭풍 그리핀을 물리쳐야 열린다네."
          ]
        },
        {
          "type": "sign",
          "id": "sign_7",
          "x": 13,
          "y": 17,
          "lines": [
            "「하늘섬 구름마을」",
            "남쪽 길로 나가면 구름다리 대륙과 천공 회랑이 이어진다."
          ]
        },
        {
          "type": "npc",
          "id": "t7_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "구름다리 아래로 구름 바다가 펼쳐져 있네.",
            "천공 회랑의 번개 마법사는 번개 창을 던진다네."
          ]
        },
        {
          "type": "npc",
          "id": "t7_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "주민",
          "x": 15,
          "y": 13,
          "lines": [
            "폭풍 그리핀은 하늘을 세 번 돌고 내려온다네.",
            "번개의 천공룡은 네 번째 턴마다 천둥을 일으킨다네."
          ]
        },
        {
          "type": "npc",
          "id": "t7_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "천공룡을 물리치면 8장 붉은 용암마을로 가는 길이 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "t7_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 9,
          "y": 16,
          "lines": [
            "구름이 솜사탕 같아!"
          ]
        },
        {
          "type": "npc",
          "id": "t7_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘",
          "x": 15,
          "y": 12,
          "lines": [
            "구름 우물에서 안개가 피어오른다."
          ]
        },
        {
          "type": "chest",
          "id": "t7_chest1",
          "x": 22,
          "y": 5,
          "gold": 1800
        },
        {
          "type": "chest",
          "id": "t7_chest2",
          "x": 3,
          "y": 16,
          "item": "mpwater3",
          "qty": 2
        }
      ]
    },
    "cloud_bridge": {
      "name": "구름다리 대륙",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,R,,,RT,,,,,\",,,,T\",,,,WWWW,,,,,,,,,,,,,,,\",,\",,,,M",
        "M,,,,,,T,T,,,,,,,,\"T\",,,WWWW,\"\",,,,,,,,\",,,,,,,,,\"TM",
        "M,T,,,,T,T,,,,,,,\",,,T,,WWWW,,,,\",,,,,,,,T,,,,,\",,,M",
        "M,TT,,,,,,,,,,,,,,,T,,,,WWWW,,,,,,,,,,,R,,,T\",,,,,,M",
        "M,,,R,,,,,,,T,,,,TTR,T,,WWWW,,,,,T,,,,,\",,,,,,,,T,\"M",
        "M,,T,T,,,T=,T,,,,,,,,,T,WWWW,,,,,,T,,,,\",,,,C,,,,,,M",
        "M,T,,,,T,,=,,,,,T,,,,,,,WWWW,,,TT,,T,,,,,,,,=,,\",T,M",
        "M,,,,,,,TR=,,,,,,,\"T,,T,WWWW,\",,,,,,,,,,,,,R=,,,,,,M",
        "M,,,T,,,,,=,,,,,,,,,,,,,WWWW,,,,,T,\",,,,,,,,=RT,,,,M",
        "M,,,,\",,,,==============BBBB=================\",,,\",M",
        "M,,,,T,,,,=,\",,,\",,,=,T,WWWW,,,TRT,,T,,T,T,,,,,,,,,M",
        "M,,TT,\",,,=,TT,,,,,,=,,,WWWW,,,,,,,,,,,TT,,,,,,,,,\"M",
        "M,,,,,\",,,=,,,,,,T,,=,,TWWWW,,,,,,,,,,,,,WWWWWWW,,,M",
        "M,,,,,,,,,=,,,,,,,,,=T,,WWWW,,T,T,T,,,\",,WWWWWWW,T,M",
        "M,,,,,,,\",,,,,T,,,,,=,,,WWWW,T,,,,,,T,\"T,WWWWWWW,T,M",
        "M,,,,\",\",,,,,T,T,TT,=,,,WWBB=============,,,,,R,,,,M",
        "M,R,,,,T\",,,,,,,,,,,=,,,WWBW,,,,,,,,,,,\"=,,,T,,,,,TM",
        "M,,,,,,,,,,,,,,\",,,,=,,,WWBW,,,,,,,,,,\",=TRR\"R\",,,TM",
        "M\",,,,,TT,\",,,,,T,,,=,,,WWBW,,,,,,,,T,T\"=,\"\",,,\",,,M",
        "M,,,,,,,,,,,,\",\"\",,,=T,TWWBW,,,,,,,,,,,,=,,,,,,T,,,M",
        "M,,,\",\",,,\",,,,,,,\",=,,RWWBWT,,,,\",,R,,,=,,T,T,,,,,M",
        "M,p=====================BBBB=====================n,M",
        "M,,,,T,,=,R,,,T,,R,,,,,,WWWW,,=,,,,,,,,,,,,T,,,,,,,M",
        "M\",,T,,,=,,,,,,T,,,TT,,,WWWW,,=,,,,,,,\",,,,,,\",,,,,M",
        "MT,,T,,,=,,WWWWWWW,,,T,,WWWW,,=T,,T\",,,,,T,,,,,,,,,M",
        "M,,TT,,,=,,WWWWWWW,,,\"R,WWWW,,=,,,,,,R,,,,,,,,,T,\",M",
        "MT,,\",,T=,,WWWWWWWT,,,,,WWWW,,=,,,,,,\",,,,,,\",,,,T,M",
        "M,R,,,,,=,,,,T,,,,,,T,,,WWWW,,=,,,,,,,,T,,T,,,,,,,TM",
        "MRR,,,,,=,\"\",T,,,,,,,T,\"WWWW,,=,,,,,T,,,,R,\",,,,,,\"M",
        "M\",,,,,,v,,,,T,,,,,,,,,,WWWW,,===========,\"R,,,,,T,M",
        "M,T,,\",,,,,,,,,\"T,,T,,,,WWWW,T,T,,,,,,,,\",,,,,,,,,,M",
        "M,,,,,,,,,,,\",\",,T,,,,,,WWWW,,,,,,,,,,,,,,,,,,,,\",,M",
        "M\"T,,T,,,,,,,,,\"\"T,,,,,,WWWW\",,,,\"\",,,,,,,,,,,,,,,TM",
        "M,,,,,,,,,,,,,,,,,\",,,T,WWWW,,R,R,,,,,,\",,\",,,,T,,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "sky",
      "chapter": 7,
      "bgm": "sky_field",
      "spawn": null,
      "encounters": {
        ",": "sky",
        "\"": "sky"
      },
      "portals": {
        "v": {
          "to": "sky_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "sky_corridor",
          "x": 6,
          "y": 29,
          "dir": "up"
        },
        "p": {
          "to": "gold_sand_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "lava_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 8,
          "lockedMsg": "굳게 닫힌 관문이다. 제7장 보스를 격파하면 붉은 용암마을(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "fs_trav_7",
          "role": "plain",
          "sprite": "villager2",
          "name": "여행자",
          "x": 11,
          "y": 21,
          "lines": [
            "이정표를 따라가게. 왼쪽 끝은 황금 사막마을, 오른쪽 위가 천공 회랑이다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_7",
          "x": 12,
          "y": 21,
          "lines": [
            "「구름다리 대륙」",
            "왼쪽 끝은 황금 사막마을, 오른쪽 위가 천공 회랑이다.",
            "오른쪽 끝 관문은 제7장 보스를 물리쳐야 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_7",
          "x": 47,
          "y": 21,
          "lines": [
            "하늘 관문",
            "제7장 보스를 물리치면 붉은 용암마을로 가는 길이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign3_7",
          "x": 43,
          "y": 6,
          "lines": [
            "「천공 회랑」",
            "폭풍 그리핀을 물리치면 안쪽 보스 방이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign4_7",
          "x": 29,
          "y": 21,
          "lines": [
            "「부유섬 언덕」",
            "구름 사이로 떠 있는 섬들을 지나 옛 제단이 있다."
          ]
        },
        {
          "type": "chest",
          "id": "f7_chest1",
          "x": 10,
          "y": 5,
          "gear": "weapon:sky_sword"
        },
        {
          "type": "chest",
          "id": "f7_chest2",
          "x": 10,
          "y": 15,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f7_chest3",
          "x": 30,
          "y": 31,
          "gold": 3400
        },
        {
          "type": "chest",
          "id": "f7_chest4",
          "x": 40,
          "y": 15,
          "gear": "shield:wind_shield"
        },
        {
          "type": "chest",
          "id": "f7_chest5",
          "x": 41,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "sky_corridor": {
      "name": "천공 회랑",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddtXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddrdXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXtXXXXttXXXXdXXXXXXtXXtXXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXddddddrddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddrdddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXXtXXXtXXXXXtdXtXtXXXXtXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddtXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXtXXXtXdtXXtXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXddrddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXtXXXXtXXXXXddddddddddddrXXXXXXXXXXXX",
        "XXXdddddddddXXXddrddddddddddXXXXXXXXXXXX",
        "XXtdddddddddddddddddddddddddXXXXXXXXXXXX",
        "XXXdddddddddXXXdddddddddddddtXXXXXXXXXXX",
        "XXXdddddddddXXXXXXXtXXXXXXXXXXXXXXXXXXXX",
        "XXXdddCdddddXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "sky",
      "chapter": 7,
      "bgm": "sky_hall",
      "spawn": null,
      "dark": true,
      "darkColor": "10,8,20",
      "encounters": {
        "d": "skyhall"
      },
      "portals": {
        "C": {
          "to": "cloud_bridge",
          "x": 44,
          "y": 7,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "dsign_7",
          "x": 8,
          "y": 29,
          "lines": [
            "천공 회랑에 발을 들였다.",
            "안쪽 깊은 곳에서 강대한 기운이 느껴진다."
          ]
        },
        {
          "type": "chest",
          "id": "d7_chest1",
          "x": 5,
          "y": 27,
          "item": "herb4",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d7_chest2",
          "x": 26,
          "y": 27,
          "item": "mpwater3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d7_chest3",
          "x": 10,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "d7_chest4",
          "x": 30,
          "y": 11,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d7_chest5",
          "x": 22,
          "y": 10,
          "gold": 7800
        },
        {
          "type": "chest",
          "id": "d7_bosschest",
          "x": 20,
          "y": 1,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "midboss",
          "id": "midboss_griffin_ent",
          "bossId": "midboss_griffin",
          "sprite": "midboss_griffin",
          "flag": "midGriffinDown",
          "chapter": 7,
          "x": 21,
          "y": 15,
          "lines": [
            "구름다리 위로 거대한 그림자가 덮쳐 온다!",
            "폭풍 그리핀의 날개가 번개를 뿜어냈다!"
          ]
        },
        {
          "type": "boss",
          "id": "boss_thunderdragon_ent",
          "bossId": "boss_thunderdragon",
          "sprite": "boss_thunderdragon",
          "flag": "thunderDragonDown",
          "chapter": 7,
          "x": 20,
          "y": 3,
          "lines": [
            "천공 회랑의 가장 높은 곳, 구름이 갈라지며 거대한 날개가 드러난다!",
            "「하늘을 지배하는 번개의 주인이 곧 너를 태워 버리리라!」",
            "번개의 천공룡이 우렁찬 뇌성을 울렸다!"
          ]
        }
      ]
    },
    "lava_town": {
      "name": "붉은 용암마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "magma",
      "chapter": 8,
      "safe": true,
      "bgm": "magma_town",
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "lava_fields",
          "x": 8,
          "y": 29,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_8",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 160
        },
        {
          "type": "npc",
          "id": "healer_8",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 100
        },
        {
          "type": "npc",
          "id": "weapon_8",
          "role": "weapon_shop",
          "shop": "weapon_ch8",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_8",
          "role": "item_shop",
          "shop": "item_ch8",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_8",
          "role": "plain",
          "sprite": "king",
          "name": "용암마을 대장장이",
          "x": 5,
          "y": 4,
          "lines": [
            "붉은 용암마을에 온 것을 환영하네! 천공룡을 이겼다니 대단하군.",
            "흑요석 동굴에는 용암 거인 이그니스와 재앙의 마그마 로드가 있다네.",
            "이그니스를 물리쳐야 안쪽 길이 열린다네. 대장간에서 장비를 벼리게."
          ]
        },
        {
          "type": "sign",
          "id": "sign_8",
          "x": 13,
          "y": 17,
          "lines": [
            "「붉은 용암마을」",
            "남쪽 길로 나가면 화산 지대와 흑요석 동굴이 펼쳐진다."
          ]
        },
        {
          "type": "npc",
          "id": "t8_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "대장간에서는 검 강화석으로 무기를 더 벼릴 수 있지.",
            "용암 골렘은 아주 단단하다네."
          ]
        },
        {
          "type": "npc",
          "id": "t8_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "주민",
          "x": 15,
          "y": 13,
          "lines": [
            "흑요석 기사는 칼이 검다네.",
            "마그마 악마는 끓는 용암을 뿜어낸다네."
          ]
        },
        {
          "type": "npc",
          "id": "t8_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "마그마 로드를 물리치면 9장 고대 유적마을로 가는 길이 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "t8_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 9,
          "y": 16,
          "lines": [
            "화산재가 눈처럼 내려!"
          ]
        },
        {
          "type": "npc",
          "id": "t8_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘",
          "x": 15,
          "y": 12,
          "lines": [
            "온천 샘에서 뜨거운 김이 솟는다."
          ]
        },
        {
          "type": "chest",
          "id": "t8_chest1",
          "x": 22,
          "y": 5,
          "gold": 2700
        },
        {
          "type": "chest",
          "id": "t8_chest2",
          "x": 3,
          "y": 16,
          "item": "elixir",
          "qty": 2
        }
      ]
    },
    "lava_fields": {
      "name": "화산 지대",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "MT,,,,T,T,T,,,R,T,,,,,,,LLLL,,,,,,,,,TT,,,,,,,,,,,,M",
        "MT,,,,T,,,,,,,,,,T,,,,T,LLLL,,,,,,,,,\",,,,T,,T,\"\",,M",
        "M\",,T,,,\",,T,,RT,T,,\",,,LLLL\",,,,,,,,,T,,,,,,,T,TR,M",
        "M,,,,,,,T,,,,,,\",,,,,,,\"LLLL,,,,T\",,,,,,,,,,,,,,T,,M",
        "M,TT,R\",,,,,,,,\"\",,,,,,,LLLL,,,,,,,,,,,,T\",,,,\",,,,M",
        "MT,,,,,T,,=,,,,,T,,,,,R,LLLL,,,,,,,,\",,,,,,,C,,,T,,M",
        "M,,,,,,,,,=,,,T,,T,,,,,,LLLL,,,,,,,,,,T,,,,,=,,,,,,M",
        "M,,,,\",,,,=,,,,,,T,,,,,\"LLLL,,\",,,,,,,,T,\"T,=,,,,,,M",
        "M,,,,,,,\",=,,,\",,,,,,,,,LLLL,T\",T,,,,,,,,,,,=,,T,T,M",
        "M,,\",,,T,T==============BBBB=================,,,,,,M",
        "M,,\",,,T,,=,,,,,,,R,=,,,LLLL,,,,,,,,,,\",,,T,T,R,T,,M",
        "M,,,,,,,,R=,,,,,,,,\"=,,,LLLL,\",,,,,,,RT,,,,,,,,,,\",M",
        "M,T,,,,,,,=,,,,,,,,,=,,,LLLL\",,,,,,,,,,,,LLLLLLL,,\"M",
        "M,,T,,,,,,=,,,TTT,,,=,T\"LLLL,,,,,,,,,,,,,LLLLLLL,,,M",
        "M,,\",,,,,,,,T,,,,,,\"=,,,LLLLT,R,,R,\",,,,,LLLLLLL,,,M",
        "M,,,T,,,,,,,,,,,,,,,=,,,LLBB=============,,,T\",,,,,M",
        "MT,,,T,,,,,T,T,,,,,\"=\",,LLBL,,T,RT\",,,,,=,,,,,,\"T,,M",
        "M,,,,,,,,,,,,,\",\",T,=,,,LLBL,,,,,,,,,\",T=,,,,,,,,,,M",
        "M,,,,R,,,,,,,,,,,,,,=,T,LLBL\",,,,,,,,,,,=,,,T,,,,\",M",
        "MT,,,,,,,,,,,,,,,,,,=,T,LLBL,T,,,,T,,,,,=,,T,,R,,\",M",
        "M,,,,,,,,,,,,\",,,,,,=,,,LLBL,,TT,,,,,,,,=,\",,,,,,,,M",
        "M,p=====================BBBB=====================n,M",
        "M,,,,,T,=,,,,,,\",,,,,,,TLLLL,,=,,,,,,,,,T,,,,,,,,,,M",
        "M,,\",,,,=,,,,,,,,,,,,,R,LLLL,\"=,TT,\",,,,,,,,\",,,,,,M",
        "M,,,,\"T,=,,LLLLLLL\",,,,,LLLL,T=,,,,,,,,,,,,,,,,,T,,M",
        "M,\",,,\",=,,LLLLLLL,T,,,,LLLL,,=,,TT,,,\",,,,,,,,,,,,M",
        "M,,,,\"T,=,TLLLLLLL,,,,,RLLLL,,=,,,R,,,,,,,\",,\",,,,,M",
        "M,,,R\",,=,\",,,,,,T\",,,,,LLLL,\"=,,,,,,,,,R,,,,,,R,,,M",
        "M,,T,R,,=,,,,,,,,,,,T,,,LLLL,,=,,,,,,T\",,,T,,,,,\",,M",
        "M,,,,,,,v,,R,,TT,,T,,,,,LLLL,,===========\",,\",,,\",,M",
        "M,,,,,,,,,T,,,T,,,,,,T,,LLLL,,,,,,,,,T,,,,\",,,,,,,,M",
        "M,,,,,,,\",,T,,,,\",,,,\"T,LLLL,\",,,,,,,,,,TT,,,,,,,,,M",
        "M,,T,,,,,,,,T,,,,,,,\",\"TLLLL,,,,T,,,,,,,,,,,,,,,,,,M",
        "M,,,,,,,,,,,,,,,,,,\"T,,,LLLL,T,,,T\",,,T,,,,,,,,,,\"\"M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "magma",
      "chapter": 8,
      "bgm": "magma_field",
      "spawn": null,
      "encounters": {
        ",": "lava",
        "\"": "lava"
      },
      "portals": {
        "v": {
          "to": "lava_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "obsidian_cave",
          "x": 6,
          "y": 29,
          "dir": "up"
        },
        "p": {
          "to": "sky_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "ruin_town",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 9,
          "lockedMsg": "굳게 닫힌 관문이다. 제8장 보스를 격파하면 고대 유적마을(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "fs_trav_8",
          "role": "plain",
          "sprite": "villager2",
          "name": "여행자",
          "x": 11,
          "y": 21,
          "lines": [
            "이정표를 따라가게. 왼쪽 끝은 하늘섬 구름마을, 오른쪽 위가 흑요석 동굴이다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_8",
          "x": 12,
          "y": 21,
          "lines": [
            "「화산 지대」",
            "왼쪽 끝은 하늘섬 구름마을, 오른쪽 위가 흑요석 동굴이다.",
            "용암 강은 두 개의 다리로 건널 수 있다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_8",
          "x": 47,
          "y": 21,
          "lines": [
            "불의 관문",
            "제8장 보스를 물리치면 고대 유적마을로 가는 길이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign3_8",
          "x": 43,
          "y": 6,
          "lines": [
            "「흑요석 동굴」",
            "용암 거인 이그니스를 물리치면 안쪽 보스 방이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign4_8",
          "x": 29,
          "y": 21,
          "lines": [
            "「용암 강변」",
            "두 다리를 건너 오른쪽 위의 동굴로 향하자."
          ]
        },
        {
          "type": "chest",
          "id": "f8_chest1",
          "x": 10,
          "y": 5,
          "gear": "weapon:magma_blade"
        },
        {
          "type": "chest",
          "id": "f8_chest2",
          "x": 10,
          "y": 15,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f8_chest3",
          "x": 30,
          "y": 31,
          "gold": 3800
        },
        {
          "type": "chest",
          "id": "f8_chest4",
          "x": 40,
          "y": 15,
          "gear": "armor:lava_plate"
        },
        {
          "type": "chest",
          "id": "f8_chest5",
          "x": 41,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "obsidian_cave": {
      "name": "흑요석 동굴",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXtdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXtdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXtXXXtXdXXXXtXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXtdddddddddddddddtXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdXXtXXXXXtXXXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXddddddddddddddddddddrddXXXXXXXX",
        "XXXXXXXXXddrddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXtXXtXXtXtXXXdXXXXXtXtXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXtdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXtXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddtXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXddrdddddddrddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXddddddddddddrXXXXXXXXXXXX",
        "XXXdddddddddXXXddrdddddddrddXXXXXXXXXXXX",
        "XXXdddddddddddddddddddddddddtXXXXXXXXXXX",
        "XXXdrdddddddtXXdddddddddddddtXXXXXXXXXXX",
        "XXtdddddddddXXXtXXXXttXtXXttXXXXXXXXXXXX",
        "XXXdddCdddddXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "magma",
      "chapter": 8,
      "bgm": "obsidian",
      "spawn": null,
      "dark": true,
      "darkColor": "20,6,4",
      "encounters": {
        "d": "obsidian"
      },
      "portals": {
        "C": {
          "to": "lava_fields",
          "x": 44,
          "y": 7,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "dsign_8",
          "x": 8,
          "y": 29,
          "lines": [
            "흑요석 동굴에 발을 들였다.",
            "안쪽 깊은 곳에서 강대한 기운이 느껴진다."
          ]
        },
        {
          "type": "chest",
          "id": "d8_chest1",
          "x": 5,
          "y": 27,
          "item": "herb4",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d8_chest2",
          "x": 26,
          "y": 27,
          "item": "mpwater3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d8_chest3",
          "x": 10,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "d8_chest4",
          "x": 30,
          "y": 11,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d8_chest5",
          "x": 22,
          "y": 10,
          "gold": 8700
        },
        {
          "type": "chest",
          "id": "d8_bosschest",
          "x": 20,
          "y": 1,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "midboss",
          "id": "midboss_ignis_ent",
          "bossId": "midboss_ignis",
          "sprite": "midboss_ignis",
          "flag": "midIgnisDown",
          "chapter": 8,
          "x": 21,
          "y": 15,
          "lines": [
            "용암 강 너머에서 거대한 불꽃 기둥이 솟구친다!",
            "용암 거인 이그니스가 땅을 내리쳤다!"
          ]
        },
        {
          "type": "boss",
          "id": "boss_magmalord_ent",
          "bossId": "boss_magmalord",
          "sprite": "boss_magmalord",
          "flag": "magmaLordDown",
          "chapter": 8,
          "x": 20,
          "y": 3,
          "lines": [
            "흑요석 동굴의 가장 깊은 곳, 대지가 끓어오른다!",
            "「불과 재앙이 이 세계를 다시 쓰리라!」",
            "재앙의 마그마 로드가 솟아올랐다!"
          ]
        }
      ]
    },
    "ruin_town": {
      "name": "고대 유적마을",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "crystal",
      "chapter": 9,
      "safe": true,
      "bgm": "crystal_town",
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "crystal_forest",
          "x": 8,
          "y": 29,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_9",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 220
        },
        {
          "type": "npc",
          "id": "healer_9",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 140
        },
        {
          "type": "npc",
          "id": "weapon_9",
          "role": "weapon_shop",
          "shop": "weapon_ch9",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_9",
          "role": "item_shop",
          "shop": "item_ch9",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_9",
          "role": "plain",
          "sprite": "king",
          "name": "유적마을 촌장",
          "x": 5,
          "y": 4,
          "lines": [
            "고대 유적마을에 잘 왔네! 마그마 로드까지 쓰러뜨리다니 대단하군.",
            "시간의 미궁에는 수정 수호자와 공허의 아크메이지가 있다네.",
            "수정 수호자를 물리쳐야 안쪽 길이 열린다네."
          ]
        },
        {
          "type": "sign",
          "id": "sign_9",
          "x": 13,
          "y": 17,
          "lines": [
            "「고대 유적마을」",
            "남쪽 길로 나가면 수정림 유적과 시간의 미궁이 펼쳐진다."
          ]
        },
        {
          "type": "npc",
          "id": "t9_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "수정 여우는 아주 빠르다네.",
            "프리즘 망령은 무지개 빛을 쏘아낸다네."
          ]
        },
        {
          "type": "npc",
          "id": "t9_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "주민",
          "x": 15,
          "y": 13,
          "lines": [
            "시간의 미궁에서는 적도 아군도 시간이 흐르지 않는다지.",
            "아크메이지는 공허로 상처를 회복한다네."
          ]
        },
        {
          "type": "npc",
          "id": "t9_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "아크메이지를 물리치면 10장 별의 끝 성소로 가는 길이 열린대."
          ]
        },
        {
          "type": "npc",
          "id": "t9_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 9,
          "y": 16,
          "lines": [
            "별자리 모양 수정을 주웠어!"
          ]
        },
        {
          "type": "npc",
          "id": "t9_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘",
          "x": 15,
          "y": 12,
          "lines": [
            "별빛 샘에서 수정이 반짝인다."
          ]
        },
        {
          "type": "chest",
          "id": "t9_chest1",
          "x": 22,
          "y": 5,
          "gold": 3800
        },
        {
          "type": "chest",
          "id": "t9_chest2",
          "x": 3,
          "y": 16,
          "item": "herb4",
          "qty": 3
        }
      ]
    },
    "crystal_forest": {
      "name": "수정림 유적",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,,,T,,,,,,,,,,,,,,,,,,,WWWW,,\",,R\",,,,,,,,T,,,,,TTM",
        "M,,,T,,,,,,,T,T,\"R,R,,,,WWWWT,,,,,,,,,,T,R,,,,,,,,,M",
        "MT\",,,,,,,,,\",,R,,,,,,,TWWWW,T,,,,,,,,,,,,,,,,,,,,,M",
        "M,,,,T,,,,\"\",,,,,,,R,,,,WWWW,,,,,,,T,,\",,,,\",,,,,,,M",
        "M,,,T,,,,,,,,,\",,,,T,,TRWWWW,,,,,\",,T,,,,,T,,,,,,,TM",
        "M,,,,,,,,,=,,\",,,,,,,,,,WWWW,,,,,,,,,,,,,\"\",C,,,,\",M",
        "MR,\",,RR,R=,T,,,,,TT,,,\"WWWW,,,,\",,,,,,,,T,,=,,,,,,M",
        "MT,,,,,,,T=T,,,,T,T,,,,RWWWW,,,,,,,,,,,,\",,,=,TR,,,M",
        "M,,,,,\",,,=\",,,,R,,,,,,,WWWW,,,,,,,T,,,\",,\",=T,,,,,M",
        "M,,,,,,,,R==============BBBB=================,TT,,,M",
        "M\"\",T,,,,T=\",,,,T,,,=,\",WWWW,,R,,,,,,,,\",,,,,R,,,,,M",
        "M,,,,,,,,,=,R,,,,\",,=,,,WWWW,,,,,,,\",,,,R,,,,,\",,,,M",
        "MR,,T,T,,,=,,,T\",,,,=,,,WWWW,,,T,,,R,,,,,WWWWWWWT,,M",
        "M,,,,\",,,,=,,,\",,,,T=R,,WWWW,,,,,,,,,,,,,WWWWWWWR,,M",
        "M,,,,\",,R,,,\",\",,TT,=R,TWWWW,RT,,,T,,R,,,WWWWWWW,,,M",
        "M,,T,,\",T,,,\",,,,R,,=,,,WWBB=============,,,,,,,,\"\"M",
        "M\"T,,,,,,T,,T,,,,\",,=,,,WWBW,T,,,\",,,,,,=,,,,\",,,,,M",
        "M,,T,,,,\"T,,,T,,,\",,=\",TWWBW,,\",,,,,T,,,=R,,,T,,,,,M",
        "M,T,\",,,,,,\"T,,,,,,,=,,,WWBW,,,,,,,,,,,,=,,T,,,T,,,M",
        "M,,,,,,,,,T,T,R,,T,,=,,,WWBW,,,,\",,,,,T,=\"T,,,TR,,\"M",
        "M,,,,T,,,,,,,,,,,TT,=,\",WWBW,,,,,,,,,,,,=\",,R\",,,,,M",
        "M,p=====================BBBB=====================n,M",
        "M,,,,,,,=,,,,,,,TT,,,,,,WWWW\"T=T,,,,,,,,,\",,,,,,,,,M",
        "M,,,\",,,=,R,T,,,,,,,,,,,WWWW,,=,,,,,,\",,,,,,,,\",,,,M",
        "M,,,T,,,=,,WWWWWWW,,,R,,WWWWT,=,,,,,\",,\",R,,,T,,,T,M",
        "MT,,\"T,T=,,WWWWWWW,,,,T,WWWW,T=,,,,,,R,,,,,TT,,,,,,M",
        "M,,,,,,\"=T,WWWWWWW,,,,,,WWWWTT=,,,,,\",,,,,T,,,,,,,,M",
        "M,,,,,,,=,T,,,,,,,,,,,,,WWWW,,=,,,TR,T,RT,,,,,,,,,,M",
        "M,,,,,,,=,,,,,,T,,,,,,,,WWWW,T=,,,,T,,,,,,,,,\"\",,,,M",
        "M,,,R,T,v,,,,,,,,,,,,,,,WWWW,,===========,,TT,,,,,,M",
        "M,,,,,T,,,,T,,,,,,,,,,TTWWWW,,,,,,,,,,,,,,,,,,T,T,,M",
        "M,,,,,,R,,,,,,,,,,,,,,,,WWWW,,,,,\",T,,T,,,,,,,,,,,RM",
        "M,,,,,,,T\",,,,,,,,,T,R,,WWWW,,\",,,,,,,,,T,T,,,\",,,,M",
        "M,\"T,,,,\"\",,,,,,,TT,,\",,WWWW,,,,\"R,,,,,,,,,,,T,,,T,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "crystal",
      "chapter": 9,
      "bgm": "crystal_field",
      "spawn": null,
      "encounters": {
        ",": "crystal",
        "\"": "crystal"
      },
      "portals": {
        "v": {
          "to": "ruin_town",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "time_labyrinth",
          "x": 6,
          "y": 29,
          "dir": "up"
        },
        "p": {
          "to": "lava_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        },
        "n": {
          "to": "star_sanctum",
          "x": 12,
          "y": 15,
          "dir": "down",
          "lockChapter": 10,
          "lockedMsg": "굳게 닫힌 관문이다. 제9장 보스를 격파하면 별의 끝 성소(으)로 가는 길이 열릴 것 같다."
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "fs_trav_9",
          "role": "plain",
          "sprite": "villager2",
          "name": "여행자",
          "x": 11,
          "y": 21,
          "lines": [
            "이정표를 따라가게. 왼쪽 끝은 붉은 용암마을, 오른쪽 위가 시간의 미궁이다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_9",
          "x": 12,
          "y": 21,
          "lines": [
            "「수정림 유적」",
            "왼쪽 끝은 붉은 용암마을, 오른쪽 위가 시간의 미궁이다.",
            "오른쪽 끝 관문은 제9장 보스를 물리쳐야 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_9",
          "x": 47,
          "y": 21,
          "lines": [
            "별의 관문",
            "제9장 보스를 물리치면 별의 끝 성소로 가는 길이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign3_9",
          "x": 43,
          "y": 6,
          "lines": [
            "「시간의 미궁」",
            "수정 수호자를 물리치면 안쪽 보스 방이 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign4_9",
          "x": 29,
          "y": 21,
          "lines": [
            "「별자리 언덕」",
            "수정 사이로 별빛이 흐른다. 오른쪽 위의 미궁으로 가자."
          ]
        },
        {
          "type": "chest",
          "id": "f9_chest1",
          "x": 10,
          "y": 5,
          "gear": "weapon:crystal_sword"
        },
        {
          "type": "chest",
          "id": "f9_chest2",
          "x": 10,
          "y": 15,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f9_chest3",
          "x": 30,
          "y": 31,
          "gold": 4200
        },
        {
          "type": "chest",
          "id": "f9_chest4",
          "x": 40,
          "y": 15,
          "gear": "shield:prism_shield"
        },
        {
          "type": "chest",
          "id": "f9_chest5",
          "x": 41,
          "y": 16,
          "item": "stone",
          "qty": 1
        }
      ]
    },
    "time_labyrinth": {
      "name": "시간의 미궁",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdXXXtXtXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXttXXtXtXXtXdXXXXXXtXXXXXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXtdddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXddddddrdddddddddddddrddtXXXXXXX",
        "XXXXXXXXtdddddddddddddddrdddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXXttXtXXXXXttdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddtXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXtdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXdddddXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdtXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXddrdddddddrddtXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddXXXXXXXXXXXX",
        "XXXXXXXXXtXXXXXddddddddddddrXXXXXXXXXXXX",
        "XXXdddddddddtXXddrddddddddddXXXXXXXXXXXX",
        "XXXdddddddddddddddddddddddddXXXXXXXXXXXX",
        "XXXdddddddddXXXdddddddddddddXXXXXXXXXXXX",
        "XXXdddddddddXXXXtttXXXXXXXtXXXXXXXXXXXXX",
        "XXXdddCdddddXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "crystal",
      "chapter": 9,
      "bgm": "labyrinth",
      "spawn": null,
      "dark": true,
      "darkColor": "10,8,20",
      "encounters": {
        "d": "labyrinth"
      },
      "portals": {
        "C": {
          "to": "crystal_forest",
          "x": 44,
          "y": 7,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "dsign_9",
          "x": 8,
          "y": 29,
          "lines": [
            "시간의 미궁에 발을 들였다.",
            "안쪽 깊은 곳에서 강대한 기운이 느껴진다."
          ]
        },
        {
          "type": "chest",
          "id": "d9_chest1",
          "x": 5,
          "y": 27,
          "item": "herb4",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d9_chest2",
          "x": 26,
          "y": 27,
          "item": "mpwater3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d9_chest3",
          "x": 10,
          "y": 8,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "d9_chest4",
          "x": 30,
          "y": 11,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d9_chest5",
          "x": 22,
          "y": 10,
          "gold": 9600
        },
        {
          "type": "chest",
          "id": "d9_bosschest",
          "x": 20,
          "y": 1,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "midboss",
          "id": "midboss_crystal_ent",
          "bossId": "midboss_crystal",
          "sprite": "midboss_crystal",
          "flag": "midCrystalDown",
          "chapter": 9,
          "x": 21,
          "y": 15,
          "lines": [
            "수정 회랑의 빛이 일렁이며 거대한 형체가 깨어난다!",
            "수정 수호자가 단단한 수정 방패를 세웠다!"
          ]
        },
        {
          "type": "boss",
          "id": "boss_archmage_ent",
          "bossId": "boss_archmage",
          "sprite": "boss_archmage",
          "flag": "archmageDown",
          "chapter": 9,
          "x": 20,
          "y": 3,
          "lines": [
            "시간의 미궁 끝, 모래시계가 거꾸로 흐른다.",
            "「공허야말로 모든 것의 끝이니, 너의 별빛도 삼켜지리라.」",
            "공허의 아크메이지가 지팡이를 들어 올렸다!"
          ]
        }
      ]
    },
    "star_sanctum": {
      "name": "별의 끝 성소",
      "rows": [
        "TTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,*****,,!!!!!,^^^^^,,,,T",
        "T,,HHDHH,,HHDHH,HHDHH,,,,T",
        "TT,,,=,,,,,,=,,,,,=,,,,,TT",
        "T,,,=================,,,,T",
        "T,T,,,,,,,,,=,,,,,,,,,,,,T",
        "T,,,,,,,,T,,=,,T,,,,,,,T,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,+++++,,,,,=,,,,%%%%%,,,T",
        "T,HHDHH,,,,,=,,,,HHDHH,,,T",
        "T,,,=================,,,,T",
        "T,,,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,,,,,=,,,,,,,,,,T,T",
        "T,T,,,,,============,,,,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "T,,,,,,,,,,,=,,,,,WWWWW,,T",
        "TT,,,,,,T,,,=,,,T,,,T,,,TT",
        "TTTTTTTTTTT=v=TTTTTTTTTTTT"
      ],
      "theme": "abyss",
      "chapter": 10,
      "safe": true,
      "bgm": "abyss_town",
      "spawn": {
        "x": 12,
        "y": 15,
        "dir": "up"
      },
      "portals": {
        "v": {
          "to": "starlight_abyss",
          "x": 11,
          "y": 39,
          "dir": "up"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "inn_10",
          "role": "inn",
          "sprite": "innkeeper",
          "name": "여관 주인",
          "x": 18,
          "y": 4,
          "cost": 300
        },
        {
          "type": "npc",
          "id": "healer_10",
          "role": "healer",
          "sprite": "healer",
          "name": "성직자",
          "x": 12,
          "y": 4,
          "cost": 200
        },
        {
          "type": "npc",
          "id": "weapon_10",
          "role": "weapon_shop",
          "shop": "weapon_ch10",
          "sprite": "weapon_seller",
          "name": "무기점 주인",
          "x": 4,
          "y": 11
        },
        {
          "type": "npc",
          "id": "item_10",
          "role": "item_shop",
          "shop": "item_ch10",
          "sprite": "tool_seller",
          "name": "도구점 주인",
          "x": 19,
          "y": 11
        },
        {
          "type": "npc",
          "id": "elder_10",
          "role": "plain",
          "sprite": "king",
          "name": "성소의 수호자",
          "x": 5,
          "y": 4,
          "lines": [
            "별의 끝 성소에 닿았구나. 여기가 모든 여정의 끝이자 시작이로다.",
            "심연의 왕좌에 타락한 성기사장, 그리고 별을 삼킨 고대신 아스트라가 기다린다.",
            "성기사장을 물리쳐야 안쪽 왕좌가 열린다. 별빛의 가호가 함께하기를."
          ]
        },
        {
          "type": "sign",
          "id": "sign_10",
          "x": 13,
          "y": 17,
          "lines": [
            "「별의 끝 성소」",
            "남쪽 길로 나가면 별빛 심연 대륙과 심연의 왕좌가 있다."
          ]
        },
        {
          "type": "npc",
          "id": "t10_v1",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 8,
          "y": 6,
          "lines": [
            "심연의 대륙은 별빛이 강물처럼 흐른다네.",
            "성운 망령은 영혼을 빨아들인다네."
          ]
        },
        {
          "type": "npc",
          "id": "t10_v2",
          "role": "plain",
          "sprite": "villager2",
          "name": "주민",
          "x": 15,
          "y": 13,
          "lines": [
            "일식 골렘은 아주 단단하다네.",
            "아스트라는 세 번째 턴마다 별을 삼키는 대재앙을 일으킨다네."
          ]
        },
        {
          "type": "npc",
          "id": "t10_v3",
          "role": "plain",
          "sprite": "villager3",
          "name": "주민",
          "x": 21,
          "y": 13,
          "lines": [
            "아스트라를 쓰러뜨리면 이 세계에 별빛이 돌아올 것이야."
          ]
        },
        {
          "type": "npc",
          "id": "t10_v4",
          "role": "plain",
          "sprite": "villager1",
          "name": "주민",
          "x": 9,
          "y": 16,
          "lines": [
            "여기가 별의 끝이구나..."
          ]
        },
        {
          "type": "npc",
          "id": "t10_well",
          "role": "plain",
          "sprite": "well",
          "name": "샘",
          "x": 15,
          "y": 12,
          "lines": [
            "성소의 샘에서 별빛이 쏟아진다."
          ]
        },
        {
          "type": "chest",
          "id": "t10_chest1",
          "x": 22,
          "y": 5,
          "gold": 6000
        },
        {
          "type": "chest",
          "id": "t10_chest2",
          "x": 3,
          "y": 16,
          "item": "elixir",
          "qty": 3
        }
      ]
    },
    "starlight_abyss": {
      "name": "별빛 심연 대륙",
      "rows": [
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
        "M,T,,,\",,,,,T,\",,,\",,,,,,,,,,,,,WWWW,,,,,,,,,TT,,,,,T,,,,\",,,,\",\"\",M",
        "M,\",,,,\",,,,,,,,,,,,T,,RT,TR,,,,WWWW,,,,\",,,,,,T,,,,\",,,\",,,,,,,,,,M",
        "M,,,,,,T,,T,,,T,,,,\",,,,,,,T,,,\"WWWW,,,,,,,,,,R,,T\",RT,,,,T,,,,\",,,M",
        "M,\",,,,,,,,,,\",,\",,,,,,,,,,,,,,,WWWW\",,T\",,,,\",,R,,,,,,,,,,T,,T,,,,M",
        "M,,,,,,,T,,\",\",,,,T,,,,,,\",,,,,,WWWW,,,,,,,,,,,,,,,,,,,T,,,,T,,,,,,M",
        "M,,\",,T,,,R,,,,,,,,,,,T,,,,\",,T\"WWWW,,,,,,,,,,,R,,,,,,,,,,,,,T,,,,,M",
        "M,,,,,,,,,,\",,,,\",,,T,,,,,,,\",,RWWWW,,,,,,,,,,,,,\",T,,,,,,,,,,,T,,,M",
        "M,,,,,,T,,,,,=,,,,,,,,R,,,,,,,,,WWWW,,,,,,,,,\",,,,,,,,,,,C,,,,,,,,,M",
        "M,,\",,,,,,,,,=,T,,,,\",,,,,,,\",\",WWWW,,,,,,,,,,,,,,\"T,T,,,=,,,T,,,,,M",
        "M,,,,,,,,,,,,=,,,,,,,,,,,,,,,,,,WWWW,,\",,,WWWWWWWT,,,,T,,=,,,,,,,,,M",
        "M,,,,,,,,,T,,=,,,T,,,,,,,TR,,,,,WWWW,,,,,\"WWWWWWW,,,,,,,,=,,,,,,\"R\"M",
        "MT,\"R,,,,T,\",=T\",,,,,,T,,,,,,T,\"WWWW,T,R,,WWWWWWW,T,,,,,,=,,,,,,TT,M",
        "M,,,,,,,,,\",,===================BBBB======================,\",,,,T\",M",
        "M,\",,,,,,\",,T=,,R,T,,,,,,,,=,,,,WWWW,,,,,,,,,,,,,R,\",,,,,,,T,,,,,T,M",
        "M,,T,,,,,,R,,=,,,,,,,,T,,,,=R,,,WWWW,,,,,,,,\",,,,,T,,,T\",,,,,,,\"R,,M",
        "M,,,,,,T,T,,,=,,,,,=============BBBBT,,,,,,,,T,,,,,,,,,,,,,,,,\",,T,M",
        "M,,,,,,,,,,,,=,,T,,=,,TT,,,=\",,,WWWW,\"T,T,,,,,\"T,\",,T,R,WWWWWWW,,,,M",
        "M,T,\",,\",,\",,=T,,,,=,,\",,,,=,,,,WWWW,,,,,,RT,,,,,,,,,\",WWWWWWWWWT,,M",
        "MT,,,,\",,,,,,=,,,\",=T,,,,,,=,,,,WWWW\",R,R,,,,,,,,,,,,,,WWWWWWWWW,,,M",
        "M,,T,,,,\",,,,,,,,,\"=,,,,,T,=,,T,WWWW,,,,,,,,,,,,,T,,,,,WWWWWWWWWT,,M",
        "M,T,,,,,,,TT,,,,,,,=,\",,,,,=,,,,WWWB===================,WWWWWWWT,,,M",
        "M,,,,,,,,,,\",,T,,T,=WWWWWWW=W,,,WWWB,,,,,T,,,,RT=,\",,,=,,\",,,,,T,T,M",
        "M,,\"\",\"T,,T\",,,,,,,=WWWWWWW=WW,,WWWB\"\",,,,,\",,,,=,T,,,=,,,,,T,,,,,RM",
        "M,,,,\",,,,,,,T\",,,,=WWWWWWW=WWT,WWWBT,,T,,,,,,,,=,\",,,=,T,,,,,TT,,,M",
        "M,,,,,\",,,,,,,,,R\",=WWWWWWW=WW,,WWWB,,,,,,,,,,,,=,,,,,=T,TR\"\",,,T,,M",
        "M,T,,,T,,,,,,TR,,,,=WWWWWWW=W,,,WWWBR,,\",,\",,,,,=,,,,,=T,,,T,,,T,,,M",
        "M,\",,\",,,,,,,,,,,,,=,,TT,,,=,,,,WWWB,,,,,,,,T,,T=,,,\",=,,,,,,,,,\"RTM",
        "M,,,,,T,,,,,,\",\",,,=,\",,,T,=,,,,WWWB,,,,,,,,,\",,=,,T,,=\",,,,,,T,,,,M",
        "M,p=============================BBBB=============================n,M",
        "M,,,,,,,,,,=,,\"R,,,R\"T,,,,,,,T,,WWWW,,,,=T,,,,,,=,,,,,=,\",,,,,\",,,,M",
        "M\",,,,,,,,,=,,,,\"T,\",,,,,,,,,,T,WWWW,,,\"=,,,,,,,=T,\",,=,,\",,\",T,,\",M",
        "M,,,,,,,T,,=,,T,,\",,,R,,,,,R,,,,WWWW,,,,=,\",T,,\"=,,,,,=,,T,\",\",,,,,M",
        "M,,,,R,,,,R=,,,WWWWWWWWW,,,T,,,,WWWW\",,,=\",T,,,,=,,TT,=,,,,,,,,,,,,M",
        "M,,,\",,,,,,=,TWWWWWWWWWWW,,,,,T,WWWW,,,,=T,,,,,,=,,\"\",=\",,,,,,R,,,TM",
        "M,,,,,,,,,,=,,WWWWWWWWWWW,,,,TTTWWWW,,,T=\",,,T\",=,\",\",=,,,,,,T,,,,,M",
        "M,,,,,,T,,,=R,WWWWWWWWWWW,,,,R,\"WWWW\",,,===============T,,WWWWW,,,,M",
        "M,,,,,,,T,T=,,,WWWWWWWWW,,,T,,,TWWWW\",T,=,,,T,\",,,T,,,,,WWWWWWWWW,,M",
        "MR,,,,,\",,,=,R,,,,,\"T,,R,,,,,,,,WWWW,T,,=\",TTT,,,,,,\"T,,WWWWWWWWW,,M",
        "M,,,,,,,,,,=,,,,,\",,,,T\",,,T,,,,WWWWT,,,=,,,,,,,,T,,T,,,WWWWWWWWW,\"M",
        "M,,,,,,,T,,v,,,,,,,,T\"T,,,,,,,,,WWWW,,,,===============,,,WWWWW,,,,M",
        "M,R,,,,,,,,,,,T,T,,,\"T,,,,,,,,,,WWWWT,,,,,\",,,,,,,,,R,,,,T,,,,,,,,TM",
        "M,,,TT,,,,,,,,,,,,,,,\",,,,,,,,,,WWWW,,,,,,\",,,,\",,,T,,,,,R,,\",,,,,TM",
        "M,,,\",,,,T,,,,,,,,,,,\"T,,,,,,\",,WWWW,T,,,,,,,T,,,,,,,T,,\",,,,,T,,,TM",
        "M\",,,,,,,,,,,,,,,,,,T,,\"T,,,,,,,WWWW,,,,,,,,,,,,,,,,,R,,,,,,,,,,,,,M",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      "theme": "abyss",
      "chapter": 10,
      "bgm": "abyss_field",
      "spawn": null,
      "encounters": {
        ",": "abyss",
        "\"": "abyss"
      },
      "portals": {
        "v": {
          "to": "star_sanctum",
          "x": 12,
          "y": 15,
          "dir": "up"
        },
        "C": {
          "to": "abyss_throne",
          "x": 8,
          "y": 40,
          "dir": "up"
        },
        "p": {
          "to": "ruin_town",
          "x": 12,
          "y": 15,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "npc",
          "id": "fs_trav_10",
          "role": "plain",
          "sprite": "villager2",
          "name": "여행자",
          "x": 11,
          "y": 28,
          "lines": [
            "이정표를 따라가게. 왼쪽 끝은 고대 유적마을, 오른쪽 위가 심연의 왕좌다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign1_10",
          "x": 12,
          "y": 28,
          "lines": [
            "「별빛 심연 대륙」",
            "왼쪽 끝은 고대 유적마을, 오른쪽 위가 심연의 왕좌다.",
            "검은 강은 두 개의 빛다리로 건널 수 있다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign2_10",
          "x": 63,
          "y": 28,
          "lines": [
            "끝의 관문",
            "여기서부터는 돌아올 길이 없다. 별을 삼킨 고대신이 기다린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign3_10",
          "x": 56,
          "y": 8,
          "lines": [
            "「심연의 왕좌」",
            "타락한 성기사장을 물리치면 안쪽 왕좌가 열린다."
          ]
        },
        {
          "type": "sign",
          "id": "fsign4_10",
          "x": 39,
          "y": 28,
          "lines": [
            "「성운 강변」",
            "빛다리를 건너 오른쪽 위의 왕좌로 향하자."
          ]
        },
        {
          "type": "chest",
          "id": "f10_chest1",
          "x": 13,
          "y": 7,
          "gear": "weapon:abyss_sword"
        },
        {
          "type": "chest",
          "id": "f10_chest2",
          "x": 13,
          "y": 20,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f10_chest3",
          "x": 40,
          "y": 41,
          "gold": 4600
        },
        {
          "type": "chest",
          "id": "f10_chest4",
          "x": 54,
          "y": 20,
          "gear": "armor:void_plate"
        },
        {
          "type": "chest",
          "id": "f10_chest5",
          "x": 55,
          "y": 21,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "f10_chest6",
          "x": 54,
          "y": 37,
          "gold": 8000
        },
        {
          "type": "chest",
          "id": "f10_chest7",
          "x": 48,
          "y": 37,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "f10_chest8",
          "x": 48,
          "y": 20,
          "item": "elixir",
          "qty": 3
        }
      ]
    },
    "abyss_throne": {
      "name": "심연의 왕좌",
      "rows": [
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXtXdXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXtdddddddddXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdddddddddXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXdddddddddXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXtXXXdtXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddddddddXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddrdddddddddddrdddXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXdddddddddddddddddddXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXtXtXttXXXdXXXXtXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXtXXXXXXXXtXXXXXdtXXXXXXXXXXtXXtXXtXXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXtdddddddddddddddddddddddddddddrdddddXXXXXXXX",
        "XXXXXXXXXddrddddddddddddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddddddddddrdddXXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddddddddddddddtXXXXXXX",
        "XXXXXXXXXdddddddddddddddddddddddddddddddddddXXXXXXXX",
        "XXXXXXXXXXXXXXXXttXXtXXtdtXXXXXtXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXdXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXdddddddtXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXtXdXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXdtXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXtXXXdXXXttXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddddddrdddtXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXdddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXtXXXXXXXXdddddddddddrdddXXXXXXXXXXXXXXXXXXXX",
        "XXXdddddddddddXXXdddddddddddddrdXXXXXXXXXXXXXXXXXXXX",
        "XXXdddddddddddddddddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXddrddddddddXXXdddddddddddddddXXXXXXXXXXXXXXXXXXXX",
        "XXXdddddddddddXXtdddddddddddddddtXXXXXXXXXXXXXXXXXXX",
        "XXXdddddCdddddXXXXXXXtXtXttXXtttXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXtXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
      ],
      "theme": "abyss",
      "chapter": 10,
      "bgm": "throne",
      "spawn": null,
      "dark": true,
      "darkColor": "10,8,20",
      "encounters": {
        "d": "throne"
      },
      "portals": {
        "C": {
          "to": "starlight_abyss",
          "x": 57,
          "y": 9,
          "dir": "down"
        }
      },
      "entities": [
        {
          "type": "sign",
          "id": "dsign_10",
          "x": 11,
          "y": 40,
          "lines": [
            "심연의 왕좌에 발을 들였다.",
            "안쪽 깊은 곳에서 강대한 기운이 느껴진다."
          ]
        },
        {
          "type": "chest",
          "id": "d10_chest1",
          "x": 5,
          "y": 38,
          "item": "herb4",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d10_chest2",
          "x": 29,
          "y": 38,
          "item": "mpwater3",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d10_chest3",
          "x": 10,
          "y": 13,
          "item": "stone",
          "qty": 1
        },
        {
          "type": "chest",
          "id": "d10_chest4",
          "x": 42,
          "y": 17,
          "item": "elixir",
          "qty": 2
        },
        {
          "type": "chest",
          "id": "d10_chest5",
          "x": 26,
          "y": 14,
          "gold": 10500
        },
        {
          "type": "chest",
          "id": "d10_bosschest",
          "x": 24,
          "y": 2,
          "item": "stone",
          "qty": 2
        },
        {
          "type": "midboss",
          "id": "midboss_paladin_ent",
          "bossId": "midboss_paladin",
          "sprite": "midboss_paladin",
          "flag": "midPaladinDown",
          "chapter": 10,
          "x": 24,
          "y": 20,
          "lines": [
            "심연의 성문 앞, 타락한 성기사장이 성검을 꽂고 일어선다!",
            "「여기까지 온 것을 후회하게 해 주마.」",
            "타락한 성기사장이 심연의 성방패를 세웠다!"
          ]
        },
        {
          "type": "boss",
          "id": "boss_astra_ent",
          "bossId": "boss_astra",
          "sprite": "boss_astra",
          "flag": "astraDown",
          "chapter": 10,
          "x": 24,
          "y": 6,
          "lines": [
            "심연의 왕좌 위, 별빛이 검게 뒤틀린다.",
            "「별을 삼킨 자, 아스트라가 이 세계의 끝을 선고하노라.」",
            "별을 삼킨 고대신 아스트라가 모습을 드러냈다!"
          ],
          "final": true
        }
      ]
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = MAPS;
  else root.DQRPG_MAPS = MAPS;
})(typeof window !== 'undefined' ? window : globalThis);
