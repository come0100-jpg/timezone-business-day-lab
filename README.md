# Global Timezone & Business Day Lab — 세계 시차·회의 시간·영업일/D-Day 계산기 (유틸리티 13호)

50개 주요 도시의 시차를 브라우저 `Intl.DateTimeFormat`(IANA 시간대 DB)으로 서머타임까지 자동 반영해 비교하고, 업무시간(09~18시) 겹침 지도와 최적 회의 시간대를 찾아 주는 **시차 플래너**, 2026~2027년 한국·미국 공휴일을 반영한 **영업일·D-Day 계산기**, **날짜 더하기/빼기·차이 계산기**, 회의·출장·원격근무 **일정 요약(복사·인쇄)** 을 제공하는 무료 정적 웹앱(PWA)입니다. 모든 계산은 브라우저 안에서만 이루어지며 입력한 값은 어디에도 전송되지 않습니다.

- 라이브: https://come0100-jpg.github.io/timezone-business-day-lab/
- 저장소: https://github.com/come0100-jpg/timezone-business-day-lab (공개, `main` 브랜치 `/(root)` GitHub Pages)
- 최종 자산 버전 `?v=20261222c`, Service Worker `tbd-v3` (기능 커밋 `0479d5c`) — 상세 검증 기록은 `evidence/verification-2026-12-22.md`
- Python 교차 검산 스크립트: `verify_calculations.py`, 결과 JSON: `evidence/verification-results.json`

## 탭 구성

| # | 탭 | 해시 | 내용 |
|---|---|---|---|
| 01 | 시차 플래너 | `#planner` | 기준 도시·날짜·시간(15분 슬라이더)·회의 소요 시간(30/45/60/90/120분), 50개 도시 중 선택(빠른 조합: 아시아·태평양 / 한국·유럽 / 한국·미주 / 글로벌 6개 도시). 도시별 현지 시간·날짜·주말 여부·UTC 오프셋·서머타임(DST) 배지와 상태(업무시간 내 / 업무시간에 시작해 18시 이후 종료 / 생활 시간 / 야간 / 주말), 96칸(15분) 24시간 겹침 지도(업무시간·생활 시간·야간·주말 색상, 현재 시각 열 강조, 열 클릭으로 시간 이동), 하루의 "황금 시간대" 최대 3개 구간과 적용 버튼 |
| 02 | 영업일 계산 | `#bizdays` | 두 날짜 사이 영업일 수(시작·종료일 포함, 주말·공휴일 제외) / 기준일에서 N영업일 후·전(시작일 포함 옵션) / D-Day 디데이. 공휴일 기준: 한국 / 미국 / 한국+미국 / 주말만 제외. 2026~2027년 한국·미국 공휴일 목록 표(달력 선택). 결과에 총 달력일·평일·주말·평일 공휴일 수, 첫·마지막 영업일, 건너뛴 공휴일 목록 표시 |
| 03 | 날짜 계산 | `#datecalc` | ① 날짜 더하기/빼기(일·주·개월·연, 월말 보정: 1/31+1개월=2/28) + 프리셋(+100일·+6개월·+1년) ② 두 날짜 차이: 총 일수, 주·일, 총 시간, 총 분, 달력 기준 연·개월·일, 개월 수, 날짜 A·B 방향 안내 |
| 04 | 일정 요약 | `#schedule` | 회의·출장·원격근무 일정 저장(제목·유형·날짜·기준 도시·시간·분·관련 도시·메모), `localStorage` 유지, 일정별 도시 현지 시간·상태, "플래너에서 열기", "현재 플래너 설정 불러오기", 예시 일정 3종, 요약 텍스트 복사·인쇄(1페이지 PDF) |

해시 딥링크 `#planner`, `#bizdays`, `#datecalc`, `#schedule`, `?lang=ko` / `?lang=en`(URL 파라미터가 `localStorage` 저장값보다 우선, **기본 EN**), `?tab=...`을 지원합니다. 딥링크용 파라미터도 지원합니다:
`?ref=seoul&date=2026-12-22&time=10:00&dur=60&cities=seoul,tokyo,singapore,london,newyork` (플래너),
`?bdmode=between|add|dday&bdjuris=KR|US|BOTH|NONE&bdstart=&bdend=&bdaddstart=&bdn=&bddir=after|before&bdincl=1&bdtarget=&bdtoday=` (영업일),
`?dcbase=&dcamount=&dcop=add|sub&dcunit=days|weeks|months|years&dca=&dcb=` (날짜 계산).

## 계산 기준

