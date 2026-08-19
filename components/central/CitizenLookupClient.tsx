"use client";

import { useMemo, useState } from "react";
import {
  CITIZENS, HOUSEHOLDS, EMPLOYMENT, EDUCATION, DISABILITY, ID_CARDS, GRIEVANCES,
  WARDS, MUNICIPALITIES, DISTRICTS, PROVINCES,
} from "@/lib/central/mockData";
import { ageOf } from "@/lib/central/aggregations";
import { Panel, Pill, Callout, IconInfo } from "./Primitives";
import FamilyTree from "./FamilyTree";

function locationOf(wardId: string) {
  const ward = WARDS.find((w) => w.id === wardId);
  const muni = MUNICIPALITIES.find((m) => m.id === ward?.municipality_id);
  const dist = DISTRICTS.find((d) => d.id === muni?.district_id);
  const prov = PROVINCES.find((p) => p.id === muni?.province_id);
  return { ward, muni, dist, prov };
}

const ViewOnlyTag = () => (
  <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-muted2 bg-[#F2F4F7] px-2 py-0.5 rounded-md">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-2.5 h-2.5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
    View only
  </span>
);

function DCard({ title, iconBg, iconFg, icon, children }: { title: string; iconBg: string; iconFg: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-line rounded-lg overflow-hidden shadow-card">
      <div className="px-4 py-3.5 border-b border-linesoft flex items-center gap-2.5 font-bold text-[13px]">
        <span className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center shrink-0" style={{ background: iconBg, color: iconFg }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5">{icon}</svg>
        </span>
        {title}
        <ViewOnlyTag />
      </div>
      <div className="px-4 py-3.5">{children}</div>
    </div>
  );
}

function KV({ k, v, mono = false }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="kv-row">
      <span className="text-muted2 font-semibold">{k}</span>
      <span className={`text-ink font-bold text-right ${mono ? "font-mono tracking-wide text-muted" : ""}`}>{v}</span>
    </div>
  );
}

