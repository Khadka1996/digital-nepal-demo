// Builds a full National → Province → District → Municipality (→ Ward,
// Kummayak only) tree and produces a consistent "AnalyticsBundle" for any
// node in it. Kummayak's subtree uses real per-citizen mock data (see
// aggregations.ts); every other node gets a deterministic synthetic bundle
// scaled to a plausible population — clearly labelled as projected/Phase 2
// data in the UI, never presented as live.

import { PROVINCES, DISTRICTS, MUNICIPALITIES, WARDS, CITIZENS } from "./mockData";
import {
  getAgeDistribution, getSexDistribution, getEthnicityTop, getEthnicityMajor, getJanajatiSubgroups,
  getEmploymentDistribution,
  getIncomeBandDistribution, getForeignEmploymentCount, getPovertyDistribution,
  getConstructionDistribution, getWaterSourceDistribution, getHouseholdSummary,
  getEducationLevelDistribution, getEducationSummary, getDropoutReasons, getDisabilityTypeDistribution,
  getDisabilitySummary, getDigitalLiteracyDistribution, getSmartphoneOwnership,
  getConsentChannelDistribution, getComplianceSummary, getIdCardTypeDistribution,
  getGrievanceStatusDistribution, getScopeSummary, pct,
} from "./aggregations";

export type RegionLevel = "national" | "province" | "district" | "municipality" | "ward";

export interface RegionNode {
  id: string;
  level: RegionLevel;
  name: string;
  parentId: string | null;
  population: number;
  isLive: boolean; // true only for Kummayak's real subtree
}

export interface LabeledCount { label: string; value: number }
export interface LabeledPct extends LabeledCount { pct: number }

export interface AnalyticsBundle {
  summary: { citizens: number; households: number; nidVerifiedPct: number; idCardsIssued: number; idCardsPct: number; activeGrievances: number };
  age: LabeledCount[];
  sex: (LabeledPct & { color: string })[];
  ethnicity: LabeledCount[];
  ethnicityMajor: LabeledCount[];
  janajatiSubgroups: LabeledCount[];
  employment: (LabeledCount & { key?: string })[];
  income: LabeledPct[];
  foreignCount: number;
  poverty: LabeledPct[];
  construction: LabeledCount[];
  water: LabeledCount[];
  householdSummary: { total: number; electricityGridPct: number; bankAccountPct: number };
  educationLevels: LabeledCount[];
  educationSummary: { total: number; dropoutRate: number; dropouts: number; scholarships: number; scholarshipRate: number; highRiskCount: number };
  dropoutReasons: LabeledCount[];
  disabilityTypes: LabeledCount[];
  disabilitySummary: { total: number; prevalencePct: number; deviceProvided: number; deviceProvidedPct: number };
  digitalLiteracy: LabeledCount[];
  smartphone: { has: number; total: number; pct: number };
  consent: LabeledCount[];
  compliance: { consentRecordedPct: number; nidVerifiedPct: number; syncPendingPct: number; syncConflictCount: number };
  idCardTypes: LabeledCount[];
  grievanceStatus: LabeledCount[];
}

/* -------------------------------------------------------------------------
   Build the tree
   ------------------------------------------------------------------------- */

// Province-level population figures (kept consistent with earlier design
// pass) — roughly proportional to real Nepal provincial population shares.
const PROVINCE_POPULATION: Record<string, number> = {
  "prov-1": 9940, "prov-2": 8215, "prov-3": 11860, "prov-4": 4332,
  "prov-5": 7004, "prov-6": 3281, "prov-7": 3604,
};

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

export const NODES: RegionNode[] = [];

for (const p of PROVINCES) {
  NODES.push({ id: p.id, level: "province", name: p.name_en, parentId: null, population: PROVINCE_POPULATION[p.id], isLive: p.id === "prov-1" });
}

const districtsByProvince: Record<string, typeof DISTRICTS> = {};
for (const d of DISTRICTS) (districtsByProvince[d.province_id] ??= []).push(d);

for (const d of DISTRICTS) {
  const siblings = districtsByProvince[d.province_id];
  const provPop = PROVINCE_POPULATION[d.province_id];
  const share = provPop / siblings.length;
  NODES.push({ id: d.id, level: "district", name: d.name_en, parentId: d.province_id, population: Math.round(share), isLive: d.id === "dist-panchthar" });
}

