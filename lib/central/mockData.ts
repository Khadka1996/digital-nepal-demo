import type {
  Province, District, Municipality, Ward, Citizen, Household, Employment,
  Education, Disability, IdCard, Grievance, FamilyLink,
  Sex, DigitalLiteracy, ConsentChannel, PovertyClass, HouseType,
  ConstructionType, Electricity, WaterSource, IncomeBand, EmploymentCategory,
  EducationLevel, DisabilityType, IdCardType, IdCardStatus, GrievanceStatus,
} from "./types";

/* -------------------------------------------------------------------------
   Deterministic PRNG (mulberry32) — same output every render, no hydration
   mismatch between server and client, unlike Math.random().
   ------------------------------------------------------------------------- */
function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260818);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const chance = (p: number) => rand() < p;
const int = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));

/* =========================================================================
   ADMINISTRATIVE HIERARCHY
   Only Koshi Province / Jhapa District / Kummayak Rural Municipality has
   real registered citizens — this mirrors the actual Phase 1 MVP scope
   (Kummayak-only pilot). Other provinces exist as onboarded rows with
   zero citizens, exactly as in the live screenshot (Madhesh Province = 0).
   ========================================================================= */

export const PROVINCES: Province[] = [
  { id: "prov-1", name_en: "Koshi Province", name_np: "कोशी प्रदेश", code: "1", color: "#E53E3E" },
  { id: "prov-2", name_en: "Madhesh Province", name_np: "मधेश प्रदेश", code: "2", color: "#8D6E63" },
  { id: "prov-3", name_en: "Bagmati Province", name_np: "बागमती प्रदेश", code: "3", color: "#3182CE" },
  { id: "prov-4", name_en: "Gandaki Province", name_np: "गण्डकी प्रदेश", code: "4", color: "#DD6B20" },
  { id: "prov-5", name_en: "Lumbini Province", name_np: "लुम्बिनी प्रदेश", code: "5", color: "#805AD5" },
  { id: "prov-6", name_en: "Karnali Province", name_np: "कर्णाली प्रदेश", code: "6", color: "#38A169" },
  { id: "prov-7", name_en: "Sudurpashchim Province", name_np: "सुदूरपश्चिम प्रदेश", code: "7", color: "#D69E2E" },
];

export const DISTRICTS: District[] = [
  { id: "dist-jhapa", province_id: "prov-1", name_en: "Jhapa" },
  { id: "dist-panchthar", province_id: "prov-1", name_en: "Panchthar" },
  { id: "dist-sunsari", province_id: "prov-1", name_en: "Sunsari" },
  { id: "dist-morang", province_id: "prov-1", name_en: "Morang" },
  { id: "dist-ilam", province_id: "prov-1", name_en: "Ilam" },
  { id: "dist-dhankuta", province_id: "prov-1", name_en: "Dhankuta" },
  { id: "dist-dhanusha", province_id: "prov-2", name_en: "Dhanusha" },
  { id: "dist-saptari", province_id: "prov-2", name_en: "Saptari" },
  { id: "dist-siraha", province_id: "prov-2", name_en: "Siraha" },
  { id: "dist-kathmandu", province_id: "prov-3", name_en: "Kathmandu" },
  { id: "dist-lalitpur", province_id: "prov-3", name_en: "Lalitpur" },
  { id: "dist-chitwan", province_id: "prov-3", name_en: "Chitwan" },
  { id: "dist-kaski", province_id: "prov-4", name_en: "Kaski" },
  { id: "dist-gorkha", province_id: "prov-4", name_en: "Gorkha" },
  { id: "dist-banke", province_id: "prov-5", name_en: "Banke" },
  { id: "dist-dang", province_id: "prov-5", name_en: "Dang" },
  { id: "dist-surkhet", province_id: "prov-6", name_en: "Surkhet" },
  { id: "dist-jumla", province_id: "prov-6", name_en: "Jumla" },
  { id: "dist-kailali", province_id: "prov-7", name_en: "Kailali" },
  { id: "dist-kanchanpur", province_id: "prov-7", name_en: "Kanchanpur" },
];

