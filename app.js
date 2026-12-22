/* Global Timezone & Business Day Lab — app.js
 * Static, client-side calculators:
 *   #planner   World clock & meeting overlap planner (IANA time zones, DST, 09–18 business hours)
 *   #bizdays   Business days, working days & D-Day calculator (2026–2027 KR / US holidays)
 *   #datecalc  Date add/subtract & date difference calculator
 *   #schedule  Meeting / travel / remote-work schedule summary (copy, print, localStorage)
 * Inputs are kept only in this browser (localStorage). No data leaves the page.
 */
(function () {
  'use strict';

  var TAB_IDS = ['planner', 'bizdays', 'datecalc', 'schedule'];
  var DEFAULT_LANG = 'en';
  var STORE_LANG = 'tbd-lang';
  var STORE_THEME = 'tbd-theme';
  var STORE_PLANNER = 'tbd-planner';
  var STORE_SCHEDULE = 'tbd-schedule';
  var AFFILIATE_TRACKING_ID = 'utility-timezone-gear';
  var PAGE_URL = 'https://come0100-jpg.github.io/timezone-business-day-lab/';

  /* =====================================================================
   * 1. Data: cities, presets, holidays
   * ===================================================================== */

  var WD = {
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    ko: ['일', '월', '화', '수', '목', '금', '토']
  };
  var MON = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월']
  };

  var CITIES = [
    /* East Asia */
    { id: 'seoul', tz: 'Asia/Seoul', en: 'Seoul', ko: '서울' },
    { id: 'tokyo', tz: 'Asia/Tokyo', en: 'Tokyo', ko: '도쿄' },
    { id: 'beijing', tz: 'Asia/Shanghai', en: 'Beijing', ko: '베이징' },
    { id: 'hongkong', tz: 'Asia/Hong_Kong', en: 'Hong Kong', ko: '홍콩' },
    { id: 'taipei', tz: 'Asia/Taipei', en: 'Taipei', ko: '타이베이' },
    /* Southeast & South Asia */
    { id: 'singapore', tz: 'Asia/Singapore', en: 'Singapore', ko: '싱가포르' },
    { id: 'bangkok', tz: 'Asia/Bangkok', en: 'Bangkok', ko: '방콕' },
    { id: 'jakarta', tz: 'Asia/Jakarta', en: 'Jakarta', ko: '자카르타' },
    { id: 'manila', tz: 'Asia/Manila', en: 'Manila', ko: '마닐라' },
    { id: 'hcmc', tz: 'Asia/Ho_Chi_Minh', en: 'Ho Chi Minh City', ko: '호찌민' },
    { id: 'mumbai', tz: 'Asia/Kolkata', en: 'Mumbai', ko: '뭄바이' },
    { id: 'delhi', tz: 'Asia/Kolkata', en: 'New Delhi', ko: '뉴델리' },
    /* Middle East & Africa */
    { id: 'dubai', tz: 'Asia/Dubai', en: 'Dubai', ko: '두바이' },
    { id: 'riyadh', tz: 'Asia/Riyadh', en: 'Riyadh', ko: '리야드' },
    { id: 'telaviv', tz: 'Asia/Jerusalem', en: 'Tel Aviv', ko: '텔아비브' },
    { id: 'istanbul', tz: 'Europe/Istanbul', en: 'Istanbul', ko: '이스탄불' },
    { id: 'cairo', tz: 'Africa/Cairo', en: 'Cairo', ko: '카이로' },
    { id: 'nairobi', tz: 'Africa/Nairobi', en: 'Nairobi', ko: '나이로비' },
    { id: 'lagos', tz: 'Africa/Lagos', en: 'Lagos', ko: '라고스' },
    { id: 'johannesburg', tz: 'Africa/Johannesburg', en: 'Johannesburg', ko: '요하네스버그' },
    /* Europe */
    { id: 'london', tz: 'Europe/London', en: 'London', ko: '런던' },
    { id: 'paris', tz: 'Europe/Paris', en: 'Paris', ko: '파리' },
    { id: 'berlin', tz: 'Europe/Berlin', en: 'Berlin', ko: '베를린' },
    { id: 'amsterdam', tz: 'Europe/Amsterdam', en: 'Amsterdam', ko: '암스테르담' },
    { id: 'brussels', tz: 'Europe/Brussels', en: 'Brussels', ko: '브뤼셀' },
    { id: 'zurich', tz: 'Europe/Zurich', en: 'Zurich', ko: '취리히' },
    { id: 'madrid', tz: 'Europe/Madrid', en: 'Madrid', ko: '마드리드' },
    { id: 'rome', tz: 'Europe/Rome', en: 'Rome', ko: '로마' },
    { id: 'stockholm', tz: 'Europe/Stockholm', en: 'Stockholm', ko: '스톡홀름' },
    { id: 'warsaw', tz: 'Europe/Warsaw', en: 'Warsaw', ko: '바르샤바' },
    { id: 'lisbon', tz: 'Europe/Lisbon', en: 'Lisbon', ko: '리스본' },
    { id: 'moscow', tz: 'Europe/Moscow', en: 'Moscow', ko: '모스크바' },
    /* North America */
    { id: 'newyork', tz: 'America/New_York', en: 'New York', ko: '뉴욕' },
    { id: 'toronto', tz: 'America/Toronto', en: 'Toronto', ko: '토론토' },
    { id: 'chicago', tz: 'America/Chicago', en: 'Chicago', ko: '시카고' },
    { id: 'denver', tz: 'America/Denver', en: 'Denver', ko: '덴버' },
    { id: 'losangeles', tz: 'America/Los_Angeles', en: 'Los Angeles', ko: '로스앤젤레스' },
    { id: 'sanfrancisco', tz: 'America/Los_Angeles', en: 'San Francisco', ko: '샌프란시스코' },
    { id: 'vancouver', tz: 'America/Vancouver', en: 'Vancouver', ko: '밴쿠버' },
    { id: 'honolulu', tz: 'Pacific/Honolulu', en: 'Honolulu', ko: '호놀룰루' },
    { id: 'anchorage', tz: 'America/Anchorage', en: 'Anchorage', ko: '앵커리지' },
    /* Latin America */
    { id: 'mexicocity', tz: 'America/Mexico_City', en: 'Mexico City', ko: '멕시코시티' },
    { id: 'bogota', tz: 'America/Bogota', en: 'Bogotá', ko: '보고타' },
    { id: 'lima', tz: 'America/Lima', en: 'Lima', ko: '리마' },
    { id: 'saopaulo', tz: 'America/Sao_Paulo', en: 'São Paulo', ko: '상파울루' },
    { id: 'buenosaires', tz: 'America/Argentina/Buenos_Aires', en: 'Buenos Aires', ko: '부에노스아이레스' },
    { id: 'santiago', tz: 'America/Santiago', en: 'Santiago', ko: '산티아고' },
    /* Oceania */
    { id: 'sydney', tz: 'Australia/Sydney', en: 'Sydney', ko: '시드니' },
    { id: 'melbourne', tz: 'Australia/Melbourne', en: 'Melbourne', ko: '멜버른' },
    { id: 'auckland', tz: 'Pacific/Auckland', en: 'Auckland', ko: '오클랜드' }
  ];

  var CITY_BY_ID = {};
  for (var ci = 0; ci < CITIES.length; ci++) { CITY_BY_ID[CITIES[ci].id] = CITIES[ci]; }

  var REGIONS = [
    { en: 'East Asia', ko: '동아시아', ids: ['seoul', 'tokyo', 'beijing', 'hongkong', 'taipei'] },
    { en: 'Southeast & South Asia', ko: '동남아·남아시아', ids: ['singapore', 'bangkok', 'jakarta', 'manila', 'hcmc', 'mumbai', 'delhi'] },
    { en: 'Middle East & Africa', ko: '중동·아프리카', ids: ['dubai', 'riyadh', 'telaviv', 'istanbul', 'cairo', 'nairobi', 'lagos', 'johannesburg'] },
    { en: 'Europe', ko: '유럽', ids: ['london', 'paris', 'berlin', 'amsterdam', 'brussels', 'zurich', 'madrid', 'rome', 'stockholm', 'warsaw', 'lisbon', 'moscow'] },
    { en: 'North America', ko: '북미', ids: ['newyork', 'toronto', 'chicago', 'denver', 'losangeles', 'sanfrancisco', 'vancouver', 'honolulu', 'anchorage'] },
    { en: 'Latin America', ko: '중남미', ids: ['mexicocity', 'bogota', 'lima', 'saopaulo', 'buenosaires', 'santiago'] },
    { en: 'Oceania', ko: '오세아니아', ids: ['sydney', 'melbourne', 'auckland'] }
  ];

  var PRESETS = {
    apac: ['seoul', 'tokyo', 'singapore', 'sydney'],
    europe: ['seoul', 'london', 'paris', 'berlin'],
    americas: ['seoul', 'newyork', 'losangeles', 'chicago'],
    global: ['seoul', 'newyork', 'london', 'dubai', 'singapore', 'sydney']
  };

  /* Holidays — official 2026–2027 calendars (KR: 월력요항 + 관공서의 공휴일에 관한 규정, incl. substitute holidays;
   * US: OPM federal holidays, observed dates). Each entry: [English name, Korean name]. */
  var HOLIDAYS = {
    KR: {
      2026: {
        '2026-01-01': ['New Year\'s Day', '신정'],
        '2026-02-16': ['Seollal Holiday (day before)', '설날 연휴'],
        '2026-02-17': ['Seollal (Lunar New Year)', '설날'],
        '2026-02-18': ['Seollal Holiday (day after)', '설날 연휴'],
        '2026-03-01': ['Independence Movement Day', '3·1절'],
        '2026-03-02': ['Substitute Holiday (Independence Movement Day)', '대체공휴일 (3·1절)'],
        '2026-05-01': ['Labour Day', '노동절'],
        '2026-05-05': ['Children\'s Day', '어린이날'],
        '2026-05-24': ['Buddha\'s Birthday', '부처님오신날'],
        '2026-05-25': ['Substitute Holiday (Buddha\'s Birthday)', '대체공휴일 (부처님오신날)'],
        '2026-06-03': ['Local Election Day', '전국동시지방선거일'],
        '2026-06-06': ['Memorial Day', '현충일'],
        '2026-07-17': ['Constitution Day', '제헌절'],
        '2026-08-15': ['Liberation Day', '광복절'],
        '2026-08-17': ['Substitute Holiday (Liberation Day)', '대체공휴일 (광복절)'],
        '2026-09-24': ['Chuseok Holiday (day before)', '추석 연휴'],
        '2026-09-25': ['Chuseok (Korean Thanksgiving)', '추석'],
        '2026-09-26': ['Chuseok Holiday (day after)', '추석 연휴'],
        '2026-10-03': ['National Foundation Day', '개천절'],
        '2026-10-05': ['Substitute Holiday (National Foundation Day)', '대체공휴일 (개천절)'],
        '2026-10-09': ['Hangul Day', '한글날'],
        '2026-12-25': ['Christmas Day', '기독탄신일']
      },
      2027: {
        '2027-01-01': ['New Year\'s Day', '신정'],
        '2027-02-06': ['Seollal Holiday (day before)', '설날 연휴'],
        '2027-02-07': ['Seollal (Lunar New Year)', '설날'],
        '2027-02-08': ['Seollal Holiday (day after)', '설날 연휴'],
        '2027-02-09': ['Substitute Holiday (Seollal)', '대체공휴일 (설날)'],
        '2027-03-01': ['Independence Movement Day', '3·1절'],
        '2027-05-01': ['Labour Day', '노동절'],
        '2027-05-03': ['Substitute Holiday (Labour Day)', '대체공휴일 (노동절)'],
        '2027-05-05': ['Children\'s Day', '어린이날'],
        '2027-05-13': ['Buddha\'s Birthday', '부처님오신날'],
        '2027-06-06': ['Memorial Day', '현충일'],
        '2027-07-17': ['Constitution Day', '제헌절'],
        '2027-07-19': ['Substitute Holiday (Constitution Day)', '대체공휴일 (제헌절)'],
        '2027-08-15': ['Liberation Day', '광복절'],
        '2027-08-16': ['Substitute Holiday (Liberation Day)', '대체공휴일 (광복절)'],
        '2027-09-14': ['Chuseok Holiday (day before)', '추석 연휴'],
        '2027-09-15': ['Chuseok (Korean Thanksgiving)', '추석'],
        '2027-09-16': ['Chuseok Holiday (day after)', '추석 연휴'],
        '2027-10-03': ['National Foundation Day', '개천절'],
        '2027-10-04': ['Substitute Holiday (National Foundation Day)', '대체공휴일 (개천절)'],
        '2027-10-09': ['Hangul Day', '한글날'],
        '2027-10-11': ['Substitute Holiday (Hangul Day)', '대체공휴일 (한글날)'],
        '2027-12-25': ['Christmas Day', '기독탄신일'],
        '2027-12-27': ['Substitute Holiday (Christmas Day)', '대체공휴일 (기독탄신일)']
      }
    },
    US: {
      2026: {
        '2026-01-01': ['New Year\'s Day', '신정'],
        '2026-01-19': ['Birthday of Martin Luther King, Jr.', '마틴 루서 킹 주니어의 날'],
        '2026-02-16': ['Washington\'s Birthday (Presidents\' Day)', '워싱턴 생일 (대통령의 날)'],
        '2026-05-25': ['Memorial Day', '메모리얼 데이'],
        '2026-06-19': ['Juneteenth National Independence Day', '준틴스 데이'],
        '2026-07-03': ['Independence Day (observed)', '독립기념일 (대체)'],
        '2026-09-07': ['Labor Day', '노동절'],
        '2026-10-12': ['Columbus Day', '콜럼버스 데이'],
        '2026-11-11': ['Veterans Day', '재향군인의 날'],
        '2026-11-26': ['Thanksgiving Day', '추수감사절'],
        '2026-12-25': ['Christmas Day', '크리스마스']
      },
      2027: {
        '2027-01-01': ['New Year\'s Day', '신정'],
        '2027-01-18': ['Birthday of Martin Luther King, Jr.', '마틴 루서 킹 주니어의 날'],
        '2027-02-15': ['Washington\'s Birthday (Presidents\' Day)', '워싱턴 생일 (대통령의 날)'],
        '2027-05-31': ['Memorial Day', '메모리얼 데이'],
        '2027-06-18': ['Juneteenth National Independence Day (observed)', '준틴스 데이 (대체)'],
        '2027-07-05': ['Independence Day (observed)', '독립기념일 (대체)'],
        '2027-09-06': ['Labor Day', '노동절'],
        '2027-10-11': ['Columbus Day', '콜럼버스 데이'],
        '2027-11-11': ['Veterans Day', '재향군인의 날'],
        '2027-11-25': ['Thanksgiving Day', '추수감사절'],
        '2027-12-24': ['Christmas Day (observed)', '크리스마스 (대체)']
      }
    }
  };

  /* =====================================================================
   * 2. Strings (en, ko)
   * ===================================================================== */

  var STR = {
    skipLink: ['Skip to content', '본문으로 건너뛰기'],
    brand: ['Global Timezone & Business Day Lab', '세계 시차·영업일 랩'],
    brandTag: ['Time zones · Business days · Date math', '세계 시차 · 영업일 · 날짜 계산'],
    themeDark: ['Dark', '다크'],
    themeLight: ['Light', '라이트'],

    heroKicker: ['Global scheduling reference · 2026–2027', '글로벌 일정 참고 도구 · 2026~2027'],
    heroTitle: ['Meet across time zones without the mental math', '머릿속 시간 계산 없이, 세계 어디든 회의 시간을 잡으세요'],
    heroSub: ['Compare local times across major cities with automatic daylight saving, see the best overlap inside 09:00–18:00 business hours, count business days and D-Day with Korean and US holidays, add or subtract dates, and put it all into a printable schedule summary.', '주요 도시의 현지 시간을 서머타임까지 자동 반영해 비교하고, 업무시간(09~18시) 안에서 가장 겹치는 회의 시간대를 찾아 드립니다. 2026~2027년 한국·미국 공휴일을 반영한 영업일·D-Day 계산, 날짜 더하기·빼기·차이 계산, 복사·인쇄용 일정 요약까지 한 화면에 담았습니다.'],
    heroChip1: ['Timezone overlap planner', '시차 겹침 플래너'],
    heroChip2: ['Business days & D-Day', '영업일·D-Day 계산'],
    heroChip3: ['Date add & difference', '날짜 더하기·차이'],
    heroChip4: ['Schedule summary', '일정 요약 리포트'],
    heroNotice: ['Time zone offsets follow your browser\'s IANA timezone database, so daylight saving changes are applied automatically. Holiday dates follow official 2026–2027 announcements — substitute and temporary holidays can change by government decision, so confirm before booking travel or setting deadlines.', '시차는 브라우저의 IANA 시간대 데이터베이스를 따르므로 서머타임 변경이 자동 반영됩니다. 공휴일은 2026~2027년 공식 발표 기준이며, 대체공휴일·임시공휴일은 정부 결정에 따라 바뀔 수 있으니 출장 예약이나 마감일 설정 전에 공식 달력을 확인하세요.'],

    tabPlanner: ['Timezone planner', '시차 플래너'],
    tabPlannerSub: ['World meeting overlap', '회의 겹침 시간대'],
    tabBizdays: ['Business days', '영업일 계산'],
    tabBizdaysSub: ['Holidays · D-Day', '공휴일 · 디데이'],
    tabDatecalc: ['Date calculator', '날짜 계산'],
    tabDatecalcSub: ['Add · subtract · diff', '더하기·빼기·차이'],
    tabSchedule: ['Schedule report', '일정 요약'],
    tabScheduleSub: ['Save · copy · print', '저장·복사·인쇄'],

    /* ---- Planner ---- */
    plTitle: ['World clock & meeting overlap planner', '세계 시차 & 회의 최적 시간 플래너'],
    plLead: ['Pick a reference city, date and time, then add the cities you need to meet. Each city shows its local time, UTC offset and daylight saving status, and the overlap map highlights when everyone — or as many people as possible — is inside 09:00–18:00.', '기준 도시와 날짜·시간을 고른 뒤 함께 회의할 도시를 추가하세요. 도시별 현지 시간·UTC 오프셋·서머타임 여부를 보여 주고, 업무시간(09~18시) 안에 최대한 많은 도시가 겹치는 시간대를 한눈에 표시합니다.'],
    plInputTitle: ['Date, time & cities', '날짜·시간·도시 선택'],
    plRefCity: ['Reference city', '기준 도시'],
    plDate: ['Date (reference city)', '날짜 (기준 도시 기준)'],
    plTime: ['Time (reference city)', '시간 (기준 도시 기준)'],
    plDuration: ['Meeting length', '회의 소요 시간'],
    dur30: ['30 minutes', '30분'],
    dur45: ['45 minutes', '45분'],
    dur60: ['1 hour', '1시간'],
    dur90: ['1.5 hours', '1시간 30분'],
    dur120: ['2 hours', '2시간'],
    plNowBtn: ['Use current time', '지금 시간 사용'],
    plPresetTitle: ['Quick city sets', '빠른 도시 조합'],
    presetApac: ['Asia–Pacific', '아시아·태평양'],
    presetEurope: ['Korea–Europe', '한국·유럽'],
    presetAmericas: ['Korea–Americas', '한국·미주'],
    presetGlobal: ['Global 6', '글로벌 6개 도시'],
    plSelectedTitle: ['Selected cities', '선택한 도시'],
    plAddCity: ['Add a city', '도시 추가'],
    addBtn: ['Add', '추가'],
    plDstNote: ['Times are computed from the IANA timezone database built into your browser (Intl.DateTimeFormat), so daylight saving time changes are applied automatically for every date.', '시간은 브라우저에 내장된 IANA 시간대 데이터베이스(Intl.DateTimeFormat)로 계산하므로 날짜별 서머타임 변경이 자동 반영됩니다.'],
    plResultBadge: ['TIMEZONE COMPARE', '시차 비교 결과'],
    plResultTitle: ['Meeting time across cities', '도시별 회의 시간'],
    plBestLabel: ['Best overlap for this day', '이 날짜의 최적 겹침 시간'],
    plNowCountLabel: ['Cities free for this meeting', '이 회의에 참석 가능한 도시'],
    plGridTitle: ['24-hour overlap map', '24시간 겹침 지도'],
    plGridLead: ['Rows are selected cities and columns are the 24 hours of the reference city\'s day (15-minute cells). Tap any column to jump the slider to that time.', '행은 선택한 도시, 열은 기준 도시 하루 24시간(15분 칸)입니다. 열을 누르면 슬라이더가 그 시간으로 이동합니다.'],
    lgBusiness: ['Business hours (09–18, weekday)', '업무시간 (평일 09~18시)'],
    lgAwake: ['Awake / off hours (07–09, 18–22)', '생활 시간 (07~09, 18~22시)'],
    lgNight: ['Night (22–07)', '야간 (22~07시)'],
    lgWeekend: ['Weekend', '주말'],
    plGoldenTitle: ['Golden time windows', '황금 시간대 추천'],
    plGoldenLead: ['Start times on this date when the largest number of selected cities can join a meeting that fits completely inside 09:00–18:00 local time on a weekday.', '선택한 도시 중 가장 많은 곳이 현지 평일 업무시간(09~18시) 안에 회의를 끝까지 마칠 수 있는 시작 시간대입니다.'],

    stBusiness: ['In business hours', '업무시간 내'],
    stPartial: ['Starts in business hours, ends after 18:00', '업무시간에 시작하지만 18시 이후 종료'],
    stOff: ['Off hours', '생활 시간 (업무시간 밖)'],
    stNight: ['Night', '야간'],
    stWeekend: ['Weekend', '주말'],
    stGap: ['DST jump — time does not exist', '서머타임 전환으로 없는 시각'],
    dstBadge: ['DST', '서머타임'],
    bestNone: ['No slot with business-hour overlap', '업무시간이 겹치는 시간대 없음'],
    bestWindowFmt: ['Best window {start}–{end} ({city} time)', '최적 구간 {start}–{end} ({city} 기준)'],
    fitNoteSome: ['In business hours: {in}. Outside 09:00–18:00: {out}.', '업무시간(09~18시): {in}. 업무시간 밖: {out}.'],
    fitNoteAll: ['All selected cities can join this meeting inside business hours.', '선택한 모든 도시가 업무시간 안에 회의를 잡을 수 있습니다.'],
    fitNoteNone: ['No selected city is inside business hours at this time.', '이 시간에는 선택한 도시 중 업무시간 안에 있는 곳이 없습니다.'],
    goldenUse: ['Use', '적용'],
    goldenStartFmt: ['start {a}–{b}', '시작 {a}–{b}'],
    goldenInFmt: ['In business hours: {list}', '업무시간 도시: {list}'],
    goldenOffFmt: ['Outside: {list}', '업무시간 밖: {list}'],
    goldenNo: ['No 09:00–18:00 overlap on this date for the selected cities. Try another date or add/remove cities.', '이 날짜에는 선택한 도시들의 09~18시 겹침 시간대가 없습니다. 다른 날짜를 선택하거나 도시를 조정해 보세요.'],
    cityRemoveAria: ['Remove {city}', '{city} 삭제'],

    /* ---- Bizdays ---- */
    bdTitle: ['Business days, working days & D-Day calculator', '영업일·근무일·D-Day 계산기'],
    bdLead: ['Count business days between two dates, add or subtract N business days, or check a D-Day countdown. Weekends and the 2026–2027 public holidays of Korea and the United States are skipped automatically.', '두 날짜 사이 영업일 수를 세거나, 기준일에서 N영업일 후·전 날짜를 구하거나, 디데이를 확인하세요. 주말과 2026~2027년 한국·미국 공휴일을 자동으로 제외합니다.'],
    bdInputTitle: ['Choose a calculation', '계산 종류 선택'],
    bdModeLabel: ['Calculation', '계산 종류'],
    bdModeBetween: ['Business days between two dates', '두 날짜 사이 영업일 수'],
    bdModeAdd: ['Add or subtract N business days', 'N영업일 후·전 날짜'],
    bdModeDday: ['D-Day countdown', 'D-Day 디데이'],
    bdJuriLabel: ['Holiday calendar', '공휴일 기준'],
    bdJuriKr: ['South Korea', '한국'],
    bdJuriUs: ['United States', '미국'],
    bdJuriBoth: ['KR + US', '한국+미국'],
    bdJuriNone: ['Weekends only', '주말만 제외'],
    bdStartDate: ['Start date', '시작일'],
    bdEndDate: ['End date', '종료일'],
    bdBetweenNote: ['Both the start and end dates are counted when they are business days.', '시작일과 종료일 모두 영업일이면 각각 포함해 셉니다.'],
    bdNLabel: ['Business days (N)', '영업일 수 (N)'],
    bdDirAfter: ['After (+N)', '후 (+N)'],
    bdDirBefore: ['Before (−N)', '전 (−N)'],
    bdIncludeStart: ['Count the start date if it is a business day', '시작일이 영업일이면 1일째로 계산'],
    bdTargetDate: ['Target date', '목표 날짜 (디데이)'],
    bdTodayDate: ['Today (base date)', '오늘 (기준일)'],
    bdCalcBtn: ['Calculate', '계산하기'],
    bdExampleBtn: ['Load example', '예시 불러오기'],
    bdNote: ['Holiday data covers the official 2026–2027 calendars only. Substitute holidays and temporary holidays can change by government decision, so confirm critical deadlines with the official calendar.', '공휴일 데이터는 공식 발표된 2026~2027년 달력만 포함합니다. 대체공휴일·임시공휴일은 정부 결정에 따라 바뀔 수 있으니 중요한 마감일은 공식 달력에서 확인하세요.'],
    bdResultBadge: ['BUSINESS DAYS', '영업일 계산 결과'],
    bdResultTitle: ['Result', '결과'],
    bdResultNote: ['Counts assume a Monday–Friday work week. Public holidays that fall on a Saturday or Sunday are already excluded as weekend days. Private companies, schools and other countries may have different holidays.', '월~금 주 5일 근무를 기준으로 셉니다. 토·일요일과 겹친 공휴일은 주말로 이미 제외되어 중복 차감하지 않습니다. 민간 기업·학교·다른 국가는 공휴일이 다를 수 있습니다.'],
    bdHolTitle: ['2026–2027 public holidays', '2026~2027년 공휴일 목록'],
    bdHolViewLabel: ['Show calendar', '달력 선택'],
    holKr2026: ['South Korea 2026', '한국 2026'],
    holKr2027: ['South Korea 2027', '한국 2027'],
    holUs2026: ['United States 2026', '미국 2026'],
    holUs2027: ['United States 2027', '미국 2027'],
    bdHolColDate: ['Date', '날짜'],
    bdHolColDay: ['Day', '요일'],
    bdHolColName: ['Holiday', '공휴일'],
    bdHolSource: ['Sources: South Korea — 2026 and 2027 monthly calendars (월력요항) by the Korea AeroSpace Administration and the Regulations on Public Holidays of Government Offices (including Labour Day and Constitution Day added in 2026, and the June 3, 2026 local election day). United States — U.S. Office of Personnel Management (OPM) federal holiday schedules with observed dates.', '출처: 한국 — 우주항공청 2026·2027년 월력요항 및 「관공서의 공휴일에 관한 규정」(2026년부터 추가된 노동절·제헌절, 2026년 6월 3일 전국동시지방선거일 포함). 미국 — 미국 인사관리처(OPM) 연방 공휴일 일정(대체 휴일 반영).'],

    bdResultLabelBetween: ['Business days', '영업일 수'],
    bdResultLabelAdd: ['Result date', '결과 날짜'],
    bdResultLabelDday: ['D-Day', 'D-Day'],
    bdMTotalDays: ['Calendar days', '총 달력일'],
    bdMWeekdays: ['Weekdays (Mon–Fri)', '평일 (월~금)'],
    bdMWeekends: ['Weekend days', '주말'],
    bdMHolidays: ['Holidays on weekdays', '평일 공휴일'],
    bdMDaysMoved: ['Calendar days moved', '이동한 달력일'],
    bdMWeeksDays: ['Weeks & days', '주·일'],
    bdMBizRemaining: ['Business days remaining', '남은 영업일'],
    bdMBizPassed: ['Business days passed', '지난 영업일'],
    bdSwapNote: ['dates swapped', '날짜 순서를 바꿈'],
    bdDetailPeriodFmt: ['Period: {a} → {b} ({n} calendar days)', '기간: {a} → {b} (달력일 {n}일)'],
    bdDetailFirstBiz: ['First business day: {d}', '첫 영업일: {d}'],
    bdDetailLastBiz: ['Last business day: {d}', '마지막 영업일: {d}'],
    bdDetailNoBiz: ['No business days in this period.', '이 기간에는 영업일이 없습니다.'],
    bdDetailSkipped: ['Holidays skipped: {list}', '건너뛴 공휴일: {list}'],
    bdDetailNoHoliday: ['No weekday public holiday in this period.', '이 기간에 평일 공휴일은 없습니다.'],
    bdOutsideWarn: ['Some dates are outside the 2026–2027 holiday data — outside that range only weekends are excluded.', '2026~2027년 공휴일 데이터 범위를 벗어난 날짜가 있습니다. 그 범위 밖은 주말만 제외했습니다.'],
    bdBetweenSubFmt: ['{a} → {b}', '{a} → {b}'],
    bdSubAddFmt: ['{dir} {n} business days from {start}', '{start} 기준 {dir} {n}영업일'],
    bdAddOrigin: ['Start: {d}', '시작일: {d}'],
    bdAddResult: ['Result: {d}', '결과일: {d}'],
    bdNoResult: ['Enter valid dates to see a result.', '날짜를 입력하면 결과가 표시됩니다.'],
    bdDdaySubFmt: ['Target: {d}', '목표일: {d}'],
    bdDdayDetailFmt: ['Today (base date): {t} · Target: {d}', '오늘(기준일): {t} · 목표일: {d}'],

    /* ---- Datecalc ---- */
    dcTitle: ['Date calculator: add, subtract & difference', '날짜 계산기: 더하기·빼기·차이'],
    dcLead: ['Add or subtract days, weeks, months or years from any date, or measure the time between two dates in days, weeks, hours, minutes and calendar years–months–days.', '아무 날짜에 일·주·개월·연을 더하거나 빼고, 두 날짜 사이 기간을 일·주·시간·분과 달력 기준 연·개월·일로 계산하세요.'],
    dcAddTitle: ['Add or subtract from a date', '날짜 더하기·빼기'],
    dcBaseDate: ['Start date', '기준 날짜'],
    dcAmount: ['Amount', '수치'],
    dcOpLabel: ['Operation', '연산'],
    dcAdd: ['Add (+)', '더하기 (+)'],
    dcSub: ['Subtract (−)', '빼기 (−)'],
    dcUnitLabel: ['Unit', '단위'],
    unitDays: ['Days', '일'],
    unitWeeks: ['Weeks', '주'],
    unitMonths: ['Months', '개월'],
    unitYears: ['Years', '년'],
    dcAddResultLabel: ['Result date', '결과 날짜'],
    dcPreset100d: ['+100 days', '+100일'],
    dcPreset6m: ['+6 months', '+6개월'],
    dcPreset1y: ['+1 year', '+1년'],
    dcAddNote: ['Month and year arithmetic clamps to the last day of the target month (for example Jan 31 + 1 month = Feb 28, or Feb 29 in a leap year).', '개월·연 계산은 대상 달의 마지막 날로 맞춥니다 (예: 1월 31일 + 1개월 = 2월 28일, 윤년이면 2월 29일).'],
    dcDiffTitle: ['Difference between two dates', '두 날짜 차이'],
    dcDateA: ['Date A', '날짜 A'],
    dcDateB: ['Date B', '날짜 B'],
    dcDiffLabel: ['Total days apart', '두 날짜 차이 (일)'],
    dcDiffNote: ['Calendar span is anchored at the earlier date: whole years and months are added first, then the remaining days. Hours and minutes assume midnight-to-midnight dates with no clock time.', '달력 기준 기간은 빠른 날짜부터 연·개월을 먼저 더한 뒤 남은 일수를 셉니다. 시간·분은 시각이 없는 0시 기준 날짜 간격으로 계산합니다.'],
    dcNoResult: ['Enter valid dates to see a result.', '날짜를 입력하면 결과가 표시됩니다.'],
    dcAddSummaryFmt: ['{base} {op} {amt} {unit} = {result}', '{base} {op} {amt} {unit} = {result}'],
    dcClampNote: ['(clamped to the last day of the target month)', '(대상 달의 마지막 날로 맞춤)'],
    dcAddSubFmt: ['{wd} · {d} days from the start date', '{wd} · 시작일과 {d}일 차이'],
    dcSameDay: ['Same date — 0 days apart.', '같은 날짜입니다 — 차이 0일.'],
    dcDirectionNote: ['Date B is earlier than Date A — absolute difference shown.', 'B가 A보다 앞선 날짜입니다 — 절댓값 차이를 표시합니다.'],
    dcMweeks: ['Weeks & days', '주·일'],
    dcMhours: ['Total hours', '총 시간'],
    dcMminutes: ['Total minutes', '총 분'],
    dcMcal: ['Calendar span', '달력 기준 기간'],
    dcMmonths: ['Whole months', '개월 수'],
    dcWeeksVal: ['{w} wk {d} d', '{w}주 {d}일'],
    dcHoursVal: ['{v} h', '{v}시간'],
    dcMinsVal: ['{v} min', '{v}분'],
    dcCalVal: ['{y} yr {m} mo {d} d', '{y}년 {m}개월 {d}일'],
    dcMonthsVal: ['{v} mo', '{v}개월'],
    dcMonthsSubFmt: ['{d} days extra', '남은 {d}일'],
    dcDetailFmt: ['Date A: {a} · Date B: {b}', '날짜 A: {a} · 날짜 B: {b}'],
    dcDiffSubFmt: ['{a} → {b}', '{a} → {b}'],

    /* ---- Schedule ---- */
    scTitle: ['Meeting, travel & remote-work schedule summary', '회의·출장·원격근무 일정 요약'],
    scLead: ['Save the meetings, trips and remote-work days you are planning, see the local time in every related city, and copy or print a clean schedule summary. Items stay in this browser only.', '계획 중인 회의·출장·원격근무 일정을 저장하고 관련 도시의 현지 시간을 확인한 뒤, 깔끔한 일정 요약을 복사하거나 인쇄하세요. 입력한 내용은 이 브라우저에만 저장됩니다.'],
    scFormTitle: ['Build a schedule item', '일정 만들기'],
    scItemTitle: ['Title', '제목'],
    scTitlePh: ['Global team sync', '글로벌 팀 주간 회의'],
    scTypeLabel: ['Type', '유형'],
    scTypeMeeting: ['Meeting', '회의'],
    scTypeTravel: ['Travel', '출장·여행'],
    scTypeRemote: ['Remote work', '원격근무'],
    scDateLabel: ['Date (reference city)', '날짜 (기준 도시 기준)'],
    scRefLabel: ['Reference city', '기준 도시'],
    scTimeLabel: ['Time', '시간'],
    scDurLabel: ['Minutes', '분'],
    scCitiesLabel: ['Related cities', '관련 도시'],
    scMemoLabel: ['Note (optional)', '메모 (선택)'],
    scMemoPh: ['Agenda, flight number, focus block…', '안건, 항공편명, 집중 작업 시간 등'],
    scAddBtn: ['Add to schedule', '일정 추가'],
    scFromPlannerBtn: ['Use current planner', '현재 플래너 설정 불러오기'],
    scClearBtn: ['Clear form', '입력 비우기'],
    scExampleBtn: ['Load example', '예시 불러오기'],
    scStorageNote: ['Saved only in this browser (localStorage). Nothing is sent anywhere.', '이 브라우저(localStorage)에만 저장됩니다. 어디에도 전송되지 않습니다.'],
    scListTitle: ['Saved schedule', '저장된 일정'],
    scEmpty: ['No schedule items yet. Add one on the left or load the example.', '저장된 일정이 없습니다. 왼쪽에서 추가하거나 예시를 불러오세요.'],
    scSummaryTitle: ['Schedule summary', '일정 요약'],
    copyBtn: ['Copy summary', '요약 복사'],
    printBtn: ['Print summary', '요약 인쇄'],
    gumroadKicker: ['DIGITAL DOWNLOAD', '디지털 상품'],
    gumroadTitle: ['2027 Minimalist Planner & Calendar (printable PDF)', '2027 미니멀리스트 플래너 & 캘린더 (인쇄용 PDF)'],
    gumroadDesc: ['A yearly, monthly and weekly planner set in a clean minimalist style — pair it with this schedule summary to plan travel, remote-work days and deadlines offline.', '연간·월간·주간으로 된 깔끔한 미니멀 플래너 세트입니다. 이 일정 요약과 함께 쓰면 출장·원격근무일·마감일을 오프라인에서도 정리할 수 있습니다.'],
    gumroadBtn: ['View on Gumroad ↗', 'Gumroad에서 보기 ↗'],
    gumroadStore: ['Whole store ↗', '전체 스토어 ↗'],
    scSummaryNote: ['Times are calculated with your browser\'s timezone database. Holiday results cover 2026–2027 only. Confirm travel, visa and work-hour rules with official sources before committing.', '시간은 브라우저 시간대 데이터베이스로 계산합니다. 공휴일 결과는 2026~2027년만 포함합니다. 출장·비자·근무시간 규정은 공식 자료로 확인하세요.'],

    scCountFmt: ['{n} items', '{n}개 일정'],
    scOpenPlannerBtn: ['Open in planner', '플래너에서 열기'],
    scRemoveBtn: ['Remove', '삭제'],
    scNoTitle: ['Untitled item', '제목 없는 일정'],
    scAddedToast: ['Added to the schedule.', '일정에 추가했습니다.'],
    scRemovedToast: ['Removed from the schedule.', '일정을 삭제했습니다.'],
    scFromPlannerToast: ['Loaded the current planner settings.', '현재 플래너 설정을 불러왔습니다.'],
    scClearedToast: ['Form cleared.', '입력 칸을 비웠습니다.'],
    scExampleToast: ['Example schedule loaded.', '예시 일정을 불러왔습니다.'],
    scDateNeeded: ['Pick a date first.', '먼저 날짜를 선택하세요.'],
    scDurMin: ['{n} min', '{n}분'],
    scWhenFmt: ['{date} · {range} ({city}, {offset})', '{date} · {range} ({city}, {offset})'],

    smHeader: ['Global Timezone & Business Day Lab — Schedule summary', '세계 시차·영업일 랩 — 일정 요약'],
    smGenerated: ['Generated: {time}', '생성 시각: {time}'],
    smNone: ['No schedule items saved yet.', '저장된 일정이 없습니다.'],
    smWhen: ['When', '일시'],
    smLocalTimes: ['Local times', '도시별 현지 시간'],
    smNote: ['Note', '메모'],
    smDuration: ['Duration', '소요 시간'],
    smLocalLineFmt: ['{city} — {date} · {range} ({offset}) [{status}]', '{city} — {date} · {range} ({offset}) [{status}]'],
    smWhenLineFmt: ['{date} · {range} ({city}, {offset})', '{date} · {range} ({city}, {offset})'],
    printTitle: ['Schedule summary', '일정 요약'],
    printMetaFmt: ['Generated {time} · {tz} · {url}', '생성 {time} · {tz} · {url}'],
    printFine: ['Times are calculated with the browser IANA timezone database (DST applied). Holiday data covers 2026–2027 official calendars only. Confirm travel and work-hour rules with official sources.', '시간은 브라우저의 IANA 시간대 데이터베이스로 계산했습니다(서머타임 반영). 공휴일 데이터는 2026~2027년 공식 발표 기준이며, 출장·근무 규정은 공식 자료로 확인하세요.'],

    /* ---- Shared ---- */
    copiedMsg: ['Copied to clipboard.', '클립보드에 복사했습니다.'],
    copyFailMsg: ['Copy failed — select the text manually.', '복사에 실패했습니다 — 텍스트를 직접 선택하세요.'],

    /* ---- FAQ ---- */
    faqTitle: ['Frequently asked questions', '자주 묻는 질문'],
    faq1Q: ['How does the calculator handle daylight saving time (DST)?', '서머타임(DST)은 어떻게 반영되나요?'],
    faq1A: ['Every conversion uses your browser\'s IANA timezone database through Intl.DateTimeFormat, not a fixed UTC offset. So when New York switches between EST (UTC−5) and EDT (UTC−4), or London between GMT and BST, the times and the 09:00–18:00 overlap map change automatically for the date you pick. The “DST” badge shows when the zone is observing daylight saving time on that date.', '모든 변환은 고정된 UTC 오프셋이 아니라 브라우저의 IANA 시간대 데이터베이스(Intl.DateTimeFormat)를 사용합니다. 그래서 뉴욕이 EST(UTC−5)와 EDT(UTC−4) 사이를 오가거나 런던이 GMT와 BST를 오갈 때, 선택한 날짜에 맞춰 시간과 09~18시 겹침 지도가 자동으로 바뀝니다. 선택한 날짜에 서머타임을 시행 중이면 “서머타임” 배지가 표시됩니다.'],
    faq2Q: ['What counts as a business day?', '영업일은 어떻게 세나요?'],
    faq2A: ['A business day is Monday to Friday that is not a public holiday in the calendar you select. Saturdays and Sundays are always excluded. Public holidays that fall on a weekend are already weekend days, so they are not subtracted twice. You can also choose “Weekends only” to ignore holidays entirely.', '영업일은 선택한 달력의 공휴일이 아닌 월요일~금요일입니다. 토요일·일요일은 항상 제외합니다. 주말과 겹친 공휴일은 이미 주말로 제외되므로 두 번 빼지 않습니다. “주말만 제외”를 고르면 공휴일을 무시하고 주말만 뺍니다.'],
    faq3Q: ['Which holidays are included for Korea and the United States?', '한국·미국 공휴일은 어떤 기준인가요?'],
    faq3A: ['For Korea we include the 2026 and 2027 public holidays from the official monthly calendars (월력요항) and the Regulations on Public Holidays of Government Offices — including substitute holidays, Labour Day and Constitution Day (both public holidays from 2026) and the June 3, 2026 local election day. For the United States we include the 11 federal holidays on their OPM observed dates (for example Independence Day observed on Friday July 3, 2026). Substitute or temporary holidays announced later may not be reflected, so check official sources for critical deadlines.', '한국은 우주항공청 2026·2027년 월력요항과 「관공서의 공휴일에 관한 규정」에 따른 공휴일을 포함합니다. 대체공휴일, 2026년부터 공휴일이 된 노동절·제헌절, 2026년 6월 3일 전국동시지방선거일을 반영했습니다. 미국은 OPM 연방 공휴일 11종을 대체 휴일(관찰일) 기준으로 포함합니다(예: 2026년 독립기념일은 7월 3일 금요일). 나중에 지정되는 대체·임시공휴일은 반영되지 않을 수 있으니 중요한 마감일은 공식 자료를 확인하세요.'],
    faq4Q: ['How is the “best overlap” time chosen?', '“최적 겹침 시간”은 어떻게 정하나요?'],
    faq4A: ['For every 15-minute start time on the selected date we check whether the whole meeting (30 minutes to 2 hours) fits inside 09:00–18:00 local time on a weekday in each city. The best overlap is the start time where the most selected cities are inside those hours. Golden time windows list the longest ranges of start times that achieve that maximum, so you can pick a slot that suits the people who cannot join at the maximum.', '선택한 날짜의 15분 간격 시작 시각마다 회의 전체(30분~2시간)가 각 도시의 평일 09~18시 안에 들어가는지 확인합니다. 최적 겹침은 가장 많은 도시가 업무시간 안에 들어오는 시작 시각입니다. 황금 시간대는 그 최대 인원을 만족하는 시작 시각 구간 중 가장 긴 구간을 보여 주므로, 최대 시간대에 참석이 어려운 사람에게 맞춰 고를 수 있습니다.'],
    faq5Q: ['How do month and year additions work at the end of a month?', '월말에 개월·연을 더하면 어떻게 되나요?'],
    faq5A: ['When the day does not exist in the target month, the date is clamped to the last day of that month: January 31 + 1 month = February 28 (February 29 in a leap year), and February 29 + 1 year = February 28. Day and week arithmetic simply adds 24-hour calendar days.', '대상 달에 같은 일이 없으면 그 달의 마지막 날로 맞춥니다. 1월 31일 + 1개월 = 2월 28일(윤년이면 2월 29일), 2월 29일 + 1년 = 2월 28일입니다. 일·주 계산은 24시간 달력일을 그대로 더합니다.'],
    faq6Q: ['Are my cities and schedule saved anywhere?', '도시·일정 정보는 어디에 저장되나요?'],
    faq6A: ['No. All calculations run inside your browser and your planner settings and schedule items are stored only in this device\'s localStorage. Only anonymous page views and button-click statistics are collected by Google Analytics (G-DNGVSZ3SN9) — never the titles, notes or cities you enter.', '아니요. 모든 계산은 브라우저 안에서 실행되며, 플래너 설정과 일정 항목은 이 기기의 localStorage에만 저장됩니다. Google Analytics(G-DNGVSZ3SN9)에는 익명 페이지 조회와 버튼 클릭 통계만 수집되며, 입력한 제목·메모·도시는 전송되지 않습니다.'],

    /* ---- Gear ---- */
    gearNo: ['GEAR', '추천 용품'],
    gearTitle: ['Travel & desk picks for working across time zones', '세계 시차 속 업무를 위한 여행·데스크 용품'],
    gearSub: ['A universal travel adapter, a desk alarm clock, a cable organizer pouch, a laptop stand and packing cubes — picked on AliExpress to pair with this planner.', '만능 여행 어댑터, 탁상용 알람시계, 전자기기 파우치, 노트북 거치대, 압축 패킹 큐브 — 이 플래너와 함께 쓰기 좋은 알리익스프레스 용품입니다.'],
    gear1Cat: ['Travel adapter', '여행 어댑터'],
    gear1Name: ['Universal Travel Charger Adapter with US, EU, UK & AU Plugs (USB-C + Dual USB-A)', '미국·유럽·영국·호주 플러그 겸용 만능 여행 충전 어댑터 (USB-C·USB-A 2개)'],
    gear1Desc: ['A compact all-in-one wall charger with US, EU, UK and AU plugs plus dual USB-A and USB-C ports — handy for remote work trips across time zones.', '미국·유럽·영국·호주 플러그를 하나에 담고 USB-A 2개와 USB-C 포트로 충전하는 콤팩트 올인원 어댑터 — 여러 시간대를 오가는 출장에 유용합니다.'],
    gear2Cat: ['Desk clock', '탁상 시계'],
    gear2Name: ['Digital Alarm Clock with LED Display & Large Clear Numbers', '큰 LED 숫자 표시창의 디지털 알람시계'],
    gear2Desc: ['A bright, easy-to-read battery-operated desk clock that keeps your home time visible while you track calls in other cities.', '밝고 읽기 쉬운 배터리식 탁상 시계로, 다른 도시와 통화할 때 집 시간을 한눈에 확인할 수 있습니다.'],
    gear3Cat: ['Cable pouch', '케이블 파우치'],
    gear3Name: ['WiWU Travel Electronic Organizer Case', 'WiWU 여행용 전자기기 정리 파우치'],
    gear3Desc: ['A zippered multi-compartment tech pouch with a carry handle for chargers, adapters, cables and power banks so your work kit stays in one place on the road.', '손잡이가 달린 지퍼형 다칸 파우치로 충전기·어댑터·케이블·보조배터리를 한곳에 넣어 이동 중에도 업무 장비를 깔끔하게 챙길 수 있습니다.'],
    gear4Cat: ['Laptop stand', '노트북 거치대'],
    gear4Name: ['Lenovo Portable Foldable Laptop Riser (8 Angles)', '레노버 휴대용 접이식 노트북 거치대 (8단계 각도)'],
    gear4Desc: ['A lightweight aluminum riser with 8 adjustable angles that folds flat and raises your laptop for long video calls and remote-work days.', '8단계 각도 조절이 되는 가벼운 알루미늄 거치대로, 접어서 휴대하며 긴 화상회의와 원격근무 때 노트북을 눈높이에 맞춰 줍니다.'],
    gear5Cat: ['Packing cubes', '패킹 큐브'],
    gear5Name: ['BAGSMART Compression Packing Cubes Set', 'BAGSMART 압축 패킹 큐브 세트'],
    gear5Desc: ['Lightweight compression packing cubes (6/4/2-piece sets) that keep clothes and work gear organized for multi-city or multi-week trips.', '6·4·2종 세트로 고를 수 있는 가벼운 압축 패킹 큐브로 여러 도시·여러 주 출장 때 옷과 업무 장비를 깔끔하게 나눠 담을 수 있습니다.'],
    gearCta: ['View on AliExpress ↗', '알리익스프레스에서 보기 ↗'],
    disclosure: ['Disclosure: As an AliExpress Affiliate, we earn from qualifying purchases at no extra cost to you. 고지: 이 사이트는 알리익스프레스 제휴 프로그램에 참여하고 있으며, 자격 있는 구매가 발생하면 추가 비용 없이 수수료를 받습니다.', '고지: 이 사이트는 알리익스프레스 제휴 프로그램에 참여하고 있으며, 자격 있는 구매가 발생하면 추가 비용 없이 수수료를 받습니다. Disclosure: As an AliExpress Affiliate, we earn from qualifying purchases at no extra cost to you.'],

    /* ---- Footer ---- */
    footerText1: ['Global Timezone & Business Day Lab — a free calculator by Everyday Smart Living', '세계 시차·영업일 랩 — Everyday Smart Living이 만든 무료 계산기'],
    legalPrivacy: ['Privacy Policy', '개인정보처리방침'],
    legalTerms: ['Terms of Use', '이용약관'],
    legalContact: ['Contact', '문의하기'],
    footerShop: ['Digital downloads & templates', '디지털 상품·템플릿'],
    footerShopNote: ['Printable planners, budget trackers, 4K wallpapers and video loops made by the same studio.', '같은 스튜디오가 만든 인쇄용 플래너·가계부 트래커·4K 배경화면·영상 루프입니다.'],
    browseStore: ['Browse the whole store', '전체 스토어 보기'],
    footerAlso: ['Also from Everyday Smart Living', 'Everyday Smart Living의 다른 도구'],
    footerNote: ['All calculations run inside your browser and the values you enter are never sent anywhere. Store links go to Gumroad and product links are AliExpress affiliate links; your inputs are not shared with them. Only anonymous page-view and interaction statistics are collected by Google Analytics (G-DNGVSZ3SN9). Time zone results and holiday counts are general scheduling references only.', '모든 계산은 브라우저 안에서만 이루어지며 입력한 값은 어디에도 전송되지 않습니다. 스토어 링크는 Gumroad로, 추천 상품 링크는 알리익스프레스 제휴 링크로 연결되며 입력값은 공유되지 않습니다. Google Analytics(G-DNGVSZ3SN9)에는 익명 페이지 조회·상호작용 통계만 수집됩니다. 시차·공휴일 결과는 일반적인 일정 참고용입니다.'],
    footerTagline: ['Find the overlap, count the days, share the plan.', '겹치는 시간을 찾고, 날짜를 세고, 계획을 공유하세요.']
  };

  var I18N = { en: {}, ko: {} };
  (function () {
    for (var k in STR) {
      if (Object.prototype.hasOwnProperty.call(STR, k)) {
        I18N.en[k] = STR[k][0];
        I18N.ko[k] = STR[k][1];
      }
    }
  })();

  var META_TEXT = {
    en: {
      title: 'Global Timezone & Business Day Lab — Meeting Planner, Business Day & Date Calculator',
      desc: 'Compare world clocks across 50 cities with automatic DST, find the best meeting overlap inside 09:00–18:00 business hours, count business days with 2026–2027 Korea and US holidays, add or subtract days, and print a schedule summary. Everything runs in your browser.'
    },
    ko: {
      title: '세계 시차·회의 시간·영업일 계산기 — Global Timezone & Business Day Lab',
      desc: '서울·뉴욕·런던 등 50개 도시의 시차를 서머타임까지 자동 반영해 비교하고, 업무시간(09~18시) 겹침과 최적 회의 시간을 찾아 드립니다. 2026~2027년 한국·미국 공휴일을 반영한 영업일·D-Day 계산, 날짜 더하기·빼기·차이 계산, 복사·인쇄용 일정 요약까지 한 화면에서.'
    }
  };

  /* =====================================================================
   * 3. Small helpers & timezone engine
   * ===================================================================== */

  var state = {
    lang: 'en',
    theme: 'light',
    tab: 'planner',
    initialized: false,
    planner: { ref: 'seoul', date: '', slot: 40, dur: 60, cities: ['seoul', 'tokyo', 'singapore', 'london', 'newyork'] },
    scCities: ['seoul', 'tokyo', 'london'],
    schedule: [],
    timers: {}
  };

  function $(id) { return document.getElementById(id); }
  function qs(sel) { return document.querySelector(sel); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function radioVal(name, fallback) {
    var el = qs('input[name="' + name + '"]:checked');
    return el ? el.value : fallback;
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function t(key) {
    var d = I18N[state.lang] || I18N.en;
    return (d[key] !== undefined) ? d[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  }
  function tpl(key, vars) {
    var s = t(key);
    if (!vars) { return s; }
    return s.replace(/\{(\w+)\}/g, function (m, name) {
      return (vars[name] !== undefined && vars[name] !== null) ? String(vars[name]) : m;
    });
  }
  function cityName(c) { return state.lang === 'ko' ? c.ko : c.en; }
  function cityNameById(id) { var c = CITY_BY_ID[id]; return c ? cityName(c) : id; }
  function fmtInt(n) { return Number(n).toLocaleString('en-US'); }

  /* ---- IANA time zone helpers via Intl.DateTimeFormat ---- */
  var dtfCache = {};
  function dtfFor(tz) {
    if (!dtfCache[tz]) {
      dtfCache[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
      });
    }
    return dtfCache[tz];
  }
  var WD_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function partsOf(utcMs, tz) {
    var parts = dtfFor(tz).formatToParts(new Date(utcMs));
    var o = { y: 0, m: 0, d: 0, h: 0, mi: 0, wd: 0 };
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.type === 'year') { o.y = parseInt(p.value, 10); }
      else if (p.type === 'month') { o.m = parseInt(p.value, 10); }
      else if (p.type === 'day') { o.d = parseInt(p.value, 10); }
      else if (p.type === 'hour') { o.h = parseInt(p.value, 10) % 24; }
      else if (p.type === 'minute') { o.mi = parseInt(p.value, 10); }
      else if (p.type === 'weekday') { o.wd = WD_INDEX[p.value] !== undefined ? WD_INDEX[p.value] : 0; }
    }
    o.min = o.h * 60 + o.mi;
    return o;
  }
  function offsetMin(utcMs, tz) {
    var p = partsOf(utcMs, tz);
    var asUTC = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, 0);
    var base = Math.floor(utcMs / 60000) * 60000;
    return Math.round((asUTC - base) / 60000);
  }
  function zonedToUtc(tz, y, m, d, h, mi) {
    var guess = Date.UTC(y, m - 1, d, h, mi, 0);
    var o1 = offsetMin(guess, tz);
    var u1 = guess - o1 * 60000;
    var o2 = offsetMin(u1, tz);
    if (o2 !== o1) {
      var u2 = guess - o2 * 60000;
      if (offsetMin(u2, tz) === o2) { return u2; }
    }
    return u1;
  }
  function dstInfo(utcMs, tz) {
    var p = partsOf(utcMs, tz);
    var jan = Date.UTC(p.y, 0, 15, 12, 0, 0);
    var jul = Date.UTC(p.y, 6, 15, 12, 0, 0);
    var oJan = offsetMin(jan, tz);
    var oJul = offsetMin(jul, tz);
    var cur = offsetMin(utcMs, tz);
    var hasDst = oJan !== oJul;
    return { offset: cur, hasDst: hasDst, isDst: hasDst && cur > Math.min(oJan, oJul) };
  }
  function offsetLabel(off) {
    var sign = off < 0 ? '-' : '+';
    var a = Math.abs(off);
    return 'UTC' + sign + pad2(Math.floor(a / 60)) + ':' + pad2(a % 60);
  }
  function fmtHM(min) {
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  }

  /* ---- Calendar date helpers (plain Y-M-D, no time zone) ---- */
  function makeYMD(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() };
  }
  function parseYMD(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) { return null; }
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() + 1 !== mo || dt.getUTCDate() !== d) { return null; }
    return { y: y, m: mo, d: d, wd: dt.getUTCDay() };
  }
  function ymdStr(p) { return p.y + '-' + pad2(p.m) + '-' + pad2(p.d); }
  function ymdUTC(p) { return Date.UTC(p.y, p.m - 1, p.d); }
  function addDays(p, n) {
    var dt = new Date(ymdUTC(p) + n * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() };
  }
  function daysBetween(a, b) { return Math.round((ymdUTC(b) - ymdUTC(a)) / 86400000); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function addMonthsClamped(p, n) {
    var total = (p.y * 12 + (p.m - 1)) + n;
    var y = Math.floor(total / 12);
    var m = ((total % 12) + 12) % 12 + 1;
    var d = Math.min(p.d, daysInMonth(y, m));
    return makeYMD(y, m, d);
  }
  function addYearsClamped(p, n) { return addMonthsClamped(p, n * 12); }
  function calendarDiff(earlier, later) {
    var years = later.y - earlier.y;
    var cur = addYearsClamped(earlier, years);
    if (ymdUTC(cur) > ymdUTC(later)) { years--; cur = addYearsClamped(earlier, years); }
    var months = 0;
    while (months < 12) {
      var nxt = addMonthsClamped(earlier, years * 12 + months + 1);
      if (ymdUTC(nxt) <= ymdUTC(later)) { months++; } else { break; }
    }
    cur = addMonthsClamped(earlier, years * 12 + months);
    var days = daysBetween(cur, later);
    return { years: years, months: months, days: days, wholeMonths: years * 12 + months };
  }
  function todayLocalYMD() {
    var d = new Date();
    return makeYMD(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
  function todayInTz(tz) {
    var p = partsOf(Date.now(), tz);
    return { y: p.y, m: p.m, d: p.d, wd: p.wd };
  }
  function fmtDateShort(p, lang) {
    var wd = WD[lang][p.wd !== undefined ? p.wd : makeYMD(p.y, p.m, p.d).wd];
    if (lang === 'ko') { return p.m + '월 ' + p.d + '일 (' + wd + ')'; }
    return MON[lang][p.m - 1] + ' ' + p.d + ' (' + wd + ')';
  }
  function fmtDateMed(p, lang) {
    var q = makeYMD(p.y, p.m, p.d);
    var wd = WD[lang][q.wd];
    if (lang === 'ko') { return p.y + '년 ' + p.m + '월 ' + p.d + '일 (' + wd + ')'; }
    return wd + ', ' + MON[lang][p.m - 1] + ' ' + p.d + ', ' + p.y;
  }
  function fmtRange(startMin, endMin) {
    return fmtHM(startMin) + '–' + fmtHM(endMin);
  }

  /* ---- Holiday helpers ---- */
  function holidayInfo(p, juris) {
    if (juris === 'NONE') { return null; }
    var k = ymdStr(p);
    if (juris === 'KR' || juris === 'BOTH') {
      var kr = HOLIDAYS.KR[p.y];
      if (kr && kr[k]) { return { name: kr[k], juris: 'KR' }; }
    }
    if (juris === 'US' || juris === 'BOTH') {
      var us = HOLIDAYS.US[p.y];
      if (us && us[k]) { return { name: us[k], juris: 'US' }; }
    }
    return null;
  }
  function holidayName(arr) { return state.lang === 'ko' ? arr[1] : arr[0]; }
  function isWeekend(p) { return p.wd === 0 || p.wd === 6; }
  function isBusinessDay(p, juris) {
    if (isWeekend(p)) { return false; }
    return juris === 'NONE' ? true : !holidayInfo(p, juris);
  }

  /* ---- GA4 event wrapper ---- */
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    } catch (e) { /* ignore */ }
  }

  /* ---- Debounce ---- */
  function debounce(key, fn, ms) {
    if (state.timers[key]) { clearTimeout(state.timers[key]); }
    state.timers[key] = setTimeout(function () {
      state.timers[key] = null;
      fn();
    }, ms);
  }

  /* =====================================================================
   * 4. Toast & clipboard
   * ===================================================================== */

  var toastTimer = null;
  function showToast(msg) {
    var el = $('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function copyText(text, toastMsg) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? (toastMsg || t('copiedMsg')) : t('copyFailMsg'));
      } catch (e) { showToast(t('copyFailMsg')); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(toastMsg || t('copiedMsg'));
      }, fallback);
    } else { fallback(); }
  }

  /* =====================================================================
   * 5. Planner tab
   * ===================================================================== */

  function buildCitySelect(el, excludeIds, preferId) {
    if (!el) { return; }
    var prev = el.value;
    var exclude = excludeIds || [];
    el.innerHTML = '';
    for (var r = 0; r < REGIONS.length; r++) {
      var reg = REGIONS[r];
      var ids = [];
      for (var i = 0; i < reg.ids.length; i++) {
        if (exclude.indexOf(reg.ids[i]) === -1 && CITY_BY_ID[reg.ids[i]]) { ids.push(reg.ids[i]); }
      }
      if (!ids.length) { continue; }
      var og = document.createElement('optgroup');
      og.label = state.lang === 'ko' ? reg.ko : reg.en;
      for (var j = 0; j < ids.length; j++) {
        var c = CITY_BY_ID[ids[j]];
        var o = document.createElement('option');
        o.value = c.id;
        o.textContent = cityName(c);
        og.appendChild(o);
      }
      el.appendChild(og);
    }
    if (preferId && exclude.indexOf(preferId) === -1 && CITY_BY_ID[preferId]) { el.value = preferId; }
    else if (prev && exclude.indexOf(prev) === -1 && CITY_BY_ID[prev]) { el.value = prev; }
    else if (el.options.length) { el.value = el.options[0].value; }
  }

  function refreshPlannerCityControls() {
    buildCitySelect($('pl-ref'), [], state.planner.ref);
    buildCitySelect($('pl-add-city'), state.planner.cities, null);
    renderPlannerChips();
    var addBtn = $('pl-add-btn');
    if (addBtn) { addBtn.disabled = $('pl-add-city').options.length === 0; }
  }

  function renderPlannerChips() {
    var box = $('pl-selected');
    if (!box) { return; }
    box.innerHTML = '';
    for (var i = 0; i < state.planner.cities.length; i++) {
      var c = CITY_BY_ID[state.planner.cities[i]];
      if (!c) { continue; }
      var chip = document.createElement('span');
      chip.className = 'city-chip';
      chip.innerHTML = '<span>' + esc(cityName(c)) + '</span>' +
        '<button type="button" data-remove-city="' + esc(c.id) + '" aria-label="' + esc(tpl('cityRemoveAria', { city: cityName(c) })) + '">×</button>';
      box.appendChild(chip);
    }
  }

  function slotUtc(refTz, y, m, d, slot) {
    var localMin = slot * 15;
    return zonedToUtc(refTz, y, m, d, Math.floor(localMin / 60), localMin % 60);
  }
  function isGapSlot(utcStart, refTz, y, m, d, slot) {
    var localMin = slot * 15;
    var back = partsOf(utcStart, refTz);
    return !(back.y === y && back.m === m && back.d === d && back.min === localMin);
  }
  function classifyGridCell(p) {
    if (p.wd === 0 || p.wd === 6) { return 'weekend'; }
    if (p.min >= 540 && p.min < 1080) { return 'ok'; }
    if (p.min >= 420 && p.min < 1320) { return 'awake'; }
    return 'night';
  }
  function cityMeetingState(utcStart, dur, tz) {
    var sp = partsOf(utcStart, tz);
    var ep = partsOf(utcStart + dur * 60000, tz);
    var sameDate = sp.y === ep.y && sp.m === ep.m && sp.d === ep.d;
    var weekdayOk = sp.wd >= 1 && sp.wd <= 5 && ep.wd >= 1 && ep.wd <= 5;
    if (!weekdayOk) { return { code: 'weekend', sp: sp, ep: ep }; }
    if (sameDate && sp.min >= 540 && ep.min <= 1080 && ep.min > sp.min) {
      return { code: 'business', sp: sp, ep: ep };
    }
    if (sp.min >= 540 && sp.min < 1080) { return { code: 'partial', sp: sp, ep: ep }; }
    if (sp.min >= 420 && sp.min < 1320) { return { code: 'off', sp: sp, ep: ep }; }
    return { code: 'night', sp: sp, ep: ep };
  }
  function statusKey(code) {
    if (code === 'business' || code === 'ok') { return 'stBusiness'; }
    if (code === 'partial') { return 'stPartial'; }
    if (code === 'off' || code === 'awake') { return 'stOff'; }
    if (code === 'night') { return 'stNight'; }
    if (code === 'weekend') { return 'stWeekend'; }
    return 'stGap';
  }

  function readPlannerInputs() {
    var ref = $('pl-ref').value;
    if (!CITY_BY_ID[ref]) { ref = 'seoul'; }
    var dateStr = $('pl-date').value;
    if (!parseYMD(dateStr)) { dateStr = ymdStr(todayInTz(CITY_BY_ID[ref].tz)); }
    var slot = clamp(parseInt($('pl-time').value, 10) || 0, 0, 95);
    var dur = parseInt($('pl-duration').value, 10) || 60;
    state.planner.ref = ref;
    state.planner.date = dateStr;
    state.planner.slot = slot;
    state.planner.dur = dur;
  }

  function savePlanner() {
    try { localStorage.setItem(STORE_PLANNER, JSON.stringify(state.planner)); } catch (e) { /* ignore */ }
  }

  function recalcPlanner(emit) {
    readPlannerInputs();
    var p = state.planner;
    var refCity = CITY_BY_ID[p.ref] || CITIES[0];
    var ymd = parseYMD(p.date) || todayInTz(refCity.tz);
    var dur = p.dur;
    var slot = p.slot;
    var n = p.cities.length;
    var lang = state.lang;

    // time label + grid
    $('pl-time-label').textContent = fmtHM(slot * 15);

    var utcSelected = slotUtc(refCity.tz, ymd.y, ymd.m, ymd.d, slot);
    var gapSelected = isGapSlot(utcSelected, refCity.tz, ymd.y, ymd.m, ymd.d, slot);

    // per-city rows at selected time
    var rows = [];
    var fitCount = 0;
    var fitNames = [];
    var outNames = [];
    for (var i = 0; i < n; i++) {
      var c = CITY_BY_ID[p.cities[i]];
      if (!c) { continue; }
      var st = cityMeetingState(utcSelected, dur, c.tz);
      var code = gapSelected ? 'gap' : st.code;
      var di = dstInfo(utcSelected, c.tz);
      var isFit = code === 'business';
      if (isFit) { fitCount++; fitNames.push(cityName(c)); } else { outNames.push(cityName(c)); }
      rows.push({ city: c, sp: st.sp, ep: st.ep, code: code, off: di.offset, isDst: di.isDst, isFit: isFit });
    }

    // city list HTML
    var listHTML = '';
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var rangeTxt = fmtHM(row.sp.min) + '–' + fmtHM(row.ep.min);
      if (dur > 0 && (row.ep.d !== row.sp.d || row.ep.m !== row.sp.m)) { rangeTxt += lang === 'ko' ? ' (+1일)' : ' (+1d)'; }
      listHTML += '<li class="city-row' + (row.isFit ? ' is-ok' : '') + '">' +
        '<div class="city-row-top">' +
          '<div class="city-row-main">' +
            '<div class="city-row-name">' + esc(cityName(row.city)) +
              (row.isDst ? ' <span class="dst-pill">' + esc(t('dstBadge')) + '</span>' : '') +
            '</div>' +
            '<div class="city-row-meta">' + esc(fmtDateShort(row.sp, lang)) + ' · ' + esc(offsetLabel(row.off)) + '</div>' +
          '</div>' +
          '<div class="city-row-time"><span class="city-row-clock">' + esc(rangeTxt) + '</span></div>' +
          '<button type="button" class="city-row-remove" data-remove-city="' + esc(row.city.id) + '" aria-label="' + esc(tpl('cityRemoveAria', { city: cityName(row.city) })) + '">×</button>' +
        '</div>' +
        '<div class="city-row-status"><span class="status-pill st-' + esc(row.code) + '">' + esc(t(statusKey(row.code))) + '</span></div>' +
      '</li>';
    }
    $('pl-city-list').innerHTML = listHTML;

    // fit summary
    $('pl-fit-count').textContent = fitCount + ' / ' + rows.length;
    var fitNote;
    if (fitCount === 0) { fitNote = t('fitNoteNone'); }
    else if (fitCount === rows.length) { fitNote = t('fitNoteAll'); }
    else { fitNote = tpl('fitNoteSome', { 'in': fitNames.join(', '), out: outNames.join(', ') }); }
    $('pl-fit-note').textContent = fitNote;

    // 24h grid + golden search
    var grid = []; // [cityIdx][slot] -> class
    for (var g = 0; g < n; g++) { grid.push(new Array(96)); }
    var counts = new Array(96);
    var valid = new Array(96);
    for (var s = 0; s < 96; s++) {
      var u = slotUtc(refCity.tz, ymd.y, ymd.m, ymd.d, s);
      var gap = isGapSlot(u, refCity.tz, ymd.y, ymd.m, ymd.d, s);
      for (var k = 0; k < n; k++) {
        var ck = CITY_BY_ID[p.cities[k]];
        grid[k][s] = gap ? 'gap' : classifyGridCell(partsOf(u, ck.tz));
      }
      valid[s] = false;
      counts[s] = -1;
      if (!gap && s * 15 + dur <= 1440) {
        valid[s] = true;
        var cnt = 0;
        for (var k2 = 0; k2 < n; k2++) {
          var ck2 = CITY_BY_ID[p.cities[k2]];
          if (cityMeetingState(u, dur, ck2.tz).code === 'business') { cnt++; }
        }
        counts[s] = cnt;
      }
    }
    var maxCount = 0;
    for (var m1 = 0; m1 < 96; m1++) { if (valid[m1] && counts[m1] > maxCount) { maxCount = counts[m1]; } }
    // runs of maxCount
    var runs = [];
    var sIdx = 0;
    while (sIdx < 96) {
      if (valid[sIdx] && counts[sIdx] === maxCount && maxCount > 0) {
        var a = sIdx;
        while (sIdx + 1 < 96 && valid[sIdx + 1] && counts[sIdx + 1] === maxCount) { sIdx++; }
        runs.push({ a: a, b: sIdx });
      }
      sIdx++;
    }
    runs.sort(function (x, y) { return (y.b - y.a) - (x.b - x.a) || x.a - y.a; });
    runs = runs.slice(0, 3);

    $('pl-best-value').textContent = maxCount + ' / ' + n;
    if (maxCount > 0 && runs.length) {
      var firstRun = runs[0];
      $('pl-best-window').textContent = tpl('bestWindowFmt', {
        start: fmtHM(firstRun.a * 15),
        end: fmtHM(firstRun.b * 15 + dur),
        city: cityName(refCity)
      });
    } else {
      $('pl-best-window').textContent = t('bestNone');
    }

    // axis
    var axisHTML = '<div class="pl-axis-label"></div><div class="pl-axis-cells">' +
      '<span>00:00</span><span>03:00</span><span>06:00</span><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span><span>24:00</span>' +
      '</div>';
    $('pl-axis').innerHTML = axisHTML;

    // grid rows
    var gridHTML = '';
    for (var gi = 0; gi < n; gi++) {
      var gcity = CITY_BY_ID[p.cities[gi]];
      var cells = '';
      for (var si = 0; si < 96; si++) {
        var cls = 'pl-cell c-' + grid[gi][si] + ((si % 4 === 0) ? ' hr' : '') + (si === slot ? ' is-now' : '');
        cells += '<span class="' + cls + '" data-slot="' + si + '" aria-hidden="true"></span>';
      }
      gridHTML += '<div class="pl-row' + (p.cities[gi] === p.ref ? ' is-ref' : '') + '">' +
        '<div class="pl-row-label">' + esc(cityName(gcity)) + '</div>' +
        '<div class="pl-cells">' + cells + '</div></div>';
    }
    $('pl-grid').innerHTML = gridHTML;

    // golden list
    var goldHTML = '';
    if (!runs.length) {
      goldHTML = '<li class="golden-empty">' + esc(t('goldenNo')) + '</li>';
    } else {
      for (var gr = 0; gr < runs.length; gr++) {
        var run = runs[gr];
        var gu = slotUtc(refCity.tz, ymd.y, ymd.m, ymd.d, run.a);
        var inList = [], outList = [];
        for (var gc = 0; gc < n; gc++) {
          var gcc = CITY_BY_ID[p.cities[gc]];
          var gst = cityMeetingState(gu, dur, gcc.tz).code;
          if (gst === 'business') { inList.push(cityName(gcc)); } else { outList.push(cityName(gcc)); }
        }
        var big = fmtRange(run.a * 15, run.b * 15 + dur);
        var small = run.b > run.a ? tpl('goldenStartFmt', { a: fmtHM(run.a * 15), b: fmtHM(run.b * 15) }) : '';
        var citiesTxt = tpl('goldenInFmt', { list: inList.join(', ') || '—' }) +
          (outList.length ? ' · ' + tpl('goldenOffFmt', { list: outList.join(', ') }) : '');
        goldHTML += '<li class="golden-item' + (gr === 0 ? ' is-best' : '') + '">' +
          '<span class="golden-rank">' + (gr + 1) + '</span>' +
          '<div class="golden-main">' +
            '<p class="golden-time">' + esc(big) + (small ? ' <small>' + esc(small) + '</small>' : '') + '</p>' +
            '<p class="golden-cities">' + esc(citiesTxt) + '</p>' +
          '</div>' +
          '<button type="button" class="btn golden-use" data-slot="' + run.a + '">' + esc(t('goldenUse')) + '</button>' +
        '</li>';
      }
    }
    $('pl-golden').innerHTML = goldHTML;

    savePlanner();
    refreshPlannerCityControls();

    if (emit) {
      track('timezone_compare', {
        city_count: n,
        cities: p.cities.join(','),
        ref_city: p.ref,
        duration_min: dur,
        fit_count: fitCount,
        best_count: maxCount
      });
    }
    return { maxCount: maxCount, fitCount: fitCount, runs: runs, rows: rows };
  }

  function setPlannerTimeToNow(emit) {
    var refCity = CITY_BY_ID[$('pl-ref').value] || CITIES[0];
    var now = partsOf(Date.now(), refCity.tz);
    $('pl-date').value = ymdStr(now);
    $('pl-time').value = String(clamp(Math.floor(now.min / 15), 0, 95));
    recalcPlanner(emit);
  }

  function applyPlannerPreset(key) {
    if (!PRESETS[key]) { return; }
    state.planner.cities = PRESETS[key].slice();
    if (state.planner.cities.indexOf(state.planner.ref) === -1) {
      state.planner.ref = state.planner.cities[0];
      $('pl-ref').value = state.planner.ref;
    }
    recalcPlanner(false);
    track('timezone_compare', { preset: key, city_count: state.planner.cities.length, cities: state.planner.cities.join(','), duration_min: state.planner.dur });
  }

  /* =====================================================================
   * 6. Business days tab
   * ===================================================================== */

  function metricHTML(labelKey, value, sub) {
    return '<div class="metric"><span class="metric-label">' + esc(t(labelKey)) + '</span>' +
      '<span class="metric-value">' + esc(value) + '</span>' +
      (sub ? '<span class="metric-sub">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function bdSyncModeBoxes() {
    var mode = radioVal('bd-mode', 'between');
    $('bd-between-box').hidden = mode !== 'between';
    $('bd-add-box').hidden = mode !== 'add';
    $('bd-dday-box').hidden = mode !== 'dday';
  }

  function skippedHolidaysList(list) {
    if (!list.length) { return t('bdDetailNoHoliday'); }
    return tpl('bdDetailSkipped', {
      list: list.map(function (x) { return fmtDateShort(x.p, state.lang) + ' ' + holidayName(x.h.name); }).join(', ')
    });
  }

  function countBusinessRange(a, b, juris) {
    // inclusive [a, b]; returns {business, weekdays, weekends, holidays, holList, firstBiz, lastBiz, outside}
    var total = daysBetween(a, b) + 1;
    var res = { business: 0, weekdays: 0, weekends: 0, holidays: 0, holList: [], firstBiz: null, lastBiz: null, outside: false, total: total };
    for (var i = 0; i < total; i++) {
      var cur = addDays(a, i);
      if (cur.y < 2026 || cur.y > 2027) { res.outside = true; }
      if (isWeekend(cur)) { res.weekends++; continue; }
      res.weekdays++;
      var h = holidayInfo(cur, juris);
      if (h) { res.holidays++; res.holList.push({ p: cur, h: h }); }
      else {
        res.business++;
        if (!res.firstBiz) { res.firstBiz = cur; }
        res.lastBiz = cur;
      }
    }
    return res;
  }

  function recalcBizdays(emit) {
    bdSyncModeBoxes();
    var mode = radioVal('bd-mode', 'between');
    var juris = radioVal('bd-juris', 'KR');
    var lang = state.lang;
    var valueText = '';
    var labelText = '';
    var subText = '';
    var metrics = '';
    var detail = '';
    var emitResult = '';
    var swapped = false;

    if (mode === 'between') {
      var a = parseYMD($('bd-start').value);
      var b = parseYMD($('bd-end').value);
      if (!a || !b) {
        $('bd-result-label').textContent = t('bdResultLabelBetween');
        $('bd-result-value').textContent = '—';
        $('bd-result-sub').textContent = '';
        $('bd-metrics').innerHTML = '';
        $('bd-detail').innerHTML = '<p class="highlight-sub">' + esc(t('bdNoResult')) + '</p>';
        return;
      }
      if (ymdUTC(b) < ymdUTC(a)) { var tmp = a; a = b; b = tmp; swapped = true; }
      var r = countBusinessRange(a, b, juris);
      labelText = t('bdResultLabelBetween');
      valueText = fmtInt(r.business);
      subText = tpl('bdBetweenSubFmt', { a: fmtDateMed(a, lang), b: fmtDateMed(b, lang) }) + (swapped ? ' · ' + t('bdSwapNote') : '');
      metrics = metricHTML('bdMTotalDays', fmtInt(r.total)) +
        metricHTML('bdMWeekdays', fmtInt(r.weekdays)) +
        metricHTML('bdMWeekends', fmtInt(r.weekends)) +
        metricHTML('bdMHolidays', fmtInt(r.holidays));
      detail = '<p class="highlight-sub">' + esc(tpl('bdDetailPeriodFmt', { a: fmtDateMed(a, lang), b: fmtDateMed(b, lang), n: fmtInt(r.total) })) + '</p>';
      if (r.business > 0) {
        detail += '<p class="highlight-sub">' + esc(tpl('bdDetailFirstBiz', { d: fmtDateMed(r.firstBiz, lang) })) + '</p>';
        detail += '<p class="highlight-sub">' + esc(tpl('bdDetailLastBiz', { d: fmtDateMed(r.lastBiz, lang) })) + '</p>';
      } else {
        detail += '<p class="highlight-sub">' + esc(t('bdDetailNoBiz')) + '</p>';
      }
      detail += '<p class="highlight-sub">' + esc(skippedHolidaysList(r.holList)) + '</p>';
      if (r.outside) { detail += '<p class="inline-note is-warn">' + esc(t('bdOutsideWarn')) + '</p>'; }
      emitResult = String(r.business);
    } else if (mode === 'add') {
      var start = parseYMD($('bd-add-start').value);
      var nRaw = parseInt($('bd-n').value, 10);
      var n = (isFinite(nRaw) && nRaw > 0) ? Math.min(nRaw, 3650) : 1;
      var dir = radioVal('bd-dir', 'after') === 'before' ? -1 : 1;
      var includeStart = $('bd-include-start').checked;
      if (!start) {
        $('bd-result-label').textContent = t('bdResultLabelAdd');
        $('bd-result-value').textContent = '—';
        $('bd-result-sub').textContent = '';
        $('bd-metrics').innerHTML = '';
        $('bd-detail').innerHTML = '<p class="highlight-sub">' + esc(t('bdNoResult')) + '</p>';
        return;
      }
      var counted = 0;
      var cur = start;
      var result = null;
      if (includeStart && isBusinessDay(start, juris)) { counted = 1; }
      if (counted === n) { result = start; }
      else {
        var guard = 0;
        while (!result && guard < 60000) {
          cur = addDays(cur, dir); guard++;
          if (cur.y < 2000 || cur.y > 2200) { break; }
          if (isBusinessDay(cur, juris)) {
            counted++;
            if (counted === n) { result = cur; break; }
          }
        }
      }
      if (!result) {
        $('bd-result-label').textContent = t('bdResultLabelAdd');
        $('bd-result-value').textContent = '—';
        $('bd-result-sub').textContent = '';
        $('bd-metrics').innerHTML = '';
        $('bd-detail').innerHTML = '<p class="highlight-sub">' + esc(t('bdNoResult')) + '</p>';
        return;
      }
      // scan skipped days
      var scanDays = Math.abs(daysBetween(start, result));
      var weekends = 0, holidays = 0, holList = [], outside = false;
      var c2 = start;
      for (var di = 0; di < scanDays; di++) {
        c2 = addDays(c2, dir);
        if (c2.y < 2026 || c2.y > 2027) { outside = true; }
        if (isWeekend(c2)) { weekends++; continue; }
        var hh = holidayInfo(c2, juris);
        if (hh) { holidays++; holList.push({ p: c2, h: hh }); }
      }
      labelText = t('bdResultLabelAdd');
      valueText = fmtDateMed(result, lang);
      subText = tpl('bdSubAddFmt', { n: fmtInt(n), dir: dir > 0 ? t('bdDirAfter') : t('bdDirBefore'), start: fmtDateMed(start, lang) });
      metrics = metricHTML('bdMDaysMoved', fmtInt(scanDays)) +
        metricHTML('bdMWeekends', fmtInt(weekends)) +
        metricHTML('bdMHolidays', fmtInt(holidays));
      detail = '<p class="highlight-sub">' + esc(tpl('bdAddOrigin', { d: fmtDateMed(start, lang) })) + '</p>' +
        '<p class="highlight-sub">' + esc(tpl('bdAddResult', { d: fmtDateMed(result, lang) })) + '</p>' +
        '<p class="highlight-sub">' + esc(skippedHolidaysList(holList)) + '</p>';
      if (outside) { detail += '<p class="inline-note is-warn">' + esc(t('bdOutsideWarn')) + '</p>'; }
      emitResult = fmtDateMed(result, lang);
    } else {
      var target = parseYMD($('bd-target').value);
      var today = parseYMD($('bd-today').value);
      if (!target || !today) {
        $('bd-result-label').textContent = t('bdResultLabelDday');
        $('bd-result-value').textContent = '—';
        $('bd-result-sub').textContent = '';
        $('bd-metrics').innerHTML = '';
        $('bd-detail').innerHTML = '<p class="highlight-sub">' + esc(t('bdNoResult')) + '</p>';
        return;
      }
      var diff = daysBetween(today, target);
      var absD = Math.abs(diff);
      var dlabel = diff === 0 ? 'D-Day' : (diff > 0 ? 'D-' + absD : 'D+' + absD);
      var wk = Math.floor(absD / 7), dy = absD % 7;
      var bizBetween = 0;
      var outside2 = false;
      if (diff > 0) {
        var rr = countBusinessRange(addDays(today, 1), target, juris);
        bizBetween = rr.business; outside2 = rr.outside;
      } else if (diff < 0) {
        var rr2 = countBusinessRange(addDays(target, 1), today, juris);
        bizBetween = rr2.business; outside2 = rr2.outside;
      }
      labelText = t('bdResultLabelDday');
      valueText = dlabel;
      subText = tpl('bdDdaySubFmt', { d: fmtDateMed(target, lang) });
      metrics = metricHTML('bdMTotalDays', fmtInt(absD)) +
        metricHTML('bdMWeeksDays', tpl('dcWeeksVal', { w: wk, d: dy })) +
        metricHTML(diff < 0 ? 'bdMBizPassed' : 'bdMBizRemaining', fmtInt(bizBetween));
      detail = '<p class="highlight-sub">' + esc(tpl('bdDdayDetailFmt', { t: fmtDateMed(today, lang), d: fmtDateMed(target, lang) })) + '</p>';
      if (outside2) { detail += '<p class="inline-note is-warn">' + esc(t('bdOutsideWarn')) + '</p>'; }
      emitResult = dlabel;
    }

    $('bd-result-label').textContent = labelText;
    $('bd-result-value').textContent = valueText;
    $('bd-result-sub').textContent = subText;
    $('bd-metrics').innerHTML = metrics;
    $('bd-detail').innerHTML = detail;

    if (emit) {
      track('bizdays_calculate', { mode: mode, jurisdiction: juris, result: String(emitResult).slice(0, 40) });
    }
  }

  function renderHolidayTable() {
    var v = $('bd-hol-view').value;
    var parts = v.split('-');
    var juris = parts[0], year = parseInt(parts[1], 10);
    var map = (HOLIDAYS[juris] && HOLIDAYS[juris][year]) || {};
    var keys = Object.keys(map).sort();
    var lang = state.lang;
    var rows = '';
    for (var i = 0; i < keys.length; i++) {
      var p = parseYMD(keys[i]);
      var nm = holidayName(map[keys[i]]);
      var isSub = /Substitute|대체/.test(nm);
      var cls = [];
      if (p.wd === 0 || p.wd === 6) { cls.push('is-weekend'); }
      if (isSub) { cls.push('is-substitute'); }
      rows += '<tr' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '>' +
        '<td>' + esc(fmtDateShort(p, lang)) + '</td>' +
        '<td>' + esc(WD[lang][p.wd]) + '</td>' +
        '<td>' + esc(nm) + '</td></tr>';
    }
    $('bd-hol-body').innerHTML = rows;
  }

  /* =====================================================================
   * 7. Date calculator tab
   * ===================================================================== */

  function unitLabelKey(unit) {
    if (unit === 'weeks') { return 'unitWeeks'; }
    if (unit === 'months') { return 'unitMonths'; }
    if (unit === 'years') { return 'unitYears'; }
    return 'unitDays';
  }

  function recalcDatecalc(emitKind) {
    var lang = state.lang;

    // --- Add / subtract ---
    var base = parseYMD($('dc-base').value);
    var amtRaw = parseInt($('dc-amount').value, 10);
    var amt = (isFinite(amtRaw) && amtRaw >= 0) ? Math.min(amtRaw, 100000) : 0;
    var op = radioVal('dc-op', 'add');
    var unit = radioVal('dc-unit', 'days');
    if (base) {
      var signed = op === 'sub' ? -amt : amt;
      var res;
      var clamped = false;
      if (unit === 'days') { res = addDays(base, signed); }
      else if (unit === 'weeks') { res = addDays(base, signed * 7); }
      else if (unit === 'months') { res = addMonthsClamped(base, signed); clamped = res.d !== base.d; }
      else { res = addYearsClamped(base, signed); clamped = res.d !== base.d; }
      $('dc-add-value').textContent = fmtDateMed(res, lang);
      var apart = Math.abs(daysBetween(base, res));
      $('dc-add-sub').textContent = tpl('dcAddSubFmt', { wd: WD[lang][res.wd], d: fmtInt(apart) });
      var note = tpl('dcAddSummaryFmt', {
        base: fmtDateMed(base, lang),
        op: op === 'add' ? '+' : '−',
        amt: fmtInt(amt),
        unit: t(unitLabelKey(unit)),
        result: fmtDateMed(res, lang)
      });
      if (clamped) { note += ' ' + t('dcClampNote'); }
      $('dc-add-note').textContent = note;
      if (emitKind === 'add') {
        track('date_calculate', { kind: 'add', operation: op, unit: unit, amount: amt });
      }
    } else {
      $('dc-add-value').textContent = '—';
      $('dc-add-sub').textContent = '';
      $('dc-add-note').textContent = t('dcNoResult');
    }

    // --- Difference ---
    var A = parseYMD($('dc-a').value);
    var B = parseYMD($('dc-b').value);
    if (A && B) {
      var signed2 = daysBetween(A, B);
      var abs2 = Math.abs(signed2);
      var earlier = signed2 >= 0 ? A : B;
      var later = signed2 >= 0 ? B : A;
      $('dc-diff-value').textContent = fmtInt(abs2);
      if (abs2 === 0) {
        $('dc-diff-sub').textContent = t('dcSameDay');
      } else {
        $('dc-diff-sub').textContent = tpl('dcDiffSubFmt', { a: fmtDateMed(earlier, lang), b: fmtDateMed(later, lang) }) +
          (signed2 < 0 ? ' · ' + t('dcDirectionNote') : '');
      }
      var cal = calendarDiff(earlier, later);
      var wk = Math.floor(abs2 / 7), dy = abs2 % 7;
      var mhtml = metricHTML('dcMweeks', tpl('dcWeeksVal', { w: wk, d: dy })) +
        metricHTML('dcMhours', tpl('dcHoursVal', { v: fmtInt(abs2 * 24) })) +
        metricHTML('dcMminutes', tpl('dcMinsVal', { v: fmtInt(abs2 * 1440) })) +
        metricHTML('dcMcal', tpl('dcCalVal', { y: cal.years, m: cal.months, d: cal.days })) +
        metricHTML('dcMmonths', tpl('dcMonthsVal', { v: fmtInt(cal.wholeMonths) }), cal.days > 0 ? tpl('dcMonthsSubFmt', { d: cal.days }) : '');
      $('dc-diff-metrics').innerHTML = mhtml;
      $('dc-diff-detail').innerHTML = '<p class="highlight-sub">' + esc(tpl('dcDetailFmt', { a: fmtDateMed(A, lang), b: fmtDateMed(B, lang) })) + '</p>' +
        '<p class="highlight-sub">' + esc(tpl('dcCalVal', { y: cal.years, m: cal.months, d: cal.days })) + ' · ' +
        esc(tpl('dcWeeksVal', { w: wk, d: dy })) + '</p>';
      if (emitKind === 'diff') {
        track('date_calculate', { kind: 'diff', days: abs2 });
      }
    } else {
      $('dc-diff-value').textContent = '—';
      $('dc-diff-sub').textContent = '';
      $('dc-diff-metrics').innerHTML = '';
      $('dc-diff-detail').innerHTML = '<p class="highlight-sub">' + esc(t('dcNoResult')) + '</p>';
    }
  }

  /* =====================================================================
   * 8. Schedule tab
   * ===================================================================== */

  function nextWeekday(p, offset) {
    var q = addDays(p, offset);
    while (q.wd === 0 || q.wd === 6) { q = addDays(q, 1); }
    return q;
  }
  function sampleSchedule() {
    var today = todayLocalYMD();
    var ko = state.lang === 'ko';
    var d1 = nextWeekday(today, 1);
    var d2 = nextWeekday(today, 3);
    var d3 = nextWeekday(today, 7);
    return [
      {
        id: 's' + Date.now() + 'a', type: 'meeting',
        title: ko ? '글로벌 팀 주간 회의' : 'Global team weekly sync',
        date: ymdStr(d1), ref: 'seoul', time: '10:00', dur: 60,
        cities: ['seoul', 'tokyo', 'singapore', 'london', 'newyork'],
        memo: ko ? '안건: 주간 현황, 이슈 공유' : 'Agenda: weekly status, blockers'
      },
      {
        id: 's' + Date.now() + 'b', type: 'remote',
        title: ko ? '리스본 원격근무의 날' : 'Remote work day in Lisbon',
        date: ymdStr(d2), ref: 'lisbon', time: '09:00', dur: 0,
        cities: ['lisbon', 'seoul', 'newyork'],
        memo: ko ? '09:00~12:00 현지시간 집중 작업' : 'Deep-work block 09:00–12:00 local'
      },
      {
        id: 's' + Date.now() + 'c', type: 'travel',
        title: ko ? '서울 → 뉴욕 출장' : 'Seoul → New York trip',
        date: ymdStr(d3), ref: 'newyork', time: '14:00', dur: 0,
        cities: ['newyork', 'seoul'],
        memo: ko ? '출발 24시간 전 온라인 체크인' : 'Online check-in opens 24h before departure'
      }
    ];
  }

  function saveSchedule() {
    try { localStorage.setItem(STORE_SCHEDULE, JSON.stringify(state.schedule)); } catch (e) { /* ignore */ }
  }
  function restoreSchedule() {
    try {
      var raw = localStorage.getItem(STORE_SCHEDULE);
      if (!raw) { return false; }
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) { return false; }
      state.schedule = arr.filter(function (it) {
        return it && typeof it === 'object' && CITY_BY_ID[it.ref] && typeof it.date === 'string' && typeof it.time === 'string';
      }).map(function (it) {
        return {
          id: String(it.id || ('s' + Math.random().toString(36).slice(2))),
          type: (it.type === 'travel' || it.type === 'remote') ? it.type : 'meeting',
          title: String(it.title || ''),
          date: it.date,
          ref: it.ref,
          time: it.time,
          dur: Math.max(0, parseInt(it.dur, 10) || 0),
          cities: Array.isArray(it.cities) ? it.cities.filter(function (id) { return !!CITY_BY_ID[id]; }) : [it.ref],
          memo: String(it.memo || '')
        };
      });
      return true;
    } catch (e) { return false; }
  }

  function parseTimeHM(s) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(s || ''));
    if (!m) { return null; }
    var h = parseInt(m[1], 10), mi = parseInt(m[2], 10);
    if (h < 0 || h > 23 || mi < 0 || mi > 59) { return null; }
    return { h: h, mi: mi, min: h * 60 + mi };
  }

  function itemUtcStart(item) {
    var d = parseYMD(item.date);
    var tm = parseTimeHM(item.time);
    if (!d || !tm) { return null; }
    var c = CITY_BY_ID[item.ref];
    if (!c) { return null; }
    return zonedToUtc(c.tz, d.y, d.m, d.d, tm.h, tm.mi);
  }

  function itemLocalLines(item) {
    var utcStart = itemUtcStart(item);
    if (utcStart === null) { return []; }
    var dur = item.type === 'meeting' ? Math.max(0, item.dur || 0) : Math.max(0, item.dur || 0);
    var cities = item.cities && item.cities.length ? item.cities : [item.ref];
    var out = [];
    for (var i = 0; i < cities.length; i++) {
      var c = CITY_BY_ID[cities[i]];
      if (!c) { continue; }
      var sp, ep, code;
      if (dur > 0) {
        var st = cityMeetingState(utcStart, dur, c.tz);
        sp = st.sp; ep = st.ep; code = st.code;
      } else {
        sp = partsOf(utcStart, c.tz);
        ep = sp;
        code = classifyGridCell(sp);
      }
      var di = dstInfo(utcStart, c.tz);
      out.push({ city: c, sp: sp, ep: ep, code: code, dur: dur, offset: di.offset, isDst: di.isDst });
    }
    return out;
  }

  function rangeLabelFor(sp, ep, dur) {
    if (!dur) { return fmtHM(sp.min); }
    var suffix = '';
    if (ep.d !== sp.d || ep.m !== sp.m) { suffix = state.lang === 'ko' ? ' (+1일)' : ' (+1d)'; }
    return fmtHM(sp.min) + '–' + fmtHM(ep.min) + suffix;
  }

  function scTypeLabel(type) {
    if (type === 'travel') { return t('scTypeTravel'); }
    if (type === 'remote') { return t('scTypeRemote'); }
    return t('scTypeMeeting');
  }
  function sortSchedule() {
    state.schedule.sort(function (a, b) {
      var ka = a.date + ' ' + a.time, kb = b.date + ' ' + b.time;
      return ka < kb ? -1 : (ka > kb ? 1 : 0);
    });
  }

  function renderScheduleChips() {
    var box = $('sc-cities');
    if (!box) { return; }
    box.innerHTML = '';
    for (var i = 0; i < state.scCities.length; i++) {
      var c = CITY_BY_ID[state.scCities[i]];
      if (!c) { continue; }
      var chip = document.createElement('span');
      chip.className = 'city-chip';
      chip.innerHTML = '<span>' + esc(cityName(c)) + '</span>' +
        '<button type="button" data-remove-sccity="' + esc(c.id) + '" aria-label="' + esc(tpl('cityRemoveAria', { city: cityName(c) })) + '">×</button>';
      box.appendChild(chip);
    }
    buildCitySelect($('sc-city-add'), state.scCities, null);
    var b = $('sc-city-add-btn');
    if (b) { b.disabled = $('sc-city-add').options.length === 0; }
  }

  function renderScheduleList() {
    sortSchedule();
    var listEl = $('sc-list');
    var emptyEl = $('sc-empty');
    var countEl = $('sc-count');
    var lang = state.lang;
    if (!state.schedule.length) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      countEl.textContent = '';
      return;
    }
    emptyEl.hidden = true;
    countEl.textContent = tpl('scCountFmt', { n: state.schedule.length });
    var html = '';
    for (var i = 0; i < state.schedule.length; i++) {
      var it = state.schedule[i];
      var refCity = CITY_BY_ID[it.ref];
      var d = parseYMD(it.date);
      var tm = parseTimeHM(it.time);
      var utcStart = itemUtcStart(it);
      var lines = itemLocalLines(it);
      var refDi = utcStart !== null ? dstInfo(utcStart, refCity.tz) : null;
      var whenTxt = '';
      if (d && tm && utcStart !== null) {
        var refParts = partsOf(utcStart, refCity.tz);
        var refEnd = partsOf(utcStart + (it.dur || 0) * 60000, refCity.tz);
        whenTxt = tpl('scWhenFmt', {
          date: fmtDateMed(d, lang),
          range: rangeLabelFor(refParts, refEnd, it.dur || 0),
          city: cityName(refCity),
          offset: offsetLabel(refDi.offset)
        });
      }
      var localHTML = '';
      for (var j = 0; j < lines.length; j++) {
        var ln = lines[j];
        var di = dstInfo(utcStart, ln.city.tz);
        localHTML += '<li><span class="sc-local-city">' + esc(cityName(ln.city)) +
          (di.isDst ? ' <span class="dst-pill">' + esc(t('dstBadge')) + '</span>' : '') + '</span>' +
          '<span class="sc-local-time">' + esc(fmtDateShort(ln.sp, lang)) + ' · ' + esc(rangeLabelFor(ln.sp, ln.ep, ln.dur)) + '</span>' +
          '<span class="sc-local-status st-' + esc(ln.code) + '">' + esc(t(statusKey(ln.code))) + '</span></li>';
      }
      html += '<div class="sc-item">' +
        '<div class="sc-item-head">' +
          '<div class="sc-item-title-wrap">' +
            '<span class="sc-badge type-' + esc(it.type) + '">' + esc(scTypeLabel(it.type)) + '</span>' +
            '<span class="sc-item-title">' + esc(it.title || t('scNoTitle')) + '</span>' +
            '<p class="sc-item-when">' + esc(whenTxt) + '</p>' +
          '</div>' +
        '</div>' +
        (localHTML ? '<ul class="sc-local-list">' + localHTML + '</ul>' : '') +
        (it.memo ? '<p class="sc-memo">' + esc(it.memo) + '</p>' : '') +
        '<div class="sc-item-actions">' +
          '<button type="button" class="btn" data-sc-act="open" data-id="' + esc(it.id) + '">' + esc(t('scOpenPlannerBtn')) + '</button>' +
          '<button type="button" class="btn btn-danger-ghost" data-sc-act="remove" data-id="' + esc(it.id) + '">' + esc(t('scRemoveBtn')) + '</button>' +
        '</div>' +
      '</div>';
    }
    listEl.innerHTML = html;
  }

  function generatedTimeText() {
    var now = new Date();
    try {
      return now.toLocaleString(state.lang === 'ko' ? 'ko-KR' : 'en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return now.toISOString().slice(0, 16).replace('T', ' ');
    }
  }

  function buildSummaryText() {
    var lang = state.lang;
    var lines = [];
    lines.push(t('smHeader'));
    lines.push(tpl('smGenerated', { time: generatedTimeText() }));
    lines.push('');
    if (!state.schedule.length) {
      lines.push(t('smNone'));
      return lines.join('\n');
    }
    var arr = state.schedule.slice().sort(function (a, b) {
      var ka = a.date + ' ' + a.time, kb = b.date + ' ' + b.time;
      return ka < kb ? -1 : (ka > kb ? 1 : 0);
    });
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      var refCity = CITY_BY_ID[it.ref];
      var d = parseYMD(it.date);
      var utcStart = itemUtcStart(it);
      var title = it.title || t('scNoTitle');
      lines.push((i + 1) + '. [' + scTypeLabel(it.type) + '] ' + title);
      if (d && utcStart !== null) {
        var refParts = partsOf(utcStart, refCity.tz);
        var refEnd = partsOf(utcStart + (it.dur || 0) * 60000, refCity.tz);
        var di0 = dstInfo(utcStart, refCity.tz);
        lines.push('   ' + t('smWhen') + ': ' + tpl('smWhenLineFmt', {
          date: fmtDateMed(d, lang),
          range: rangeLabelFor(refParts, refEnd, it.dur || 0),
          city: cityName(refCity),
          offset: offsetLabel(di0.offset) + (di0.isDst ? ' ' + t('dstBadge') : '')
        }));
        if (it.dur > 0) { lines.push('   ' + t('smDuration') + ': ' + tpl('scDurMin', { n: it.dur })); }
        var locs = itemLocalLines(it);
        lines.push('   ' + t('smLocalTimes') + ':');
        for (var j = 0; j < locs.length; j++) {
          var ln = locs[j];
          var di = dstInfo(utcStart, ln.city.tz);
          lines.push('     ' + tpl('smLocalLineFmt', {
            city: cityName(ln.city),
            date: fmtDateShort(ln.sp, lang),
            range: rangeLabelFor(ln.sp, ln.ep, ln.dur),
            offset: offsetLabel(di.offset) + (di.isDst ? ' ' + t('dstBadge') : ''),
            status: t(statusKey(ln.code))
          }));
        }
      }
      if (it.memo) { lines.push('   ' + t('smNote') + ': ' + it.memo); }
      lines.push('');
    }
    return lines.join('\n').replace(/\n+$/, '');
  }

  function renderScheduleSummary() {
    var el = $('sc-summary-text');
    if (el) { el.textContent = buildSummaryText(); }
  }

  function renderPrintHTML() {
    var lang = state.lang;
    var arr = state.schedule.slice().sort(function (a, b) {
      var ka = a.date + ' ' + a.time, kb = b.date + ' ' + b.time;
      return ka < kb ? -1 : (ka > kb ? 1 : 0);
    });
    var tzName = '';
    try { tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tzName = ''; }
    var html = '<div class="print-sheet">';
    html += '<h1>' + esc(t('printTitle')) + ' — ' + esc(t('brand')) + '</h1>';
    html += '<p class="print-meta">' + esc(tpl('printMetaFmt', { time: generatedTimeText(), tz: tzName, url: PAGE_URL })) + '</p>';
    if (!arr.length) {
      html += '<p>' + esc(t('smNone')) + '</p>';
    }
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      var refCity = CITY_BY_ID[it.ref];
      var d = parseYMD(it.date);
      var utcStart = itemUtcStart(it);
      var title = it.title || t('scNoTitle');
      html += '<h2>' + (i + 1) + '. [' + esc(scTypeLabel(it.type)) + '] ' + esc(title) + '</h2>';
      html += '<table><tbody>';
      if (d && utcStart !== null) {
        var refParts = partsOf(utcStart, refCity.tz);
        var refEnd = partsOf(utcStart + (it.dur || 0) * 60000, refCity.tz);
        var di0 = dstInfo(utcStart, refCity.tz);
        html += '<tr><th>' + esc(t('smWhen')) + '</th><td>' + esc(fmtDateMed(d, lang) + ' · ' + rangeLabelFor(refParts, refEnd, it.dur || 0) + ' (' + cityName(refCity) + ', ' + offsetLabel(di0.offset) + (di0.isDst ? ' ' + t('dstBadge') : '') + ')') + '</td></tr>';
        if (it.dur > 0) { html += '<tr><th>' + esc(t('smDuration')) + '</th><td>' + esc(tpl('scDurMin', { n: it.dur })) + '</td></tr>'; }
        var locs = itemLocalLines(it);
        var locStr = [];
        for (var j = 0; j < locs.length; j++) {
          var ln = locs[j];
          var di = dstInfo(utcStart, ln.city.tz);
          locStr.push(esc(cityName(ln.city)) + ' — ' + esc(fmtDateShort(ln.sp, lang) + ' · ' + rangeLabelFor(ln.sp, ln.ep, ln.dur) + ' (' + offsetLabel(di.offset) + (di.isDst ? ' ' + t('dstBadge') : '') + ') [' + t(statusKey(ln.code)) + ']'));
        }
        html += '<tr><th>' + esc(t('smLocalTimes')) + '</th><td>' + locStr.join('<br>') + '</td></tr>';
      }
      if (it.memo) { html += '<tr><th>' + esc(t('smNote')) + '</th><td>' + esc(it.memo) + '</td></tr>'; }
      html += '</tbody></table>';
    }
    html += '<p class="print-fine">' + esc(t('printFine')) + '</p>';
    html += '</div>';
    return html;
  }

  function updatePrint() {
    var el = $('print-summary');
    if (el) { el.innerHTML = renderPrintHTML(); }
  }

  function addScheduleFromForm(emit) {
    var dateStr = $('sc-date').value;
    var d = parseYMD(dateStr);
    if (!d) { showToast(t('scDateNeeded')); return false; }
    var ref = $('sc-ref').value;
    if (!CITY_BY_ID[ref]) { ref = 'seoul'; }
    var tm = parseTimeHM($('sc-time').value) || { h: 10, mi: 0, min: 600 };
    var durRaw = parseInt($('sc-duration').value, 10);
    var dur = (isFinite(durRaw) && durRaw > 0) ? clamp(durRaw, 0, 1440) : 0;
    var title = ($('sc-title').value || '').trim() || t('scNoTitle');
    var type = $('sc-type').value;
    if (type !== 'travel' && type !== 'remote') { type = 'meeting'; }
    var cities = state.scCities.slice();
    if (!cities.length) { cities = [ref]; }
    var memo = ($('sc-memo').value || '').trim();
    var item = {
      id: 's' + Date.now() + Math.floor(Math.random() * 1000),
      type: type,
      title: title.slice(0, 80),
      date: ymdStr(d),
      ref: ref,
      time: pad2(tm.h) + ':' + pad2(tm.mi),
      dur: dur,
      cities: cities,
      memo: memo.slice(0, 300)
    };
    state.schedule.push(item);
    saveSchedule();
    renderScheduleList();
    renderScheduleSummary();
    updatePrint();
    $('sc-title').value = '';
    $('sc-memo').value = '';
    showToast(t('scAddedToast'));
    if (emit !== false) { track('schedule_add', { type: type, city_count: cities.length, has_memo: memo ? 1 : 0 }); }
    return true;
  }

  function scFormFromPlanner() {
    readPlannerInputs();
    $('sc-date').value = state.planner.date;
    $('sc-ref').value = state.planner.ref;
    $('sc-time').value = fmtHM(state.planner.slot * 15);
    $('sc-duration').value = String(state.planner.dur);
    state.scCities = state.planner.cities.slice();
    renderScheduleChips();
    showToast(t('scFromPlannerToast'));
  }

  function scClearForm() {
    $('sc-title').value = '';
    $('sc-memo').value = '';
    var ref = $('sc-ref').value;
    $('sc-date').value = ymdStr(todayInTz((CITY_BY_ID[ref] || CITIES[0]).tz));
    showToast(t('scClearedToast'));
  }

  /* =====================================================================
   * 9. Language, theme, tabs
   * ===================================================================== */

  function updateThemeLabel() {
    var label = $('theme-label');
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (label) { label.textContent = isDark ? t('themeLight') : t('themeDark'); }
    var btn = $('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', isDark
        ? (state.lang === 'ko' ? '라이트 테마로 전환' : 'Switch to light theme')
        : (state.lang === 'ko' ? '다크 테마로 전환' : 'Switch to dark theme'));
    }
  }

  function applyLang(lang) {
    state.lang = (lang === 'ko') ? 'ko' : 'en';
    document.documentElement.lang = state.lang;
    var els = qsa('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var key = els[i].getAttribute('data-i18n');
      var val = (I18N[state.lang] && I18N[state.lang][key] !== undefined) ? I18N[state.lang][key] : I18N.en[key];
      if (val !== undefined) { els[i].textContent = val; }
    }
    var phEls = qsa('[data-i18n-ph]');
    for (var p = 0; p < phEls.length; p++) {
      var pk = phEls[p].getAttribute('data-i18n-ph');
      var pv = (I18N[state.lang] && I18N[state.lang][pk] !== undefined) ? I18N[state.lang][pk] : I18N.en[pk];
      if (pv !== undefined) { phEls[p].setAttribute('placeholder', pv); }
    }
    document.title = META_TEXT[state.lang].title;
    var md = qs('meta[name="description"]');
    if (md) { md.setAttribute('content', META_TEXT[state.lang].desc); }
    var ogt = qs('meta[property="og:title"]');
    if (ogt) { ogt.setAttribute('content', META_TEXT[state.lang].title); }
    var ogd = qs('meta[property="og:description"]');
    if (ogd) { ogd.setAttribute('content', META_TEXT[state.lang].desc); }
    var langLabel = $('lang-label');
    if (langLabel) { langLabel.textContent = state.lang === 'ko' ? 'EN' : '한국어'; }
    var langBtn = $('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', state.lang === 'ko' ? 'Switch to English' : '한국어로 전환');
      langBtn.setAttribute('title', state.lang === 'ko' ? 'English' : '한국어');
    }
    updateThemeLabel();
    // re-render dynamic parts
    buildCitySelect($('sc-ref'), [], $('sc-ref').value || 'seoul');
    recalcPlanner(false);
    recalcBizdays(false);
    recalcDatecalc(null);
    renderHolidayTable();
    renderScheduleChips();
    renderScheduleList();
    renderScheduleSummary();
    updatePrint();
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (state.theme === 'dark') { document.documentElement.setAttribute('data-theme', 'dark'); }
    else { document.documentElement.removeAttribute('data-theme'); }
    updateThemeLabel();
  }

  function tabFromLocation() {
    var h = (location.hash || '').replace(/^#/, '').toLowerCase();
    if (TAB_IDS.indexOf(h) !== -1) { return h; }
    try {
      var p = new URLSearchParams(location.search).get('tab');
      if (p && TAB_IDS.indexOf(p.toLowerCase()) !== -1) { return p.toLowerCase(); }
    } catch (e) { /* ignore */ }
    return null;
  }

  function activateTab(tab, opts) {
    if (TAB_IDS.indexOf(tab) === -1) { tab = 'planner'; }
    state.tab = tab;
    var btns = qsa('.tab-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-tab') === tab;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      btns[i].tabIndex = on ? 0 : -1;
      if (on) { btns[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }
    var panels = qsa('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
      var isOn = panels[j].getAttribute('data-panel') === tab;
      panels[j].hidden = !isOn;
      panels[j].classList.toggle('active', isOn);
    }
    var o = opts || {};
    if (!o.silent) {
      try { history.replaceState(null, '', '#' + tab); } catch (e) { location.hash = tab; }
    }
    if (!o.noTrack && state.initialized) { track('tab_switch', { tab: tab }); }
  }

  /* =====================================================================
   * 10. Events & init
   * ===================================================================== */

  function bindEvents() {
    // tabs
    qsa('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { activateTab(btn.getAttribute('data-tab')); });
      btn.addEventListener('keydown', function (e) {
        var idx = TAB_IDS.indexOf(state.tab);
        var next = null;
        if (e.key === 'ArrowRight') { next = TAB_IDS[(idx + 1) % TAB_IDS.length]; }
        else if (e.key === 'ArrowLeft') { next = TAB_IDS[(idx - 1 + TAB_IDS.length) % TAB_IDS.length]; }
        else if (e.key === 'Home') { next = TAB_IDS[0]; }
        else if (e.key === 'End') { next = TAB_IDS[TAB_IDS.length - 1]; }
        if (next) { e.preventDefault(); activateTab(next); var nb = $('tab-btn-' + next); if (nb) { nb.focus(); } }
      });
    });
    window.addEventListener('hashchange', function () {
      var tb = tabFromLocation();
      if (tb && tb !== state.tab) { activateTab(tb, { silent: true }); }
    });

    // language / theme
    $('lang-toggle').addEventListener('click', function () {
      var next = state.lang === 'ko' ? 'en' : 'ko';
      applyLang(next);
      try { localStorage.setItem(STORE_LANG, next); } catch (e) { /* ignore */ }
      track('lang_switch', { lang: next });
    });
    $('theme-toggle').addEventListener('click', function () {
      var next = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORE_THEME, next); } catch (e) { /* ignore */ }
      track('theme_switch', { theme: next });
    });

    // ---- Planner ----
    $('pl-ref').addEventListener('change', function () { recalcPlanner(true); });
    $('pl-date').addEventListener('change', function () { recalcPlanner(true); });
    $('pl-time').addEventListener('input', function () { recalcPlanner(false); debounce('plTrack', function () { recalcPlanner(true); }, 600); });
    $('pl-duration').addEventListener('change', function () { recalcPlanner(true); });
    $('pl-now').addEventListener('click', function () { setPlannerTimeToNow(true); });
    qsa('.pl-preset').forEach(function (btn) {
      btn.addEventListener('click', function () { applyPlannerPreset(btn.getAttribute('data-preset')); });
    });
    $('pl-add-btn').addEventListener('click', function () {
      var id = $('pl-add-city').value;
      if (!id || state.planner.cities.indexOf(id) !== -1) { return; }
      state.planner.cities.push(id);
      recalcPlanner(true);
    });
    $('pl-selected').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-remove-city]') : null;
      if (!b) { return; }
      var id = b.getAttribute('data-remove-city');
      if (state.planner.cities.length <= 1) { return; }
      state.planner.cities = state.planner.cities.filter(function (x) { return x !== id; });
      if (state.planner.ref === id) {
        state.planner.ref = state.planner.cities[0];
        $('pl-ref').value = state.planner.ref;
      }
      recalcPlanner(true);
    });
    $('pl-city-list').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-remove-city]') : null;
      if (!b) { return; }
      var id = b.getAttribute('data-remove-city');
      if (state.planner.cities.length <= 1) { return; }
      state.planner.cities = state.planner.cities.filter(function (x) { return x !== id; });
      if (state.planner.ref === id) {
        state.planner.ref = state.planner.cities[0];
        $('pl-ref').value = state.planner.ref;
      }
      recalcPlanner(true);
    });
    $('pl-grid').addEventListener('click', function (e) {
      var cell = e.target.closest ? e.target.closest('[data-slot]') : null;
      if (!cell) { return; }
      var s = parseInt(cell.getAttribute('data-slot'), 10);
      if (isFinite(s)) {
        $('pl-time').value = String(clamp(s, 0, 95));
        recalcPlanner(true);
      }
    });
    $('pl-golden').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.golden-use') : null;
      if (!b) { return; }
      var s = parseInt(b.getAttribute('data-slot'), 10);
      if (isFinite(s)) {
        $('pl-time').value = String(clamp(s, 0, 95));
        recalcPlanner(true);
        $('pl-time').focus();
      }
    });

    // ---- Bizdays ----
    qsa('input[name="bd-mode"], input[name="bd-juris"]').forEach(function (r) {
      r.addEventListener('change', function () {
        bdSyncModeBoxes();
        recalcBizdays(true);
      });
    });
    ['bd-start', 'bd-end', 'bd-add-start', 'bd-target', 'bd-today'].forEach(function (id) {
      $(id).addEventListener('change', function () { recalcBizdays(true); });
    });
    $('bd-n').addEventListener('input', function () { recalcBizdays(false); debounce('bdTrack', function () { recalcBizdays(true); }, 600); });
    qsa('input[name="bd-dir"]').forEach(function (r) { r.addEventListener('change', function () { recalcBizdays(true); }); });
    $('bd-include-start').addEventListener('change', function () { recalcBizdays(true); });
    $('bd-calc-btn').addEventListener('click', function () { recalcBizdays(true); });
    $('bd-example').addEventListener('click', function () {
      var today = todayLocalYMD();
      var s = addDays(today, 1);
      var e = addDays(today, 14);
      $('bd-start').value = ymdStr(s);
      $('bd-end').value = ymdStr(e);
      var kr = qs('input[name="bd-juris"][value="KR"]'); if (kr) { kr.checked = true; }
      var bm = qs('input[name="bd-mode"][value="between"]'); if (bm) { bm.checked = true; }
      bdSyncModeBoxes();
      recalcBizdays(true);
    });
    $('bd-hol-view').addEventListener('change', renderHolidayTable);

    // ---- Datecalc ----
    ['dc-base', 'dc-amount', 'dc-a', 'dc-b'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        recalcDatecalc(id === 'dc-a' || id === 'dc-b' ? 'diff' : 'add');
      });
    });
    qsa('input[name="dc-op"], input[name="dc-unit"]').forEach(function (r) {
      r.addEventListener('change', function () { recalcDatecalc('add'); });
    });
    qsa('.dc-preset').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-dc');
        $('dc-base').value = ymdStr(todayLocalYMD());
        var opAdd = qs('input[name="dc-op"][value="add"]'); if (opAdd) { opAdd.checked = true; }
        if (k === '100d') { $('dc-amount').value = '100'; qs('input[name="dc-unit"][value="days"]').checked = true; }
        else if (k === '6m') { $('dc-amount').value = '6'; qs('input[name="dc-unit"][value="months"]').checked = true; }
        else { $('dc-amount').value = '1'; qs('input[name="dc-unit"][value="years"]').checked = true; }
        recalcDatecalc('add');
        track('example_click', { area: 'datecalc', preset: k });
      });
    });

    // ---- Schedule ----
    $('sc-city-add-btn').addEventListener('click', function () {
      var id = $('sc-city-add').value;
      if (!id || state.scCities.indexOf(id) !== -1) { return; }
      state.scCities.push(id);
      renderScheduleChips();
    });
    $('sc-cities').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-remove-sccity]') : null;
      if (!b) { return; }
      var id = b.getAttribute('data-remove-sccity');
      state.scCities = state.scCities.filter(function (x) { return x !== id; });
      renderScheduleChips();
    });
    $('sc-add-btn').addEventListener('click', function () { addScheduleFromForm(true); });
    $('sc-from-planner').addEventListener('click', function () { scFormFromPlanner(); });
    $('sc-clear-btn').addEventListener('click', function () { scClearForm(); });
    $('sc-example-btn').addEventListener('click', function () {
      var samples = sampleSchedule();
      for (var i = 0; i < samples.length; i++) {
        var dup = state.schedule.some(function (x) { return x.title === samples[i].title && x.date === samples[i].date; });
        if (!dup) { state.schedule.push(samples[i]); }
      }
      saveSchedule();
      renderScheduleList();
      renderScheduleSummary();
      updatePrint();
      showToast(t('scExampleToast'));
      track('example_click', { area: 'schedule' });
    });
    $('sc-list').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sc-act]') : null;
      if (!b) { return; }
      var act = b.getAttribute('data-sc-act');
      var id = b.getAttribute('data-id');
      var it = null;
      for (var i = 0; i < state.schedule.length; i++) { if (state.schedule[i].id === id) { it = state.schedule[i]; break; } }
      if (!it) { return; }
      if (act === 'remove') {
        state.schedule = state.schedule.filter(function (x) { return x.id !== id; });
        saveSchedule();
        renderScheduleList();
        renderScheduleSummary();
        updatePrint();
        showToast(t('scRemovedToast'));
        track('schedule_remove', { type: it.type });
      } else if (act === 'open') {
        state.planner.ref = it.ref;
        state.planner.date = it.date;
        var tm = parseTimeHM(it.time) || { min: 600 };
        state.planner.slot = clamp(Math.round(tm.min / 15), 0, 95);
        state.planner.dur = it.dur > 0 ? clamp(it.dur, 30, 120) : 60;
        state.planner.cities = (it.cities && it.cities.length) ? it.cities.slice() : [it.ref];
        if (state.planner.cities.indexOf(state.planner.ref) === -1) { state.planner.cities.unshift(state.planner.ref); }
        $('pl-ref').value = state.planner.ref;
        $('pl-date').value = state.planner.date;
        $('pl-time').value = String(state.planner.slot);
        $('pl-duration').value = String(state.planner.dur <= 30 ? 30 : state.planner.dur <= 45 ? 45 : state.planner.dur <= 60 ? 60 : state.planner.dur <= 90 ? 90 : 120);
        recalcPlanner(false);
        activateTab('planner');
        track('schedule_open_planner', { type: it.type });
      }
    });
    $('sc-copy').addEventListener('click', function () {
      copyText(buildSummaryText(), t('copiedMsg'));
      track('copy_summary', { area: 'schedule' });
    });
    $('sc-print').addEventListener('click', function () {
      updatePrint();
      window.print();
      track('print_summary', { area: 'schedule' });
    });

    // ---- Outbound links ----
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-gumroad], a[data-affiliate]') : null;
      if (!a) { return; }
      var g = a.getAttribute('data-gumroad');
      if (g) { track('gumroad_click', { product: g }); }
      var aff = a.getAttribute('data-affiliate');
      if (aff) {
        track('affiliate_click', {
          item: aff,
          network: 'aliexpress',
          affiliate_tracking_id: AFFILIATE_TRACKING_ID
        });
      }
    });

    window.addEventListener('beforeprint', updatePrint);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { /* ignore */ });
      });
    }
  }

  function loadPlannerInitial() {
    var refCity = CITIES[0];
    var stored = null;
    try { stored = JSON.parse(localStorage.getItem(STORE_PLANNER) || 'null'); } catch (e) { stored = null; }
    var p = state.planner;
    if (stored && typeof stored === 'object') {
      if (CITY_BY_ID[stored.ref]) { p.ref = stored.ref; }
      if (parseYMD(stored.date)) { p.date = stored.date; }
      if (isFinite(stored.slot)) { p.slot = clamp(parseInt(stored.slot, 10), 0, 95); }
      if (isFinite(stored.dur)) { p.dur = [30, 45, 60, 90, 120].indexOf(parseInt(stored.dur, 10)) !== -1 ? parseInt(stored.dur, 10) : 60; }
      if (Array.isArray(stored.cities)) {
        var cc = stored.cities.filter(function (id) { return !!CITY_BY_ID[id]; });
        if (cc.length) { p.cities = cc; }
      }
    }
    // defaults: now in reference city
    refCity = CITY_BY_ID[p.ref] || CITIES[0];
    var now = partsOf(Date.now(), refCity.tz);
    if (!p.date) { p.date = ymdStr(now); }
    if (p.slot === null || p.slot === undefined) { p.slot = clamp(Math.floor(now.min / 15), 0, 95); }
    if (stored === null) { p.slot = clamp(Math.floor(now.min / 15), 0, 95); p.date = ymdStr(now); }

    // URL params override stored
    try {
      var sp = new URLSearchParams(location.search);
      var qRef = sp.get('ref');
      if (qRef && CITY_BY_ID[qRef]) { p.ref = qRef; refCity = CITY_BY_ID[qRef]; }
      var qDate = sp.get('date');
      if (qDate && parseYMD(qDate)) { p.date = qDate; }
      var qTime = sp.get('time');
      if (qTime) {
        var tm = parseTimeHM(qTime);
        if (tm) { p.slot = clamp(Math.floor(tm.min / 15), 0, 95); }
      }
      var qSlot = parseInt(sp.get('slot'), 10);
      if (isFinite(qSlot)) { p.slot = clamp(qSlot, 0, 95); }
      var qDur = parseInt(sp.get('dur'), 10);
      if ([30, 45, 60, 90, 120].indexOf(qDur) !== -1) { p.dur = qDur; }
      var qCities = sp.get('cities');
      if (qCities) {
        var cids = qCities.split(',').map(function (x) { return x.trim(); }).filter(function (id) { return !!CITY_BY_ID[id]; });
        if (cids.length) { p.cities = cids; }
      }
    } catch (e2) { /* ignore */ }

    if (p.cities.indexOf(p.ref) === -1 && CITY_BY_ID[p.ref]) {
      // keep user-selected cities; reference city may not be in the list (it still works as reference)
    }
    $('pl-ref').value = p.ref;
    $('pl-date').value = p.date;
    $('pl-time').value = String(p.slot);
    $('pl-duration').value = String(p.dur);
  }

  function applyUrlState() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return; }
    function q(k) { return sp.get(k); }
    function setDate(id, val) { if (val && parseYMD(val)) { $(id).value = val; } }
    // business days
    var bm = q('bdmode');
    if (bm && ['between', 'add', 'dday'].indexOf(bm) !== -1) {
      var r = qs('input[name="bd-mode"][value="' + bm + '"]');
      if (r) { r.checked = true; }
    }
    var bj = q('bdjuris');
    if (bj && ['KR', 'US', 'BOTH', 'NONE'].indexOf(bj) !== -1) {
      var rj = qs('input[name="bd-juris"][value="' + bj + '"]');
      if (rj) { rj.checked = true; }
    }
    setDate('bd-start', q('bdstart'));
    setDate('bd-end', q('bdend'));
    setDate('bd-add-start', q('bdaddstart'));
    setDate('bd-target', q('bdtarget'));
    setDate('bd-today', q('bdtoday'));
    var bn = parseInt(q('bdn'), 10);
    if (isFinite(bn) && bn > 0) { $('bd-n').value = String(bn); }
    var bdir = q('bddir');
    if (bdir === 'before' || bdir === 'after') {
      var rd = qs('input[name="bd-dir"][value="' + bdir + '"]');
      if (rd) { rd.checked = true; }
    }
    if (q('bdincl') === '1') { $('bd-include-start').checked = true; }
    // date calculator
    setDate('dc-base', q('dcbase'));
    var da = parseInt(q('dcamount'), 10);
    if (isFinite(da) && da >= 0) { $('dc-amount').value = String(da); }
    var dop = q('dcop');
    if (dop === 'add' || dop === 'sub') {
      var ro = qs('input[name="dc-op"][value="' + dop + '"]');
      if (ro) { ro.checked = true; }
    }
    var du = q('dcunit');
    if (du && ['days', 'weeks', 'months', 'years'].indexOf(du) !== -1) {
      var ru = qs('input[name="dc-unit"][value="' + du + '"]');
      if (ru) { ru.checked = true; }
    }
    setDate('dc-a', q('dca'));
    setDate('dc-b', q('dcb'));
    bdSyncModeBoxes();
  }

  function init() {
    // language: URL ?lang= > localStorage > default en
    var lang = null;
    try { lang = new URLSearchParams(location.search).get('lang'); } catch (e) { lang = null; }
    if (lang !== 'ko' && lang !== 'en') {
      try { lang = localStorage.getItem(STORE_LANG); } catch (e2) { lang = null; }
    }
    if (lang !== 'ko' && lang !== 'en') { lang = DEFAULT_LANG; }
    state.lang = lang;

    // theme
    var theme = null;
    try { theme = localStorage.getItem(STORE_THEME); } catch (e3) { theme = null; }
    applyTheme(theme === 'dark' ? 'dark' : 'light');

    // initial dates for bizdays / datecalc / schedule form
    var today = todayLocalYMD();
    var tzName = '';
    try { tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e4) { tzName = ''; }
    var tzToday = tzName ? todayInTz(tzName) : today;
    $('bd-start').value = ymdStr(tzToday);
    $('bd-end').value = ymdStr(addDays(tzToday, 14));
    $('bd-add-start').value = ymdStr(tzToday);
    $('bd-target').value = ymdStr(addDays(tzToday, 30));
    $('bd-today').value = ymdStr(tzToday);
    $('dc-base').value = ymdStr(tzToday);
    $('dc-a').value = ymdStr(tzToday);
    $('dc-b').value = ymdStr(addDays(tzToday, 30));
    $('sc-date').value = ymdStr(tzToday);
    $('sc-ref').value = 'seoul';
    $('sc-time').value = '10:00';

    // optional deep-link query parameters for business days & date calculator
    applyUrlState();

    // schedule restore or sample
    var hadSchedule = restoreSchedule();
    if (!hadSchedule) { state.schedule = sampleSchedule(); saveSchedule(); }

    // planner initial
    loadPlannerInitial();

    // populate selects (city options) before first recalc
    buildCitySelect($('pl-ref'), [], state.planner.ref);
    buildCitySelect($('sc-ref'), [], 'seoul');
    // scCities default from planner
    state.scCities = state.planner.cities.slice(0, 4);
    if (state.scCities.indexOf(state.planner.ref) === -1) { state.scCities.unshift(state.planner.ref); }

    bindEvents();

    // first render (applyLang triggers recalc for all tabs)
    state.initialized = false;
    applyLang(state.lang);

    var y = $('year'); if (y) { y.textContent = String(new Date().getFullYear()); }

    var initialTab = tabFromLocation() || 'planner';
    activateTab(initialTab, { silent: true, noTrack: true });
    state.initialized = true;

    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
