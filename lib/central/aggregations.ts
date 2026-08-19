import {
  CITIZENS, HOUSEHOLDS, EMPLOYMENT, EDUCATION, DISABILITY, ID_CARDS, GRIEVANCES, WARDS,
} from "./mockData";
import type { Citizen } from "./types";

export function pct(n: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((n / total) * 1000) / 10;
}

function groupCount<T>(items: T[], keyFn: (item: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) {
    const k = keyFn(item);
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}

export function ageOf(dob: string): number {
  return 2026 - parseInt(dob.slice(0, 4), 10);
}

export function ageBand(dob: string): string {
  const age = ageOf(dob);
  if (age <= 17) return "0–17";
  if (age <= 30) return "18–30";
  if (age <= 45) return "31–45";
  if (age <= 60) return "46–60";
  return "60+";
}

/* -------------------------------------------------------------------------
   Scoping: every function below accepts an optional wardId. Passing a
   wardId filters every underlying table down to that ward only — this is
   what powers the analytics drill-down (National → Province → District →
   Local Body → Ward). No wardId = full pilot-wide (Kummayak) totals.
   ------------------------------------------------------------------------- */

function scopedCitizens(wardId?: string): Citizen[] {
  return wardId ? CITIZENS.filter((c) => c.ward_id === wardId) : CITIZENS;
}
function scopedCitizenIds(wardId?: string): Set<string> {
  return new Set(scopedCitizens(wardId).map((c) => c.id));
}
function scopedHouseholds(wardId?: string) {
  return wardId ? HOUSEHOLDS.filter((h) => h.ward_id === wardId) : HOUSEHOLDS;
}
function scopedRowsByCitizen<T extends { citizen_id: string }>(rows: T[], wardId?: string): T[] {
  if (!wardId) return rows;
  const ids = scopedCitizenIds(wardId);
  return rows.filter((r) => ids.has(r.citizen_id));
}

/* ---------- Demographics ---------- */
export function getAgeDistribution(wardId?: string) {
  const bands = ["0–17", "18–30", "31–45", "46–60", "60+"];
  const counts = groupCount(scopedCitizens(wardId), (c) => ageBand(c.dob));
  return bands.map((b) => ({ label: b, value: counts[b] || 0 }));
}

export function getSexDistribution(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  const counts = groupCount(citizens, (c) => c.sex);
  const total = citizens.length;
  return [
    { label: "Male", value: counts.MALE || 0, pct: pct(counts.MALE || 0, total), color: "#0B3067" },
    { label: "Female", value: counts.FEMALE || 0, pct: pct(counts.FEMALE || 0, total), color: "#E51C44" },
    { label: "Other", value: counts.OTHER || 0, pct: pct(counts.OTHER || 0, total), color: "#F79009" },
  ];
}

export function getEthnicityTop(wardId?: string, top = 6) {
  const counts = groupCount(scopedCitizens(wardId), (c) => c.ethnicity);
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, top)
    .map(([label, value]) => ({ label, value }));
}

const JANAJATI_GROUPS = new Set(["Rai", "Limbu", "Tamang", "Magar", "Newar"]);

export function getEthnicityMajor(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  let chhetri = 0, brahmin = 0, janajati = 0, dalit = 0, other = 0;
  for (const c of citizens) {
    if (c.ethnicity === "Chhetri") chhetri++;
    else if (c.ethnicity === "Hill Brahmin") brahmin++;
    else if (JANAJATI_GROUPS.has(c.ethnicity)) janajati++;
    else if (c.ethnicity === "Dalit") dalit++;
    else other++;
  }
  return [
    { label: "Chhetri", value: chhetri },
    { label: "Brahmin", value: brahmin },
    { label: "Janajati", value: janajati },
    { label: "Dalit", value: dalit },
    { label: "Other", value: other },
  ].filter((r) => r.value > 0);
}