export const MUNICIPALITIES: Municipality[] = [
  { id: "muni-kummayak", district_id: "dist-panchthar", province_id: "prov-1", name_en: "Kummayak Rural Municipality", type: "RURAL_MUNICIPALITY" },
  { id: "muni-damak", district_id: "dist-jhapa", province_id: "prov-1", name_en: "Damak Municipality", type: "MUNICIPALITY" },
  { id: "muni-kankai", district_id: "dist-jhapa", province_id: "prov-1", name_en: "Kankai Municipality", type: "MUNICIPALITY" },
  { id: "muni-itahari", district_id: "dist-sunsari", province_id: "prov-1", name_en: "Itahari Sub-Metropolitan City", type: "SUB_METROPOLITAN" },
  { id: "muni-biratnagar", district_id: "dist-morang", province_id: "prov-1", name_en: "Biratnagar Metropolitan City", type: "METROPOLITAN" },
  { id: "muni-ilam-m", district_id: "dist-ilam", province_id: "prov-1", name_en: "Ilam Municipality", type: "MUNICIPALITY" },
  { id: "muni-dhankuta-m", district_id: "dist-dhankuta", province_id: "prov-1", name_en: "Dhankuta Municipality", type: "MUNICIPALITY" },
  { id: "muni-janakpur", district_id: "dist-dhanusha", province_id: "prov-2", name_en: "Janakpurdham Sub-Metropolitan City", type: "SUB_METROPOLITAN" },
  { id: "muni-rajbiraj", district_id: "dist-saptari", province_id: "prov-2", name_en: "Rajbiraj Municipality", type: "MUNICIPALITY" },
  { id: "muni-siraha-m", district_id: "dist-siraha", province_id: "prov-2", name_en: "Siraha Municipality", type: "MUNICIPALITY" },
  { id: "muni-kathmandu-metro", district_id: "dist-kathmandu", province_id: "prov-3", name_en: "Kathmandu Metropolitan City", type: "METROPOLITAN" },
  { id: "muni-lalitpur-metro", district_id: "dist-lalitpur", province_id: "prov-3", name_en: "Lalitpur Metropolitan City", type: "METROPOLITAN" },
  { id: "muni-bharatpur", district_id: "dist-chitwan", province_id: "prov-3", name_en: "Bharatpur Metropolitan City", type: "METROPOLITAN" },
  { id: "muni-pokhara", district_id: "dist-kaski", province_id: "prov-4", name_en: "Pokhara Metropolitan City", type: "METROPOLITAN" },
  { id: "muni-gorkha-m", district_id: "dist-gorkha", province_id: "prov-4", name_en: "Gorkha Municipality", type: "MUNICIPALITY" },
  { id: "muni-nepalgunj", district_id: "dist-banke", province_id: "prov-5", name_en: "Nepalgunj Sub-Metropolitan City", type: "SUB_METROPOLITAN" },
  { id: "muni-ghorahi", district_id: "dist-dang", province_id: "prov-5", name_en: "Ghorahi Sub-Metropolitan City", type: "SUB_METROPOLITAN" },
  { id: "muni-birendranagar", district_id: "dist-surkhet", province_id: "prov-6", name_en: "Birendranagar Municipality", type: "MUNICIPALITY" },
  { id: "muni-jumla-m", district_id: "dist-jumla", province_id: "prov-6", name_en: "Jumla Municipality", type: "MUNICIPALITY" },
  { id: "muni-dhangadhi", district_id: "dist-kailali", province_id: "prov-7", name_en: "Dhangadhi Sub-Metropolitan City", type: "SUB_METROPOLITAN" },
  { id: "muni-mahendranagar", district_id: "dist-kanchanpur", province_id: "prov-7", name_en: "Bhimdatta Municipality", type: "MUNICIPALITY" },
];

export const WARDS: Ward[] = Array.from({ length: 9 }, (_, i) => ({
  id: `ward-${String(i + 1).padStart(3, "0")}`,
  municipality_id: "muni-kummayak",
  ward_no: i + 1,
}));

/* =========================================================================
   CITIZENS — generated for the 9 Kummayak wards (Phase 1 MVP scope)
   ========================================================================= */