- **시차 변환**: `Intl.DateTimeFormat`의 IANA 시간대 DB 사용(고정 UTC 오프셋 아님). 날짜별 서머타임 자동 반영. UTC 오프셋은 변환된 현지 시각과 UTC의 차이로 계산하고, 1월 15일·7월 15일 오프셋이 다르면 DST 시행 시간대로 보고 현재 오프셋이 더 크면 `DST` 배지 표시(남반구 포함).
- **업무시간**: 현지 평일(월~금) 09:00~18:00. 회의 소요 시간 전체가 같은 날 09:00~18:00 안에 들어와야 "업무시간 내"로 판정(경계: 18:00 정각 종료 허용).
- **24시간 지도 색상**: 업무시간 09~18(초록), 생활 시간 07~09·18~22(노랑), 야간 22~07(남색), 주말(회색).
- **최적 겹침/황금 시간대**: 기준 도시의 하루를 15분 간격 96개 시작 시각으로 나눠 각 후보의 "업무시간 내 도시 수"를 계산, 최댓값을 내는 시작 시각들의 연속 구간 중 가장 긴 순으로 최대 3개 표시(구간 마지막 시작 시각 + 소요 시간까지 표시).
- **공휴일 데이터**: 한국 — 우주항공청 2026·2027년 월력요항 및 「관공서의 공휴일에 관한 규정」 기준(2026년부터 공휴일이 된 노동절 5/1·제헌절 7/17, 2026-06-03 전국동시지방선거일, 대체공휴일 포함).
  - 2026년 22일: 1/1, 2/16~18(설날 연휴), 3/1~3/2(3·1절·대체), 5/1(노동절), 5/5(어린이날), 5/24~5/25(부처님오신날·대체), 6/3(지방선거), 6/6(현충일), 7/17(제헌절), 8/15·8/17(광복절·대체), 9/24~9/26(추석 연휴), 10/3·10/5(개천절·대체), 10/9(한글날), 12/25(기독탄신일)
  - 2027년 24일: 1/1, 2/6~2/8(설날 연휴)·2/9(대체), 3/1, 5/1(노동절)·5/3(대체), 5/5, 5/13(부처님오신날), 6/6(현충일), 7/17(제헌절)·7/19(대체), 8/15(광복절)·8/16(대체), 9/14~9/16(추석 연휴), 10/3(개천절)·10/4(대체), 10/9(한글날)·10/11(대체), 12/25(기독탄신일)·12/27(대체)
  - 미국 — OPM 연방 공휴일(대체 휴일 관찰일 기준) 2026·2027년 각 11일. 예: 2026-07-03(독립기념일 대체), 2027-06-18(준틴스 대체), 2027-07-05(독립기념일 대체), 2027-12-24(크리스마스 대체)
- **영업일**: 월~금 중 공휴일이 아닌 날. 주말과 겹친 공휴일은 주말로만 집계(중복 차감 없음). 공휴일 데이터는 2026~2027년만 포함하며 범위 밖 날짜는 주말만 제외하고 경고 표시.
- **날짜 연산**: 일·주는 24시간 달력일 덧셈, 개월·연은 대상 달의 마지막 날로 보정(Clamping). 달력 기간은 빠른 날짜부터 연·개월을 먼저 더한 뒤 남은 일수를 계산.

### Python 교차 검산 요약 (`verify_calculations.py`, Python `zoneinfo` + 표준 `datetime`)

- **DST/오프셋**: 서울 2026-12-22 10:00 = UTC 01:00, 오프셋 +540; 뉴욕 2026-03-07 12:00 = UTC−5(DST 아님) → 2026-03-09 12:00 = UTC−4(DST); 뉴욕 2026-10-31 = UTC−4(DST) → 2026-11-02 = UTC−5; 런던 2026-03-28 = UTC+0 → 2026-03-30 = UTC+1(BST); 시드니 2026-01-15 = UTC+11(DST) / 2026-07-15 = UTC+10; 파리 7월 +120(DST) / 12월 +60; 두바이 +240 고정; 뮴바이 +330(30분); 카이로 7월 +180(DST) / 12월 +120; 오클랜드 2026-12-22 +780(DST); 상파울루 −180(서머타임 없음)
- **플래너(겨울)**: 2026-12-22 10:00 서울, 60분, 서울·도쿄·싱가포르·런던·뉴욕 → 서울 10:00, 도쿄 10:00, 싱가포르 09:00, 런던 01:00, 뉴욕(전날) 20:00. 업무시간 내 3/5(서울·도쿄·싱가포르), **최적 겹침 3/5, 구간 10:00–18:00(서울 기준, 시작 10:00–17:00)**
- **플래너(여름 DST)**: 2026-07-15 17:00 서울, 60분, 같은 5개 도시 → 서울 17:00, 도쿄 17:00, 싱가포르 16:00, 런던 09:00(UTC+1, DST), 뉴욕 04:00(UTC−4, DST) → **최적 겹침 4/5, 구간 17:00–18:00**. 09:00 서울 기준은 2/5
- **주말**: 2026-12-26(토) 10:00 서울 → 업무시간 내 0/5
- **영업일(한국)**: 2026-12-23~2027-01-05 = 총 14일·평일 10·주말 4·공휴일 2(12/25, 1/1) → **영업일 8**; 2026-02-13~02-20 → 총 8일·평일 6·공휴일 3(2/16~18) → **영업일 3**
- **N영업일**: 2026-12-23 +5영업일(시작일 제외, KR) → **2026-12-31**(이동 8일·주말 2·공휴일 1[12/25]); 2027-01-05 −5영업일 → **2026-12-28**; 시작일 포함 2026-12-23 +5 → **2026-12-30**; 미국 2026-07-01 +2영업일 → **2026-07-06**(7/3 대체 휴일 건너뜀); 미국 2027-11-24 +2 → **2027-11-29**; 한국 2027-02-05 +1 → **2027-02-10**(설 연휴·대체 2/8, 2/9 건너뜀)
- **D-Day**: 2026-12-22 기준 목표 2027-01-02 → **D-11**, 남은 영업일 6
- **연간 영업일**: KR 2026 **245일**(평일 261−평일 공휴일 16), KR 2027 **246일**(261−15), US 2026 **250일**(261−11), US 2027 **250일**(261−11) — 공식 발표 근무일 수와 일치
- **날짜 계산**: 2026-12-22 +30일 = **2027-01-21(목)**; 2026-01-31 +1개월 = **2026-02-28**; 2024-02-29 +1년 = **2025-02-28**; 2026-03-15 −2개월 = **2026-01-15**; 2026-12-22 +6개월 = **2027-06-22**; +100일 = **2027-04-01**; +1년 = **2027-12-22**
- **차이**: 2026-12-22 ↔ 2027-02-25 = **65일**, 9주 2일, 1,560시간, 93,600분, 달력 기간 **0년 2개월 3일**(개월 2 + 남은 3일); 역순도 절댓값 65일; 같은 날 0일

