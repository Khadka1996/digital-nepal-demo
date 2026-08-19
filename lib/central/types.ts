// Types mirror the exact field names used in the project's /data/*.json
// (citizens.json, households.json, employment.json, education.json,
// disability.json, provinces.json, municipalities.json, wards.json,
// id-cards.json, grievances.json) so this mock layer can later be swapped
// for a real API response with no shape changes.

export type Sex = "MALE" | "FEMALE" | "OTHER";
export type DigitalLiteracy = "NONE" | "BASIC" | "INTERMEDIATE" | "ADVANCED";
export type ConsentChannel = "WARD_OFFICE" | "FIELD" | "PORTAL" | "VERBAL_WITNESS";
export type SyncStatus = "pending" | "synced" | "conflict" | "failed";

export interface Province {
  id: string;
  name_en: string;
  name_np: string;
  code: string;
  color: string;
}

export interface District {
  id: string;
  province_id: string;
  name_en: string;
}

export interface Municipality {
  id: string;
  district_id: string;
  province_id: string;
  name_en: string;
  type: "RURAL_MUNICIPALITY" | "MUNICIPALITY" | "SUB_METROPOLITAN" | "METROPOLITAN";
}

export interface Ward {
  id: string;
  municipality_id: string;
  ward_no: number;
}

export interface Citizen {
  id: string;
  ward_id: string;
  household_id: string;
  citizenship_number: string;
  name_np: string;
  name_en: string;
  nid_masked: string;
  sex: Sex;
  dob: string; // ISO date
  tole: string;
  digital_literacy: DigitalLiteracy;
  has_smartphone: boolean;
  consent_recorded_at: string;
  consent_channel: ConsentChannel;
  nid_verified: boolean;
  is_active: boolean;
  sync_status: SyncStatus;
  created_at: string;
  employment_category: string;
  ethnicity: string;
  latitude: number;
  longitude: number;
  place_name: string;
}

export type PovertyClass = "BELOW" | "NEAR" | "ABOVE";
export type HouseType = "OWNED" | "RENTED" | "GOVT" | "SHARED" | "SQUATTER";
export type ConstructionType = "RCC" | "BRICK" | "STONE" | "MUD" | "WOOD" | "TEMPORARY";
export type Electricity = "GRID" | "SOLAR" | "MICRO_HYDRO" | "NONE";
export type WaterSource = "PIPED" | "WELL" | "RIVER" | "RAIN" | "NONE";
export type IncomeBand = "UNDER_5K" | "5K_10K" | "10K_25K" | "25K_50K" | "50K_100K" | "OVER_100K";

export interface Household {
  id: string;
  ward_id: string;
  head_citizen_id: string;
  monthly_income_band: IncomeBand;
  poverty_class: PovertyClass;
  house_type: HouseType;
  construction_type: ConstructionType;
  room_count: number;
  electricity: Electricity;
  water_source: WaterSource;
  has_bank_account: boolean;
}

export type EmploymentCategory =
  | "UNEMPLOYED" | "SELF_EMPLOYED" | "FARMER" | "GOVERNMENT" | "PRIVATE_SECTOR"
  | "FOREIGN_ABROAD" | "STUDENT" | "HOMEMAKER" | "RETIRED" | "DISABLED_UNABLE";

export interface Employment {
  citizen_id: string;
  category: EmploymentCategory;
  income_band: IncomeBand;
  sub_fields?: Record<string, unknown>;
}

export type EducationLevel =
  | "NO_FORMAL" | "BASIC_1_5" | "BASIC_6_8" | "SECONDARY_9_10"
  | "HIGHER_SECONDARY_11_12" | "BACHELOR" | "MASTER" | "PHD" | "TECHNICAL_CERTIFICATE";

export interface Education {
  citizen_id: string;
  level: EducationLevel;
  institution_name: string;
  institution_type: "GOVERNMENT" | "PRIVATE" | "COMMUNITY" | "RELIGIOUS" | "OTHER";
  is_dropout: boolean;
  dropout_reason?: string;
  has_scholarship: boolean;
  dropout_risk_score?: number;
}

export type DisabilityType =
  | "PHYSICAL" | "SENSORY_VISION" | "SENSORY_HEARING" | "INTELLECTUAL"
  | "PSYCHOSOCIAL" | "SPEECH" | "MULTIPLE";

export interface Disability {
  citizen_id: string;
  disability_type: DisabilityType;
  severity_body: number;
  severity_activity: number;
  severity_participation: number;
  certificate_no: string;
  device_provided: boolean;
}

export type IdCardType = "UNEMPLOYMENT" | "DISABILITY" | "SENIOR_CITIZEN" | "SINGLE_WOMAN" | "FARMER" | "POVERTY";
export type IdCardStatus = "INITIATED" | "PENDING_APPROVAL" | "APPROVED" | "COLLECTED" | "EXPIRED" | "REVOKED" | "REJECTED";

export interface IdCard {
  id: string;
  citizen_id: string;
  card_type: IdCardType;
  status: IdCardStatus;
  issued_at: string;
  expires_at: string;
}

export type GrievanceStatus =
  | "RECEIVED" | "IN_PROGRESS" | "RESOLVED_WARD" | "REFERRED_JUDICIAL"
  | "RESOLVED_JUDICIAL" | "REFERRED_BOARD" | "CLOSED" | "REOPENED";

export interface Grievance {
  id: string;
  citizen_id: string;
  category: string;
  tracking_code: string;
  status: GrievanceStatus;
  filed_at: string;
}

export interface FamilyLink {
  citizen_id: string;
  relation_type: "FATHER" | "MOTHER" | "SPOUSE" | "CHILD";
  related_citizen_id: string | null;
  related_name_text: string | null;
}
