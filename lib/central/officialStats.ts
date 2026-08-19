// Official Nepal local-level administrative structure, as provided.
// This is real government data (not mock) — Local Level Restructuring
// Commission figures, current as of the source table supplied.

export interface LocalLevelType {
  type: string;
  nameNp: string;
  count: number;
}

export const LOCAL_LEVEL_TYPES: LocalLevelType[] = [
  { type: "Metropolitan City", nameNp: "महानगरपालिका", count: 6 },
  { type: "Sub-Metropolitan City", nameNp: "उपमहानगरपालिका", count: 11 },
  { type: "Municipality", nameNp: "नगरपालिका", count: 276 },
  { type: "Rural Municipality", nameNp: "गाउँपालिका", count: 460 },
];

export const TOTAL_LOCAL_LEVELS = 753; // जम्मा स्थानीय तह
export const TOTAL_WARDS_OFFICIAL = 6743; // जम्मा वडा
export const TOTAL_DISTRICTS_OFFICIAL = 77;

export interface ProvinceAdminBreakdown {
  provinceId: string;
  province: string;
  districts: number;
  metro: number;
  subMetro: number;
  municipality: number;
  ruralMunicipality: number;
  totalLocalBodies: number;
  wards: number;
}

export const PROVINCE_ADMIN_BREAKDOWN: ProvinceAdminBreakdown[] = [
  { provinceId: "prov-1", province: "Koshi", districts: 14, metro: 1, subMetro: 2, municipality: 46, ruralMunicipality: 88, totalLocalBodies: 137, wards: 1157 },
  { provinceId: "prov-2", province: "Madhesh", districts: 8, metro: 1, subMetro: 3, municipality: 73, ruralMunicipality: 59, totalLocalBodies: 136, wards: 1271 },
  { provinceId: "prov-3", province: "Bagmati", districts: 13, metro: 3, subMetro: 1, municipality: 41, ruralMunicipality: 74, totalLocalBodies: 119, wards: 1121 },
  { provinceId: "prov-4", province: "Gandaki", districts: 11, metro: 1, subMetro: 0, municipality: 26, ruralMunicipality: 58, totalLocalBodies: 85, wards: 759 },
  { provinceId: "prov-5", province: "Lumbini", districts: 12, metro: 0, subMetro: 4, municipality: 32, ruralMunicipality: 73, totalLocalBodies: 109, wards: 983 },
  { provinceId: "prov-6", province: "Karnali", districts: 10, metro: 0, subMetro: 0, municipality: 25, ruralMunicipality: 54, totalLocalBodies: 79, wards: 718 },
  { provinceId: "prov-7", province: "Sudurpashchim", districts: 9, metro: 0, subMetro: 1, municipality: 33, ruralMunicipality: 54, totalLocalBodies: 88, wards: 734 },
];

export const NEPAL_TOTAL: ProvinceAdminBreakdown = {
  provinceId: "national",
  province: "Nepal Total",
  districts: 77,
  metro: 6,
  subMetro: 11,
  municipality: 276,
  ruralMunicipality: 460,
  totalLocalBodies: 753,
  wards: 6743,
};
