// Mock "Disaster & Infrastructure Alerts" feed for the National Map.
//
// IMPORTANT — scope note: this is deliberately sourced as if from official
// emergency-management channels (DHM weather bulletins, Nepal Police
// district reports), NOT from live social-media scraping. Pinning
// unverified social posts to identifiable locations on a citizen-registry
// map is a misuse risk (it's a short step from "disaster alerts" to
// tracking gatherings or protests). Content below is paraphrased from
// real, public August 2026 Nepal monsoon reporting, kept high-level.

export type AlertSeverity = "critical" | "warning" | "advisory";

export interface MapAlert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  provinceId: string;
  districtName: string;
  lat: number;
  lng: number;
  source: string;
  sourceUrl: string;
  reportedAt: string;
  verified: boolean;
}

export const MAP_ALERTS: MapAlert[] = [
  {
    id: "alert-001",
    title: "Landslide damages homes in Bajura",
    description: "A landslide struck Triveni Municipality, burying two homes. One resident is reported missing and two others were injured; rescue teams are on site.",
    severity: "critical",
    provinceId: "prov-6", // Karnali
    districtName: "Bajura",
    lat: 29.53, lng: 81.55,
    source: "The Kathmandu Post",
    sourceUrl: "https://kathmandupost.com/national/2026/08/14/heavy-rains-trigger-floods-and-landslides-in-three-districts",
    reportedAt: "2026-08-14 09:42",
    verified: true,
  },
  {
    id: "alert-002",
    title: "Flood & landslide risk warning — 4 provinces",
    description: "The Department of Hydrology and Meteorology has warned of intensifying rainfall across Koshi, Bagmati, Lumbini and Gandaki, with elevated flash-flood and landslide risk expected to spread toward Karnali and Sudurpashchim.",
    severity: "warning",
    provinceId: "prov-3", // Bagmati (central bulletin)
    districtName: "Multiple districts",
    lat: 27.7, lng: 85.3,
    source: "Nepal News",
    sourceUrl: "https://english.nepalnews.com/s/weather/heavy-downpours-trigger-flood-and-landslide-warnings-across-nation/",
    reportedAt: "2026-08-13 18:10",
    verified: true,
  },
  {
    id: "alert-003",
    title: "Road blockage — Karnali Highway section",
    description: "A stretch of the Karnali Highway near Jajarkot remains partially blocked following slope debris from continued monsoon rain; heavy equipment is clearing the route.",
    severity: "advisory",
    provinceId: "prov-6",
    districtName: "Jajarkot",
    lat: 28.7, lng: 82.2,
    source: "District Disaster Management Committee (mock)",
    sourceUrl: "",
    reportedAt: "2026-08-14 11:20",
    verified: false,
  },
];

export const SEVERITY_STYLE: Record<AlertSeverity, { dot: string; pill: string; label: string }> = {
  critical: { dot: "#F04438", pill: "bg-danger-dim text-danger", label: "Critical" },
  warning: { dot: "#F79009", pill: "bg-warning-dim text-warning", label: "Warning" },
  advisory: { dot: "#0099FF", pill: "bg-accent-dim text-[#0077CC]", label: "Advisory" },
};
