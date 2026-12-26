#!/usr/bin/env python3
"""
Render internal noindex/nofollow Photo DB review page at:
  d:/kpoplivesbolg/public/reports/photo-db.html
from d:/kpoplivesbolg/data/idol-photo-db.json
Supports: Group dropdown filter, 3-candidate photo cycling, zoom lightbox,
localStorage persistence, and 1-tap clipboard export.
"""
import json
import os

DB_PATH = r"d:\kpoplivesbolg\data\idol-photo-db.json"
GROUPS_DIR = r"d:\kpoplivesbolg\public\images\groups"
VENUES_DB_PATH = r"d:\kpoplivesbolg\data\venue-photo-db.json"
VENUES_DIR = r"d:\kpoplivesbolg\public\images\venues"
OUT_PATH = r"d:\kpoplivesbolg\public\reports\photo-db.html"

GROUP_META = {
    "idle-group-2026-a-ccby.jpg": ("i-dle (아이들)", "A컷 · 5인 완전체 볼콕 (We Made)", 2026, "https://youtu.be/mPM7j7vsxZQ", "We Made Showcase (CC BY)"),
    "idle-group-2026-b-ccby.jpg": ("i-dle (아이들)", "B컷 · 5인 완전체 손인사 (We Made)", 2026, "https://youtu.be/mPM7j7vsxZQ", "We Made Showcase (CC BY)"),
    "idle-group-2025-lyw-a-ccby.jpg": ("i-dle (아이들)", "C컷 · 5인 갈라 상반신 (Love Your W)", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 · Love Your W (CC BY)"),
    "idle-group-2025-lyw-b-ccby.jpg": ("i-dle (아이들)", "D컷 · 5인 갈라 전신 (Love Your W)", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 · Love Your W (CC BY)"),
    "qwer-group-2024-a-ccby.jpg": ("QWER", "A컷 · 4인 Q-W-E-R 손포즈", 2024, "https://youtu.be/DnBilfYpDtA", "QWER Photo Time (CC BY)"),
    "qwer-group-2024-b-ccby.jpg": ("QWER", "B컷 · 4인 완전체", 2024, "https://youtu.be/DnBilfYpDtA", "QWER Photo Time (CC BY)"),
    "qwer-group-2026-ceremony-a-ccby.jpg": ("QWER", "C컷 · 4인 스탠딩 풀샷 (2026 CEREMONY 쇼케이스)", 2026, "https://youtu.be/iW6h8Y1h7yg", "K-POPIT 케이팝잇 · CEREMONY Showcase (CC BY)"),
    "qwer-group-2026-ceremony-b-ccby.jpg": ("QWER", "D컷 · 4인 상반신 클로즈업 (2026 CEREMONY 쇼케이스)", 2026, "https://youtu.be/iW6h8Y1h7yg", "K-POPIT 케이팝잇 · CEREMONY Showcase (CC BY)"),
    "qwer-group-2026-ceremony-c-ccby.jpg": ("QWER", "E컷 · 4인 의자 토크 정면 A (2026 CEREMONY 쇼케이스)", 2026, "https://youtu.be/iW6h8Y1h7yg", "K-POPIT 케이팝잇 · CEREMONY Showcase (CC BY)"),
    "qwer-group-2026-ceremony-d-ccby.jpg": ("QWER", "F컷 · 4인 의자 토크 미소 B (2026 CEREMONY 쇼케이스)", 2026, "https://youtu.be/iW6h8Y1h7yg", "K-POPIT 케이팝잇 · CEREMONY Showcase (CC BY)"),
    "qwer-group-2026-ceremony-e-ccby.jpg": ("QWER", "G컷 · 4인 의자 토크 풀샷 C (2026 CEREMONY 쇼케이스)", 2026, "https://youtu.be/iW6h8Y1h7yg", "K-POPIT 케이팝잇 · CEREMONY Showcase (CC BY)"),
    "aespa-group-2025-ccby.jpg": ("aespa", "4인 완전체 · Love Your W", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 (CC BY)"),
    "illit-group-2025-ccby.jpg": ("ILLIT", "A컷 · 5인 완전체 (Love Your W)", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 · Love Your W (CC BY)"),
    "illit-group-2025-b-ccby.jpg": ("ILLIT", "B컷 · 5인 완전체 정면 (Love Your W)", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 · Love Your W (CC BY)"),
    "kiiikiii-group-2025-ccby.jpg": ("KiiiKiii", "5인 완전체 · Love Your W", 2025, "https://youtu.be/3HedjIxQiJQ", "K-POPIT 케이팝잇 (CC BY)"),
    "babymonster-group-2026-a-ccby.jpg": ("BABYMONSTER", "A컷 · 6인 화이트 전신", 2026, "https://youtu.be/Hfv9X8yZkoY", "K-POPIT 케이팝잇 · BANILA CO (CC BY)"),
    "babymonster-group-2026-b-ccby.jpg": ("BABYMONSTER", "B컷 · 6인 바닐라코 쿠션", 2026, "https://youtu.be/Hfv9X8yZkoY", "K-POPIT 케이팝잇 · BANILA CO (CC BY)"),
    "bts-group-2026-bogota-a-ccby.jpg": ("BTS", "A컷 · 7인 완전체 화이트 무대 (Bogota)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-b-ccby.jpg": ("BTS", "B컷 · 보고타 스타디움 피날레 불꽃", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-c-ccby.jpg": ("BTS", "C컷 · 7인 네온 웨이브 스타디움 (1:33)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-d-ccby.jpg": ("BTS", "D컷 · 록스타 무대 클라이맥스 (1:50)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-e-ccby.jpg": ("BTS", "E컷 · 7인 원형 무대 풀라인업 (1:57)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-f-ccby.jpg": ("BTS", "F컷 · 스타디움 왕관 불꽃놀이 (2:15)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-g-ccby.jpg": ("BTS", "G컷 · 아미밤 객석 × 전광판 불꽃 (2:25)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-h-ccby.jpg": ("BTS", "H컷 · 앵콜 역광 스테이지 풀샷 (3:14)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2026-bogota-i-ccby.jpg": ("BTS", "I컷 · 네온 런웨이 행진 (3:23)", 2026, "https://youtu.be/OblYZw-H4jE", "K-POPIT 케이팝잇 · World Tour Bogota (CC BY)"),
    "bts-group-2017-gda-a-ccby.jpg": ("BTS", "J컷 · 7인 턱시도 브이 포즈 (2017 골든디스크)", 2017, "https://youtu.be/-CZvM2ggUs4", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "bts-group-2017-gda-b-ccby.jpg": ("BTS", "K컷 · 7인 턱시도 레드카펫 풀샷 (2017 골든디스크)", 2017, "https://youtu.be/-CZvM2ggUs4", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "bts-group-2022-busan-a-ccby.jpg": ("BTS", "L컷 · 7인 스포트라이트 오프닝 무대 (2022 부산 옛투컴)", 2022, "https://youtu.be/MIubpQvlIuA", "K-POPIT 케이팝잇 · Yet To Come in BUSAN (CC BY)"),
    "bts-group-2022-busan-b-ccby.jpg": ("BTS", "M컷 · 7인 레드 레이저 칼군무 (2022 부산 옛투컴)", 2022, "https://youtu.be/MIubpQvlIuA", "K-POPIT 케이팝잇 · Yet To Come in BUSAN (CC BY)"),
    "bts-group-2022-busan-c-ccby.jpg": ("BTS", "N컷 · Yet To Come in BUSAN 7인 완전체 메인 무대", 2022, "https://youtu.be/MIubpQvlIuA", "K-POPIT 케이팝잇 · Yet To Come in BUSAN (CC BY)"),
    "bts-group-2022-busan-d-ccby.jpg": ("BTS", "O컷 · 보라 후드 7인 손잡고 만세 엔딩 피날레 (2022 부산)", 2022, "https://youtu.be/MIubpQvlIuA", "K-POPIT 케이팝잇 · Yet To Come in BUSAN (CC BY)"),
    "blackpink-group-2017-gda-a-ccby.jpg": ("BLACKPINK", "A컷 · 4인 완전체 레드카펫 전신 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "blackpink-group-2017-gda-b-ccby.jpg": ("BLACKPINK", "B컷 · 4인 완전체 정면 포즈 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "blackpink-group-2017-gda-c-ccby.jpg": ("BLACKPINK", "C컷 · 4인 상반신 클로즈업 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "gfriend-group-2017-gda-a-ccby.jpg": ("GFRIEND (여자친구)", "A컷 · 6인 화이트 드레스 하트 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "gfriend-group-2017-gda-b-ccby.jpg": ("GFRIEND (여자친구)", "B컷 · 6인 스마일 하트 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "gfriend-group-2017-gda-c-ccby.jpg": ("GFRIEND (여자친구)", "C컷 · 6인 완전체 레드카펫 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "twice-group-2017-gda-a-ccby.jpg": ("TWICE", "A컷 · 9인 블랙 드레스 정면 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "twice-group-2017-gda-b-ccby.jpg": ("TWICE", "B컷 · 9인 완전체 손인사 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "twice-group-2017-gda-c-ccby.jpg": ("TWICE", "C컷 · 9인 스마일 포즈 (2017 골든디스크)", 2017, "https://youtu.be/zwZ1L0dbEaM", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "exo-group-2017-gda-a-ccby.jpg": ("EXO (엑소)", "A컷 · 8인 벨벳 수트 엄지척 클로즈업 (2017 골든디스크)", 2017, "https://youtu.be/gzw3IOgiQbQ", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "exo-group-2017-gda-b-ccby.jpg": ("EXO (엑소)", "B컷 · 8인 레드카펫 전신 라인업 (2017 골든디스크)", 2017, "https://youtu.be/gzw3IOgiQbQ", "K-POPIT 케이팝잇 · 2017 Golden Disc (CC BY)"),
    "svt-group-2022-tta-a-ccby.jpg": ("SEVENTEEN (세븐틴)", "A컷 · 13인 완전체 블랙&화이트 수트 (2022 TTA)", 2022, "https://youtu.be/5jCMVOkk8gM", "K-POPIT 케이팝잇 · TTA (CC BY)"),
    "svt-group-2022-tta-b-ccby.jpg": ("SEVENTEEN (세븐틴)", "B컷 · 13인 완전체 화이팅 포즈 (2022 TTA)", 2022, "https://youtu.be/5jCMVOkk8gM", "K-POPIT 케이팝잇 · TTA (CC BY)"),
    "enhypen-group-2022-tta-a-ccby.jpg": ("ENHYPEN (엔하이픈)", "A컷 · 7인 완전체 트로피 정면 (2022 TTA)", 2022, "https://youtu.be/Qh21jeeJO68", "K-POPIT 케이팝잇 · TTA (CC BY)"),
    "enhypen-group-2022-tta-b-ccby.jpg": ("ENHYPEN (엔하이픈)", "B컷 · 7인 완전체 스마일 포즈 (2022 TTA)", 2022, "https://youtu.be/Qh21jeeJO68", "K-POPIT 케이팝잇 · TTA (CC BY)"),
    "enhypen-group-2022-tta-c-ccby.jpg": ("ENHYPEN (엔하이픈)", "C컷 · 7인 완전체 손인사 (2022 TTA)", 2022, "https://youtu.be/Qh21jeeJO68", "K-POPIT 케이팝잇 · TTA (CC BY)"),
    "ateez-group-2022-mv-a-ccby.jpg": ("ATEEZ (에이티즈)", "A컷 · 8인 완전체 정면 라인업 (MOVEMENT 쇼케이스)", 2022, "https://youtu.be/s4Qvp2xPfWE", "K-POPIT 케이팝잇 · MOVEMENT Showcase (CC BY)"),
    "ateez-group-2022-mv-b-ccby.jpg": ("ATEEZ (에이티즈)", "B컷 · 8인 완전체 하트 포즈 (MOVEMENT 쇼케이스)", 2022, "https://youtu.be/s4Qvp2xPfWE", "K-POPIT 케이팝잇 · MOVEMENT Showcase (CC BY)"),
    "ateez-group-2022-mv-c-ccby.jpg": ("ATEEZ (에이티즈)", "C컷 · 8인 완전체 파이팅 포즈 (MOVEMENT 쇼케이스)", 2022, "https://youtu.be/s4Qvp2xPfWE", "K-POPIT 케이팝잇 · MOVEMENT Showcase (CC BY)"),
    "newjeans-group-2022-mb-a-ccby.jpg": ("NewJeans (뉴진스)", "A컷 · 5인 완전체 첫 뮤뱅 출근길 클로즈업", 2022, "https://youtu.be/MypMtKbT0TA", "K-POPIT 케이팝잇 · Music Bank (CC BY)"),
    "newjeans-group-2022-mb-b-ccby.jpg": ("NewJeans (뉴진스)", "B컷 · 5인 완전체 손인사 (첫 뮤뱅 출근길)", 2022, "https://youtu.be/MypMtKbT0TA", "K-POPIT 케이팝잇 · Music Bank (CC BY)"),
    "newjeans-group-2022-mb-c-ccby.jpg": ("NewJeans (뉴진스)", "C컷 · 5인 완전체 전신 풀샷 (첫 뮤뱅 출근길)", 2022, "https://youtu.be/MypMtKbT0TA", "K-POPIT 케이팝잇 · Music Bank (CC BY)"),
    "rescene-group-2026-kcon-a-ccby.jpg": ("RESCENE (리센느)", "A컷 · 5인 완전체 라벤더 손인사 (KCON JAPAN 2026)", 2026, "https://youtu.be/3sEqvUk-zuA", "K-POPIT 케이팝잇 · KCON JAPAN 2026 (CC BY)"),
    "rescene-group-2026-kcon-b-ccby.jpg": ("RESCENE (리센느)", "B컷 · 5인 완전체 볼하트&미소 (KCON JAPAN 2026)", 2026, "https://youtu.be/3sEqvUk-zuA", "K-POPIT 케이팝잇 · KCON JAPAN 2026 (CC BY)"),
    "rescene-group-2026-kcon-c-ccby.jpg": ("RESCENE (리센느)", "C컷 · 리브·메이·제나 3인 하트 (KCON JAPAN 2026)", 2026, "https://youtu.be/3sEqvUk-zuA", "K-POPIT 케이팝잇 · KCON JAPAN 2026 (CC BY)"),
    "rescene-group-2026-kcon-d-ccby.jpg": ("RESCENE (리센느)", "D컷 · 제나·원이·미나미 3인 환한 미소 (KCON JAPAN 2026)", 2026, "https://youtu.be/3sEqvUk-zuA", "K-POPIT 케이팝잇 · KCON JAPAN 2026 (CC BY)"),
    "rescene-group-2026-kcon-e-ccby.jpg": ("RESCENE (리센느)", "E컷 · 제나·원이·미나미 3인 우아한 미소 (KCON JAPAN 2026)", 2026, "https://youtu.be/3sEqvUk-zuA", "K-POPIT 케이팝잇 · KCON JAPAN 2026 (CC BY)"),
    "nctdream-group-2022-dreamconcert-a-ccby.jpg": ("NCT DREAM (엔시티 드림)", "A컷 · 7인 완전체 브이&엄지척 포즈 (2022 드림콘서트)", 2022, "https://youtu.be/Har-1YcNtf8", "K-POPIT 케이팝잇 · 28th Dream Concert (CC BY)"),
    "nctdream-group-2022-dreamconcert-b-ccby.jpg": ("NCT DREAM (엔시티 드림)", "B컷 · 7인 완전체 엄지척&손인사 (2022 드림콘서트)", 2022, "https://youtu.be/Har-1YcNtf8", "K-POPIT 케이팝잇 · 28th Dream Concert (CC BY)"),
    "nctdream-group-2022-dreamconcert-c-ccby.jpg": ("NCT DREAM (엔시티 드림)", "C컷 · 7인 완전체 미소 포토타임 (2022 드림콘서트)", 2022, "https://youtu.be/Har-1YcNtf8", "K-POPIT 케이팝잇 · 28th Dream Concert (CC BY)"),
    "skz-group-2026-gda-a-ccby.jpg": ("Stray Kids (스트레이 키즈)", "A컷 · 8인 완전체 블랙수트 라인업 (24초 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-b-ccby.jpg": ("Stray Kids (스트레이 키즈)", "B컷 · 아이엔·필릭스·방찬 3인 클로즈업 (30초 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-c-ccby.jpg": ("Stray Kids (스트레이 키즈)", "C컷 · 방찬·현진·승민·창빈 4인 (43초 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-d-ccby.jpg": ("Stray Kids (스트레이 키즈)", "D컷 · 필릭스·방찬·현진 3인 (44초 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-e-ccby.jpg": ("Stray Kids (스트레이 키즈)", "E컷 · 방찬·현진·승민·창빈 4인 정면아이컨택 (55초 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-f-ccby.jpg": ("Stray Kids (스트레이 키즈)", "F컷 · 아이엔·필릭스·방찬 3인 손인사 (1:08 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-g-ccby.jpg": ("Stray Kids (스트레이 키즈)", "G컷 · 필릭스·방찬·현진·승민 손인사&엄지척 (1:11 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-h-ccby.jpg": ("Stray Kids (스트레이 키즈)", "H컷 · 8인 완전체 정면 단체샷 (1:29 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-i-ccby.jpg": ("Stray Kids (스트레이 키즈)", "I컷 · 방찬·현진·승민 3인 스마일 (1:38 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "skz-group-2026-gda-j-ccby.jpg": ("Stray Kids (스트레이 키즈)", "J컷 · 필릭스·방찬·현진·승민·창빈 5인 화보컷 (1:58 · 제40회 골든디스크)", 2026, "https://youtu.be/xjhNTue8-1k", "K-POPIT 케이팝잇 · 40th Golden Disc (CC BY)"),
    "twice-group-2025-lollapalooza-ccby.jpg": ("TWICE", "롤라팔루자 시카고 2025 · 9인 완전체 무대 (Lollapalooza)", 2025, "https://commons.wikimedia.org/wiki/File:20250801_LOLLAPALOOZA_TWICE_0533.jpg", "Jihyeonno (CC BY-SA 4.0)"),
    "twice-group-2026-amsterdam-ccby.jpg": ("TWICE", "암스테르담 THIS IS FOR 월드투어 2026 · 9인 완전체", 2026, "https://commons.wikimedia.org/wiki/File:20260531_TWICE_Amsterdam_concert_03.jpg", "Robbie Klinkenberg (CC BY 4.0)"),
    "blackpink-group-2025-milan-ccby.jpg": ("BLACKPINK", "밀라노 DEADLINE 월드투어 2025 · 4인 완전체", 2025, "https://commons.wikimedia.org/wiki/File:Blackpink_World_Tour_Milan.jpg", "Yeagvr (CC BY-SA 4.0)"),
    "svt-group-2024-glasto-ccby.jpg": ("SEVENTEEN (세븐틴)", "글래스톤베리 페스티벌 2024 · 에스쿱스·호시·정한·준·민규 무대", 2024, "https://commons.wikimedia.org/wiki/File:Glasto24_28_300624_(37_of_545)_(53836759507).jpg", "Raph_PH (CC BY 2.0)"),
    "svt-group-2025-righthere-ccby.jpg": ("SEVENTEEN (세븐틴)", "RIGHT HERE 월드투어 2025 · 커튼콜 단체 라인업", 2025, "https://commons.wikimedia.org/wiki/File:Right_Here_tour_Seventeen.jpg", "Seventeen Official (CC BY 3.0)"),
    "enhypen-group-2026-departure-ccby.jpg": ("ENHYPEN (엔하이픈)", "2026 해외 출국길 · 완전체 라인업", 2026, "https://commons.wikimedia.org/wiki/File:Enhypen,_June_2026.jpg", "K-POPIT (CC BY 4.0)"),
    "enhypen-group-2024-w-ccby.jpg": ("ENHYPEN (엔하이픈)", "Love Your W 2024 · 7인 완전체 포토콜", 2024, "https://commons.wikimedia.org/wiki/File:241014_Enhypen.jpg", "Ten Asia (CC BY 3.0)"),
    "ateez-group-2024-nyc-ccby.jpg": ("ATEEZ (에이티즈)", "뉴욕 시티필드 2024 · 8인 완전체 스타디움 무대", 2024, "https://commons.wikimedia.org/wiki/File:ATEEZ_in_August_2024.jpg", "pinkllamanade (CC BY-SA 2.0)"),
    "ateez-group-2026-festival-ccby.jpg": ("ATEEZ (에이티즈)", "아시아 탑 아티스트 페스티벌 2026 · 8인 완전체", 2026, "https://commons.wikimedia.org/wiki/File:Ateez_in_September_2026.png", "K-POPIT 케이팝잇 (CC BY 4.0)"),
    "lesserafim-group-2025-seattle-ccby.jpg": ("LE SSERAFIM (르세라핌)", "시애틀 EASY CRAZY HOT 투어 2025 · 카즈하·사쿠라·김채원", 2025, "https://commons.wikimedia.org/wiki/File:Easy_Crazy_Hot_Tour_in_Seattle_-_le_sserafim_(54795963367).jpg", "David Lee (CC BY 4.0)"),
    "lesserafim-group-2026-tacoma-ccby.jpg": ("LE SSERAFIM (르세라핌)", "타코마 2026 투어 · 김채원·허윤진·카즈하 3인 무대", 2026, "https://commons.wikimedia.org/wiki/File:20092026_Le_Sserafim_in_Tacoma_02.jpg", "David Lee (CC BY 4.0)"),
    "riize-group-2024-mma-ccby.jpg": ("RIIZE (라이즈)", "2024 멜론뮤직어워드 레드카펫 · 6인 완전체", 2024, "https://commons.wikimedia.org/wiki/File:Riize_at_the_2024_Melon_Music_Awards-2.png", "TenAsia (CC BY 3.0)"),
    "kiiikiii-group-2026-airport-ccby.jpg": ("KiiiKiii", "2026년 8월 해외 출국 · 5인 완전체 공항샷", 2026, "https://commons.wikimedia.org/wiki/File:KiiiKiii_in_August_2026.png", "K-POPIT 케이팝잇 (CC BY 4.0)"),
    "enhypen-group-2026-gda-ccby.jpg": ("ENHYPEN (엔하이픈)", "2026 골든디스크 어워즈 레드카펫 · 7인 완전체 턱시도", 2026, "https://commons.wikimedia.org/wiki/File:Enhypen_at_Golden_disc_awards.png", "K-POPIT (@_TV10) (CC BY 3.0)"),
    "uspeer-group-2026-bitedistrict-a-ccby.jpg": ("USPEER (유스피어)", "A컷 · 6인 완전체 라인업 (2026 BITE DISTRICT 쇼케이스)", 2026, "https://youtu.be/mtZSS4mgV5A", "K-POPIT 케이팝잇 · BITE DISTRICT Showcase (CC BY 3.0)"),
    "uspeer-group-2026-bitedistrict-b-ccby.jpg": ("USPEER (유스피어)", "B컷 · 6인 완전체 포토월 (2026 BITE DISTRICT 쇼케이스)", 2026, "https://youtu.be/mtZSS4mgV5A", "K-POPIT 케이팝잇 · BITE DISTRICT Showcase (CC BY 3.0)"),
}

HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>KPOP LIVES — 내부 사진 DB 검수 (100+)</title>
  <style>
    :root {
      --bg: #0f0c18;
      --card: #1a1528;
      --card-border: #2d2442;
      --gold: #f5d08a;
      --rose: #f49ac2;
      --text: #f3f0f8;
      --muted: #a69bb8;
      --ok: #10b981;
      --no: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Malgun Gothic", sans-serif;
      background: var(--bg);
      color: var(--text);
      padding-bottom: 90px;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(15, 12, 24, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--card-border);
      padding: 10px 12px;
    }
    .top-row {
      max-width: 1280px;
      margin: 0 auto 8px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    h1 { font-size: 15px; color: var(--gold); }
    .badge-internal {
      font-size: 10px;
      background: #2b2140;
      color: var(--rose);
      padding: 2px 7px;
      border-radius: 999px;
      margin-left: 5px;
    }
    .stats { display: flex; gap: 10px; font-size: 12px; color: var(--muted); }
    .stats b { color: var(--text); }
    .controls {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .pill {
      border: 1px solid var(--card-border);
      background: #171224;
      color: var(--muted);
      padding: 6px 10px;
      border-radius: 999px;
      font-size: 12px;
      cursor: pointer;
    }
    .pill.active {
      background: var(--gold);
      color: #161022;
      border-color: var(--gold);
      font-weight: 700;
    }
    .group-select, .search-box {
      background: #171224;
      border: 1px solid var(--card-border);
      color: var(--text);
      padding: 6px 9px;
      border-radius: 8px;
      font-size: 12px;
    }
    .search-box { flex: 1; min-width: 120px; max-width: 200px; }
    .btn-copy {
      background: linear-gradient(135deg, #f5d08a, #e2a856);
      color: #161022;
      border: none;
      padding: 7px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      margin-left: auto;
    }
    main {
      max-width: 1280px;
      margin: 12px auto 0;
      padding: 0 12px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 12px;
    }
    main.groups-mode {
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 14px;
    }
    @media (max-width: 560px) {
      main {
        grid-template-columns: repeat(2, 1fr);
        gap: 9px;
        padding: 0 8px;
      }
      main.groups-mode {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }
    .card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 13px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: border-color 0.15s, opacity 0.15s;
    }
    .card.is-keep { border-color: var(--ok); box-shadow: 0 0 0 1px rgba(16,185,129,0.45); }
    .card.is-drop { border-color: var(--no); opacity: 0.48; }
    .photo-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 3 / 4;
      background: #120d1d;
      overflow: hidden;
      cursor: zoom-in;
    }
    .photo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 18%;
      display: block;
    }
    .photo-wrap.group-ratio {
      aspect-ratio: 16 / 9;
    }
    .photo-wrap.group-ratio img {
      object-position: 50% 50%;
    }
    .pill.groups-pill {
      border-color: rgba(244, 154, 194, 0.5);
      color: var(--rose);
    }
    .pill.groups-pill.active {
      background: var(--rose);
      color: #161022;
      border-color: var(--rose);
    }
    .pill.venues-pill {
      border-color: rgba(125, 211, 252, 0.5);
      color: #7dd3fc;
    }
    .pill.venues-pill.active {
      background: #7dd3fc;
      color: #0b1824;
      border-color: #7dd3fc;
    }
    .venue-subbar {
      max-width: 1280px;
      margin: 7px auto 0;
      display: none;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
      padding-top: 6px;
      border-top: 1px dashed rgba(255,255,255,0.08);
    }
    .venue-subbar.open { display: flex; }
    .sub-pill {
      border: 1px solid var(--card-border);
      background: #141020;
      color: var(--muted);
      padding: 4px 9px;
      border-radius: 999px;
      font-size: 11px;
      cursor: pointer;
    }
    .sub-pill.active {
      background: rgba(125, 211, 252, 0.2);
      border-color: #7dd3fc;
      color: #e0f2fe;
      font-weight: 700;
    }
    .venue-note {
      font-size: 11px;
      color: #93c5fd;
    }
    .btn-path {
      margin-top: 3px;
      padding: 4px 7px;
      border-radius: 6px;
      border: 1px solid rgba(125, 211, 252, 0.35);
      background: rgba(125, 211, 252, 0.08);
      color: #bae6fd;
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
      width: fit-content;
    }
    .no-photo {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--muted);
      font-size: 12px;
      text-align: center;
      padding: 14px;
    }
    .tag-year {
      position: absolute;
      top: 7px;
      left: 7px;
      font-size: 10px;
      font-weight: 700;
      padding: 3px 6px;
      border-radius: 6px;
      background: rgba(15, 12, 24, 0.84);
      color: var(--gold);
      border: 1px solid rgba(245, 208, 138, 0.35);
    }
    .tag-year.recent { color: #6ee7b7; border-color: rgba(110,231,183,0.45); }
    .tag-year.old { color: #fca5a5; border-color: rgba(252,165,165,0.45); }
    .btn-swap {
      position: absolute;
      top: 7px;
      right: 7px;
      font-size: 10px;
      font-weight: 800;
      padding: 4px 7px;
      border-radius: 6px;
      border: 1px solid rgba(245,208,138,0.5);
      background: rgba(15, 12, 24, 0.88);
      color: var(--gold);
      cursor: pointer;
    }
    .dday-badge {
      position: absolute;
      bottom: 7px;
      left: 7px;
      font-size: 10px;
      font-weight: 800;
      padding: 3px 6px;
      border-radius: 6px;
      background: rgba(219, 39, 119, 0.92);
      color: #fff;
    }
    .info {
      padding: 9px 10px 6px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .name-row { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; flex-wrap: wrap; }
    .name-ko { font-size: 14px; font-weight: 800; color: #fff; }
    .name-en { font-size: 11px; color: var(--muted); }
    .group-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      color: var(--gold);
      background: rgba(245, 208, 138, 0.12);
      padding: 2px 6px;
      border-radius: 5px;
      width: fit-content;
      margin-bottom: 2px;
    }
    .group-badge.solo { color: var(--rose); background: rgba(244, 154, 194, 0.14); }
    .meta-table { font-size: 11px; color: var(--muted); line-height: 1.45; }
    .meta-table b { color: #e2dce8; font-weight: 600; }
    .credit {
      font-size: 10px;
      color: #827796;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 2px;
    }
    .credit a { color: #9c8fb4; text-decoration: none; }
    .actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 7px 9px 9px;
    }
    .act-btn {
      padding: 7px 4px;
      border-radius: 8px;
      border: 1px solid var(--card-border);
      background: #141020;
      color: var(--muted);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .act-btn.keep.active { background: var(--ok); border-color: var(--ok); color: #062118; }
    .act-btn.drop.active { background: var(--no); border-color: var(--no); color: #fff; }
    .modal {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 99;
      background: rgba(0, 0, 0, 0.9);
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal.open { display: flex; }
    .modal img { max-width: 95vw; max-height: 85vh; border-radius: 10px; }
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--gold);
      color: #161022;
      font-weight: 800;
      font-size: 13px;
      padding: 10px 18px;
      border-radius: 999px;
      display: none;
      z-index: 100;
      box-shadow: 0 6px 24px rgba(0,0,0,0.5);
    }
  </style>
</head>
<body>
  <header>
    <div class="top-row">
      <h1>KPOP LIVES 사진 DB <span class="badge-internal">내부용 · 100+ 확장판</span></h1>
      <div class="stats" id="stats"></div>
    </div>
    <div class="controls">
      <button class="pill active" data-filter="has_photo" id="soloPill">👤 개인컷</button>
      <button class="pill groups-pill" data-filter="groups" id="groupsPill">📸 단체컷 (16:9)</button>
      <button class="pill venues-pill" data-filter="venues" id="venuesPill">🏛️ 장소/방송국</button>
      <button class="pill" data-filter="bday">🎂 생일순</button>
      <button class="pill" data-filter="keep">✅ 사용</button>
      <button class="pill" data-filter="drop">❌ 버림</button>
      <button class="pill" data-filter="all">전체</button>
      <select class="group-select" id="groupSelect"></select>
      <input class="search-box" id="search" type="text" placeholder="이름 · 그룹 · 장소 검색..." />
      <button class="btn-copy" id="copyBtn">📋 검수 결과 복사</button>
    </div>
    <div class="venue-subbar" id="venueSubbar"></div>
  </header>

  <main id="grid"></main>

  <div class="modal" id="modal" onclick="this.classList.remove('open')">
    <img id="modalImg" src="" alt="확대 보기" />
  </div>
  <div class="toast" id="toast">검수 결과가 복사되었습니다! 채팅창에 붙여넣기 하세요.</div>

  <script>
    const DB = __DB_JSON__;
    const GROUPS = __GROUPS_JSON__;
    const VENUES = __VENUES_JSON__;
    const VENUE_CAT_LABELS = {
      ALL: "전체",
      korea_venues: "한국 공연장",
      japan_domes: "일본 돔·아레나",
      global_venues: "해외 공연장",
      korea_broadcast: "한국 방송국"
    };
    const STORE_KEY = "kpoplives_photo_db_v44";
    const soloWithPhoto = DB.items.filter(i => (Array.isArray(i.photos) && i.photos.length) || i.photo).length;
    document.getElementById("soloPill").textContent = `👤 개인컷 (${soloWithPhoto})`;
    const totalGroupPhotos = GROUPS.reduce((acc, g) => acc + g.photos.length, 0);
    document.getElementById("groupsPill").textContent = `📸 단체컷 (${GROUPS.length}그룹 · ${totalGroupPhotos}장)`;
    const totalVenuePhotos = VENUES.reduce((acc, v) => acc + (v.photos ? v.photos.length : 0), 0);
    document.getElementById("venuesPill").textContent = `🏛️ 장소/방송국 (${VENUES.length}곳 · ${totalVenuePhotos}장)`;
    let state = {};
    try { state = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch {}
    for (const it of DB.items) {
      if (it.status === "approved" && !state[it.id]) {
        state[it.id] = { status: "keep", idx: 0 };
      }
    }

    let currentFilter = "has_photo";
    let currentGroup = "ALL";
    let currentVenueCat = "ALL";
    let searchTerm = "";

    function renderVenueSubbar() {
      const sub = document.getElementById("venueSubbar");
      const keys = ["ALL", "korea_venues", "japan_domes", "global_venues", "korea_broadcast"];
      sub.innerHTML = keys.map(k => {
        const cnt = k === "ALL" ? VENUES.length : VENUES.filter(v => v.category === k).length;
        return `<button class="sub-pill ${currentVenueCat === k ? "active" : ""}" onclick="setVenueCat('${k}')">${VENUE_CAT_LABELS[k]} (${cnt})</button>`;
      }).join("") + `<span style="margin-left:auto;font-size:10px;color:#827796;">※ MBC상암·SBS·CJ ENM은 공용 FoP 제한으로 보류</span>`;
    }
    window.setVenueCat = function(cat) {
      currentVenueCat = cat;
      renderVenueSubbar();
      render();
    };
    window.copyPath = function(p) {
      navigator.clipboard.writeText(p).then(() => {
        const t = document.getElementById("toast");
        t.textContent = `경로 복사됨: ${p}`;
        t.style.display = "block";
        setTimeout(() => {
          t.style.display = "none";
          t.textContent = "검수 결과가 복사되었습니다! 채팅창에 붙여넣기 하세요.";
        }, 2000);
      });
    };

    // Populate Group dropdown
    const groups = Array.from(new Set(DB.items.map(i => i.group)));
    const sel = document.getElementById("groupSelect");
    sel.innerHTML = `<option value="ALL">전체 그룹 (${DB.items.length})</option>` +
      groups.map(g => {
        const cnt = DB.items.filter(i => i.group === g && getPhotos(i).length > 0).length;
        const tot = DB.items.filter(i => i.group === g).length;
        return `<option value="${g}">${g} (${cnt}/${tot})</option>`;
      }).join("");
    sel.addEventListener("change", e => { currentGroup = e.target.value; render(); });

    function saveState() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    function getStatus(id) { return (state[id] && state[id].status) || "pending"; }
    function getIdx(id) { return (state[id] && state[id].idx) || 0; }
    function getPhotos(item) {
      if (Array.isArray(item.photos) && item.photos.length) return item.photos;
      return item.photo ? [item.photo] : [];
    }
    function getActivePhoto(item) {
      const list = getPhotos(item);
      if (!list.length) return null;
      return list[getIdx(item.id) % list.length];
    }

    function daysUntilBirthday(bdayStr) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const [_, mm, dd] = bdayStr.split("-").map(Number);
      let next = new Date(today.getFullYear(), mm - 1, dd);
      if (next < today) next = new Date(today.getFullYear() + 1, mm - 1, dd);
      return Math.round((next - today) / 86400000);
    }

    function render() {
      const grid = document.getElementById("grid");
      let items = DB.items.map(it => ({ ...it, _dday: daysUntilBirthday(it.birthday) }));

      const keepCount = items.filter(i => getStatus(i.id) === "keep").length;
      const dropCount = items.filter(i => getStatus(i.id) === "drop").length;
      const withPhoto = items.filter(i => getPhotos(i).length > 0).length;
      document.getElementById("stats").innerHTML =
        `<span>개인 <b>${items.length}</b> (사진 <b>${withPhoto}</b>)</span>` +
        `<span>📸 단체 <b>${GROUPS.length}그룹</b></span>` +
        `<span>🏛️ 장소 <b>${VENUES.length}곳</b></span>` +
        `<span>✅ <b>${keepCount}</b></span>` +
        `<span>❌ <b>${dropCount}</b></span>`;

      const venueSubbar = document.getElementById("venueSubbar");
      const groupSelectEl = document.getElementById("groupSelect");
      if (currentFilter === "venues") {
        venueSubbar.classList.add("open");
        groupSelectEl.style.display = "none";
        renderVenueSubbar();
        grid.classList.add("groups-mode");
        let vList = VENUES.slice();
        if (currentVenueCat !== "ALL") {
          vList = vList.filter(v => v.category === currentVenueCat);
        }
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          vList = vList.filter(v =>
            (v.nameKo || "").toLowerCase().includes(q) ||
            (v.nameEn || "").toLowerCase().includes(q) ||
            (v.city || "").toLowerCase().includes(q) ||
            (v.capacity || "").toLowerCase().includes(q) ||
            (v.photos || []).some(p => (p.fileName || "").toLowerCase().includes(q))
          );
        }
        grid.innerHTML = vList.map(v => {
          const st = getStatus(v.id);
          const list = v.photos || [];
          const curIdx = list.length ? (getIdx(v.id) % list.length) : 0;
          const ph = list[curIdx];
          if (!ph) return "";
          const swapHtml = list.length > 1
            ? `<button class="btn-swap" onclick="event.stopPropagation(); cyclePhoto('${v.id}', ${list.length})">🔄 ${curIdx + 1}/${list.length}</button>`
            : "";
          const catLabel = VENUE_CAT_LABELS[v.category] || v.category;
          const yearClass = ph.year >= 2024 ? "recent" : (ph.year > 0 && ph.year <= 2015 ? "old" : "");
          const yrLabel = `${ph.year || "연도미상"} · ${ph.license}`;
          const rawPath = `/images/venues/${ph.fileName}`;
          const imgSrc = ph.displayUrl || ph.imageUrl;
          return `
            <div class="card ${st === "keep" ? "is-keep" : ""} ${st === "drop" ? "is-drop" : ""}">
              <div class="photo-wrap group-ratio" onclick="openModal('${imgSrc.replace(/'/g, "\\'")}')">
                <img loading="lazy" src="${imgSrc}" alt="${v.nameKo}" />
                <span class="tag-year ${yearClass}">${yrLabel}</span>
                ${swapHtml}
              </div>
              <div class="info">
                <div class="name-row">
                  <span class="name-ko">${v.nameKo}</span>
                  <span class="name-en">${v.nameEn}</span>
                </div>
                <span class="group-badge">${catLabel}</span>
                <div class="meta-table">
                  <div><b>도시:</b> ${v.city} · <b>규모/용도:</b> ${v.capacity}</div>
                  ${ph.note ? `<div class="venue-note">📌 ${ph.note}</div>` : ""}
                </div>
                <button class="btn-path" onclick="copyPath('${rawPath}')">📋 ${rawPath}</button>
                <div class="credit"><a href="${ph.pageUrl}" target="_blank" rel="noopener">${ph.author} · ${ph.fileName}</a></div>
              </div>
              <div class="actions">
                <button class="act-btn keep ${st === "keep" ? "active" : ""}" onclick="setStatus('${v.id}', 'keep')">✅ 사용</button>
                <button class="act-btn drop ${st === "drop" ? "active" : ""}" onclick="setStatus('${v.id}', 'drop')">❌ 버림</button>
              </div>
            </div>
          `;
        }).join("");
        return;
      }
      venueSubbar.classList.remove("open");
      groupSelectEl.style.display = "";

      if (currentFilter === "groups") {
        grid.classList.add("groups-mode");
        let gList = GROUPS.slice();
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          gList = gList.filter(g =>
            g.group.toLowerCase().includes(q) ||
            g.photos.some(p => p.label.toLowerCase().includes(q) || p.fileName.toLowerCase().includes(q))
          );
        }
        grid.innerHTML = gList.map(g => {
          const st = getStatus(g.id);
          const list = g.photos;
          const curIdx = list.length ? (getIdx(g.id) % list.length) : 0;
          const ph = list[curIdx];
          const swapHtml = list.length > 1
            ? `<button class="btn-swap" onclick="event.stopPropagation(); cyclePhoto('${g.id}', ${list.length})">🔄 ${curIdx + 1}/${list.length}</button>`
            : "";
          return `
            <div class="card ${st === "keep" ? "is-keep" : ""} ${st === "drop" ? "is-drop" : ""}">
              <div class="photo-wrap group-ratio" onclick="openModal('${ph.imageUrl.replace(/'/g, "\\'")}')">
                <img loading="lazy" src="${ph.imageUrl}" alt="${g.group} ${ph.label}" />
                <span class="tag-year recent">${ph.year} · 16:9 CC BY</span>
                ${swapHtml}
              </div>
              <div class="info">
                <div class="name-row">
                  <span class="name-ko">${g.group}</span>
                  <span class="name-en">1600×900${list.length > 1 ? ` · ${list.length}컷` : ""}</span>
                </div>
                <span class="group-badge">${ph.label}</span>
                <div class="credit"><a href="${ph.pageUrl}" target="_blank" rel="noopener">${ph.author} · ${ph.fileName}</a></div>
              </div>
              <div class="actions">
                <button class="act-btn keep ${st === "keep" ? "active" : ""}" onclick="setStatus('${g.id}', 'keep')">✅ 사용</button>
                <button class="act-btn drop ${st === "drop" ? "active" : ""}" onclick="setStatus('${g.id}', 'drop')">❌ 버림</button>
              </div>
            </div>
          `;
        }).join("");
        return;
      }

      grid.classList.remove("groups-mode");

      if (currentGroup !== "ALL") {
        items = items.filter(i => i.group === currentGroup);
      }
      if (currentFilter === "has_photo") {
        items = items.filter(i => getPhotos(i).length > 0);
      } else if (currentFilter === "bday") {
        items = items.filter(i => getPhotos(i).length > 0).sort((a, b) => a._dday - b._dday);
      } else if (currentFilter === "keep" || currentFilter === "drop") {
        items = items.filter(i => getStatus(i.id) === currentFilter);
      }

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        items = items.filter(i =>
          i.nameKo.toLowerCase().includes(q) ||
          i.nameEn.toLowerCase().includes(q) ||
          i.group.toLowerCase().includes(q)
        );
      }

      grid.innerHTML = items.map(item => {
        const st = getStatus(item.id);
        const list = getPhotos(item);
        const curIdx = list.length ? (getIdx(item.id) % list.length) : 0;
        const ph = list.length ? list[curIdx] : null;
        const isSolo = item.group === "솔로";
        const yearClass = ph && ph.year >= 2024 ? "recent" : (ph && ph.year > 0 && ph.year <= 2020 ? "old" : "");
        const yearLabel = ph ? `${ph.year || "연도미상"} · ${ph.license}` : "사진 없음";
        const ddayHtml = item._dday <= 30
          ? `<span class="dday-badge">${item._dday === 0 ? "🎂 오늘" : "🎂 D-" + item._dday}</span>`
          : "";
        const swapHtml = list.length > 1
          ? `<button class="btn-swap" onclick="event.stopPropagation(); cyclePhoto('${item.id}', ${list.length})">🔄 ${curIdx + 1}/${list.length}</button>`
          : "";

        return `
          <div class="card ${st === "keep" ? "is-keep" : ""} ${st === "drop" ? "is-drop" : ""}">
            <div class="photo-wrap" onclick="${ph ? `openModal('${ph.imageUrl.replace(/'/g, "\\'")}')` : ""}">
              ${ph ? `<img loading="lazy" src="${ph.thumbUrl}" alt="${item.nameKo}" />` : `<div class="no-photo">합법 사진 없음</div>`}
              <span class="tag-year ${yearClass}">${yearLabel}</span>
              ${swapHtml}
              ${ddayHtml}
            </div>
            <div class="info">
              <div class="name-row">
                <span class="name-ko">${item.nameKo}</span>
                <span class="name-en">${item.nameEn}</span>
              </div>
              <span class="group-badge ${isSolo ? "solo" : ""}">${item.group}</span>
              <div class="meta-table">
                <div><b>생일:</b> ${item.birthday}</div>
                <div><b>데뷔:</b> ${item.debut}</div>
              </div>
              ${ph ? `<div class="credit"><a href="${ph.pageUrl}" target="_blank" rel="noopener">${ph.author} (${ph.width}×${ph.height})</a></div>` : ""}
            </div>
            <div class="actions">
              <button class="act-btn keep ${st === "keep" ? "active" : ""}" onclick="setStatus('${item.id}', 'keep')">✅ 사용</button>
              <button class="act-btn drop ${st === "drop" ? "active" : ""}" onclick="setStatus('${item.id}', 'drop')">❌ 버림</button>
            </div>
          </div>
        `;
      }).join("");
    }

    window.setStatus = function(id, status) {
      state[id] = state[id] || { idx: 0 };
      state[id].status = state[id].status === status ? "pending" : status;
      saveState();
      render();
    };

    window.cyclePhoto = function(id, len) {
      state[id] = state[id] || { status: "pending", idx: 0 };
      state[id].idx = ((state[id].idx || 0) + 1) % len;
      saveState();
      render();
    };

    window.openModal = function(url) {
      document.getElementById("modalImg").src = url;
      document.getElementById("modal").classList.add("open");
    };

    document.querySelectorAll(".pill").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        render();
      });
    });

    document.getElementById("search").addEventListener("input", e => {
      searchTerm = e.target.value.trim();
      render();
    });

    document.getElementById("copyBtn").addEventListener("click", () => {
      const keeps = [];
      const drops = [];
      for (const item of DB.items) {
        const st = getStatus(item.id);
        const ph = getActivePhoto(item);
        const label = `${item.nameKo}(${item.group})${ph ? " [" + ph.fileName + "]" : ""}`;
        if (st === "keep") keeps.push(label);
        if (st === "drop") drops.push(label);
      }
      const gKeeps = [];
      const gDrops = [];
      for (const g of GROUPS) {
        const st = getStatus(g.id);
        const ph = g.photos[getIdx(g.id) % g.photos.length];
        const label = `[단체] ${g.group} (${ph.label}) [${ph.fileName}]`;
        if (st === "keep") gKeeps.push(label);
        if (st === "drop") gDrops.push(label);
      }
      const vKeeps = [];
      const vDrops = [];
      for (const v of VENUES) {
        const st = getStatus(v.id);
        const list = v.photos || [];
        const ph = list.length ? list[getIdx(v.id) % list.length] : null;
        const label = `[장소] ${v.nameKo}${ph ? " [" + ph.fileName + "]" : ""}`;
        if (st === "keep") vKeeps.push(label);
        if (st === "drop") vDrops.push(label);
      }
      const allKeeps = keeps.concat(gKeeps, vKeeps);
      const allDrops = drops.concat(gDrops, vDrops);
      const text =
        `[KPOP LIVES 사진 DB 검수 결과]\n` +
        `✅ 사용 확정 (${allKeeps.length}건):\n${allKeeps.length ? "- " + allKeeps.join("\n- ") : "(없음)"}\n\n` +
        `❌ 버림 / 교체 필요 (${allDrops.length}건):\n${allDrops.length ? "- " + allDrops.join("\n- ") : "(없음)"}`;
      navigator.clipboard.writeText(text).then(() => {
        const t = document.getElementById("toast");
        t.style.display = "block";
        setTimeout(() => t.style.display = "none", 2600);
      });
    });

    render();
  </script>
</body>
</html>
"""

def main():
    with open(DB_PATH, "r", encoding="utf-8") as f:
        db = json.load(f)
    # Ensure every idol item has a stable unique id
    dirty = False
    for it in db["items"]:
        if not it.get("id"):
            it["id"] = f"{it['group'].lower().replace(' ', '-')}-{it['nameEn'].lower().replace(' ', '-')}"
            dirty = True
    if dirty:
        with open(DB_PATH, "w", encoding="utf-8") as f:
            json.dump(db, f, ensure_ascii=False, indent=2)

    grouped = {}
    if os.path.isdir(GROUPS_DIR):
        for fname in sorted(os.listdir(GROUPS_DIR)):
            if not fname.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                continue
            meta = GROUP_META.get(fname)
            if meta:
                grp, label, year, page_url, author = meta
            else:
                grp = fname.split("-")[0].upper()
                label = "단체컷 16:9"
                year = 2026
                page_url = "#"
                author = "CC BY"
            if grp not in grouped:
                slug = grp.split("(")[0].strip().lower().replace(" ", "-")
                grouped[grp] = {
                    "id": f"group:{slug}",
                    "group": grp,
                    "photos": [],
                }
            mtime = int(os.path.getmtime(os.path.join(GROUPS_DIR, fname)))
            grouped[grp]["photos"].append({
                "label": label,
                "year": year,
                "fileName": fname,
                "imageUrl": f"/images/groups/{fname}?v={mtime}",
                "pageUrl": page_url,
                "author": author,
            })
    groups_list = list(grouped.values())

    venues_list = []
    if os.path.exists(VENUES_DB_PATH):
        with open(VENUES_DB_PATH, "r", encoding="utf-8") as vf:
            vdb = json.load(vf)
        for v in vdb.get("items", []):
            photos = []
            for p in v.get("photos", []):
                fp = os.path.join(VENUES_DIR, p["fileName"])
                if not os.path.exists(fp):
                    continue
                mtime = int(os.path.getmtime(fp))
                p_copy = dict(p)
                p_copy["displayUrl"] = f"/images/venues/{p['fileName']}?v={mtime}"
                photos.append(p_copy)
            if photos:
                v_copy = dict(v)
                v_copy["photos"] = photos
                venues_list.append(v_copy)

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    html = HTML_TEMPLATE.replace("__DB_JSON__", json.dumps(db, ensure_ascii=False))
    html = html.replace("__GROUPS_JSON__", json.dumps(groups_list, ensure_ascii=False))
    html = html.replace("__VENUES_JSON__", json.dumps(venues_list, ensure_ascii=False))
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    total_gp = sum(len(g["photos"]) for g in groups_list)
    total_vp = sum(len(v["photos"]) for v in venues_list)
    print("Rendered:", OUT_PATH, f"({len(db['items'])} idols, {len(groups_list)} groups / {total_gp} group shots, {len(venues_list)} venues / {total_vp} venue shots)")

if __name__ == "__main__":
    main()