const MALE_FIRST = ["Ram", "Hari", "Krishna", "Suresh", "Bikash", "Prakash", "Dipak", "Gopal", "Bishnu", "Rajesh", "Santosh", "Mahesh"];
const FEMALE_FIRST = ["Sita", "Gita", "Kamala", "Sunita", "Anita", "Radha", "Laxmi", "Puja", "Mina", "Sarita", "Bimala", "Sushila"];
const SURNAMES = ["Thapa", "Rai", "Limbu", "Adhikari", "Karki", "Gurung", "Magar", "Tamang", "Koirala", "Shrestha", "Basnet", "Chhetri"];
const SURNAMES_NP: Record<string, string> = {
  Thapa: "थापा", Rai: "राई", Limbu: "लिम्बू", Adhikari: "अधिकारी", Karki: "कार्की",
  Gurung: "गुरुङ", Magar: "मगर", Tamang: "तामाङ", Koirala: "कोइराला",
  Shrestha: "श्रेष्ठ", Basnet: "बस्नेत", Chhetri: "क्षेत्री",
};
const FIRST_NP: Record<string, string> = {
  Ram: "राम", Hari: "हरि", Krishna: "कृष्ण", Suresh: "सुरेश", Bikash: "बिकाश", Prakash: "प्रकाश",
  Dipak: "दिपक", Gopal: "गोपाल", Bishnu: "बिष्णु", Rajesh: "राजेश", Santosh: "सन्तोष", Mahesh: "महेश",
  Sita: "सीता", Gita: "गीता", Kamala: "कमला", Sunita: "सुनिता", Anita: "अनिता", Radha: "राधा",
  Laxmi: "लक्ष्मी", Puja: "पूजा", Mina: "मीना", Sarita: "सरिता", Bimala: "बिमला", Sushila: "सुशीला",
};
const TOLES = ["Bhagwati Tole", "Amda Tole", "Shantinagar", "Rangeli Basti", "Birpur Tole", "Kanchanpur", "Mahendranagar Chowk"];
const ETHNICITY = ["Chhetri", "Hill Brahmin", "Rai", "Limbu", "Tamang", "Magar", "Newar", "Dalit"];
const DIGITAL_LIT: DigitalLiteracy[] = ["NONE", "BASIC", "INTERMEDIATE", "ADVANCED"];
const CONSENT_CH: ConsentChannel[] = ["WARD_OFFICE", "FIELD", "PORTAL", "VERBAL_WITNESS"];
const EMPLOYMENT_CATS: EmploymentCategory[] = [
  "FARMER", "SELF_EMPLOYED", "FOREIGN_ABROAD", "PRIVATE_SECTOR", "GOVERNMENT",
  "UNEMPLOYED", "STUDENT", "HOMEMAKER", "RETIRED",
];
const INCOME_BANDS: IncomeBand[] = ["UNDER_5K", "5K_10K", "10K_25K", "25K_50K", "50K_100K"];