const munisByDistrict: Record<string, typeof MUNICIPALITIES> = {};
for (const m of MUNICIPALITIES) (munisByDistrict[m.district_id] ??= []).push(m);

for (const m of MUNICIPALITIES) {
  const siblings = munisByDistrict[m.district_id] || [m];
  const distNode = NODES.find((n) => n.id === m.district_id)!;
  const share = distNode.population / siblings.length;
  NODES.push({ id: m.id, level: "municipality", name: m.name_en, parentId: m.district_id, population: m.id === "muni-kummayak" ? CITIZENS.length : Math.round(share), isLive: m.id === "muni-kummayak" });
}

for (const w of WARDS) {
  const wardCitizens = CITIZENS.filter((c) => c.ward_id === w.id).length;
  NODES.push({ id: w.id, level: "ward", name: `Ward ${w.ward_no}`, parentId: "muni-kummayak", population: wardCitizens, isLive: true });
}

export function getNode(id: string | undefined): RegionNode | undefined {
  return NODES.find((n) => n.id === id);
}

export function getPath(id: string | undefined): RegionNode[] {
  const path: RegionNode[] = [];
  let cur = getNode(id);
  while (cur) {
    path.unshift(cur);
    cur = cur.parentId ? getNode(cur.parentId) : undefined;
  }
  return path;
}

export function getChildren(id: string | null): RegionNode[] {
  return NODES.filter((n) => n.parentId === id);
}

/* -------------------------------------------------------------------------
   Bundle builders
   ------------------------------------------------------------------------- */

function realBundleForWard(wardId?: string): AnalyticsBundle {
  return {
    summary: getScopeSummary(wardId),
    age: getAgeDistribution(wardId),
    sex: getSexDistribution(wardId),
    ethnicity: getEthnicityTop(wardId),
    ethnicityMajor: getEthnicityMajor(wardId),
    janajatiSubgroups: getJanajatiSubgroups(wardId),
    employment: getEmploymentDistribution(wardId),
    income: getIncomeBandDistribution(wardId),
    foreignCount: getForeignEmploymentCount(wardId),
    poverty: getPovertyDistribution(wardId),
    construction: getConstructionDistribution(wardId),
    water: getWaterSourceDistribution(wardId),
    householdSummary: getHouseholdSummary(wardId),
    educationLevels: getEducationLevelDistribution(wardId),
    educationSummary: getEducationSummary(wardId),
    dropoutReasons: getDropoutReasons(wardId),
    disabilityTypes: getDisabilityTypeDistribution(wardId),
    disabilitySummary: getDisabilitySummary(wardId),
    digitalLiteracy: getDigitalLiteracyDistribution(wardId),
    smartphone: getSmartphoneOwnership(wardId),
    consent: getConsentChannelDistribution(wardId),
    compliance: getComplianceSummary(wardId),
    idCardTypes: getIdCardTypeDistribution(wardId),
    grievanceStatus: getGrievanceStatusDistribution(wardId),
  };
}

const KUMMAYAK_REAL = realBundleForWard(undefined); // whole pilot, all 412

