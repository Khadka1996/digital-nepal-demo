// Institution registry — schools, colleges, universities, and health
// facilities. This is NOT part of the citizen_events schema (citizens
// have education/employment records, but the institutions themselves
// aren't modeled anywhere in the Phase 1 DDL) — this is a new, clearly
// mock supporting dataset so Education/Health analytics can show
// "how many schools/colleges/hospitals serve this area" alongside citizen
// registration data. Kummayak's pilot numbers are hand-set to match a
// small rural municipality realistically; everywhere else is synthesized
// proportional to population, deterministic per scope.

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

export interface InstitutionSummary {
  schools: {
    basic: number; secondary: number; higherSecondary: number;
    government: number; private: number; community: number; total: number;
  };
  colleges: { affiliatedCount: number; byUniversity: { label: string; value: number }[] };
  hospitals: { government: number; private: number; total: number; bedsGovernment: number; bedsPrivate: number };
  healthPosts: number;
  healthWorkers: { doctors: number; nurses: number; healthAssistants: number };
}

// Real Nepal universities (national list — not scoped per region, shown
// as reference context on the Education tab).
export interface University { name: string; type: "Government" | "Private" | "Community"; headquartersProvince: string; established: number }
export const UNIVERSITIES: University[] = [
  { name: "Tribhuvan University", type: "Government", headquartersProvince: "Bagmati", established: 1959 },
  { name: "Kathmandu University", type: "Private", headquartersProvince: "Bagmati", established: 1991 },
  { name: "Purbanchal University", type: "Government", headquartersProvince: "Koshi", established: 1993 },
  { name: "Pokhara University", type: "Government", headquartersProvince: "Gandaki", established: 1997 },
  { name: "Nepal Sanskrit University", type: "Government", headquartersProvince: "Gandaki", established: 1986 },
  { name: "Mid-Western University", type: "Government", headquartersProvince: "Karnali", established: 2010 },
  { name: "Far-Western University", type: "Government", headquartersProvince: "Sudurpashchim", established: 2010 },
  { name: "Lumbini Buddhist University", type: "Government", headquartersProvince: "Lumbini", established: 2005 },
  { name: "Agriculture & Forestry University", type: "Government", headquartersProvince: "Gandaki", established: 2010 },
  { name: "Rajarshi Janak University", type: "Government", headquartersProvince: "Madhesh", established: 2018 },
];

// Kummayak pilot — hand-set, matches a small rural municipality realistically
// (this is why coverage-gap analytics matter: no local college or hospital).
export const KUMMAYAK_INSTITUTIONS: InstitutionSummary = {
  schools: { basic: 9, secondary: 2, higherSecondary: 1, government: 11, private: 0, community: 1, total: 12 },
  colleges: { affiliatedCount: 0, byUniversity: [] },
  hospitals: { government: 0, private: 0, total: 0, bedsGovernment: 0, bedsPrivate: 0 },
  healthPosts: 3, // 1 primary health centre + 2 sub-health posts across 9 wards
  healthWorkers: { doctors: 0, nurses: 4, healthAssistants: 6 },
};

export function synthesizeInstitutions(seedKey: string, population: number, provinceName?: string): InstitutionSummary {
  const rand = mulberry32(hashStr(seedKey + "-inst"));
  const jitter = (base: number, amt = 0.15) => Math.max(0, base * (1 + (rand() - 0.5) * 2 * amt));

  const totalSchools = Math.max(1, Math.round(population / 380));
  const basic = Math.round(totalSchools * 0.55);
  const secondary = Math.round(totalSchools * 0.32);
  const higherSecondary = totalSchools - basic - secondary;
  const govPct = jitter(0.68, 0.1);
  const privPct = jitter(0.22, 0.15);
  const government = Math.round(totalSchools * govPct);
  const priv = Math.round(totalSchools * privPct);
  const community = Math.max(0, totalSchools - government - priv);

  const affiliatedCount = Math.max(0, Math.round(population / 16000));
  const relevantUnis = UNIVERSITIES.filter((u) => u.headquartersProvince === provinceName);
  const uniPool = relevantUnis.length ? relevantUnis : [UNIVERSITIES[0], UNIVERSITIES[2]];
  const byUniversity = affiliatedCount > 0
    ? uniPool.map((u, i) => ({ label: u.name, value: Math.max(1, Math.round(affiliatedCount / uniPool.length) + (i === 0 ? affiliatedCount % uniPool.length : 0)) }))
    : [];

  const urbanFactor = provinceName === "Bagmati" || provinceName === "Gandaki" ? 1.6 : 1;
  const govHospitals = Math.max(1, Math.round((population / 9000) * jitter(1, 0.2)));
  const privHospitals = Math.round((population / 14000) * urbanFactor * jitter(1, 0.25));
  const healthPosts = Math.max(2, Math.round(population / 900));

  return {
    schools: { basic, secondary, higherSecondary, government, private: priv, community, total: totalSchools },
    colleges: { affiliatedCount, byUniversity },
    hospitals: {
      government: govHospitals, private: privHospitals, total: govHospitals + privHospitals,
      bedsGovernment: govHospitals * Math.round(jitter(45, 0.3)),
      bedsPrivate: privHospitals * Math.round(jitter(30, 0.3)),
    },
    healthPosts,
    healthWorkers: {
      doctors: Math.round((govHospitals + privHospitals) * jitter(6, 0.3)),
      nurses: Math.round((govHospitals + privHospitals) * jitter(14, 0.3)),
      healthAssistants: healthPosts * Math.round(jitter(2, 0.2)),
    },
  };
}