function randomDob(): string {
  const age = int(1, 84);
  const year = 2026 - age;
  const month = String(int(1, 12)).padStart(2, "0");
  const day = String(int(1, 28)).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const TOTAL_CITIZENS = 412; // matches "412 citizens" used across the design
const citizens: Citizen[] = [];
const households: Household[] = [];
const employment: Employment[] = [];
const education: Education[] = [];
const disability: Disability[] = [];
const idCards: IdCard[] = [];
const grievances: Grievance[] = [];
const familyLinks: FamilyLink[] = [];

let hhCounter = 0;
for (let i = 0; i < TOTAL_CITIZENS; i++) {
  const ward = WARDS[i % WARDS.length];
  const sex: Sex = chance(0.51) ? "MALE" : chance(0.98) ? "FEMALE" : "OTHER";
  const first = sex === "MALE" ? pick(MALE_FIRST) : pick(FEMALE_FIRST);
  const last = pick(SURNAMES);
  const citizenId = `cit-${String(i + 1).padStart(3, "0")}`;

  // group ~2.5 citizens per household on average
  let householdId: string;
  if (i % 3 === 0 || households.length === 0) {
    hhCounter++;
    householdId = `hh-${String(hhCounter).padStart(3, "0")}`;
    households.push({
      id: householdId,
      ward_id: ward.id,
      head_citizen_id: citizenId,
      monthly_income_band: pick(INCOME_BANDS),
      poverty_class: chance(0.291) ? "BELOW" : chance(0.465) ? "NEAR" : "ABOVE",
      house_type: chance(0.7) ? "OWNED" : chance(0.6) ? "RENTED" : pick(["GOVT", "SHARED", "SQUATTER"] as HouseType[]),
      construction_type: pick(["RCC", "RCC", "BRICK", "BRICK", "STONE", "MUD", "TEMPORARY"] as ConstructionType[]),
      room_count: int(1, 6),
      electricity: chance(0.81) ? "GRID" : chance(0.6) ? "SOLAR" : pick(["MICRO_HYDRO", "NONE"] as Electricity[]),
      water_source: chance(0.56) ? "PIPED" : chance(0.6) ? "WELL" : pick(["RIVER", "RAIN"] as WaterSource[]),
      has_bank_account: chance(0.684),
    });
  } else {
    householdId = households[households.length - 1].id;
  }

  const dob = randomDob();
  const age = 2026 - parseInt(dob.slice(0, 4), 10);

  const empCategory: EmploymentCategory =
    age < 18 ? "STUDENT" : age >= 60 && chance(0.5) ? "RETIRED" : pick(EMPLOYMENT_CATS);

  const citizen: Citizen = {
    id: citizenId,
    ward_id: ward.id,
    household_id: householdId,
    citizenship_number: `${int(10, 99)}-${int(100000, 999999)}`,
    name_np: `${FIRST_NP[first]} ${SURNAMES_NP[last]}`,
    name_en: `${first} ${last}`,
    nid_masked: `****${int(1000, 9999)}`,
    sex,
    dob,
    tole: pick(TOLES),
    digital_literacy: pick(DIGITAL_LIT),
    has_smartphone: chance(0.71),
    consent_recorded_at: `2026-0${int(4, 8)}-${String(int(1, 28)).padStart(2, "0")}T${String(int(8, 17)).padStart(2, "0")}:${String(int(0, 59)).padStart(2, "0")}:00Z`,
    consent_channel: pick(CONSENT_CH),
    nid_verified: chance(0.964),
    is_active: chance(0.98),
    sync_status: chance(0.94) ? "synced" : chance(0.6) ? "pending" : chance(0.6) ? "conflict" : "failed",
    created_at: `2026-0${int(4, 8)}-${String(int(1, 28)).padStart(2, "0")}T09:30:00Z`,
    employment_category: empCategory,
    ethnicity: pick(ETHNICITY),
    latitude: 26.9 + rand() * 0.15,
    longitude: 87.2 + rand() * 0.15,
    place_name: pick(TOLES),
  };
  citizens.push(citizen);

  employment.push({
    citizen_id: citizenId,
    category: empCategory,
    income_band: pick(INCOME_BANDS),
  });

  // education record for everyone above age 4
  if (age >= 4) {
    const levelPool: EducationLevel[] =
      age < 11 ? ["NO_FORMAL", "BASIC_1_5"]
      : age < 14 ? ["BASIC_1_5", "BASIC_6_8"]
      : age < 17 ? ["BASIC_6_8", "SECONDARY_9_10"]
      : ["NO_FORMAL", "BASIC_1_5", "BASIC_6_8", "SECONDARY_9_10", "HIGHER_SECONDARY_11_12", "BACHELOR", "MASTER", "TECHNICAL_CERTIFICATE"];
    const isDropout = age >= 11 && chance(0.041);
    const dropoutReasonPool = ["Economic hardship", "Foreign labour migration", "Early marriage", "Household work / caregiving", "Distance to school", "Agricultural labour need"];
    education.push({
      citizen_id: citizenId,
      level: pick(levelPool),
      institution_name: chance(0.7) ? "Kummayak Secondary School" : "Shree Janata Basic School",
      institution_type: chance(0.75) ? "GOVERNMENT" : "PRIVATE",
      is_dropout: isDropout,
      dropout_reason: isDropout ? pick(dropoutReasonPool) : undefined,
      has_scholarship: chance(0.156),
      dropout_risk_score: isDropout ? int(70, 98) : chance(0.15) ? int(30, 69) : undefined,
    });
  }

  // ~7% disability prevalence, matches design copy
  if (chance(0.07)) {
    const types: DisabilityType[] = ["PHYSICAL", "SENSORY_VISION", "SENSORY_HEARING", "INTELLECTUAL", "PSYCHOSOCIAL", "MULTIPLE"];
    disability.push({
      citizen_id: citizenId,
      disability_type: pick(types),
      severity_body: int(0, 4),
      severity_activity: int(0, 4),
      severity_participation: int(0, 4),
      certificate_no: `DIS-${int(1000, 9999)}`,
      device_provided: chance(0.621),
    });
  }

  // ~14% have an ID card issued
  if (chance(0.141)) {
    const types: IdCardType[] = ["UNEMPLOYMENT", "SENIOR_CITIZEN", "DISABILITY", "SINGLE_WOMAN", "FARMER"];
    const statuses: IdCardStatus[] = ["COLLECTED", "COLLECTED", "APPROVED", "PENDING_APPROVAL"];
    idCards.push({
      id: `idc-${String(idCards.length + 1).padStart(3, "0")}`,
      citizen_id: citizenId,
      card_type: pick(types),
      status: pick(statuses),
      issued_at: "2026-03-14",
      expires_at: "2031-03-14",
    });
  }

  // sparse grievances
  if (chance(0.007)) {
    const statuses: GrievanceStatus[] = ["RECEIVED", "IN_PROGRESS", "REFERRED_JUDICIAL"];
    grievances.push({
      id: `grv-${String(grievances.length + 1).padStart(3, "0")}`,
      citizen_id: citizenId,
      category: pick(["DATA_INACCURACY", "BENEFIT_DENIAL", "ID_CARD_ISSUE"]),
      tracking_code: `GRV-2026-${String(int(100, 999))}`,
      status: pick(statuses),
      filed_at: "2026-08-01",
    });
  }
}

// Ensure at least one hand-crafted, named, referenceable record for the
// Citizen Lookup / Investigation demo pages (keeps continuity with earlier
// discussion — "Ram Bahadur Thapa").
citizens[0] = {
  ...citizens[0],
  id: "cit-001",
  name_en: "Ram Bahadur Thapa",
  name_np: "राम बहादुर थापा",
  sex: "MALE",
  dob: "1985-06-15",
  nid_masked: "****5678",
  tole: "Bhagwati Tole",
  ward_id: "ward-004",
  household_id: "hh-001",
  employment_category: "FARMER",
  digital_literacy: "BASIC",
  has_smartphone: true,
  nid_verified: true,
  consent_channel: "WARD_OFFICE",
  latitude: 26.955,
  longitude: 87.285,
};
citizens[1] = {
  ...citizens[1],
  id: "cit-002",
  name_en: "Sita Thapa",
  name_np: "सीता थापा",
  sex: "FEMALE",
  dob: "1988-03-22",
  nid_masked: "****1234",
  tole: "Bhagwati Tole",
  ward_id: "ward-004",
  household_id: "hh-001",
  employment_category: "SELF_EMPLOYED",
};
familyLinks.push(
  { citizen_id: "cit-001", relation_type: "SPOUSE", related_citizen_id: "cit-002", related_name_text: null },
  { citizen_id: "cit-002", relation_type: "SPOUSE", related_citizen_id: "cit-001", related_name_text: null },
);

// Give the featured household two children so Citizen Lookup has a real
// multi-generation family tree to render, not just a spouse pair.
const child1: Citizen = {
  ...citizens[2],
  id: "cit-003", name_en: "Sunita Thapa", name_np: "सुनिता थापा", sex: "FEMALE",
  dob: "2012-09-10", household_id: "hh-001", ward_id: "ward-004", employment_category: "STUDENT",
};
const child2: Citizen = {
  ...citizens[3],
  id: "cit-004", name_en: "Sagar Thapa", name_np: "सागर थापा", sex: "MALE",
  dob: "2015-01-28", household_id: "hh-001", ward_id: "ward-004", employment_category: "STUDENT",
};
citizens[2] = child1;
citizens[3] = child2;
familyLinks.push(
  { citizen_id: "cit-003", relation_type: "FATHER", related_citizen_id: "cit-001", related_name_text: null },
  { citizen_id: "cit-003", relation_type: "MOTHER", related_citizen_id: "cit-002", related_name_text: null },
  { citizen_id: "cit-004", relation_type: "FATHER", related_citizen_id: "cit-001", related_name_text: null },
  { citizen_id: "cit-004", relation_type: "MOTHER", related_citizen_id: "cit-002", related_name_text: null },
  { citizen_id: "cit-001", relation_type: "CHILD", related_citizen_id: "cit-003", related_name_text: null },
  { citizen_id: "cit-001", relation_type: "CHILD", related_citizen_id: "cit-004", related_name_text: null },
  { citizen_id: "cit-002", relation_type: "CHILD", related_citizen_id: "cit-003", related_name_text: null },
  { citizen_id: "cit-002", relation_type: "CHILD", related_citizen_id: "cit-004", related_name_text: null },
);
// Ram's parents — registered citizens with their own records, so the tree
// can extend upward too, not just spouse + children.
const father: Citizen = {
  ...citizens[4],
  id: "cit-005", name_en: "Krishna Bahadur Thapa", name_np: "कृष्ण बहादुर थापा", sex: "MALE",
  dob: "1958-02-11", household_id: "hh-001b", ward_id: "ward-004", employment_category: "RETIRED",
};
const mother: Citizen = {
  ...citizens[5],
  id: "cit-006", name_en: "Devi Maya Thapa", name_np: "देवी माया थापा", sex: "FEMALE",
  dob: "1961-11-04", household_id: "hh-001b", ward_id: "ward-004", employment_category: "HOMEMAKER",
};
citizens[4] = father;
citizens[5] = mother;
familyLinks.push(
  { citizen_id: "cit-001", relation_type: "FATHER", related_citizen_id: "cit-005", related_name_text: null },
  { citizen_id: "cit-001", relation_type: "MOTHER", related_citizen_id: "cit-006", related_name_text: null },
  { citizen_id: "cit-005", relation_type: "CHILD", related_citizen_id: "cit-001", related_name_text: null },
  { citizen_id: "cit-006", relation_type: "CHILD", related_citizen_id: "cit-001", related_name_text: null },
  { citizen_id: "cit-005", relation_type: "SPOUSE", related_citizen_id: "cit-006", related_name_text: null },
  { citizen_id: "cit-006", relation_type: "SPOUSE", related_citizen_id: "cit-005", related_name_text: null },
);

/* -------------------------------------------------------------------------
   General household-based family inference — every other household gets a
   plausible SPOUSE + CHILD/FATHER/MOTHER structure too, so family trees
   aren't only populated for the one hand-crafted demo household.
   ------------------------------------------------------------------------- */
const byHousehold = new Map<string, Citizen[]>();
for (const c of citizens) {
  if (!byHousehold.has(c.household_id)) byHousehold.set(c.household_id, []);
  byHousehold.get(c.household_id)!.push(c);
}
for (const [hhId, members] of byHousehold) {
  if (hhId === "hh-001" || hhId === "hh-001b") continue; // already hand-built above
  const adults = members.filter((m) => ageOf(m.dob) >= 20);
  const minors = members.filter((m) => ageOf(m.dob) < 20);
  const male = adults.find((m) => m.sex === "MALE");
  const female = adults.find((m) => m.sex === "FEMALE");
  if (male && female && Math.abs(ageOf(male.dob) - ageOf(female.dob)) <= 18) {
    familyLinks.push(
      { citizen_id: male.id, relation_type: "SPOUSE", related_citizen_id: female.id, related_name_text: null },
      { citizen_id: female.id, relation_type: "SPOUSE", related_citizen_id: male.id, related_name_text: null },
    );
    for (const kid of minors) {
      familyLinks.push(
        { citizen_id: kid.id, relation_type: "FATHER", related_citizen_id: male.id, related_name_text: null },
        { citizen_id: kid.id, relation_type: "MOTHER", related_citizen_id: female.id, related_name_text: null },
        { citizen_id: male.id, relation_type: "CHILD", related_citizen_id: kid.id, related_name_text: null },
        { citizen_id: female.id, relation_type: "CHILD", related_citizen_id: kid.id, related_name_text: null },
      );
    }
  }
}
function ageOf(dob: string): number { return 2026 - parseInt(dob.slice(0, 4), 10); }

export const CITIZENS = citizens;
export const HOUSEHOLDS = households;
export const EMPLOYMENT = employment;
export const EDUCATION = education;
export const DISABILITY = disability;
export const ID_CARDS = idCards;
export const GRIEVANCES = grievances;
export const FAMILY_LINKS = familyLinks;

/* =========================================================================
   NATIONAL-LEVEL SUMMARY (other 6 provinces — Phase 2, not yet rolled out)
   Mirrors the real system: onboarded administratively, zero citizens.
   ========================================================================= */
export const PROVINCE_ROLLOUT_STATUS: Record<string, "ACTIVE" | "PENDING_ROLLOUT"> = {
  "prov-1": "ACTIVE",
  "prov-2": "PENDING_ROLLOUT",
  "prov-3": "PENDING_ROLLOUT",
  "prov-4": "PENDING_ROLLOUT",
  "prov-5": "PENDING_ROLLOUT",
  "prov-6": "PENDING_ROLLOUT",
  "prov-7": "PENDING_ROLLOUT",
};

export const NATIONAL_TOTALS = {
  totalCitizens: CITIZENS.length,
  totalProvinces: PROVINCES.length,
  totalMunicipalities: 123, // administrative rows onboarded nationwide
  totalWards: 279,
  idCardsIssued: ID_CARDS.length,
  activeGrievances: GRIEVANCES.filter(g => g.status !== "CLOSED" as GrievanceStatus).length,
};