export function getJanajatiSubgroups(wardId?: string) {
  const citizens = scopedCitizens(wardId).filter((c) => JANAJATI_GROUPS.has(c.ethnicity));
  const counts = groupCount(citizens, (c) => c.ethnicity);
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
}

/* ---------- Employment ---------- */
export function getEmploymentDistribution(wardId?: string) {
  const ids = scopedCitizenIds(wardId);
  const rows = wardId ? EMPLOYMENT.filter((e) => ids.has(e.citizen_id)) : EMPLOYMENT;
  const counts = groupCount(rows, (e) => e.category);
  const labels: Record<string, string> = {
    FARMER: "Farmer", SELF_EMPLOYED: "Self-employed", FOREIGN_ABROAD: "Foreign / Abroad",
    PRIVATE_SECTOR: "Private sector", GOVERNMENT: "Government", UNEMPLOYED: "Unemployed",
    STUDENT: "Student", HOMEMAKER: "Homemaker", RETIRED: "Retired", DISABLED_UNABLE: "Unable (disability)",
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ label: labels[key] || key, value, key }));
}

export function getIncomeBandDistribution(wardId?: string) {
  const ids = scopedCitizenIds(wardId);
  const rows = wardId ? EMPLOYMENT.filter((e) => ids.has(e.citizen_id)) : EMPLOYMENT;
  const order = ["UNDER_5K", "5K_10K", "10K_25K", "25K_50K", "50K_100K", "OVER_100K"];
  const labels: Record<string, string> = {
    UNDER_5K: "Under 5K", "5K_10K": "5K–10K", "10K_25K": "10K–25K",
    "25K_50K": "25K–50K", "50K_100K": "50K–100K", OVER_100K: "100K+",
  };
  const counts = groupCount(rows, (r) => r.income_band);
  const total = rows.length;
  return order.filter((k) => counts[k]).map((k) => ({ label: labels[k], value: counts[k] || 0, pct: pct(counts[k] || 0, total) }));
}

export function getForeignEmploymentCount(wardId?: string) {
  const ids = scopedCitizenIds(wardId);
  const rows = wardId ? EMPLOYMENT.filter((e) => ids.has(e.citizen_id)) : EMPLOYMENT;
  return rows.filter((e) => e.category === "FOREIGN_ABROAD").length;
}

/* ---------- Household & poverty ---------- */
export function getPovertyDistribution(wardId?: string) {
  const households = scopedHouseholds(wardId);
  const counts = groupCount(households, (h) => h.poverty_class);
  const total = households.length;
  return [
    { label: "Below Poverty", value: counts.BELOW || 0, pct: pct(counts.BELOW || 0, total) },
    { label: "Near Poverty", value: counts.NEAR || 0, pct: pct(counts.NEAR || 0, total) },
    { label: "Above Poverty", value: counts.ABOVE || 0, pct: pct(counts.ABOVE || 0, total) },
  ];
}

export function getConstructionDistribution(wardId?: string) {
  const counts = groupCount(scopedHouseholds(wardId), (h) => h.construction_type);
  const order = ["RCC", "BRICK", "STONE", "MUD", "WOOD", "TEMPORARY"];
  return order.filter((k) => counts[k]).map((k) => ({ label: k.charAt(0) + k.slice(1).toLowerCase(), value: counts[k] }));
}

export function getWaterSourceDistribution(wardId?: string) {
  const counts = groupCount(scopedHouseholds(wardId), (h) => h.water_source);
  const order = ["PIPED", "WELL", "RIVER", "RAIN", "NONE"];
  return order.filter((k) => counts[k]).map((k) => ({ label: k.charAt(0) + k.slice(1).toLowerCase(), value: counts[k] }));
}

export function getHouseholdSummary(wardId?: string) {
  const households = scopedHouseholds(wardId);
  const total = households.length;
  const electricityGrid = households.filter((h) => h.electricity === "GRID").length;
  const bankAccount = households.filter((h) => h.has_bank_account).length;
  return { total, electricityGridPct: pct(electricityGrid, total), bankAccountPct: pct(bankAccount, total) };
}

