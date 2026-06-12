/**
 * Lightweight sidereal sun/moon longitude calculator for Vedic tithi.
 * Uses mean orbital elements — accurate enough for Ekadashi day detection.
 */

const DEG = Math.PI / 180;
const LAHIRI_AYANAMSA_2000 = 23.85;

function julianDay(date: Date): number {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d =
    date.getUTCDate() +
    (date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600) /
      24;
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

function normalize360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function lahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  return LAHIRI_AYANAMSA_2000 + 1.396 * t + 0.000308 * t * t;
}

function sunLongitudeTropical(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  const L0 = normalize360(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  const M = normalize360(357.52911 + 35999.05029 * t - 0.0001537 * t * t) * DEG;
  const C =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(M) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  return normalize360(L0 + C);
}

function moonLongitudeTropical(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  const Lp = normalize360(218.3164477 + 481267.88123421 * t);
  const D = normalize360(297.8501921 + 445267.1114034 * t) * DEG;
  const M = normalize360(357.5291092 + 35999.0502909 * t) * DEG;
  const Mp = normalize360(134.9633964 + 477198.8675055 * t) * DEG;
  const F = normalize360(93.272095 + 483202.0175233 * t) * DEG;

  const lon =
    Lp +
    6.289 * Math.sin(Mp) +
    1.274 * Math.sin(2 * D - Mp) +
    0.658 * Math.sin(2 * D) +
    0.214 * Math.sin(2 * Mp) -
    0.186 * Math.sin(M) -
    0.114 * Math.sin(2 * F) +
    0.059 * Math.sin(2 * D - 2 * Mp) +
    0.057 * Math.sin(2 * D - M - Mp) +
    0.053 * Math.sin(2 * D + Mp) +
    0.046 * Math.sin(2 * D - M) +
    0.041 * Math.sin(M - Mp) -
    0.035 * Math.sin(D) -
    0.031 * Math.sin(M + Mp) -
    0.015 * Math.sin(2 * F - Mp) +
    0.011 * Math.sin(2 * D - 2 * F);

  return normalize360(lon);
}

export function getSiderealLongitudes(date: Date): { sun: number; moon: number } {
  const jd = julianDay(date);
  const ayanamsa = lahiriAyanamsa(jd);
  const sun = normalize360(sunLongitudeTropical(jd) - ayanamsa);
  const moon = normalize360(moonLongitudeTropical(jd) - ayanamsa);
  return { sun, moon };
}

export function getTithiNumber(date: Date): number {
  const { sun, moon } = getSiderealLongitudes(date);
  const elongation = normalize360(moon - sun);
  return Math.floor(elongation / 12) + 1;
}

export function getPaksha(date: Date): "Shukla" | "Krishna" {
  const tithi = getTithiNumber(date);
  return tithi <= 15 ? "Shukla" : "Krishna";
}

const EKADASHI_NAMES: Record<string, string> = {
  "Shukla-1": "Kamika Ekadashi",
  "Krishna-1": "Papankusha Ekadashi",
  "Shukla-2": "Pavitra Ekadashi",
  "Krishna-2": "Indira Ekadashi",
  "Shukla-3": "Putrada Ekadashi",
  "Krishna-3": "Rama Ekadashi",
  "Shukla-4": "Satilla Ekadashi",
  "Krishna-4": "Utapanna Ekadashi",
  "Shukla-5": "Jaya Ekadashi",
  "Krishna-5": "Utpanna Ekadashi",
  "Shukla-6": "Vijaya Ekadashi",
  "Krishna-6": "Mokshada Ekadashi",
  "Shukla-7": "Amalaki Ekadashi",
  "Krishna-7": "Saphala Ekadashi",
  "Shukla-8": "Papamochani Ekadashi",
  "Krishna-8": "Shattila Ekadashi",
  "Shukla-9": "Kamada Ekadashi",
  "Krishna-9": "Bhaimi Ekadashi",
  "Shukla-10": "Varuthini Ekadashi",
  "Krishna-10": "Vijaya Ekadashi",
  "Shukla-11": "Mohini Ekadashi",
  "Krishna-11": "Apara Ekadashi",
  "Shukla-12": "Nirjala Ekadashi",
  "Krishna-12": "Yogini Ekadashi",
};

export function getEkadashiNameForDate(date: Date): string {
  const panchang = getPanchangMonth(date);
  const paksha = getPaksha(date);
  const key = `${paksha}-${panchang}`;
  return EKADASHI_NAMES[key] ?? "Ekadashi";
}

function getPanchangMonth(date: Date): number {
  // Approximate lunar month from sun's rashi (1-12)
  const { sun } = getSiderealLongitudes(date);
  return Math.floor(sun / 30) + 1;
}
