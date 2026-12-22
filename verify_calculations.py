#!/usr/bin/env python3
"""Independent verification of the calculator logic in Global Timezone & Business Day Lab.

Uses Python's zoneinfo (IANA tzdata) and plain datetime arithmetic — completely separate
from the JavaScript implementation — so results can be cross-checked against the live page.
Run: python3 verify_calculations.py
"""
import json
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

# ---- Same official holiday tables as the JS (2026–2027) ----
KR = {
    2026: ["2026-01-01", "2026-02-16", "2026-02-17", "2026-02-18", "2026-03-01", "2026-03-02",
           "2026-05-01", "2026-05-05", "2026-05-24", "2026-05-25", "2026-06-03", "2026-06-06",
           "2026-07-17", "2026-08-15", "2026-08-17", "2026-09-24", "2026-09-25", "2026-09-26",
           "2026-10-03", "2026-10-05", "2026-10-09", "2026-12-25"],
    2027: ["2027-01-01", "2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09", "2027-03-01",
           "2027-05-01", "2027-05-03", "2027-05-05", "2027-05-13", "2027-06-06", "2027-07-17",
           "2027-07-19", "2027-08-15", "2027-08-16", "2027-09-14", "2027-09-15", "2027-09-16",
           "2027-10-03", "2027-10-04", "2027-10-09", "2027-10-11", "2027-12-25", "2027-12-27"],
}
US = {
    2026: ["2026-01-01", "2026-01-19", "2026-02-16", "2026-05-25", "2026-06-19", "2026-07-03",
           "2026-09-07", "2026-10-12", "2026-11-11", "2026-11-26", "2026-12-25"],
    2027: ["2027-01-01", "2027-01-18", "2027-02-15", "2027-05-31", "2027-06-18", "2027-07-05",
           "2027-09-06", "2027-10-11", "2027-11-11", "2027-11-25", "2027-12-24"],
}
HOL = {"KR": {y: set(v) for y, v in KR.items()}, "US": {y: set(v) for y, v in US.items()}}


def d(s):
    return date.fromisoformat(s)


def is_weekend(x):
    return x.weekday() >= 5


def is_holiday(x, juris):
    if juris == "NONE":
        return False
    if juris in ("KR", "BOTH") and x.year in HOL["KR"] and x.isoformat() in HOL["KR"][x.year]:
        return True
    if juris in ("US", "BOTH") and x.year in HOL["US"] and x.isoformat() in HOL["US"][x.year]:
        return True
    return False


def is_business(x, juris):
    return (not is_weekend(x)) and (not is_holiday(x, juris))


def business_between(a, b, juris):
    total = (b - a).days + 1
    weekdays = weekends = holidays = business = 0
    hol_list = []
    cur = a
    for _ in range(total):
        if is_weekend(cur):
            weekends += 1
        else:
            weekdays += 1
            if is_holiday(cur, juris):
                holidays += 1
                hol_list.append(cur.isoformat())
            else:
                business += 1
        cur += timedelta(days=1)
    return {"total": total, "weekdays": weekdays, "weekends": weekends, "holidays": holidays,
            "business": business, "holidays_list": hol_list}


def add_business_days(start, n, juris, direction=1, include_start=False):
    counted = 1 if (include_start and is_business(start, juris)) else 0
    cur = start
    if counted == n:
        return start, 0, 0, []
    moved = weekends = holidays = 0
    hol_list = []
    while True:
        cur += timedelta(days=direction)
        moved += 1
        if is_weekend(cur):
            weekends += 1
        elif is_holiday(cur, juris):
            holidays += 1
            hol_list.append(cur.isoformat())
        else:
            counted += 1
            if counted == n:
                return cur, moved, weekends, holidays, hol_list


def add_months_clamped(x, n):
    total = x.year * 12 + (x.month - 1) + n
    y, m = divmod(total, 12)
    m += 1
    # days in target month
    if m == 12:
        last = date(y + 1, 1, 1) - timedelta(days=1)
    else:
        last = date(y, m + 1, 1) - timedelta(days=1)
    return date(y, m, min(x.day, last.day))