export default function CitizenLookupClient() {
  const [query, setQuery] = useState("Ram Bahadur Thapa");
  const [selectedId, setSelectedId] = useState("cit-001");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CITIZENS.filter((c) =>
      c.name_en.toLowerCase().includes(q) ||
      c.nid_masked.toLowerCase().includes(q) ||
      c.citizenship_number.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  const citizen = CITIZENS.find((c) => c.id === selectedId) ?? CITIZENS[0];
  const { ward, muni, dist, prov } = locationOf(citizen.ward_id);
  const household = HOUSEHOLDS.find((h) => h.id === citizen.household_id);
  const employment = EMPLOYMENT.find((e) => e.citizen_id === citizen.id);
  const education = EDUCATION.find((e) => e.citizen_id === citizen.id);
  const disability = DISABILITY.find((d) => d.citizen_id === citizen.id);
  const cards = ID_CARDS.filter((c) => c.citizen_id === citizen.id);
  const citizenGrievances = GRIEVANCES.filter((g) => g.citizen_id === citizen.id);

  return (
    <>
      {/* Search */}
      <Panel className="p-[22px]">
        <div className="grid gap-2.5" style={{ gridTemplateColumns: "1fr 200px 200px auto" }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, NID (last 4 digits), or citizenship number…"
            className="border border-line rounded-[9px] px-3.5 py-2.5 text-[13.5px]"
          />
          <select className="border border-line rounded-[9px] px-3.5 py-2.5 text-[13.5px]">
            <option>All Provinces</option>
            {PROVINCES.map((p) => <option key={p.id}>{p.name_en}</option>)}
          </select>
          <select className="border border-line rounded-[9px] px-3.5 py-2.5 text-[13.5px]">
            <option>All Statuses</option>
            <option>Active</option>
            <option>Archived</option>
          </select>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold bg-navy-800 text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
            Search
          </button>
        </div>
      </Panel>

      <div className="h-3.5" />
      <Callout tone="blue" icon={IconInfo}>
        Lookup results show <b>masked identifiers</b> by default (NID last 4 digits only). Every search is written to the Audit Log with your admin ID and timestamp.
      </Callout>

      {/* Results */}
      <div className="h-5" />
      <Panel>
        <div className="px-[22px] py-[18px] border-b border-linesoft flex items-center justify-between gap-3.5 flex-wrap">
          <div className="text-[17px] font-bold text-ink flex items-center gap-2">
            <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
            {results.length} result{results.length !== 1 ? "s" : ""} found
          </div>
        </div>
        <div>
          {results.length === 0 && (
            <div className="px-5 py-8 text-center text-muted2 text-[13px]">No matches — try a different name, NID, or citizenship number.</div>
          )}
          {results.map((c) => {
            const loc = locationOf(c.ward_id);
            return (
              <div key={c.id} onClick={() => setSelectedId(c.id)}
                className={`flex items-center gap-3.5 px-5 py-4 border-b border-linesoft last:border-none cursor-pointer hover:bg-[#FAFBFD] ${selectedId === c.id ? "bg-action-dim/30" : ""}`}>
                <div className="w-10 h-10 rounded-[10px] flex items-center justify-center font-extrabold text-[13px] text-navy-800 shrink-0"
                  style={{ background: "linear-gradient(135deg,#E9EEF6,#DCE4F0)" }}>
                  {c.name_en.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[13.5px]">
                    {c.name_en} <span className="font-np text-muted text-xs ml-1.5">{c.name_np}</span>
                  </div>
                  <div className="text-[11.5px] text-muted2 mt-0.5 flex gap-2.5 flex-wrap">
                    <span>NID: <span className="font-mono">{c.nid_masked}</span></span>
                    <span>Ward {loc.ward?.ward_no}, {loc.muni?.name_en}, {loc.dist?.name_en}</span>
                    <span>Citizen ID: {c.id}</span>
                  </div>
                </div>
                <Pill tone={c.is_active ? "green" : "gray"}>{c.is_active ? "Active" : "Archived"}</Pill>
                {c.nid_verified && <Pill tone="blue">NID Verified</Pill>}
                <button className="px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold bg-navy-800 text-white">View Full Record →</button>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Detail */}
      <div className="h-[30px]" />
      <div className="flex items-center justify-between gap-3.5 flex-wrap mb-3.5">
        <div>
          <div className="text-[17px] font-bold text-ink flex items-center gap-2">
            <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
            Citizen Record — {citizen.name_en}
          </div>
          <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">All fields view-only. No edit, delete, or export controls are available to Central Admin.</div>
        </div>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>

        <DCard title="Identity" iconBg="#EAF0FB" iconFg="#0B3067" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />}>
          <KV k="Full name (EN)" v={citizen.name_en} />
          <KV k="Full name (NP)" v={<span className="font-np">{citizen.name_np}</span>} />
          <KV k="NID" v={citizen.nid_masked} mono />
          <KV k="Citizenship No." v={citizen.citizenship_number} mono />
          <KV k={"Date of birth"} v={`${citizen.dob} (Age ${ageOf(citizen.dob)})`} />
          <KV k="Sex" v={citizen.sex.charAt(0) + citizen.sex.slice(1).toLowerCase()} />
          <KV k="NID Verified" v={<Pill tone={citizen.nid_verified ? "green" : "amber"}>{citizen.nid_verified ? "Yes" : "Pending"}</Pill>} />
        </DCard>

        <DCard title="Location" iconBg="#E6F7F5" iconFg="#0D9488" icon={<><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></>}>
          <KV k="Province" v={prov?.name_en} />
          <KV k="District" v={dist?.name_en} />
          <KV k="Local Body" v={muni?.name_en} />
          <KV k="Ward" v={`Ward ${ward?.ward_no}`} />
          <KV k="Tole / Address" v={citizen.tole} />
          <KV k="GPS coordinates" v={`${citizen.latitude.toFixed(2)}●●, ${citizen.longitude.toFixed(2)}●●`} mono />
        </DCard>

        <DCard title="Household" iconBg="#FDF0E4" iconFg="#DD6B20" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l9-9 9 9M5 10v10h14V10" />}>
          {household ? (<>
            <KV k="Household ID" v={household.id} />
            <KV k="House type" v={household.house_type} />
            <KV k="Construction" v={household.construction_type} />
            <KV k="Rooms" v={household.room_count} />
            <KV k="Electricity" v={household.electricity} />
            <KV k="Water source" v={household.water_source} />
            <KV k="Income band" v={household.monthly_income_band.replace(/_/g, " ")} />
            <KV k="Poverty class" v={<Pill tone={household.poverty_class === "BELOW" ? "red" : household.poverty_class === "NEAR" ? "amber" : "green"}>{household.poverty_class}</Pill>} />
          </>) : <div className="text-muted2 text-[12.5px]">No household record linked.</div>}
        </DCard>

        <DCard title="Employment" iconBg="#E5F0FB" iconFg="#3182CE" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7h-3V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v2H8a2 2 0 00-2 2v9a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2z" />}>
          {employment ? (<>
            <KV k="Category" v={<Pill tone="teal">{employment.category.replace(/_/g, " ")}</Pill>} />
            <KV k="Income band" v={employment.income_band.replace(/_/g, " ")} />
          </>) : <div className="text-muted2 text-[12.5px]">No employment record.</div>}
        </DCard>

        <DCard title="Education" iconBg="#F1EBFD" iconFg="#805AD5" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.42A9 9 0 0121 12v3" />}>
          {education ? (<>
            <KV k="Level" v={education.level.replace(/_/g, " ")} />
            <KV k="Institution" v={education.institution_name} />
            <KV k="Type" v={education.institution_type} />
            <KV k="Dropout status" v={<Pill tone={education.is_dropout ? "red" : "green"}>{education.is_dropout ? "Yes" : "No"}</Pill>} />
            <KV k="Scholarship" v={education.has_scholarship ? "Yes" : "None"} />
          </>) : <div className="text-muted2 text-[12.5px]">No education record.</div>}
        </DCard>

        <div style={{ gridColumn: "span 2" }}>
        <DCard title="Family Tree" iconBg="#E7F8EF" iconFg="#17B26A" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />}>
          <FamilyTree citizenId={citizen.id} onSelect={setSelectedId} />
        </DCard>
        </div>

        <DCard title="Disability" iconBg="#FDEDEC" iconFg="#E53E3E" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8a3 3 0 100-6 3 3 0 000 6zm0 0v6m0 0l-4 8m4-8l4 8m-4-8l-5-2" />}>
          {disability ? (<>
            <KV k="Type" v={disability.disability_type.replace(/_/g, " ")} />
            <KV k="Severity (body)" v={`${disability.severity_body} / 4`} />
            <KV k="Severity (activity)" v={`${disability.severity_activity} / 4`} />
            <KV k="Certificate No." v={disability.certificate_no} mono />
            <KV k="Device provided" v={disability.device_provided ? "Yes" : "No"} />
          </>) : <KV k="Status" v={<Pill tone="gray">Not registered</Pill>} />}
        </DCard>

        <DCard title="Digital Access" iconBg="#E5F5FF" iconFg="#0077CC" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />}>
          <KV k="Digital literacy" v={citizen.digital_literacy} />
          <KV k="Has smartphone" v={<Pill tone={citizen.has_smartphone ? "green" : "gray"}>{citizen.has_smartphone ? "Yes" : "No"}</Pill>} />
        </DCard>

        <DCard title="Consent" iconBg="#E7F8EF" iconFg="#17B26A" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z" />}>
          <KV k="Recorded at" v={citizen.consent_recorded_at.slice(0, 16).replace("T", " ")} />
          <KV k="Channel" v={citizen.consent_channel.replace(/_/g, " ")} />
          <KV k="Withdrawn" v={<Pill tone="green">No</Pill>} />
        </DCard>

        <DCard title="ID Cards" iconBg="#E5F0FB" iconFg="#3182CE" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2z" />}>
          {cards.length > 0 ? cards.map((c) => (
            <div key={c.id}>
              <KV k={c.card_type.replace(/_/g, " ")} v={<Pill tone={c.status === "COLLECTED" ? "green" : "amber"}>{c.status.replace(/_/g, " ")}</Pill>} />
              <KV k="Issued" v={c.issued_at} />
              <KV k="Expires" v={c.expires_at} />
            </div>
          )) : <div className="text-muted2 text-[12.5px]">No ID cards issued.</div>}
        </DCard>

        <DCard title="Grievances" iconBg="#FDEDEC" iconFg="#F04438" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />}>
          <KV k="Filed" v={citizenGrievances.length} />
          {citizenGrievances.length === 0 && <div className="text-muted2 text-[12.5px] mt-1">No grievances on record</div>}
          {citizenGrievances.map((g) => <KV key={g.id} k={g.tracking_code} v={<Pill tone="amber">{g.status.replace(/_/g, " ")}</Pill>} />)}
        </DCard>

        <DCard title="Edit History" iconBg="#F2F4F7" iconFg="#667085" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}>
          <KV k="Registered" v={citizen.created_at.slice(0, 10)} />
          <KV k="Sync status" v={<Pill tone={citizen.sync_status === "synced" ? "green" : citizen.sync_status === "pending" ? "amber" : "red"}>{citizen.sync_status}</Pill>} />
          <KV k="Approved by" v="Local Body Admin" />
        </DCard>

      </div>

      <div className="text-[11.5px] text-muted2 text-center py-5">
        This view is logged in the Audit Log · Central Admin: Ganga Devi Sharma · No edit or delete actions available on this page
      </div>
    </>
  );
}