/* ---------- Education ---------- */
export function getEducationLevelDistribution(wardId?: string) {
  const rows = scopedRowsByCitizen(EDUCATION, wardId);
  const counts = groupCount(rows, (e) => e.level);
  const order = ["NO_FORMAL", "BASIC_1_5", "BASIC_6_8", "SECONDARY_9_10", "HIGHER_SECONDARY_11_12", "BACHELOR", "MASTER", "PHD", "TECHNICAL_CERTIFICATE"];
  const labels: Record<string, string> = {
    NO_FORMAL: "No formal", BASIC_1_5: "Basic (1–5)", BASIC_6_8: "Basic (6–8)",
    SECONDARY_9_10: "Secondary (9–10)", HIGHER_SECONDARY_11_12: "Higher Secondary",
    BACHELOR: "Bachelor+", MASTER: "Master+", PHD: "PhD", TECHNICAL_CERTIFICATE: "Technical Cert.",
  };
  return order.filter((k) => counts[k]).map((k) => ({ label: labels[k], value: counts[k] }));
}

export function getEducationSummary(wardId?: string) {
  const rows = scopedRowsByCitizen(EDUCATION, wardId);
  const total = rows.length;
  const dropouts = rows.filter((e) => e.is_dropout).length;
  const scholarships = rows.filter((e) => e.has_scholarship).length;
  const highRisk = rows.filter((e) => (e.dropout_risk_score || 0) >= 70).length;
  return { total, dropoutRate: pct(dropouts, total), dropouts, scholarships, scholarshipRate: pct(scholarships, total), highRiskCount: highRisk };
}

export function getDropoutReasons(wardId?: string) {
  const rows = scopedRowsByCitizen(EDUCATION, wardId).filter((e) => e.is_dropout && e.dropout_reason);
  const counts = groupCount(rows, (e) => e.dropout_reason!);
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
}

/* ---------- Disability ---------- */
export function getDisabilityTypeDistribution(wardId?: string) {
  const rows = scopedRowsByCitizen(DISABILITY, wardId);
  const counts = groupCount(rows, (d) => d.disability_type);
  const labels: Record<string, string> = {
    PHYSICAL: "Physical", SENSORY_VISION: "Vision", SENSORY_HEARING: "Hearing",
    INTELLECTUAL: "Intellectual", PSYCHOSOCIAL: "Psychosocial", SPEECH: "Speech", MULTIPLE: "Multiple",
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, value]) => ({ label: labels[key] || key, value }));
}

export function getDisabilitySummary(wardId?: string) {
  const rows = scopedRowsByCitizen(DISABILITY, wardId);
  const totalCitizens = scopedCitizens(wardId).length;
  const total = rows.length;
  const deviceProvided = rows.filter((d) => d.device_provided).length;
  return { total, prevalencePct: pct(total, totalCitizens), deviceProvided, deviceProvidedPct: pct(deviceProvided, total) };
}

/* ---------- Digital access ---------- */
export function getDigitalLiteracyDistribution(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  const counts = groupCount(citizens, (c) => c.digital_literacy);
  const order = ["NONE", "BASIC", "INTERMEDIATE", "ADVANCED"];
  const labels: Record<string, string> = { NONE: "None", BASIC: "Basic", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };
  return order.map((k) => ({ label: labels[k], value: counts[k] || 0 }));
}

export function getSmartphoneOwnership(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  const total = citizens.length;
  const has = citizens.filter((c) => c.has_smartphone).length;
  return { has, total, pct: pct(has, total) };
}

/* ---------- Consent & compliance ---------- */
export function getConsentChannelDistribution(wardId?: string) {
  const counts = groupCount(scopedCitizens(wardId), (c) => c.consent_channel);
  const labels: Record<string, string> = {
    WARD_OFFICE: "Ward Office", FIELD: "Field", PORTAL: "Portal", VERBAL_WITNESS: "Verbal Witness",
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: labels[k] || k, value: v }));
}

