"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getBundleForNode, getPath, isNodeLive, type AnalyticsBundle } from "@/lib/central/regionTree";
import { getWardComparison } from "@/lib/central/aggregations";
import { WARDS } from "@/lib/central/mockData";
import { getRegistrationTrend, getEducationTrend } from "@/lib/central/trends";
import { KUMMAYAK_INSTITUTIONS, synthesizeInstitutions, type InstitutionSummary } from "@/lib/central/institutions";
import { getForeignEmploymentByCountry, MIGRATION_EVENTS_PREVIEW } from "@/lib/central/migration";
import { KpiRow } from "./Charts";
import { Panel, Callout, Pill, IconInfo, IconWarn } from "./Primitives";
import { RBarChart, RPieChart, RLineChart, RAreaChart, PALETTE } from "./RCharts";

const TABS = [
  "Demographics", "Employment", "Household & Poverty", "Education", "Health",
  "Disability", "Digital Access", "Consent & Compliance", "ID Cards & Grievances",
] as const;
type Tab = (typeof TABS)[number];

export default function AnalyticsClient() {
  return (
    <Suspense fallback={<div className="text-muted2 text-sm py-10 text-center">Loading analytics…</div>}>
      <AnalyticsInner />
    </Suspense>
  );
}

function AnalyticsInner() {
  const searchParams = useSearchParams();
  const nodeId = searchParams.get("node") || undefined;
  const [tab, setTab] = useState<Tab>("Demographics");

  const path = getPath(nodeId);
  const bundle = getBundleForNode(nodeId);
  const live = isNodeLive(nodeId);
  const isNational = !nodeId;
  const wardComparison = getWardComparison();
  const showWardTable = nodeId === "muni-kummayak" || (nodeId && WARDS.some((w) => w.id === nodeId));
  const provinceName = path.find((p) => p.level === "province")?.name;

  const institutions: InstitutionSummary = nodeId === "muni-kummayak" || (nodeId && WARDS.some((w) => w.id === nodeId))
    ? KUMMAYAK_INSTITUTIONS
    : synthesizeInstitutions(nodeId || "national", bundle.summary.citizens, provinceName);

  function handleDownload() {
    const rows: string[] = [];
    rows.push(`Digital Nepal Citizen Ecosystem — Analytics Export`);
    rows.push(`Scope,${path.length ? path.map((p) => p.name).join(" > ") : "National"}`);
    rows.push(`Generated,${new Date().toISOString()}`);
    rows.push("");
    rows.push("Metric,Value");
    rows.push(`Total Citizens,${bundle.summary.citizens}`);
    rows.push(`Total Households,${bundle.summary.households}`);
    rows.push(`NID Verified %,${bundle.summary.nidVerifiedPct}`);
    rows.push(`ID Cards Issued,${bundle.summary.idCardsIssued}`);
    rows.push(`Active Grievances,${bundle.summary.activeGrievances}`);
    rows.push("");
    const section = (title: string, data: { label: string; value: number }[]) => {
      rows.push(title);
      rows.push("Label,Value");
      data.forEach((d) => rows.push(`${d.label},${d.value}`));
      rows.push("");
    };
    section("Age Distribution", bundle.age);
    section("Sex Distribution", bundle.sex);
    section("Ethnicity (major groups)", bundle.ethnicityMajor);
    section("Janajati Subgroups", bundle.janajatiSubgroups);
    section("Employment Category", bundle.employment);
    section("Poverty Distribution", bundle.poverty);
    section("Education Level", bundle.educationLevels);
    section("Dropout Reasons", bundle.dropoutReasons);
    section("Disability Type", bundle.disabilityTypes);
    section("ID Card Types", bundle.idCardTypes);

    const csv = rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const scopeSlug = (path.length ? path[path.length - 1].name : "national").replace(/\s+/g, "-").toLowerCase();
    a.href = url;
    a.download = `digital-nepal-analytics-${scopeSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-[18px]">

      {/* Breadcrumb + download */}
      <div className="flex items-center gap-2 flex-wrap bg-white border border-line rounded-md px-3.5 py-2.5">
        <span className="flex items-center gap-1.5 text-[12.5px] font-semibold px-2.5 py-1.5 rounded-[7px] bg-navy-800 text-white">🇳🇵 National</span>
        {path.map((p) => (
          <span key={p.id} className="flex items-center gap-2">
            <span className="text-muted2 text-xs">›</span>
            <span className="text-[12.5px] font-semibold px-2.5 py-1.5 rounded-[7px] bg-[#F5F7FA] text-muted">{p.name}</span>
          </span>
        ))}
        <button onClick={handleDownload} className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12.5px] font-bold bg-navy-800 text-white hover:bg-navy-900">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[14px] h-[14px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M4 4h16v4H4V4zm0 8h16v8H4v-8z" /></svg>
          Download Report (CSV)
        </button>
      </div>

      {isNational ? (
        <Callout tone="blue" icon={IconInfo}>
          <b>Viewing: National (all 7 provinces combined)</b><br />
          {bundle.summary.citizens.toLocaleString()} citizens · {bundle.summary.households.toLocaleString()} households — Koshi Province figures blend live Kummayak pilot data with projected Phase 2 estimates for the rest of the province; all other provinces are fully projected.
        </Callout>
      ) : live ? (
        <Callout tone="blue" icon={IconInfo}>
          <b>Viewing: {path.map((p) => p.name).join(", ")}</b> — <span className="font-bold text-success">Live Phase 1 MVP data</span><br />
          {bundle.summary.citizens.toLocaleString()} citizens · {bundle.summary.households.toLocaleString()} households — showing complete, full-detail metrics captured by Ward Admins.
        </Callout>
      ) : (
        <Callout tone="amber" icon={IconWarn}>
          <b>Viewing: {path.map((p) => p.name).join(", ")}</b> — <span className="font-bold">Projected data, Phase 2 not yet live</span><br />
          {bundle.summary.citizens.toLocaleString()} citizens · {bundle.summary.households.toLocaleString()} households — figures below are illustrative projections, not real registrations. Only Kummayak Rural Municipality (Koshi Province) has live citizen data today.
        </Callout>
      )}

      <KpiRow items={[
        { label: "Registered", value: bundle.summary.citizens.toLocaleString() },
        { label: "Households", value: bundle.summary.households.toLocaleString() },
        { label: "NID Verified", value: `${bundle.summary.nidVerifiedPct}%` },
        { label: "ID Cards Issued", value: bundle.summary.idCardsIssued.toLocaleString() },
        { label: "Active Grievances", value: bundle.summary.activeGrievances.toLocaleString(), tone: bundle.summary.activeGrievances > 0 ? "down" : "flat" },
      ]} />

      <Panel>
        <div className="flex gap-1 border-b border-line overflow-x-auto px-4">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap border-b-[2.5px] -mb-px ${tab === t ? "text-action border-action" : "text-muted border-transparent"}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="p-[22px]">
          <TabContent tab={tab} bundle={bundle} nodeId={nodeId} institutions={institutions} />
        </div>
      </Panel>

      {showWardTable ? (
        <Panel>
          <div className="px-[22px] py-[18px] border-b border-linesoft">
            <div className="text-[17px] font-bold text-ink flex items-center gap-2">
              <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
              Ward-by-Ward Comparison
            </div>
            <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">All 9 wards under Kummayak Rural Municipality — live data</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  {["Ward", "Citizens", "Households", "Poverty Rate", "Employment", "Dropout Rate", "NID Verified"].map((h) => (
                    <th key={h} className="text-left text-[11.5px] font-bold uppercase tracking-wide text-muted2 px-5 py-2.5 border-b border-line bg-[#FAFBFC] whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {wardComparison.map((r) => (
                  <tr key={r.wardId} className={`hover:bg-[#FAFBFD] ${nodeId === r.wardId ? "bg-action-dim/40" : ""}`}>
                    <td className="px-5 py-3.5 border-b border-linesoft font-bold">
                      <a href={`/central/analytics?node=${r.wardId}`} className="hover:text-action">Ward {r.wardNo}</a>
                    </td>
                    <td className="px-5 py-3.5 border-b border-linesoft font-bold">{r.citizens}</td>
                    <td className="px-5 py-3.5 border-b border-linesoft">{r.households}</td>
                    <MiniBarCell value={r.povertyRate} color="#F04438" />
                    <MiniBarCell value={r.employmentRate} color="#0B3067" />
                    <td className="px-5 py-3.5 border-b border-linesoft">{r.dropoutRate}%</td>
                    <td className="px-5 py-3.5 border-b border-linesoft">{r.nidVerifiedRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : (
        <Callout tone="violet" icon={IconInfo}>
          Ward-level drill-down is only available within the Kummayak Rural Municipality pilot. Other regions currently stop at municipality level until Phase 2 ward rollout begins.
        </Callout>
      )}
    </div>
  );
}

function MiniBarCell({ value, color }: { value: number; color: string }) {
  return (
    <td className="px-5 py-3.5 border-b border-linesoft">
      <div className="flex items-center gap-2">
        <span className="w-9">{value}%</span>
        <div className="w-[70px] h-1.5 bg-linesoft rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
        </div>
      </div>
    </td>
  );
}

function TabContent({ tab, bundle, nodeId, institutions }: { tab: Tab; bundle: AnalyticsBundle; nodeId?: string; institutions: InstitutionSummary }) {
  const seedKey = nodeId || "national";

  if (tab === "Demographics") {
    const totalMale = bundle.sex.find((s) => s.label === "Male")?.pct || 51;
    const youthPct = bundle.age.find((a) => a.label === "18–30") ? Math.round(((bundle.age.find((a) => a.label === "18–30")?.value || 0) / bundle.summary.citizens) * 1000) / 10 : 25;
    const trend = getRegistrationTrend(seedKey, bundle.summary.citizens, totalMale, youthPct);
    return (
      <div className="flex flex-col gap-[26px]">
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Age Distribution — Bar</TabTitle>
            <RBarChart data={bundle.age} color="#0B3067" />
          </div>
          <div>
            <TabTitle>Age Distribution — Share</TabTitle>
            <RPieChart data={bundle.age} colors={PALETTE} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Sex Distribution — Bar</TabTitle>
            <RBarChart data={bundle.sex} color="#E51C44" />
          </div>
          <div>
            <TabTitle>Sex Distribution — Share</TabTitle>
            <RPieChart data={bundle.sex} colors={["#0B3067", "#E51C44", "#F79009"]} />
          </div>
        </div>
        <div>
          <TabTitle>Registration &amp; Sex Ratio — Live Trend (6 months)</TabTitle>
          <RLineChart data={trend}
            lines={[
              { key: "citizens", color: "#0B3067", name: "Citizens registered" },
            ]}
          />
          <div className="h-3" />
          <RLineChart data={trend}
            lines={[
              { key: "malePct", color: "#0B3067", name: "Male %" },
              { key: "femalePct", color: "#E51C44", name: "Female %" },
              { key: "youthPct", color: "#17B26A", name: "Youth (18–30) %" },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Ethnicity — Major Groups</TabTitle>
            <RPieChart data={bundle.ethnicityMajor} colors={PALETTE} />
          </div>
          <div>
            <TabTitle>Janajati — Subgroups</TabTitle>
            {bundle.janajatiSubgroups.length ? <RBarChart data={bundle.janajatiSubgroups} color="#0D9488" horizontal /> : <EmptyNote text="No Janajati subgroup data in this scope." />}
          </div>
        </div>
      </div>
    );
  }

  if (tab === "Employment") {
    const foreignByCountry = getForeignEmploymentByCountry(bundle.foreignCount);
    return (
      <div className="flex flex-col gap-[26px]">
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Employment Category — Bar</TabTitle>
            <RBarChart data={bundle.employment} color="#17B26A" horizontal height={280} />
          </div>
          <div>
            <TabTitle>Income Band — Share</TabTitle>
            <RPieChart data={bundle.income} colors={["#F04438", "#F79009", "#0099FF", "#17B26A", "#805AD5", "#0D9488"]} />
          </div>
        </div>
        {bundle.foreignCount > 0 && (
          <div>
            <TabTitle>Foreign Employment — By Destination Country</TabTitle>
            <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1 items-center">
              <RBarChart data={foreignByCountry} color="#3182CE" horizontal height={220} />
              <Callout tone="amber" icon={IconWarn}>
                <b>{bundle.foreignCount.toLocaleString()} citizens abroad.</b> Gulf states (UAE, Qatar, Saudi Arabia) account for the majority — remittance dependency flagged for Policy Card review. Migration destinations sourced from Nepal's typical labour-migration pattern (illustrative, not a real DOE feed).
              </Callout>
            </div>
          </div>
        )}
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <TabTitle>Migration Events — Preview (Phase 2 concept)</TabTitle>
            <Pill tone="violet">migration_event — Phase 2 deferred table</Pill>
          </div>
          <div className="overflow-x-auto border border-line rounded-lg">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="bg-[#FAFBFC]">
                  {["Citizen", "Type", "From", "To", "Reason", "Date"].map((h) => (
                    <th key={h} className="text-left px-4 py-2 font-bold text-muted2 uppercase text-[10.5px] tracking-wide border-b border-line">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MIGRATION_EVENTS_PREVIEW.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5 border-b border-linesoft font-semibold">{m.citizenName}</td>
                    <td className="px-4 py-2.5 border-b border-linesoft"><Pill tone={m.migrationType === "FOREIGN" ? "blue" : "teal"}>{m.migrationType}</Pill></td>
                    <td className="px-4 py-2.5 border-b border-linesoft text-muted">{m.from}</td>
                    <td className="px-4 py-2.5 border-b border-linesoft text-muted">{m.to}</td>
                    <td className="px-4 py-2.5 border-b border-linesoft">{m.reason.replace(/_/g, " ")}</td>
                    <td className="px-4 py-2.5 border-b border-linesoft">{m.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-muted2 mt-2">Illustrative preview only — the real <code>migration_event</code> table is deferred to Phase 2 (requires cross-municipality coordination and a mature citizen base per the system design doc).</div>
        </div>
      </div>
    );
  }

  if (tab === "Household & Poverty") {
    return (
      <div className="flex flex-col gap-[26px]">
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
          <MiniStat label="Below Poverty" value={`${bundle.poverty[0]?.pct ?? 0}%`} color="#F04438" />
          <MiniStat label="Near Poverty" value={`${bundle.poverty[1]?.pct ?? 0}%`} color="#F79009" />
          <MiniStat label="Above Poverty" value={`${bundle.poverty[2]?.pct ?? 0}%`} color="#17B26A" />
          <MiniStat label="Has Bank Account" value={`${bundle.householdSummary.bankAccountPct}%`} color="#0099FF" />
          <MiniStat label="Electricity (grid)" value={`${bundle.householdSummary.electricityGridPct}%`} color="#805AD5" />
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div><TabTitle>Poverty Distribution</TabTitle><RPieChart data={bundle.poverty} colors={["#F04438", "#F79009", "#17B26A"]} /></div>
          <div><TabTitle>House Construction Type</TabTitle><RBarChart data={bundle.construction} color="#3182CE" /></div>
        </div>
        <div><TabTitle>Water Source</TabTitle><RBarChart data={bundle.water} color="#0D9488" horizontal height={200} /></div>
      </div>
    );
  }

  if (tab === "Education") {
    const eduTrend = getEducationTrend(seedKey, bundle.educationSummary.total, bundle.educationSummary.dropoutRate);
    return (
      <div className="flex flex-col gap-[26px]">
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div><TabTitle>Education Level — Bar</TabTitle><RBarChart data={bundle.educationLevels} color="#805AD5" horizontal height={260} /></div>
          <div><TabTitle>Education Level — Share</TabTitle><RPieChart data={bundle.educationLevels} colors={PALETTE} /></div>
        </div>
        <div>
          <TabTitle>Enrollment &amp; Dropout Rate — Live Trend</TabTitle>
          <RAreaChart data={eduTrend} dataKey="enrolled" color="#805AD5" name="Enrolled" />
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Dropout Reasons</TabTitle>
            {bundle.dropoutReasons.length ? <RBarChart data={bundle.dropoutReasons} color="#F04438" horizontal height={220} /> : <EmptyNote text="No dropout records in this scope." />}
          </div>
          <div className="flex flex-col gap-[14px]">
            <Callout tone="red" icon={IconWarn}>
              <b>Dropout rate: {bundle.educationSummary.dropoutRate}%</b> ({bundle.educationSummary.dropouts.toLocaleString()} students) — {bundle.educationSummary.highRiskCount.toLocaleString()} flagged with dropout risk score ≥ 70.
            </Callout>
            <KpiRow items={[
              { label: "Has Scholarship", value: bundle.educationSummary.scholarships.toLocaleString(), delta: `${bundle.educationSummary.scholarshipRate}% of students` },
              { label: "Total Records", value: bundle.educationSummary.total.toLocaleString() },
            ]} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <TabTitle>Institutions Serving This Area</TabTitle>
            <span className="text-[10.5px] text-muted2 font-bold">supporting dataset — not part of citizen_events schema</span>
          </div>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <MiniStat label="Government Schools" value={institutions.schools.government.toLocaleString()} color="#0B3067" />
            <MiniStat label="Private Schools" value={institutions.schools.private.toLocaleString()} color="#F79009" />
            <MiniStat label="Community Schools" value={institutions.schools.community.toLocaleString()} color="#17B26A" />
            <MiniStat label="Total Schools" value={institutions.schools.total.toLocaleString()} color="#805AD5" />
          </div>
          <div className="h-3.5" />
          {institutions.colleges.affiliatedCount > 0 ? (
            <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
              <MiniStat label="Affiliated Colleges" value={institutions.colleges.affiliatedCount.toLocaleString()} color="#3182CE" />
              <div><TabTitle>Colleges by University Affiliation</TabTitle><RBarChart data={institutions.colleges.byUniversity} color="#3182CE" horizontal height={140} /></div>
            </div>
          ) : (
            <Callout tone="violet" icon={IconInfo}>No affiliated colleges recorded in this scope — students typically travel to district or provincial hub cities for higher education.</Callout>
          )}
        </div>
      </div>
    );
  }

  if (tab === "Health") {
    return (
      <div className="flex flex-col gap-[26px]">
        <Callout tone="violet" icon={IconInfo}>
          <b>health_profile — Phase 2 deferred table.</b> Consent-sensitive health data requires a separate consent workflow and stricter RLS per the system design doc, so no citizen-level health records exist yet. What's shown here is facility/workforce infrastructure only (a supporting dataset, not from citizen_events).
        </Callout>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
          <MiniStat label="Government Hospitals" value={institutions.hospitals.government.toLocaleString()} color="#0B3067" />
          <MiniStat label="Private Hospitals" value={institutions.hospitals.private.toLocaleString()} color="#F79009" />
          <MiniStat label="Health Posts" value={institutions.healthPosts.toLocaleString()} color="#17B26A" />
          <MiniStat label="Total Hospital Beds" value={(institutions.hospitals.bedsGovernment + institutions.hospitals.bedsPrivate).toLocaleString()} color="#805AD5" />
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div>
            <TabTitle>Hospitals — Government vs Private</TabTitle>
            <RPieChart data={[
              { label: "Government", value: institutions.hospitals.government },
              { label: "Private", value: institutions.hospitals.private },
            ]} colors={["#0B3067", "#F79009"]} />
          </div>
          <div>
            <TabTitle>Health Workforce</TabTitle>
            <RBarChart data={[
              { label: "Doctors", value: institutions.healthWorkers.doctors },
              { label: "Nurses", value: institutions.healthWorkers.nurses },
              { label: "Health Assistants", value: institutions.healthWorkers.healthAssistants },
            ]} color="#0D9488" horizontal height={160} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <MiniStat label="Government Hospital Beds" value={institutions.hospitals.bedsGovernment.toLocaleString()} color="#0B3067" />
          <MiniStat label="Private Hospital Beds" value={institutions.hospitals.bedsPrivate.toLocaleString()} color="#F79009" />
        </div>
      </div>
    );
  }

  if (tab === "Disability") {
    return (
      <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
        <div><TabTitle>Disability Type — Bar</TabTitle><RBarChart data={bundle.disabilityTypes} color="#E53E3E" horizontal height={240} /></div>
        <div className="flex flex-col gap-[14px]">
          <TabTitle>Disability Type — Share</TabTitle>
          <RPieChart data={bundle.disabilityTypes} colors={PALETTE} height={200} />
          <KpiRow items={[
            { label: "Registered", value: bundle.disabilitySummary.total.toLocaleString(), delta: `${bundle.disabilitySummary.prevalencePct}% of citizens` },
            { label: "Device Provided", value: bundle.disabilitySummary.deviceProvided.toLocaleString(), delta: `${bundle.disabilitySummary.deviceProvidedPct}%` },
          ]} />
          <Callout tone="violet" icon={IconInfo}>Individual severity scores are only visible in the Citizen Lookup full-record view, never in this aggregate rollup.</Callout>
        </div>
      </div>
    );
  }

  if (tab === "Digital Access") {
    return (
      <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
        <div><TabTitle>Digital Literacy</TabTitle><RBarChart data={bundle.digitalLiteracy} color="#0099FF" /></div>
        <div>
          <TabTitle>Smartphone Ownership</TabTitle>
          <RPieChart data={[
            { label: "Has smartphone", value: bundle.smartphone.has },
            { label: "No smartphone", value: bundle.smartphone.total - bundle.smartphone.has },
          ]} colors={["#17B26A", "#EEF1F5"]} />
        </div>
      </div>
    );
  }

  if (tab === "Consent & Compliance") {
    return (
      <div className="flex flex-col gap-[22px]">
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
          <MiniStat label="Consent Recorded" value={`${bundle.compliance.consentRecordedPct}%`} color="#17B26A" />
          <MiniStat label="NID Verified" value={`${bundle.compliance.nidVerifiedPct}%`} color="#0099FF" />
          <MiniStat label="Sync Pending" value={`${bundle.compliance.syncPendingPct}%`} color="#F79009" />
          <MiniStat label="Sync Conflicts" value={bundle.compliance.syncConflictCount.toString()} color="#805AD5" />
        </div>
        <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
          <div><TabTitle>Consent Channel — Bar</TabTitle><RBarChart data={bundle.consent} color="#0B3067" /></div>
          <div><TabTitle>Consent Channel — Share</TabTitle><RPieChart data={bundle.consent} colors={PALETTE} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-[18px] max-[1100px]:grid-cols-1">
      <div>
        <TabTitle>ID Cards by Type</TabTitle>
        {bundle.idCardTypes.length ? <RPieChart data={bundle.idCardTypes} colors={PALETTE} /> : <EmptyNote text="No ID cards issued in this scope yet." />}
      </div>
      <div>
        <TabTitle>Grievance Status</TabTitle>
        {bundle.grievanceStatus.length ? <RBarChart data={bundle.grievanceStatus} color="#F04438" /> : <EmptyNote text="No grievances filed in this scope." />}
      </div>
    </div>
  );
}

function TabTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[15px] font-bold text-ink flex items-center gap-2 mb-3.5">
      <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
      {children}
    </div>
  );
}
function MiniStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="relative overflow-hidden bg-white border border-line rounded-lg p-3.5">
      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ background: color }} />
      <div className="text-[12px] text-muted font-semibold">{label}</div>
      <div className="text-[22px] font-extrabold text-ink mt-1.5">{value}</div>
    </div>
  );
}
function EmptyNote({ text }: { text: string }) {
  return <div className="text-[12.5px] text-muted2 py-8 text-center border border-dashed border-line rounded-lg">{text}</div>;
}
