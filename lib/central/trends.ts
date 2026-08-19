// Deterministic monthly trend series — powers the "live trend" line charts
// across Analytics. Not a real time-series database; generated so trends
// move plausibly (registration count rising, sex ratio drifting slightly,
// age-band mix shifting) rather than being flat placeholder lines.

function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return h;
}

const MONTHS = ["Mar '26", "Apr '26", "May '26", "Jun '26", "Jul '26", "Aug '26"];

export interface TrendPoint {
  month: string;
  citizens: number;
  malePct: number;
  femalePct: number;
  youthPct: number; // 18-30 share of registrations that month
}

export function getRegistrationTrend(seedKey: string, finalCitizens: number, finalMalePct: number, finalYouthPct: number): TrendPoint[] {
  const rand = mulberry32(hashStr(seedKey + "-trend"));
  const n = MONTHS.length;
  // build a rising cumulative curve ending at finalCitizens
  const monthlyShares = Array.from({ length: n }, (_, i) => 0.6 + i * 0.35 + rand() * 0.15);
  const shareSum = monthlyShares.reduce((a, b) => a + b, 0);
  let cumulative = 0;
  return MONTHS.map((month, i) => {
    cumulative += (monthlyShares[i] / shareSum) * finalCitizens;
    const drift = (rand() - 0.5) * 3;
    const youthDrift = (rand() - 0.5) * 4;
    return {
      month,
      citizens: Math.round(cumulative),
      malePct: Math.round((finalMalePct + drift - (n - 1 - i) * 0.4) * 10) / 10,
      femalePct: Math.round((100 - (finalMalePct + drift - (n - 1 - i) * 0.4)) * 10) / 10,
      youthPct: Math.round((finalYouthPct + youthDrift - (n - 1 - i) * 0.3) * 10) / 10,
    };
  });
}

export interface EnrollmentTrendPoint { month: string; enrolled: number; dropout: number }
export function getEducationTrend(seedKey: string, finalEnrolled: number, finalDropoutRate: number): EnrollmentTrendPoint[] {
  const rand = mulberry32(hashStr(seedKey + "-edu-trend"));
  const n = MONTHS.length;
  return MONTHS.map((month, i) => {
    const enrolled = Math.round(finalEnrolled * (0.88 + i * 0.024 + rand() * 0.01));
    const dropout = Math.round((finalDropoutRate + (rand() - 0.5) * 1.2 + (n - 1 - i) * 0.15) * 10) / 10;
    return { month, enrolled, dropout: Math.max(0, dropout) };
  });
}
