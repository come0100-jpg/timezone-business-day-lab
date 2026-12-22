# Global Timezone & Business Day Lab — 배포 검증 기록 (2026-12-22)

- 라이브: https://come0100-jpg.github.io/timezone-business-day-lab/ (HTTP 200, `main` /(root) GitHub Pages)
- 저장소: https://github.com/come0100-jpg/timezone-business-day-lab (공개)
- 최종 자산 버전: `?v=20261222c`, Service Worker `tbd-v3`
- 커밋: `237073f` 최초 배포 → `2a3c7c7` 공휴일 이름 표시 수정·겹침 지도 칸 비포커스화·영업일/날짜 계산 URL 파라미터·24시간 축 보정 (`v=20261222b`, `tbd-v2`) → `0479d5c` 알리 제휴 링크 연결(트래킹 ID `utility-timezone-gear`)·상품 문구 정렬·다크 모드 대비 보정·임시 390 미리보기 제거 (`v=20261222c`, `tbd-v3`, 기능 최종) → 문서·증빙 커밋(본 파일)

## 배포 파일 (모두 HTTP 200, 로컬과 동일)
`index.html` · `style.css` · `app.js` · `manifest.webmanifest` · `sw.js` · `icon-192.png` · `icon-512.png` · `robots.txt` · `sitemap.xml` · `privacy.html` · `terms.html` · `contact.html` · `.nojekyll`

## 공휴일 데이터 출처 (2026–2027)
- **한국**: 우주항공청 2026·2027년 월력요항 + 「관공서의 공휴일에 관한 규정」(2026-04-30 개정, 2026-05-01·05-11 시행) — 2026년부터 **노동절(5/1)**·**제헌절(7/17)** 이 관공서 공휴일로 추가됨을 확인해 반영. 2026-06-03 전국동시지방선거일 포함. 대체공휴일 규정(국경일·노동절·어린이날·부처님오신날·기독탄신일은 토·일·다른 공휴일 겹침 시, 설·추석 연휴는 일요일·다른 공휴일 겹침 시)에 따른 대체일 반영.
- **미국**: U.S. Office of Personnel Management (OPM) Federal Holidays 2026·2027 관찰일(observed dates) 그대로 반영.
- 안내 문구: "공휴일 데이터는 공식 발표된 2026~2027년 달력만 포함, 대체공휴일·임시공휴일은 정부 결정에 따라 바뀔 수 있음"을 영업일 탭·히어로·이용약관·FAQ·요약에 명시.

## 계산식 및 Python 대조 검산 (`verify_calculations.py` — `zoneinfo` + `datetime`, JS와 독립 구현)
- **시차/DST**: 뉴욕 2026-03-07 12:00 UTC−5 → 2026-03-09 12:00 UTC−4(DST) / 2026-10-31 UTC−4(DST) → 2026-11-02 UTC−5; 런던 2026-03-28 UTC+0 → 2026-03-30 UTC+1(BST); 시드니 2026-01-15 UTC+11(DST) / 2026-07-15 UTC+10; 파리 7월 +120(DST)·12월 +60; 두바이 +240 고정; 뮴바이 +330; 카이로 7월 +180(DST)·12월 +120; 오클랜드 2026-12-22 +780(DST); 상파울루 −180(서머타임 없음)
- **플래너 겨울**(2026-12-22 10:00 서울, 60분, 서울·도쿄·싱가포르·런던·뉴욕): 서울 10:00–11:00·도쿄 10:00–11:00·싱가포르 09:00–10:00·런던 01:00–02:00·뉴욕 12/21 20:00–21:00, 업무시간 내 3/5, **최적 겹침 3/5 · 10:00–18:00(서울 기준, 시작 10:00–17:00)** — 라이브 화면과 일치
- **플래너 여름 DST**(2026-07-15 17:00 서울, 60분, 같은 5개 도시): 서울·도쿄 17:00, 싱가포르 16:00, 런던 09:00(UTC+1 DST), 뉴욕 04:00(UTC−4 DST), **최적 겹침 4/5 · 17:00–18:00** — 라이브 화면과 일치(DST 배지 표시 확인)
- **주말**(2026-12-26 토): 0/5
- **영업일 between**: 2026-12-23~2027-01-05 KR/US → 총 14·평일 10·주말 4·공휴일 2(12/25, 1/1)·**영업일 8**, NONE → 10; 2026-02-13~02-20 KR → 총 8·평일 6·주말 2·공휴일 3(2/16~18)·**영업일 3**
- **영업일 add/before**: 2026-12-23 +5 KR → **2026-12-31**(8일 이동·주말 2·공휴일 1[12/25]); 2027-01-05 −5 KR → **2026-12-28**; 시작일 포함 2026-12-23 +5 → **2026-12-30**; US 2026-07-01 +2 → **2026-07-06**(7/3 대체 휴일); US 2027-11-24 +2 → **2027-11-29**(11/25 추수감사절); KR 2027-02-05 +1 → **2027-02-10**(2/8·2/9 설 연휴·대체)
- **D-Day**: 2026-12-22 → 2027-01-02 = **D-11**, 남은 영업일 6, 1주 4일
- **연간 영업일**: KR 2026 **245**(261−16), KR 2027 **246**(261−15), US 2026 **250**(261−11), US 2027 **250**(261−11) — 외부 공식 근무일 수와 일치
- **날짜 계산**: +30일 2027-01-21 / 1/31+1개월 2026-02-28 / 2024-02-29+1년 2025-02-28 / 3/15−2개월 2026-01-15 / +6개월 2027-06-22 / +100일 2027-04-01 / +1년 2027-12-22
- **차이**: 2026-12-22 ↔ 2027-02-25 → 65일·9주 2일·1,560시간·93,600분·**0년 2개월 3일**(개월 2 + 3일); 역순 절댓값 65일; 같은 날 0일
- 전체 결과 `evidence/verification-results.json`. JavaScript 문법은 `esprima 4.0.1`로 검증, HTML `data-i18n` 194개 키·JS `t()/tpl()` 키 모두 `STR`(278키)에 존재(누락 0).

