// Helpers for reading the real Nepal boundary GeoJSON shipped in
// /public/geo (national outline, 7 provinces with district-level features,
// and per-district files with municipality-level features). Fetched
// on-demand per drill-down level — never bundled into the JS chunk.

export const PROVINCE_SLUGS: Record<string, string> = {
  "prov-1": "koshi_province_1",
  "prov-2": "madhesh_province_2",
  "prov-3": "bagmati_province_3",
  "prov-4": "gandaki_province_4",
  "prov-5": "lumbini_province_5",
  "prov-6": "karnali_province_6",
  "prov-7": "sudurpashchim_province_7",
};

export function nepalGeoUrl() {
  return "/geo/nepal.geojson";
}
export function provinceGeoUrl(provinceId: string) {
  return `/geo/maps-of-provinces/${PROVINCE_SLUGS[provinceId]}.geojson`;
}

// The province-level GeoJSON's district features carry an ALL-CAPS
// `TARGET` property (e.g. "PANCHTHAR"), but the actual per-district files
// on disk are Title Case ("Panchthar.geojson"). Resolve the real filename
// via manifest.json rather than assuming a casing convention.
let manifestCache: any = null;
async function getManifest() {
  if (manifestCache) return manifestCache;
  const res = await fetch("/geo/manifest.json");
  manifestCache = await res.json();
  return manifestCache;
}

export async function districtGeoUrl(provinceId: string, districtTarget: string): Promise<string | null> {
  const manifest = await getManifest();
  const key = `${PROVINCE_SLUGS[provinceId]}_districts`;
  const paths: string[] = manifest.districts?.[key] || [];
  const match = paths.find((p) => {
    const base = p.split("/").pop()?.replace(".geojson", "") || "";
    return base.toUpperCase() === districtTarget.toUpperCase();
  });
  return match ? `/geo/${match}` : null;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};
export function parseDevanagariNumber(s: string | number | undefined): number {
  if (typeof s === "number") return s;
  if (!s) return 0;
  const ascii = s.split("").map((ch) => DEVANAGARI_DIGITS[ch] ?? ch).join("");
  const n = parseInt(ascii, 10);
  return Number.isFinite(n) ? n : 0;
}

// Real district properties embedded in each province's GeoJSON features.
export interface DistrictFeatureProps {
  DISTRICT: string; // Nepali name
  TARGET: string;   // English display name (uppercase-ish, used as filename base)
  Province: number;
  METRO: string;
  SMETRO: string;
  MUN: string;
  RMUN: string;
  POPN: string; // Devanagari-digit population
  WARDS: string;
  districtid: number;
}

// Real municipality/local-level properties embedded in each district file.
export interface MunicipalityFeatureProps {
  FIRST_DIST: string;
  FIRST_GaPa: string; // English name
  FIRST_Type: string; // Gaunpalika | Nagarpalika | Mahanagarpalika | Upamahanagarpalika
  GNP: string; // Nepali name
  District: string;
  gnid: number;
}

export function localLevelTypeLabel(type: string): string {
  const map: Record<string, string> = {
    Gaunpalika: "Rural Municipality",
    Nagarpalika: "Municipality",
    Mahanagarpalika: "Metropolitan City",
    Upamahanagarpalika: "Sub-Metropolitan City",
  };
  return map[type] || type;
}

// Deterministic pseudo-random weight for anything not covered by real
// numbers (e.g. distributing our platform's "citizens in system" mock
// count proportionally across real municipalities within a district).
export function seededWeight(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (Math.imul(h, 31) + key.charCodeAt(i)) | 0;
  const x = Math.sin(h) * 10000;
  return 0.5 + (x - Math.floor(x)); // range ~0.5–1.5
}
