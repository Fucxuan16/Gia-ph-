"use strict";

const lunarCalendarTimezone = 7;
const lunarRadians = Math.PI / 180;

function lunarJulianDay(day, month, year) {
  const adjustment = Math.floor((14 - month) / 12);
  const adjustedYear = year + 4800 - adjustment;
  const adjustedMonth = month + 12 * adjustment - 3;
  let julianDay = day + Math.floor((153 * adjustedMonth + 2) / 5) +
    365 * adjustedYear + Math.floor(adjustedYear / 4) -
    Math.floor(adjustedYear / 100) + Math.floor(adjustedYear / 400) - 32045;
  if (julianDay < 2299161) {
    julianDay = day + Math.floor((153 * adjustedMonth + 2) / 5) +
      365 * adjustedYear + Math.floor(adjustedYear / 4) - 32083;
  }
  return julianDay;
}

function lunarNewMoonDay(k) {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 -
    0.000000155 * t3 + 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * lunarRadians);
  const meanAnomaly = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const moonAnomaly = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const argument = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  let correction = (0.1734 - 0.000393 * t) * Math.sin(meanAnomaly * lunarRadians) +
    0.0021 * Math.sin(2 * meanAnomaly * lunarRadians) -
    0.4068 * Math.sin(moonAnomaly * lunarRadians) +
    0.0161 * Math.sin(2 * moonAnomaly * lunarRadians) -
    0.0004 * Math.sin(3 * moonAnomaly * lunarRadians) +
    0.0104 * Math.sin(2 * argument * lunarRadians) -
    0.0051 * Math.sin((meanAnomaly + moonAnomaly) * lunarRadians) -
    0.0074 * Math.sin((meanAnomaly - moonAnomaly) * lunarRadians) +
    0.0004 * Math.sin((2 * argument + meanAnomaly) * lunarRadians) -
    0.0004 * Math.sin((2 * argument - meanAnomaly) * lunarRadians) -
    0.0006 * Math.sin((2 * argument + moonAnomaly) * lunarRadians) +
    0.0010 * Math.sin((2 * argument - moonAnomaly) * lunarRadians) +
    0.0005 * Math.sin((2 * moonAnomaly + meanAnomaly) * lunarRadians);
  const deltaT = t < -11
    ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
    : -0.000278 + 0.000265 * t + 0.000262 * t2;
  return Math.floor(jd1 + correction - deltaT + 0.5 + lunarCalendarTimezone / 24);
}

function lunarSunLongitudeSector(day) {
  const t = (day - 2451545.5 - lunarCalendarTimezone / 24) / 36525;
  const t2 = t * t;
  const meanAnomaly = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
  const meanLongitude = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
  const equationOfCenter = (1.914600 - 0.004817 * t - 0.000014 * t2) *
      Math.sin(lunarRadians * meanAnomaly) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * lunarRadians * meanAnomaly) +
    0.000290 * Math.sin(3 * lunarRadians * meanAnomaly);
  let longitude = meanLongitude + equationOfCenter;
  longitude -= 360 * Math.floor(longitude / 360);
  return Math.floor(longitude / 30);
}

function lunarMonthEleven(year) {
  const offset = lunarJulianDay(31, 12, year) - 2415021;
  const k = Math.floor(offset / 29.530588853);
  let newMoon = lunarNewMoonDay(k);
  if (lunarSunLongitudeSector(newMoon) >= 9) newMoon = lunarNewMoonDay(k - 1);
  return newMoon;
}

function lunarLeapMonthOffset(monthEleven) {
  const k = Math.floor(0.5 + (monthEleven - 2415021.076998695) / 29.530588853);
  let lastSector = 0;
  let index = 1;
  let sector = lunarSunLongitudeSector(lunarNewMoonDay(k + index));
  while (sector !== lastSector && index < 14) {
    lastSector = sector;
    index++;
    sector = lunarSunLongitudeSector(lunarNewMoonDay(k + index));
  }
  return index - 1;
}

function lunarDateToSolar(day, month, year, isLeapMonth = false) {
  if (!Number.isInteger(day) || day < 1 || day > 30 ||
    !Number.isInteger(month) || month < 1 || month > 12 ||
    !Number.isInteger(year) || year < 1800 || year > 2200) return null;

  const monthElevenBefore = month < 11 ? lunarMonthEleven(year - 1) : lunarMonthEleven(year);
  const monthElevenAfter = month < 11 ? lunarMonthEleven(year) : lunarMonthEleven(year + 1);
  let offset = month - 11;
  if (offset < 0) offset += 12;

  if (monthElevenAfter - monthElevenBefore > 365) {
    const leapOffset = lunarLeapMonthOffset(monthElevenBefore);
    const leapMonth = (leapOffset - 2 + 12) % 12;
    if (isLeapMonth && month !== leapMonth) return null;
    if (isLeapMonth || offset >= leapOffset) offset++;
  } else if (isLeapMonth) {
    return null;
  }

  const k = Math.floor(0.5 + (monthElevenBefore - 2415021.076998695) / 29.530588853);
  const monthStart = lunarNewMoonDay(k + offset);
  const nextMonthStart = lunarNewMoonDay(k + offset + 1);
  if (day > nextMonthStart - monthStart) return null;
  return new Date(Date.UTC(1970, 0, 1) + (monthStart + day - 1 - 2440588) * 86400000);
}

globalThis.lunarDateToSolar = lunarDateToSolar;