## 라이브 Chrome 검증 결과
- **기본 EN**·**한국어 토글** 왕복: 제목·탭·라벨·도시명·상태·요약·푸터·약관 링크까지 전환 확인(`document.title` 한국어 메타로 변경). `?lang=en`이 저장된 `ko`보다 우선 확인
- **플래너**: 24시간 겹침 지도 색상이 Python 기대와 일치(서울·도쿄 09–18 업무, 싱가포르 10–19 서울 기준, 런던 18–03 감김, 뉴욕 23–08 감김). 격자 열 클릭=슬라이더 이동, 프리셋 "Global 6" → 6개 도시·`timezone_compare` 이벤트 전송. "Use current time" 구현
- **영업일**: between/add/before/include-start/D-Day/US/Seoul 2027 시나리오 모두 라이브 화면 = Python 값. "예시 불러오기" → 오늘+1일~+14일 KR → 8영업일
- **날짜 계산**: 기본값(+30일=Thu Jan 21 2027, 차이 30일=4주 2일·720시간·43,200분·0년 0개월 30일), 프리셋 +6개월 → Tue Jun 22 2027(182일)
- **일정 요약**: 첫 방문 시 예시 3종(회의·원격근무·출장) 자동 로드·`localStorage` 저장 확인, "일정 추가" → Untitled item 추가(4 items), "요약 복사" → 토스트 `Copied to clipboard.` 확인, "요약 인쇄" → **1페이지 PDF** 생성(`evidence/print-report-sample.pdf`, 첫 페이지 텍스트 확인). 일정 카드의 현지 시간·상태가 도시별로 정확
- **발견·수정한 버그**: ① 영업일 상세의 "Holidays skipped"에 공휴일 이름이 `undefined`로 나오던 문제(공휴일 배열 참조 오류) → `2a3c7c7` 수정 후 "Dec 25 (Fri) Christmas Day, Jan 1 (Fri) New Year's Day" 확인 ② 겹침 지도 480개 `<button>`이 접근성 트리에 노출되던 문제 → `<span>`으로 변경 ③ 다크 모드 활성 탭·기본 버튼·선택 세그먼트의 흰 글씨 대비 보완 ④ 24시간 축 끝 라벨 `24:00` 추가
- **390px 모바일**: 임시 `_preview390.html` iframe(390×844)으로 4탭 모두 `clientWidth 375 = scrollWidth 375`, 가로 넘침 0건(탭 스크롤러·표 내부 스크롤 제외) 확인 후 임시 파일 삭제·라이브 404 확인. 모바일 화면에서 플래너 상단·조작부·결과 카드 육안 확인
- **다크 모드**: 전환·복귀 확인, 한국어 다크 스크린샷 확보
- **PWA**: Service Worker `activated`(scope `…/timezone-business-day-lab/`), Cache Storage `tbd-v3` 10개 항목 확인, manifest 200
- **GA4 `G-DNGVSZ3SN9`** dataLayer 실측: `timezone_compare`(preset global·6개 도시·60분), `bizdays_calculate`(between/KR/9), `date_calculate`(add·months·6), `tab_switch`, `example_click`, `schedule_add`, `copy_summary`, `print_summary`, **`affiliate_click`**(`item: travel-adapter`, `network: aliexpress`, `affiliate_tracking_id: utility-timezone-gear`), **`gumroad_click`**(`product: 2027-minimalist-planner`), `lang_switch`, `theme_switch` — all buffers confirmed via `window.dataLayer`

