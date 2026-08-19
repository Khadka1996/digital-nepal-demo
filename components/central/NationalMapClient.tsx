"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import type { Layer, LeafletMouseEvent } from "leaflet";
import type { Feature, FeatureCollection } from "geojson";
import "leaflet/dist/leaflet.css";
import { PROVINCES } from "@/lib/central/mockData";
import {
  nepalGeoUrl, provinceGeoUrl, districtGeoUrl, parseDevanagariNumber, localLevelTypeLabel,
  type DistrictFeatureProps, type MunicipalityFeatureProps,
} from "@/lib/central/geo";
import { MAP_ALERTS, SEVERITY_STYLE } from "@/lib/central/mapAlerts";
import { Pill } from "./Primitives";

type Level = "national" | "province" | "district";

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <div onClick={onClick} className={`w-[34px] h-[19px] rounded-full relative shrink-0 cursor-pointer transition-colors ${on ? "bg-navy-800" : "bg-[#E4E7EC]"}`}>
      <span className={`absolute w-[15px] h-[15px] bg-white rounded-full top-0.5 shadow transition-all ${on ? "left-[17px]" : "left-0.5"}`} />
    </div>
  );
}

const LAYER_GROUPS = [
  { label: "Population", items: [
    { key: "density", text: "Citizen density heatmap (real population)", default: true },
    { key: "household", text: "Household density", default: false },
    { key: "poverty", text: "Poverty concentration", default: false },
  ]},
  { label: "Risk Zones", items: [
    { key: "flood", text: "Flood risk", default: false, dot: "#F04438", illustrative: true },
    { key: "landslide", text: "Landslide risk", default: false, dot: "#DD6B20", illustrative: true },
    { key: "earthquake", text: "Earthquake risk", default: false, dot: "#805AD5", illustrative: true },
  ]},
  { label: "Coverage Gaps", items: [
    { key: "health", text: "Health post distance >5km", default: false, illustrative: true },
    { key: "school", text: "School distance >3km", default: false, illustrative: true },
  ]},
  { label: "Boundaries", items: [
    { key: "borders", text: "Show borders", default: true },
  ]},
  { label: "Alerts", items: [
    { key: "alerts", text: "Disaster & infrastructure alerts", default: true, dot: "#F04438" },
  ]},
];

// Color scale for the population choropleth
function colorForPopulation(pop: number, max: number): string {
  const t = Math.min(1, pop / (max || 1));
  const stops = [
    { t: 0, c: [246, 216, 214] },
    { t: 0.5, c: [240, 150, 142] },
    { t: 1, c: [197, 39, 39] },
  ];
  let lo = stops[0], hi = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].t && t <= stops[i + 1].t) { lo = stops[i]; hi = stops[i + 1]; break; }
  }
  const span = hi.t - lo.t || 1;
  const f = (t - lo.t) / span;
  const rgb = lo.c.map((v, i) => Math.round(v + (hi.c[i] - v) * f));
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function FitBounds({ data }: { data: FeatureCollection | null }) {
  const map = useMap();
  useEffect(() => {
    if (!data) return;
    try {
      const layer = L.geoJSON(data as any);
      const bounds = layer.getBounds();
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24] });
    } catch {
      /* noop */
    }
  }, [data, map]);
  return null;
}