export function getComplianceSummary(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  const total = citizens.length;
  const verified = citizens.filter((c) => c.nid_verified).length;
  const syncPending = citizens.filter((c) => c.sync_status === "pending").length;
  const syncConflict = citizens.filter((c) => c.sync_status === "conflict").length;
  return {
    consentRecordedPct: 100,
    nidVerifiedPct: pct(verified, total),
    syncPendingPct: pct(syncPending, total),
    syncConflictCount: syncConflict,
  };
}

/* ---------- ID cards & grievances ---------- */
export function getIdCardTypeDistribution(wardId?: string) {
  const rows = scopedRowsByCitizen(ID_CARDS, wardId);
  const counts = groupCount(rows, (c) => c.card_type);
  const labels: Record<string, string> = {
    UNEMPLOYMENT: "Unemployment", SENIOR_CITIZEN: "Senior Citizen", DISABILITY: "Disability",
    SINGLE_WOMAN: "Single Woman", FARMER: "Farmer / Poverty",
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: labels[k] || k, value: v }));
}

export function getGrievanceStatusDistribution(wardId?: string) {
  const rows = scopedRowsByCitizen(GRIEVANCES, wardId);
  const counts = groupCount(rows, (g) => g.status);
  const labels: Record<string, string> = {
    RECEIVED: "Received", IN_PROGRESS: "In Progress", RESOLVED_WARD: "Resolved (Ward)",
    REFERRED_JUDICIAL: "Referred Judicial", RESOLVED_JUDICIAL: "Resolved Judicial",
    REFERRED_BOARD: "Referred Board", CLOSED: "Closed", REOPENED: "Reopened",
  };
  return Object.entries(counts).map(([k, v]) => ({ label: labels[k] || k, value: v }));
}

/* ---------- Ward comparison table ---------- */
export function getWardComparison() {
  return WARDS.map((w) => {
    const wardCitizens = CITIZENS.filter((c) => c.ward_id === w.id);
    const wardCitizenIds = new Set(wardCitizens.map((c) => c.id));
    const wardHouseholds = HOUSEHOLDS.filter((h) => h.ward_id === w.id);
    const belowPoverty = wardHouseholds.filter((h) => h.poverty_class === "BELOW").length;
    const wardEdu = EDUCATION.filter((e) => wardCitizenIds.has(e.citizen_id));
    const dropouts = wardEdu.filter((e) => e.is_dropout).length;
    const employed = wardCitizens.filter((c) => !["UNEMPLOYED", "STUDENT", "HOMEMAKER", "RETIRED"].includes(c.employment_category)).length;
    const verified = wardCitizens.filter((c) => c.nid_verified).length;
    return {
      wardNo: w.ward_no,
      wardId: w.id,
      citizens: wardCitizens.length,
      households: wardHouseholds.length,
      povertyRate: pct(belowPoverty, wardHouseholds.length || 1),
      employmentRate: pct(employed, wardCitizens.length || 1),
      dropoutRate: pct(dropouts, wardEdu.length || 1),
      nidVerifiedRate: pct(verified, wardCitizens.length || 1),
    };
  });
}

export function getScopeSummary(wardId?: string) {
  const citizens = scopedCitizens(wardId);
  const households = scopedHouseholds(wardId);
  const idCards = scopedRowsByCitizen(ID_CARDS, wardId);
  const grievances = scopedRowsByCitizen(GRIEVANCES, wardId);
  const total = citizens.length;
  const verified = citizens.filter((c) => c.nid_verified).length;
  return {
    citizens: total,
    households: households.length,
    nidVerifiedPct: pct(verified, total),
    idCardsIssued: idCards.length,
    idCardsPct: pct(idCards.length, total),
    activeGrievances: grievances.filter((g) => g.status !== "CLOSED").length,
  };
}