function synthesizeBundle(seedKey: string, population: number): AnalyticsBundle {
  const rand = mulberry32(hashStr(seedKey));
  const jitter = (base: number, amount = 0.06) => Math.max(0, base + (rand() - 0.5) * 2 * amount);

  const households = Math.round(population / 4.4);
  const male = Math.round(population * jitter(0.51, 0.03));
  const female = population - male - Math.round(population * 0.01);
  const other = population - male - female;

  const ageShares = [0.16, 0.22, 0.27, 0.20, 0.15].map((s) => jitter(s, 0.03));
  const ageSum = ageShares.reduce((a, b) => a + b, 0);
  const age: LabeledCount[] = ["0–17", "18–30", "31–45", "46–60", "60+"].map((label, i) => ({
    label, value: Math.round((ageShares[i] / ageSum) * population),
  }));

  const empShares: Record<string, number> = {
    FARMER: jitter(0.32), SELF_EMPLOYED: jitter(0.15), FOREIGN_ABROAD: jitter(0.11),
    PRIVATE_SECTOR: jitter(0.12), GOVERNMENT: jitter(0.06), UNEMPLOYED: jitter(0.09),
    STUDENT: jitter(0.10), HOMEMAKER: jitter(0.03), RETIRED: jitter(0.02),
  };
  const empSum = Object.values(empShares).reduce((a, b) => a + b, 0);
  const empLabels: Record<string, string> = {
    FARMER: "Farmer", SELF_EMPLOYED: "Self-employed", FOREIGN_ABROAD: "Foreign / Abroad",
    PRIVATE_SECTOR: "Private sector", GOVERNMENT: "Government", UNEMPLOYED: "Unemployed",
    STUDENT: "Student", HOMEMAKER: "Homemaker", RETIRED: "Retired",
  };
  const employment = Object.entries(empShares)
    .map(([key, share]) => ({ key, label: empLabels[key], value: Math.round((share / empSum) * population) }))
    .sort((a, b) => b.value - a.value);
  const foreignCount = employment.find((e) => e.key === "FOREIGN_ABROAD")?.value || 0;

  const incomeShares = [0.20, 0.30, 0.27, 0.15, 0.06, 0.02].map((s) => jitter(s, 0.03));
  const incomeSum = incomeShares.reduce((a, b) => a + b, 0);
  const income: LabeledPct[] = ["Under 5K", "5K–10K", "10K–25K", "25K–50K", "50K–100K", "100K+"].map((label, i) => {
    const value = Math.round((incomeShares[i] / incomeSum) * population);
    return { label, value, pct: pct(value, population) };
  });

  const povShares = [jitter(0.30), jitter(0.34), jitter(0.36)];
  const povSum = povShares.reduce((a, b) => a + b, 0);
  const poverty: LabeledPct[] = ["Below Poverty", "Near Poverty", "Above Poverty"].map((label, i) => {
    const value = Math.round((povShares[i] / povSum) * households);
    return { label, value, pct: pct(value, households) };
  });

  const constrShares = { RCC: jitter(0.30), Brick: jitter(0.27), Stone: jitter(0.18), Mud: jitter(0.17), Temporary: jitter(0.08) };
  const constrSum = Object.values(constrShares).reduce((a, b) => a + b, 0);
  const construction: LabeledCount[] = Object.entries(constrShares).map(([label, s]) => ({ label, value: Math.round((s / constrSum) * households) }));

  const waterShares = { Piped: jitter(0.52), Well: jitter(0.28), River: jitter(0.13), Rain: jitter(0.07) };
  const waterSum = Object.values(waterShares).reduce((a, b) => a + b, 0);
  const water: LabeledCount[] = Object.entries(waterShares).map(([label, s]) => ({ label, value: Math.round((s / waterSum) * households) }));

  const eduTotal = Math.round(population * 0.94);
  const eduShares = { "No formal": jitter(0.10), "Basic (1–5)": jitter(0.28), "Basic (6–8)": jitter(0.22), "Secondary (9–10)": jitter(0.18), "Higher Secondary": jitter(0.13), "Bachelor+": jitter(0.09) };
  const eduSum = Object.values(eduShares).reduce((a, b) => a + b, 0);
  const educationLevels: LabeledCount[] = Object.entries(eduShares).map(([label, s]) => ({ label, value: Math.round((s / eduSum) * eduTotal) }));
  const dropoutRate = Math.round(jitter(4.2, 2) * 10) / 10;
  const dropouts = Math.round((dropoutRate / 100) * eduTotal);
  const scholarships = Math.round(jitter(0.14) * eduTotal);
  const educationSummary = {
    total: eduTotal, dropoutRate, dropouts, scholarships,
    scholarshipRate: pct(scholarships, eduTotal), highRiskCount: Math.round(dropouts * 0.55),
  };
  const dropoutReasonShares = { "Economic hardship": jitter(0.30), "Foreign labour migration": jitter(0.18), "Early marriage": jitter(0.16), "Household work / caregiving": jitter(0.15), "Distance to school": jitter(0.11), "Agricultural labour need": jitter(0.10) };
  const dropoutReasonSum = Object.values(dropoutReasonShares).reduce((a, b) => a + b, 0);
  const dropoutReasons: LabeledCount[] = Object.entries(dropoutReasonShares).map(([label, s]) => ({ label, value: Math.round((s / dropoutReasonSum) * dropouts) })).filter((r) => r.value > 0).sort((a, b) => b.value - a.value);

  const disTotal = Math.round(population * jitter(0.065, 0.015));
  const disShares = { Physical: jitter(0.36), Vision: jitter(0.20), Hearing: jitter(0.17), Intellectual: jitter(0.11), Psychosocial: jitter(0.09), Multiple: jitter(0.07) };
  const disSum = Object.values(disShares).reduce((a, b) => a + b, 0);
  const disabilityTypes: LabeledCount[] = Object.entries(disShares).map(([label, s]) => ({ label, value: Math.round((s / disSum) * disTotal) }));
  const deviceProvided = Math.round(jitter(0.6) * disTotal);
  const disabilitySummary = { total: disTotal, prevalencePct: pct(disTotal, population), deviceProvided, deviceProvidedPct: pct(deviceProvided, disTotal) };

  const litShares = { None: jitter(0.26), Basic: jitter(0.37), Intermediate: jitter(0.26), Advanced: jitter(0.11) };
  const litSum = Object.values(litShares).reduce((a, b) => a + b, 0);
  const digitalLiteracy: LabeledCount[] = Object.entries(litShares).map(([label, s]) => ({ label, value: Math.round((s / litSum) * population) }));

  const smartHas = Math.round(jitter(0.66) * population);
  const smartphone = { has: smartHas, total: population, pct: pct(smartHas, population) };

  const consentShares = { "Ward Office": jitter(0.58), Field: jitter(0.32), Portal: jitter(0.06), "Verbal Witness": jitter(0.04) };
  const consentSum = Object.values(consentShares).reduce((a, b) => a + b, 0);
  const consent: LabeledCount[] = Object.entries(consentShares).map(([label, s]) => ({ label, value: Math.round((s / consentSum) * population) })).sort((a, b) => b.value - a.value);

  const nidVerifiedPct = Math.round(jitter(93, 4) * 10) / 10;
  const syncPendingPct = Math.round(jitter(5, 3) * 10) / 10;
  const compliance = { consentRecordedPct: 100, nidVerifiedPct, syncPendingPct, syncConflictCount: Math.round(jitter(2, 2)) };

  const idCardTotal = Math.round(population * jitter(0.10, 0.03));
  const idShares = { Unemployment: jitter(0.30), "Senior Citizen": jitter(0.28), Disability: jitter(0.20), "Single Woman": jitter(0.12), "Farmer / Poverty": jitter(0.10) };
  const idSum = Object.values(idShares).reduce((a, b) => a + b, 0);
  const idCardTypes: LabeledCount[] = Object.entries(idShares).map(([label, s]) => ({ label, value: Math.round((s / idSum) * idCardTotal) })).filter((r) => r.value > 0);

  const grievanceTotal = Math.max(0, Math.round(population * jitter(0.006, 0.004)));
  const grievShares = { Received: jitter(0.30), "In Progress": jitter(0.35), "Referred Judicial": jitter(0.20), "Resolved (Ward)": jitter(0.15) };
  const grievSum = Object.values(grievShares).reduce((a, b) => a + b, 0);
  const grievanceStatus: LabeledCount[] = Object.entries(grievShares).map(([label, s]) => ({ label, value: Math.round((s / grievSum) * grievanceTotal) })).filter((r) => r.value > 0);

  const bankAccountPct = Math.round(jitter(60, 8) * 10) / 10;
  const electricityGridPct = Math.round(jitter(74, 8) * 10) / 10;

  return {
    summary: {
      citizens: population, households,
      nidVerifiedPct, idCardsIssued: idCardTotal, idCardsPct: pct(idCardTotal, population),
      activeGrievances: grievanceStatus.filter((g) => g.label !== "Resolved (Ward)").reduce((a, b) => a + b.value, 0),
    },
    age,
    sex: [
      { label: "Male", value: male, pct: pct(male, population), color: "#0B3067" },
      { label: "Female", value: female, pct: pct(female, population), color: "#E51C44" },
      { label: "Other", value: Math.max(0, other), pct: pct(Math.max(0, other), population), color: "#F79009" },
    ],
    ethnicity: [
      { label: "Chhetri", value: Math.round(population * jitter(0.19)) },
      { label: "Hill Brahmin", value: Math.round(population * jitter(0.14)) },
      { label: "Janajati (various)", value: Math.round(population * jitter(0.22)) },
      { label: "Madhesi", value: Math.round(population * jitter(0.12)) },
      { label: "Dalit", value: Math.round(population * jitter(0.11)) },
      { label: "Other", value: Math.round(population * jitter(0.10)) },
    ].sort((a, b) => b.value - a.value),
    ethnicityMajor: (() => {
      const chhetri = Math.round(population * jitter(0.19));
      const brahmin = Math.round(population * jitter(0.14));
      const janajati = Math.round(population * jitter(0.30));
      const dalit = Math.round(population * jitter(0.13));
      const madhesi = Math.round(population * jitter(0.12));
      const other = Math.max(0, population - chhetri - brahmin - janajati - dalit - madhesi);
      return [
        { label: "Chhetri", value: chhetri }, { label: "Brahmin", value: brahmin },
        { label: "Janajati", value: janajati }, { label: "Dalit", value: dalit },
        { label: "Madhesi", value: madhesi }, { label: "Other", value: other },
      ].filter((r) => r.value > 0);
    })(),
    janajatiSubgroups: (() => {
      const janajatiTotal = Math.round(population * jitter(0.30));
      const subShares = { Rai: jitter(0.20), Limbu: jitter(0.16), Tamang: jitter(0.18), Magar: jitter(0.20), Newar: jitter(0.14), Gurung: jitter(0.12) };
      const subSum = Object.values(subShares).reduce((a, b) => a + b, 0);
      return Object.entries(subShares).map(([label, s]) => ({ label, value: Math.round((s / subSum) * janajatiTotal) })).sort((a, b) => b.value - a.value);
    })(),
    employment, income, foreignCount, poverty, construction, water,
    householdSummary: { total: households, electricityGridPct, bankAccountPct },
    educationLevels, educationSummary, dropoutReasons, disabilityTypes, disabilitySummary,
    digitalLiteracy, smartphone, consent, compliance, idCardTypes, grievanceStatus,
  };
}

