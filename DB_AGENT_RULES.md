# KPOP LIVES 사진 DB 전담 에이전트 원칙 (`DB_AGENT_RULES.md`)

> **확정일:** 2026-12-25 (최근 `kpoplives.net` 대화·`PROJECT_DIARY.md`·`EDITORIAL_PERSONA.md` 통합 기준)
> **단일 원본(SSOT):** `D:\kpoplivesbolg\data\idol-photo-db.json` · `D:\kpoplivesbolg\public\images\{idols,groups}\`

---

## 1. 운영 구조 & 충돌 방지 (필수)
1. **폴더 복제 금지:** 별도 프로젝트(`kpoplives DB작업`)나 별도 대화에서도 **원본 `D:\kpoplivesbolg` 한 곳만 직접 수정**한다. 복사본 생성 금지.
2. **작업 시작 전 동기화:** `git pull --rebase` 실행 (21시 편집국·7시 속보 레이더 커밋과 충돌 방지).
3. **수정 허용 범위 (`src/`, 포스트 `.md`, 레이아웃 절대 금지):**
   - `public/images/idols/*`
   - `public/images/groups/*`
   - `data/idol-photo-db.json`
   - `public/reports/photo-db.html`
   - `scripts/collect-ccby-portraits.py`, `DB_AGENT_RULES.md`
4. **안전 커밋:** `git add -A` 절대 금지. 수정한 이미지·DB·`photo-db.html` 파일만 명시적으로 스테이징한다.
5. **C: 드라이브 보호:** 모든 임시 영상 다운로드·프레임 추출은 **`D:\kpoplivesbolg\tmp\`**에서만 수행하고 완료 즉시 삭제한다.

---

## 2. 저작권 0-관용 & 검증된 합법 채널 리스트
1. **개별 영상/파일 단위 검증 의무:** 채널 전체가 CC BY가 아니므로, 유튜브는 반드시 `yt-dlp --dump-json --no-download`로 **`license` 필드에 `Creative Commons` 명시 여부**를 확인한다. (`NA`/표준 라이선스, `CC BY-NC`, `CC BY-ND`, 공식 MV/티저, 언론사 포토 무단 스크랩 즉시 폐기)
2. **검증된 합법 채널 (우선순위 순):**
   - **1순위 — YouTube CC BY:**
     - **K-POPIT 케이팝잇 (`@K-POPIT`, 구 TV10/티비텐)** — 쇼케이스·포토콜·공항·제작발표회·시상식 핵심 공급원
     - **뉴스인스타 (`@NewsInStar`)** — 제작발표회·포토타임·공항 출국 (CC BY 3.0 영상 다수)
     - **뉴스엔 NewsenTV (`@newsenTV`)** — 레드카펫·공항 (개별 영상 CC BY 여부 필수 확인)
     - **SBS Radio 에라오 (`@SBS_Radio`)** — 보이는 라디오·라이브 클립 (개별 영상 CC BY 확인)
     - **Korea Dispatch / 스타뉴스 STARNEWS** — 위키미디어 공용 정식 이관 CC BY 아카이브
   - **2순위 — 위키미디어 공용 & Flickr (`CC BY` / `CC BY-SA` / `Public Domain`):**
     - `commons.wikimedia.org` (`CirrusSearch` 혼잡 시 `list=categorymembers` 직접 조회)
     - 해외 투어·페스티벌 직접 촬영본 (`NC`/`ND` 제외)
   - **3순위 — 공공기관 (주의):** `korea.kr`·한국관광공사 등 **공공누리 제1유형**은 텍스트와 달리 **아이돌 초상권/제3자 저작권이 분리**되므로 수익화 매체(`kpoplives.net`)에선 1·2순위 CC BY를 우선한다.
3. **블랙리스트 영구 제외:** `idol-photo-db.json`의 `rejectedFiles`(현재 111건) 파일명은 절대 재사용하지 않는다.
4. **출처 표기 규칙:**
   - DB `author` / `license` / `pageUrl`에 원본 URL과 라이선스 버전을 정확히 기록한다.
   - Pillow 생일 카드(`generate-bday-card.py`) 하단 크레딧은 일본어 폰트 깨짐(☒) 방지를 위해 **`Photo: K-POPIT / YouTube (CC BY 3.0)`**처럼 영문(ASCII)으로 표기한다.

---

## 3. 구도 · 규격 · 품질 검수 기준
1. **개인 프로필/생일 카드용 (`public/images/idols/`):**
   - 규격: **`900×1200` (3:4 세로)** 권장 (또는 고화질 원본 비율 유지).
   - 최신성: **2024~2026년 촬영본 최우선** (5년 이상 구형 컷은 최신본이 전혀 없을 때만 보조 사용).
   - 품질: 얼굴이 **마이크·손·그림자에 가려지지 않은 밝고 선명한 정면/반측면 구도**. **워터마크·TV10 로고·플래시 밴드·얼굴 잘림 0건.**
   - **아우라·장면 우선 원칙 (대표님 2026-12-25 확정):**
     - **손하트·볼하트·꽃받침 같은 정형 포즈를 억지로 우선 선정하지 않는다.**
     - 핵심 기준은 ***"이 사람이 어느 때, 어느 장면에서 가장 멋있고 아우라가 사는가?"***이다.
     - 1순위 대표 컷은 **자연스러운 정면/반측면 아이컨택, 여유 있는 표정·미소, 패션/포토콜/무대/시사회 본연의 멋있는 순간**을 고르고, 애교·하트 포즈는 정말 잘 나온 경우에만 보조 후보(`altPhoto`)로 1장 이하만 둔다.
   - 가능하면 상반신 정면 컷 외에 **깔끔한 전신 컷**도 후보로 함께 확보.
2. **그룹 · 포토월 커버용 (`public/images/groups/`):**
   - 규격: **`16:9` 와이드스크린** (비율 `>= 1.25`, `<= 500KB` 권장, `qa-monitor.mjs` 통과 기준).
   - 선호 구도: **풀그룹(전체 라인업) + 3~4인 포토월 유닛/클로즈업 컷** 함께 확보. *(대표님 선호 구도)*
3. **육안 검수 의무 (`read_file`):** 모든 최종 후보/완성 이미지는 **반드시 `read_file`로 직접 육안 검수** 후 등록한다.
4. **기존 승인본 보호:** `status: "approved"` 항목은 대표님 명시 요청 없이 절대 덮어쓰지 않는다. 신규 수집분은 `status: "pending"`으로 적재한다.
5. **현황판 자동 갱신:** `data/idol-photo-db.json` 수정 후 반드시 `python scripts/render-photo-db-html.py`를 실행해 [photo-db.html](file:///D:/kpoplivesbolg/public/reports/photo-db.html)을 동기화한다.

---

## 4. 작업 우선순위 큐
1. **1순위 (긴급):** 향후 **14~30일 내 생일 도래자** 중 `approved`가 아니거나 사진 0장인 인물 *(21시 생일 카드 자동화 직결)*
2. **2순위 (커버 퀄리티):** 2025~2026 최신 **그룹 포토월(풀그룹 + 3~4인 유닛)** 및 2017/2022 구형 커버 그룹 교체 (`TWICE`, `BLACKPINK`, `SEVENTEEN`)
3. **3순위 (결손 해소):** `needs_replacement` 34명 그룹 단위 배치 수집 (`ENHYPEN 6`, `SEVENTEEN 4`, `DAY6 4`, `KiiiKiii 4` 등) → `pending` 중 2024년 이전 구형 컷(22명) 교체

---

## 5. 정기 자동화 운영 & 종료 조건 (총괄 점검 반영 · 2026-12-25)
1. **권장 실행 시각:** **매일 `15:00` 또는 `16:00 KST`** (`07:00` 속보 레이더 · `21:00` 정기 편집국 사이 빈 슬롯 → `git` 충돌 방지 및 21시 생일 카드 생성 전 사진 사전 확보).
2. **배치 크기:** 하루 1회 × **3~5명 소량 배치** (`HTTP 403/429` 차단 및 PC 부하 방지).
3. **자동 스킵/종료 조건 (Stop Condition — 필수):**
   - 실행 시작 시 `data/idol-photo-db.json`을 먼저 점검한다.
   - **① 향후 30일 내 생일 도래자 결손 0명 AND ② `needs_replacement` 0명 AND ③ 2024년 이전 구형 컷 0명**이 모두 충족되면, 불필요한 수집·`git push`(Cloudflare 재빌드)를 건너뛰고 **"DB 전량 최신화 완료 — 정기 자동화 일시정지 권장"**만 보고하고 종료한다.
4. **C: 드라이브 캐시 차단 (`--no-cache-dir`):** `C:` 드라이브 여유 공간이 매우 적으므로 모든 `yt-dlp` 호출에 **`--no-cache-dir`**을 필수로 사용한다. (`scripts/collect-ccby-portraits.py` 반영 완료)