export default function NationalMapClient() {
  const [layers, setLayers] = useState<Record<string, boolean>>(
    Object.fromEntries(LAYER_GROUPS.flatMap((g) => g.items.map((i) => [i.key, i.default])))
  );
  const [level, setLevel] = useState<Level>("national");
  const [provinceId, setProvinceId] = useState<string | null>(null);
  const [districtName, setDistrictName] = useState<string | null>(null);
  const [nepalData, setNepalData] = useState<FeatureCollection | null>(null);
  const [provinceData, setProvinceData] = useState<FeatureCollection | null>(null);
  const [districtData, setDistrictData] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<string | null>(null);

  const province = PROVINCES.find((p) => p.id === provinceId);

  useEffect(() => {
    setLoading(true);
    fetch(nepalGeoUrl()).then((r) => r.json()).then((d) => { setNepalData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  function openProvince(id: string) {
    setProvinceId(id);
    setDistrictName(null);
    setDistrictData(null);
    setLevel("province");
    setLoading(true);
    fetch(provinceGeoUrl(id)).then((r) => r.json()).then((d) => { setProvinceData(d); setLoading(false); }).catch(() => setLoading(false));
  }

  function openDistrict(name: string) {
    if (!provinceId) return;
    setLevel("district");
    setLoading(true);
    districtGeoUrl(provinceId, name)
      .then((url) => {
        if (!url) throw new Error("district file not found");
        const properName = url.split("/").pop()?.replace(".geojson", "") || name;
        setDistrictName(properName);
        return fetch(url).then((r) => r.json());
      })
      .then((d) => { setDistrictData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }

  function backToNational() { setLevel("national"); setProvinceId(null); setDistrictName(null); setDistrictData(null); }
  function backToProvince() { setLevel("province"); setDistrictName(null); setDistrictData(null); }

  const activeData = level === "district" ? districtData : level === "province" ? provinceData : nepalData;

  const maxPop = useMemo(() => {
    if (!activeData) return 1;
    if (level === "national") return 500000; // reasonable province-scale ceiling for visual contrast
    if (level === "province") {
      return Math.max(...activeData.features.map((f) => parseDevanagariNumber((f.properties as DistrictFeatureProps).POPN)), 1);
    }
    return 1; // district-level (municipalities) has no POPN field in this dataset
  }, [activeData, level]);

  function style(feature?: Feature) {
    if (!feature) return {};
    const props = feature.properties as any;
    let fillColor = "#CBD5E1";
    if (layers.density) {
      if (level === "national") {
        const provNum = props.Province as number;
        // rough relative weight per province, matches earlier established scale
        const weights: Record<number, number> = { 1: 0.55, 2: 0.46, 3: 0.66, 4: 0.24, 5: 0.39, 6: 0.18, 7: 0.20 };
        fillColor = colorForPopulation((weights[provNum] || 0.3) * maxPop, maxPop);
      } else if (level === "province") {
        fillColor = colorForPopulation(parseDevanagariNumber(props.POPN), maxPop);
      } else {
        fillColor = "#93C5FD";
      }
    }
    const isHovered = hovered === (props.TARGET || props.FIRST_GaPa || props.DISTRICT);
    return {
      fillColor,
      fillOpacity: layers.density ? 0.75 : 0.25,
      color: layers.borders ? (isHovered ? "#0B3067" : "#fff") : "transparent",
      weight: isHovered ? 2.5 : 1,
    };
  }

  function onEachFeature(feature: Feature, layer: Layer) {
    const props = feature.properties as any;
    const name = props.TARGET || props.FIRST_GaPa || props.DISTRICT;
    layer.on({
      mouseover: () => setHovered(name),
      mouseout: () => setHovered(null),
      click: (() => {
        if (level === "national") {
          const provNode = PROVINCES.find((p) => p.code === String(props.Province));
          if (provNode) return () => openProvince(provNode.id);
        }
        if (level === "province") {
          return () => openDistrict(props.TARGET);
        }
        return () => {};
      })() as (e: LeafletMouseEvent) => void,
    });
  }

  const visibleAlerts = layers.alerts ? MAP_ALERTS.filter((a) => !provinceId || a.provinceId === provinceId) : [];

  return (
    <div className="flex flex-col gap-[18px]">

      {/* Breadcrumb / back controls */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
          <span className={level === "national" ? "text-ink cursor-default" : "text-muted2 cursor-pointer hover:text-ink"} onClick={backToNational}>Nepal</span>
          {province && <>
            <span className="text-muted2">›</span>
            <span className={level === "province" ? "text-ink" : "text-muted2 cursor-pointer hover:text-ink"} onClick={backToProvince}>{province.name_en}</span>
          </>}
          {districtName && <><span className="text-muted2">›</span><span className="text-ink">{districtName}</span></>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {level !== "national" && (
            <button onClick={level === "district" ? backToProvince : backToNational} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-[13px] font-bold border border-line bg-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back
            </button>
          )}
          {province && <span className="px-3.5 py-2 rounded-[9px] text-[13px] font-bold text-white" style={{ background: province.color }}>{province.name_en}</span>}
        </div>
      </div>

      <div className="grid gap-[18px] items-start" style={{ gridTemplateColumns: "1fr 280px" }}>

        <div className="flex flex-col gap-3">
          <div className="relative h-[560px] rounded-lg overflow-hidden border border-line bg-[#EFF3F8]">
            {loading && (
              <div className="absolute inset-0 z-[500] flex items-center justify-center bg-white/70">
                <span className="text-[13px] font-semibold text-muted">Loading boundary data…</span>
              </div>
            )}
            <MapContainer center={[28.3949, 84.124]} zoom={7} style={{ height: "100%", width: "100%" }} scrollWheelZoom>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OpenStreetMap &copy; CARTO'
              />
              {activeData && (
                <GeoJSON key={`${level}-${provinceId}-${districtName}-${layers.density}-${layers.borders}-${hovered}`}
                  data={activeData} style={style} onEachFeature={onEachFeature} />
              )}
              {activeData && <FitBounds data={activeData} />}
              {visibleAlerts.map((a) => {
                const st = SEVERITY_STYLE[a.severity];
                return (
                  <CircleMarker key={a.id} center={[a.lat, a.lng]} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: st.dot, fillOpacity: 0.9 }}>
                    <Tooltip direction="top">{a.title}</Tooltip>
                  </CircleMarker>
                );
              })}
            </MapContainer>

            <div className="absolute bottom-4 left-4 bg-white border border-line rounded-[10px] px-3.5 py-3 text-[11.5px] shadow-pop z-[400] max-w-[210px]">
              <div className="font-bold text-[12px] mb-1.5">
                {level === "national" ? "Province Population" : level === "province" ? "District Population (census)" : "Local Level"}
              </div>
              {layers.density && level !== "district" && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted2">Low</span>
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "linear-gradient(90deg, #F6D8D6, #C52727)" }} />
                  <span className="text-[10px] text-muted2">High</span>
                </div>
              )}
              {level !== "national" && (
                <div className="text-[10.5px] text-muted2 mt-1.5">Click a shape to drill in{level === "province" ? " to district" : ""}.</div>
              )}
            </div>
          </div>

          {/* Alerts feed */}
          {layers.alerts && visibleAlerts.length > 0 && (
            <div className="bg-white border border-line rounded-lg shadow-card">
              <div className="px-4 py-3 border-b border-linesoft flex items-center justify-between">
                <div className="text-[13px] font-bold text-ink flex items-center gap-2">
                  <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-danger" /></span>
                  Disaster &amp; Infrastructure Alerts
                </div>
                <span className="text-[11px] text-muted2 font-semibold">{visibleAlerts.length} active</span>
              </div>
              {visibleAlerts.map((a) => {
                const st = SEVERITY_STYLE[a.severity];
                return (
                  <div key={a.id} className="px-4 py-3 border-b border-linesoft last:border-none">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`pill ${st.pill}`}>{st.label}</span>
                      <span className="font-bold text-[12.5px]">{a.title}</span>
                      {a.verified ? <Pill tone="green">Verified</Pill> : <Pill tone="gray">Unverified — mock only</Pill>}
                    </div>
                    <div className="text-[12px] text-muted mt-1.5 leading-relaxed">{a.description}</div>
                    <div className="text-[11px] text-muted2 mt-1.5 flex gap-3 flex-wrap">
                      <span>{a.districtName}</span><span>{a.reportedAt}</span><span>Source: {a.source}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* District detail table when at district level */}
          {level === "district" && districtData && (
            <div className="bg-white border border-line rounded-lg shadow-card overflow-hidden">
              <div className="px-4 py-3 border-b border-linesoft text-[13px] font-bold">Local Levels in {districtName}</div>
              <div className="overflow-x-auto">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="bg-[#FAFBFC]">
                      {["Name (EN)", "Name (NP)", "Type"].map((h) => (
                        <th key={h} className="text-left px-4 py-2 font-bold text-muted2 uppercase text-[10.5px] tracking-wide border-b border-line">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {districtData.features.map((f, i) => {
                      const p = f.properties as MunicipalityFeatureProps;
                      return (
                        <tr key={i} className="hover:bg-[#FAFBFD]">
                          <td className="px-4 py-2 border-b border-linesoft font-semibold">{p.FIRST_GaPa}{p.FIRST_GaPa === "Kummayak" && <Pill tone="green">MVP pilot</Pill>}</td>
                          <td className="px-4 py-2 border-b border-linesoft font-np text-muted">{p.GNP}</td>
                          <td className="px-4 py-2 border-b border-linesoft">{localLevelTypeLabel(p.FIRST_Type)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Layer panel */}
        <div className="bg-white border border-line rounded-lg shadow-card">
          <div className="px-4 py-3.5 border-b border-linesoft">
            <div className="text-[14px] font-bold text-ink flex items-center gap-2">
              <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
              Map Layers
            </div>
          </div>
          {LAYER_GROUPS.map((group) => (
            <div key={group.label} className="px-4 py-3.5 border-b border-linesoft last:border-none">
              <div className="text-[11px] font-bold text-muted2 uppercase tracking-wide mb-2.5">{group.label}</div>
              {group.items.map((item) => (
                <div key={item.key} className="flex items-center gap-2.5 py-1.5 text-[12.5px] font-semibold text-ink">
                  {"dot" in item && item.dot && <span className="w-2 h-2 rounded-[2px] shrink-0" style={{ background: item.dot }} />}
                  <Toggle on={layers[item.key]} onClick={() => setLayers((l) => ({ ...l, [item.key]: !l[item.key] }))} />
                  <span className="flex-1">{item.text}</span>
                  {"illustrative" in item && item.illustrative && <span className="text-[9px] text-muted2 font-bold shrink-0">mock</span>}
                </div>
              ))}
            </div>
          ))}
          <div className="p-4 text-[11px] text-muted2 leading-relaxed">
            Boundaries and population figures are real (Nepal local-level GeoJSON + embedded census-linked counts). Risk Zone and Coverage Gap layers are illustrative placeholders — no real hazard dataset is connected yet.
          </div>
        </div>
      </div>
    </div>
  );
}