## 주요 기능

- English(기본) / 한국어 전환(모든 라벨·도시명·상태·요약·푸터), 다크 모드(대비 보정 포함), 390px 모바일 반응형(4탭 가로 넘침 0건)
- 결과 복사, 1페이지 인쇄용 일정 요약(`#print-summary`, `@media print`)
- PWA: `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `sw.js`(`tbd-v3`, same-origin network-first + 오프라인 캐시 fallback, 외부 요청 비캐시)
- GA4(`G-DNGVSZ3SN9`): `timezone_compare`, `bizdays_calculate`, `date_calculate`, `tab_switch`, `example_click`, `schedule_add`, `schedule_remove`, `schedule_open_planner`, `copy_summary`, `print_summary`, `affiliate_click`(파라미터 `affiliate_tracking_id: utility-timezone-gear`), `gumroad_click`, `lang_switch`, `theme_switch`
- Search Console: 메타 인증 태그(`7sjiQkniqBEq8O-aoL6-lUir7AMXsJ01keIUMbL_LYg`), `sitemap.xml`, `robots.txt`, `privacy.html`, `terms.html`, `contact.html`(KR/EN)
- 푸터: Gumroad(`https://comealive8.gumroad.com`) 상품 5종 + 스토어, 네이버·영문 블로그, 기존 유틸리티 12곳 상호 링크
- 일정 요약 카드의 Gumroad 상품: `2027 Minimalist Planner & Calendar`(`https://comealive8.gumroad.com/l/2027-minimalist-planner`, $5.99)

## 제휴 상품 (알리익스프레스, 트래킹 ID `utility-timezone-gear`)

Link Generator에서 Ship to **Korea + United States**로 경고 없이 생성(Ad Center 상품 검색에서 발굴).

| # | 상품 | item | 제휴 링크 |
|---|---|---|---|
| 1 | 【A42F】Universal Travel Charger Adapter with US, EU, UK & AU Plugs (USB-C + Dual USB-A) | 1005013235993946 | https://s.click.aliexpress.com/e/_c3uRezGp |
| 2 | Digital Alarm Clock with LED Display & Large Clear Numbers (battery operated) | 1005013505873992 | https://s.click.aliexpress.com/e/_c2RWTEPF |
| 3 | WiWU Travel Electronic Organizer Case | 1005005512975246 | https://s.click.aliexpress.com/e/_c3p7TC6t |
| 4 | Lenovo Portable Foldable Laptop Riser (8 angles) | 1005013247422430 | https://s.click.aliexpress.com/e/_c3TxgPwd |
| 5 | BAGSMART Compression Packing Cubes Set (6/4/2 pcs) | 1005007426667055 | https://s.click.aliexpress.com/e/_c3uVVCvB |

- 모두 `curl -sI` 302 → 해당 `item/<ID>`·`aff_fsk`·`sk` 일치, 상품 페이지 200. 라이브 `#gear-1` 클릭 → `ko.aliexpress.com/item/1005013235993946.html?...aff_fsk=_c3uRezGp...` 새 탭 확인(4.9★ 700+ sold, ₩13,900, 한국 배송 Dec 29–Jan 5)
- 모든 카드 `rel="sponsored nofollow noopener"` + EN/KR 고지문

## 파일

- `index.html` · `style.css` · `app.js` — 사이트 본체 (빌드 도구 없음)
- `manifest.webmanifest` · `sw.js` · `icon-192.png` · `icon-512.png` — PWA
- `privacy.html` · `terms.html` · `contact.html` — 정적 안내 페이지
- `robots.txt` · `sitemap.xml` · `.nojekyll`
- `verify_calculations.py` — Python 독립 검산 스크립트
- `evidence/` — 검증 기록(`verification-2026-12-22.md`), `verification-results.json`, 스크린샷(데스크톱·모바일 390·다크 모드·Search Console), `print-report-sample.pdf`