/* -------------------------------------------------------------------------
   Public API
   ------------------------------------------------------------------------- */

const cache = new Map<string, AnalyticsBundle>();

export function getBundleForNode(nodeId?: string): AnalyticsBundle {
  if (!nodeId) return getNationalBundle();

  if (nodeId === "muni-kummayak") return KUMMAYAK_REAL;
  if (nodeId.startsWith("ward-")) return realBundleForWard(nodeId);

  const node = getNode(nodeId);
  if (!node) return getNationalBundle();

  if (cache.has(nodeId)) return cache.get(nodeId)!;
  const bundle = synthesizeBundle(nodeId, node.population);
  cache.set(nodeId, bundle);
  return bundle;
}

function combineBundles(bundles: AnalyticsBundle[]): AnalyticsBundle {
  const sumLabeled = (key: keyof AnalyticsBundle) => {
    const map = new Map<string, number>();
    for (const b of bundles) {
      for (const row of b[key] as LabeledCount[]) {
        map.set(row.label, (map.get(row.label) || 0) + row.value);
      }
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  };
  const totalPop = bundles.reduce((a, b) => a + b.summary.citizens, 0);
  const totalHH = bundles.reduce((a, b) => a + b.summary.households, 0);
  const withPct = (rows: LabeledCount[], denom: number) => rows.map((r) => ({ ...r, pct: pct(r.value, denom) }));

  return {
    summary: {
      citizens: totalPop,
      households: totalHH,
      nidVerifiedPct: Math.round((bundles.reduce((a, b) => a + b.summary.nidVerifiedPct * b.summary.citizens, 0) / totalPop) * 10) / 10,
      idCardsIssued: bundles.reduce((a, b) => a + b.summary.idCardsIssued, 0),
      idCardsPct: pct(bundles.reduce((a, b) => a + b.summary.idCardsIssued, 0), totalPop),
      activeGrievances: bundles.reduce((a, b) => a + b.summary.activeGrievances, 0),
    },
    age: sumLabeled("age"),
    sex: withPct(sumLabeled("sex"), totalPop).map((s) => ({ ...s, color: s.label === "Male" ? "#0B3067" : s.label === "Female" ? "#E51C44" : "#F79009" })),
    ethnicity: sumLabeled("ethnicity").slice(0, 6),
    ethnicityMajor: sumLabeled("ethnicityMajor"),
    janajatiSubgroups: sumLabeled("janajatiSubgroups"),
    employment: sumLabeled("employment"),
    income: withPct(sumLabeled("income"), totalPop),
    foreignCount: bundles.reduce((a, b) => a + b.foreignCount, 0),
    poverty: withPct(sumLabeled("poverty"), totalHH),
    construction: sumLabeled("construction"),
    water: sumLabeled("water"),
    householdSummary: {
      total: totalHH,
      electricityGridPct: Math.round((bundles.reduce((a, b) => a + b.householdSummary.electricityGridPct * b.householdSummary.total, 0) / totalHH) * 10) / 10,
      bankAccountPct: Math.round((bundles.reduce((a, b) => a + b.householdSummary.bankAccountPct * b.householdSummary.total, 0) / totalHH) * 10) / 10,
    },
    educationLevels: sumLabeled("educationLevels"),
    dropoutReasons: sumLabeled("dropoutReasons"),
    educationSummary: (() => {
      const total = bundles.reduce((a, b) => a + b.educationSummary.total, 0);
      const dropouts = bundles.reduce((a, b) => a + b.educationSummary.dropouts, 0);
      const scholarships = bundles.reduce((a, b) => a + b.educationSummary.scholarships, 0);
      return { total, dropoutRate: pct(dropouts, total), dropouts, scholarships, scholarshipRate: pct(scholarships, total), highRiskCount: bundles.reduce((a, b) => a + b.educationSummary.highRiskCount, 0) };
    })(),
    disabilityTypes: sumLabeled("disabilityTypes"),
    disabilitySummary: (() => {
      const total = bundles.reduce((a, b) => a + b.disabilitySummary.total, 0);
      const deviceProvided = bundles.reduce((a, b) => a + b.disabilitySummary.deviceProvided, 0);
      return { total, prevalencePct: pct(total, totalPop), deviceProvided, deviceProvidedPct: pct(deviceProvided, total) };
    })(),
    digitalLiteracy: sumLabeled("digitalLiteracy"),
    smartphone: (() => {
      const has = bundles.reduce((a, b) => a + b.smartphone.has, 0);
      return { has, total: totalPop, pct: pct(has, totalPop) };
    })(),
    consent: sumLabeled("consent"),
    compliance: {
      consentRecordedPct: 100,
      nidVerifiedPct: Math.round((bundles.reduce((a, b) => a + b.compliance.nidVerifiedPct * b.summary.citizens, 0) / totalPop) * 10) / 10,
      syncPendingPct: Math.round((bundles.reduce((a, b) => a + b.compliance.syncPendingPct * b.summary.citizens, 0) / totalPop) * 10) / 10,
      syncConflictCount: bundles.reduce((a, b) => a + b.compliance.syncConflictCount, 0),
    },
    idCardTypes: sumLabeled("idCardTypes"),
    grievanceStatus: sumLabeled("grievanceStatus"),
  };
}

let nationalCache: AnalyticsBundle | null = null;
export function getNationalBundle(): AnalyticsBundle {
  if (nationalCache) return nationalCache;
  const provinceBundles = PROVINCES.map((p) => (p.id === "prov-1" ? KUMMAYAK_REAL_SCALED_TO_PROVINCE() : getBundleForNode(p.id)));
  nationalCache = combineBundles(provinceBundles);
  return nationalCache;
}

// Koshi's province-level bundle blends the real Kummayak pilot data with a
// synthetic estimate for the rest of the province (which isn't live yet).
function KUMMAYAK_REAL_SCALED_TO_PROVINCE(): AnalyticsBundle {
  const restPopulation = PROVINCE_POPULATION["prov-1"] - CITIZENS.length;
  const rest = synthesizeBundle("prov-1-rest", restPopulation);
  return combineBundles([KUMMAYAK_REAL, rest]);
}

export function isNodeLive(nodeId?: string): boolean {
  if (!nodeId) return false;
  return getNode(nodeId)?.isLive ?? false;
}
