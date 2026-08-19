// Foreign employment destination breakdown, and a small mock feed of
// migration_event records (Phase 2 table in the real schema — deferred
// because it "requires mature citizen base + cross-municipality
// coordination", per the system design doc). Shown here as illustrative
// Phase 2 preview data, clearly labelled.

export interface CountryShare { country: string; pct: number }

// Real-world-plausible Nepali labour migration destination shares
// (Gulf-dominant), used to distribute whatever "foreign employment" count
// a given scope has.
const COUNTRY_SHARES: CountryShare[] = [
  { country: "UAE", pct: 0.28 },
  { country: "Qatar", pct: 0.24 },
  { country: "Saudi Arabia", pct: 0.20 },
  { country: "Malaysia", pct: 0.15 },
  { country: "South Korea", pct: 0.06 },
  { country: "Other", pct: 0.07 },
];

export function getForeignEmploymentByCountry(foreignCount: number) {
  return COUNTRY_SHARES.map((c) => ({ label: c.country, value: Math.round(foreignCount * c.pct) })).filter((r) => r.value > 0);
}

export type MigrationType = "INTERNAL" | "FOREIGN";
export interface MigrationEvent {
  id: string;
  citizenName: string;
  migrationType: MigrationType;
  from: string;
  to: string;
  reason: "EMPLOYMENT" | "EDUCATION" | "MARRIAGE" | "DISASTER" | "FAMILY" | "OTHER";
  date: string;
  isPermanent: boolean;
}

// Illustrative Phase 2 preview — a handful of representative mock events,
// not a full log (the real migration_event table doesn't exist in Phase 1).
export const MIGRATION_EVENTS_PREVIEW: MigrationEvent[] = [
  { id: "mig-001", citizenName: "Bikash Gurung", migrationType: "FOREIGN", from: "Ward 4, Kummayak", to: "Doha, Qatar", reason: "EMPLOYMENT", date: "2026-07-02", isPermanent: false },
  { id: "mig-002", citizenName: "Sarita Tamang", migrationType: "INTERNAL", from: "Ward 7, Kummayak", to: "Kathmandu Metropolitan", reason: "EDUCATION", date: "2026-06-18", isPermanent: false },
  { id: "mig-003", citizenName: "Dipak Rai", migrationType: "FOREIGN", from: "Ward 2, Kummayak", to: "Kuala Lumpur, Malaysia", reason: "EMPLOYMENT", date: "2026-05-30", isPermanent: false },
  { id: "mig-004", citizenName: "Mina Limbu", migrationType: "INTERNAL", from: "Ward 9, Kummayak", to: "Damak Municipality", reason: "MARRIAGE", date: "2026-08-05", isPermanent: true },
];