## 알리익스프레스 제휴 (`utility-timezone-gear`, Link Generator Ship to Korea + United States 경고 없음)
| # | 상품 | item | 제휴 링크 |
|---|---|---|---|
| 1 | 【A42F】Universal Travel Charger Adapter (US/EU/UK/AU plugs, USB-C + dual USB-A) | 1005013235993946 | https://s.click.aliexpress.com/e/_c3uRezGp |
| 2 | Digital Alarm Clock with LED Display & Large Clear Numbers | 1005013505873992 | https://s.click.aliexpress.com/e/_c2RWTEPF |
| 3 | WiWU Travel Electronic Organizer Case | 1005005512975246 | https://s.click.aliexpress.com/e/_c3p7TC6t |
| 4 | Lenovo Portable Foldable Laptop Riser (8 angles) | 1005013247422430 | https://s.click.aliexpress.com/e/_c3TxgPwd |
| 5 | BAGSMART Compression Packing Cubes Set | 1005007426667055 | https://s.click.aliexpress.com/e/_c3uVVCvB |

- 5개 모두 302 → 해당 `item/<ID>`·`aff_fsk`·`sk` 일치, 최종 상품 페이지 200. 라이브 `#gear-1` 클릭 → 새 탭 `ko.aliexpress.com/item/1005013235993946.html?...aff_fsk=_c3uRezGp...` 열림(4.9★ 700+ sold, ₩13,900, 배송 Dec 29–Jan 5) 확인
- 모든 카드 `rel="sponsored nofollow noopener"` + EN/KR 고지문, `affiliate_click`에 `affiliate_tracking_id: utility-timezone-gear` 전송

## Search Console (come0100@gmail.com)
- 속성 `https://come0100-jpg.github.io/timezone-business-day-lab/` 추가 → **소유권 자동 확인**(HTML 태그, Google 애널리틱스)
- `sitemap.xml` 제출 — 첫 수집 상태 "가져올 수 없음"(0페이지), 기존 12곳처럼 다음 날 "성공" 전환 재확인 필요
- URL 검사 → 홈 URL **색인 생성 요청 완료**("URL이 우선순위 크롤링 대기열에 추가되었습니다")
- 증빙: `evidence/search-console-verified.png`·`search-console-sitemap.png`·`search-console-index-requested.png`

## 상호 링크 (기존 12곳 푸터에 13호 링크 추가·재배포, 라이브 반영 확인)
`everyday-smart-tools` `2579c43` · `creator-text-tools` `faa4f92` · `quick-file-converter` `17f937f` · `marathon-pace-lab` `34b621b` · `qr-share-kit` `90ff5c4` · `global-size-unit-converter` `49461f9` · `runlog-shoe-mileage` `afb61b4` · `global-trip-cost-planner` `63da002` · `kr-benefit-calculator` `15c3dbb` · `pay-loan-lab` `e3fd969` · `calorie-fasting-lab` `3fde75e` · `subscription-audit-lab` `f39bf0a`
- 12곳 모두 라이브 HTML에서 `timezone-business-day-lab/` 링크 1건씩 확인. 새 사이트 푸터에는 기존 12곳 + 네이버·영문 블로그 + Gumroad 5종·스토어 링크

## 스크린샷·증빙 파일
- `evidence/desktop-planner-top-en.png` (1920×945, EN 라이트, 플래너 상단) · `desktop-planner-overlap.png` · `desktop-planner-golden.png`
- `evidence/dark-mode-ko.png` (한국어 다크)
- `evidence/mobile-390-planner.png` · `mobile-390-planner-controls.png` · `mobile-390-planner-result.png` (390px iframe, 395×848 캡처)
- `downloads/timezone-business-day-lab-desktop.png` (1920×945) · `downloads/timezone-business-day-lab-mobile.png` (395×848)
- `evidence/print-report-sample.pdf` (1페이지) · `evidence/verification-results.json`

## 미확인 / 후속
- Search Console 사이트맵 "가져올 수 없음" → "성공" 전환은 다음 날 재확인 필요
- GitHub Pages CDN `max-age=600`으로 배포 직후 최대 10분간 이전 자산이 보일 수 있음
- 공휴일은 공식 2026–2027년 발표 기준이며 추후 지정되는 임시공휴일은 미반영(화면에 안내)
- 저장소 생성과 Pages 활성화는 GitHub App 토큰 403으로 브라우저 `@come0100-jpg` 세션에서 수행(기존 방식과 동일)
- 브라우저 세션은 `browser_close`로 종료