def add_years_clamped(x, n):
    return add_months_clamped(x, n * 12)


def calendar_diff(earlier, later):
    years = later.year - earlier.year
    cur = add_years_clamped(earlier, years)
    if cur > later:
        years -= 1
        cur = add_years_clamped(earlier, years)
    months = 0
    while months < 12:
        nxt = add_months_clamped(earlier, years * 12 + months + 1)
        if nxt <= later:
            months += 1
        else:
            break
    cur = add_months_clamped(earlier, years * 12 + months)
    days = (later - cur).days
    return {"years": years, "months": months, "days": days, "whole_months": years * 12 + months}


def tz_parts(utc_dt, tz_name):
    z = utc_dt.astimezone(ZoneInfo(tz_name))
    return z, z.strftime("%Y-%m-%d"), z.strftime("%H:%M"), z.strftime("%a"), int(z.utcoffset().total_seconds() // 60)


def utc_from_local(tz_name, y, m, dd, hh, mm):
    return datetime(y, m, dd, hh, mm, tzinfo=ZoneInfo(tz_name)).astimezone(timezone.utc)


RESULT = {}

# ---------------- 1. Time zone / DST checks ----------------
TZ_CASES = [
    ("winter_seoul_1000", "Asia/Seoul", (2026, 12, 22, 10, 0)),
    ("summer_seoul_0900", "Asia/Seoul", (2026, 7, 15, 9, 0)),
    ("ny_before_dst", "America/New_York", (2026, 3, 7, 12, 0)),
    ("ny_after_dst", "America/New_York", (2026, 3, 9, 12, 0)),
    ("ny_fall_before", "America/New_York", (2026, 10, 31, 12, 0)),
    ("ny_fall_after", "America/New_York", (2026, 11, 2, 12, 0)),
    ("london_before_bst", "Europe/London", (2026, 3, 28, 12, 0)),
    ("london_after_bst", "Europe/London", (2026, 3, 30, 12, 0)),
    ("sydney_jan_dst", "Australia/Sydney", (2026, 1, 15, 12, 0)),
    ("sydney_jul_std", "Australia/Sydney", (2026, 7, 15, 12, 0)),
    ("paris_summer", "Europe/Paris", (2026, 7, 15, 12, 0)),
    ("paris_winter", "Europe/Paris", (2026, 12, 15, 12, 0)),
    ("dubai_no_dst", "Asia/Dubai", (2026, 7, 15, 12, 0)),
    ("mumbai_half_hour", "Asia/Kolkata", (2026, 12, 22, 12, 0)),
    ("cairo_summer", "Africa/Cairo", (2026, 7, 15, 12, 0)),
    ("cairo_winter", "Africa/Cairo", (2026, 12, 15, 12, 0)),
    ("auckland_dec", "Pacific/Auckland", (2026, 12, 22, 12, 0)),
    ("saopaulo_no_dst", "America/Sao_Paulo", (2026, 12, 22, 12, 0)),
]

tz_results = {}
for name, tz, (y, m, dd, hh, mm) in TZ_CASES:
    utc = utc_from_local(tz, y, m, dd, hh, mm)
    z, ds, hm, wd, off = tz_parts(utc, tz)
    # Jan/Jul offsets for DST detection
    jan_off = int(utc_from_local(tz, y, 1, 15, 12, 0).astimezone(ZoneInfo(tz)).utcoffset().total_seconds() // 60)
    jul_off = int(utc_from_local(tz, y, 7, 15, 12, 0).astimezone(ZoneInfo(tz)).utcoffset().total_seconds() // 60)
    is_dst = (jan_off != jul_off) and off > min(jan_off, jul_off)
    tz_results[name] = {"tz": tz, "local": f"{ds} {hm}", "utc": utc.strftime("%Y-%m-%d %H:%M"),
                        "offset_min": off, "dst": is_dst, "has_dst": jan_off != jul_off}
RESULT["timezones"] = tz_results

# Planner scenario: 2026-12-22 10:00 Seoul, 60 min, cities seoul/tokyo/singapore/london/newyork
PLAN_CITIES = [("seoul", "Asia/Seoul"), ("tokyo", "Asia/Tokyo"), ("singapore", "Asia/Singapore"),
               ("london", "Europe/London"), ("newyork", "America/New_York")]


def planner_at(ymd, hh, mm, dur, cities):
    y, m, dd = ymd
    utc = utc_from_local("Asia/Seoul", y, m, dd, hh, mm)
    out = {}
    fit = []
    for cid, tz in cities:
        s = utc.astimezone(ZoneInfo(tz))
        e = (utc + timedelta(minutes=dur)).astimezone(ZoneInfo(tz))
        sm = s.hour * 60 + s.minute
        em = e.hour * 60 + e.minute
        same = s.date() == e.date()
        wd_ok = s.weekday() < 5 and e.weekday() < 5
        ok = wd_ok and same and sm >= 540 and em <= 1080 and em > sm
        if ok:
            fit.append(cid)
        off = int(s.utcoffset().total_seconds() // 60)
        out[cid] = {"local": s.strftime("%Y-%m-%d %H:%M"), "offset_min": off, "fits": ok}
    return {"utc": utc.strftime("%Y-%m-%d %H:%M"), "cities": out, "fit": fit}


def planner_best(ymd, dur, cities):
    y, m, dd = ymd
    counts = []
    for slot in range(96):
        mins = slot * 15
        hh, mm = divmod(mins, 60)
        utc = utc_from_local("Asia/Seoul", y, m, dd, hh, mm)
        cnt = 0
        for cid, tz in cities:
            s = utc.astimezone(ZoneInfo(tz))
            e = (utc + timedelta(minutes=dur)).astimezone(ZoneInfo(tz))
            sm = s.hour * 60 + s.minute
            em = e.hour * 60 + e.minute
            if s.weekday() < 5 and e.weekday() < 5 and s.date() == e.date() and sm >= 540 and em <= 1080 and em > sm:
                cnt += 1
        counts.append(cnt)
    mx = max(counts)
    runs = []
    i = 0
    while i < 96:
        if counts[i] == mx and mx > 0:
            a = i
            while i + 1 < 96 and counts[i + 1] == mx:
                i += 1
            runs.append((a, i))
        i += 1
    runs.sort(key=lambda r: (-(r[1] - r[0]), r[0]))
    def hm(s): return f"{s*15//60:02d}:{s*15%60:02d}"
    top = []
    for a, b in runs[:3]:
        end_min = b * 15 + dur
        top.append({"start": hm(a), "last_start": hm(b), "end": f"{end_min//60:02d}:{end_min%60:02d}"})
    return {"max": mx, "runs": top, "counts_0900": counts[36], "counts_1000": counts[40], "counts_1700": counts[68], "counts_1800": counts[72]}


RESULT["planner"] = {
    "winter_2026_12_22_1000": planner_at((2026, 12, 22), 10, 0, 60, PLAN_CITIES),
    "winter_best": planner_best((2026, 12, 22), 60, PLAN_CITIES),
    "summer_2026_07_15_0900": planner_at((2026, 7, 15), 9, 0, 60, PLAN_CITIES),
    "summer_best": planner_best((2026, 7, 15), 60, PLAN_CITIES),
    "weekend_2026_12_26_1000": planner_at((2026, 12, 26), 10, 0, 60, PLAN_CITIES),
}

# ---------------- 2. Business day checks ----------------
bd = {}
bd["between_20261223_20270105_KR"] = business_between(d("2026-12-23"), d("2027-01-05"), "KR")
bd["between_20261223_20270105_US"] = business_between(d("2026-12-23"), d("2027-01-05"), "US")
bd["between_20261223_20270105_NONE"] = business_between(d("2026-12-23"), d("2027-01-05"), "NONE")
bd["between_20260213_20260220_KR"] = business_between(d("2026-02-13"), d("2026-02-20"), "KR")
bd["add_after_20261223_5_KR"] = add_business_days(d("2026-12-23"), 5, "KR", 1, False)
bd["add_before_20270105_5_KR"] = add_business_days(d("2027-01-05"), 5, "KR", -1, False)
bd["add_after_20261223_5_incl_KR"] = add_business_days(d("2026-12-23"), 5, "KR", 1, True)
bd["add_after_20260701_2_US"] = add_business_days(d("2026-07-01"), 2, "US", 1, False)
bd["add_after_20271124_2_US"] = add_business_days(d("2027-11-24"), 2, "US", 1, False)
bd["add_after_20270205_1_KR"] = add_business_days(d("2027-02-05"), 1, "KR", 1, False)
bd["dday_20261222_to_20270102"] = {
    "diff_days": (d("2027-01-02") - d("2026-12-22")).days,
    "label": "D-" + str((d("2027-01-02") - d("2026-12-22")).days),
    "biz_remaining": business_between(d("2026-12-23"), d("2027-01-02"), "KR")["business"],
}
for juris in ("KR", "US"):
    bd[f"year_2026_{juris}"] = business_between(d("2026-01-01"), d("2026-12-31"), juris)
    bd[f"year_2027_{juris}"] = business_between(d("2027-01-01"), d("2027-12-31"), juris)
# flatten tuples for JSON
bd_json = {}
for k, v in bd.items():
    if isinstance(v, dict):
        bd_json[k] = {**v}
    else:
        bd_json[k] = {"result": v[0].isoformat(), "moved": v[1], "weekends": v[2], "holidays": v[3], "list": v[4]}
RESULT["bizdays"] = bd_json

# ---------------- 3. Date calculator checks ----------------
dc = {}
dc["add_20261222_30_days"] = (d("2026-12-22") + timedelta(days=30)).isoformat()
dc["add_20260131_1_month"] = add_months_clamped(d("2026-01-31"), 1).isoformat()
dc["add_20240229_1_year"] = add_years_clamped(d("2024-02-29"), 1).isoformat()
dc["sub_20260315_2_months"] = add_months_clamped(d("2026-03-15"), -2).isoformat()
dc["add_20261222_6_months"] = add_months_clamped(d("2026-12-22"), 6).isoformat()
dc["add_20261222_100_days"] = (d("2026-12-22") + timedelta(days=100)).isoformat()
dc["add_20261222_1_year"] = add_years_clamped(d("2026-12-22"), 1).isoformat()

for name, a_s, b_s in [("diff_20261222_20270121", "2026-12-22", "2027-01-21"),
                       ("diff_20261222_20270225", "2026-12-22", "2027-02-25"),
                       ("diff_20270225_20261222_rev", "2027-02-25", "2026-12-22"),
                       ("diff_same", "2026-12-22", "2026-12-22")]:
    A, B = d(a_s), d(b_s)
    signed = (B - A).days
    absd = abs(signed)
    earlier, later = (A, B) if signed >= 0 else (B, A)
    cal = calendar_diff(earlier, later)
    dc[name] = {"signed_days": signed, "abs_days": absd, "weeks": absd // 7, "rem_days": absd % 7,
                "hours": absd * 24, "minutes": absd * 1440, "calendar": cal,
                "earlier": earlier.isoformat(), "later": later.isoformat()}
RESULT["datecalc"] = dc

# ---------------- 4. Weekday sanity & holiday table counts ----------------
sanity = {}
for juris in ("KR", "US"):
    for y in (2026, 2027):
        hols = sorted(HOL[juris][y])
        weekday_hols = [x for x in hols if d(x).weekday() < 5]
        sanity[f"{juris}_{y}"] = {"holiday_dates": len(hols), "weekday_holidays": len(weekday_hols)}
RESULT["holiday_sanity"] = sanity

print(json.dumps(RESULT, ensure_ascii=False, indent=2))
with open("evidence/verification-results.json", "w", encoding="utf-8") as f:
    json.dump(RESULT, f, ensure_ascii=False, indent=2)
