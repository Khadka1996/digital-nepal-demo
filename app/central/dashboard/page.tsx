import Link from "next/link";
import CentralTopbar from "@/components/central/Topbar";
import StatCard from "@/components/central/StatCard";
import { Panel, SectionHead, Pill } from "@/components/central/Primitives";
import { PROVINCES, HOUSEHOLDS, EDUCATION, DISABILITY } from "@/lib/central/mockData";
import { getScopeSummary, getEducationSummary, getPovertyDistribution, getDisabilitySummary } from "@/lib/central/aggregations";
import { getBundleForNode, getNationalBundle, isNodeLive } from "@/lib/central/regionTree";
import { LOCAL_LEVEL_TYPES, TOTAL_LOCAL_LEVELS, TOTAL_WARDS_OFFICIAL, TOTAL_DISTRICTS_OFFICIAL, PROVINCE_ADMIN_BREAKDOWN, NEPAL_TOTAL } from "@/lib/central/officialStats";

export default function CentralDashboardPage() {
  const scope = getScopeSummary();
  const edu = getEducationSummary();
  const poverty = getPovertyDistribution();
  const disabilitySummary = getDisabilitySummary();
  const national = getNationalBundle();

  // Platform figures (citizens/ID cards) come from the region bundle system;
  // administrative structure (provinces/districts/local levels/wards) uses
  // the real official Local Level Restructuring Commission figures.
  const provinceRows = PROVINCES.map((p) => {
    const bundle = getBundleForNode(p.id);
    const active = isNodeLive(p.id);
    const admin = PROVINCE_ADMIN_BREAKDOWN.find((a) => a.provinceId === p.id)!;
    return { ...p, citizens: bundle.summary.citizens, idCardsIssued: bundle.summary.idCardsIssued, active, admin };
  });

  return (
    <>
      <CentralTopbar crumb="Dashboard" />
      <div className="px-[30px] pt-[26px] pb-[50px] max-w-[1520px] w-full mx-auto">

        {/* Page head */}
        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <div className="text-action font-bold text-[12.5px] tracking-wide uppercase flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M4 21V9l8-6 8 6v12M9 21V13h6v8M4 9l8 6 8-6" />
              </svg>
              Central Administration
            </div>
            <h1 className="text-[29px] font-extrabold text-ink mt-1.5 tracking-tight">National Dashboard</h1>
            <p className="text-muted text-sm mt-1.5 max-w-[720px] leading-relaxed">
              National overview of citizens, administrative divisions, ID cards, and grievances — aggregated across all 7 provinces.
            </p>
          </div>
          <div className="flex gap-2.5 pb-0.5">
            <Link href="/central/national-map" className="btn-outline inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold border border-line bg-white hover:bg-[#FAFBFC]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              View Map
            </Link>
            <Link href="/central/analytics" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold bg-navy-800 text-white hover:bg-navy-900">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6m2 0h2a2 2 0 002-2v-3a2 2 0 00-2-2h-3m-14 0H3a2 2 0 00-2 2v3a2 2 0 002 2h2m0 0h2a2 2 0 002-2v-3a2 2 0 00-2-2H3z" /></svg>
              Open Full Analytics
            </Link>
          </div>
        </div>

        {/* National statistics */}
        <div className="h-6" />
        <SectionHead title="National Statistics" sub="Official administrative structure (Local Level Restructuring Commission) + live platform counts" />
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(178px,1fr))" }}>
          <StatCard label="Total Citizens Nationally" value={national.summary.citizens.toLocaleString()}
            barColor="#0B3067" iconBg="#EAF0FB" iconFg="#0B3067" foot="▲ 8 this week" footTone="up"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
          <StatCard label="Total Provinces" value={PROVINCES.length}
            barColor="#0099FF" iconBg="#E5F5FF" iconFg="#0077CC" foot="All onboarded" footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>} />
          <StatCard label="Total Districts" value={TOTAL_DISTRICTS_OFFICIAL}
            barColor="#7C3AED" iconBg="#F1EBFD" iconFg="#7C3AED" foot="Official — 77 districts" footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 11h.01M15 11h.01M9 15h.01M15 15h.01" /></svg>} />
          <StatCard label="Total Local Levels" value={TOTAL_LOCAL_LEVELS}
            barColor="#DD6B20" iconBg="#FDF0E4" iconFg="#DD6B20" foot="6 Metro · 11 Sub-Metro · 276 Muni · 460 Rural" footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M4 21V9l8-6 8 6v12M9 21V13h6v8M4 9l8 6 8-6" /></svg>} />
          <StatCard label="Total Wards" value={TOTAL_WARDS_OFFICIAL.toLocaleString()}
            barColor="#0D9488" iconBg="#E6F7F5" iconFg="#0D9488" foot="Official · 9 live under Kummayak pilot" footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v14l-4-2-4 2-4-2-4 2V6z" /></svg>} />
          <StatCard label="ID Cards Issued" value={national.summary.idCardsIssued}
            barColor="#17B26A" iconBg="#E7F8EF" iconFg="#17B26A" foot={`${scope.idCardsPct}% of citizens`} footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>} />
        </div>

        {/* Official local level structure */}
        <div className="h-[30px]" />
        <SectionHead title="Local Level Structure" sub="स्थानीय तहको संरचना — official Government of Nepal classification" />
        <div className="grid gap-5" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
          <Panel>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    {["Type of Local Level", "Nepali Name", "Number"].map((h) => (
                      <th key={h} className="text-left text-[11.5px] font-bold uppercase tracking-wide text-muted2 px-5 py-2.5 border-b border-line bg-[#FAFBFC] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {LOCAL_LEVEL_TYPES.map((t) => (
                    <tr key={t.type} className="hover:bg-[#FAFBFD]">
                      <td className="px-5 py-3 border-b border-linesoft font-semibold">{t.type}</td>
                      <td className="px-5 py-3 border-b border-linesoft font-np text-muted">{t.nameNp}</td>
                      <td className="px-5 py-3 border-b border-linesoft font-bold">{t.count}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#FAFBFC]">
                    <td className="px-5 py-3 font-extrabold">Total Local Levels</td>
                    <td className="px-5 py-3 font-np font-bold text-muted">जम्मा स्थानीय तह</td>
                    <td className="px-5 py-3 font-extrabold">{TOTAL_LOCAL_LEVELS}</td>
                  </tr>
                  <tr className="bg-[#FAFBFC]">
                    <td className="px-5 py-3 font-extrabold border-t border-line">Total Wards</td>
                    <td className="px-5 py-3 font-np font-bold text-muted border-t border-line">जम्मा वडा</td>
                    <td className="px-5 py-3 font-extrabold border-t border-line">{TOTAL_WARDS_OFFICIAL.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel className="p-5 flex flex-col justify-center gap-3">
            <div className="text-[12.5px] text-muted2 font-semibold uppercase tracking-wide">Composition</div>
            {LOCAL_LEVEL_TYPES.map((t, i) => {
              const colors = ["#0B3067", "#0099FF", "#7C3AED", "#17B26A"];
              const w = Math.round((t.count / TOTAL_LOCAL_LEVELS) * 100);
              return (
                <div key={t.type} className="flex items-center gap-3">
                  <div className="w-[120px] text-[12px] font-semibold text-ink shrink-0">{t.type}</div>
                  <div className="flex-1 h-2.5 bg-linesoft rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${w}%`, background: colors[i] }} />
                  </div>
                  <div className="w-10 text-[12px] font-bold text-right">{w}%</div>
                </div>
              );
            })}
          </Panel>
        </div>

        {/* Registration coverage */}
        <div className="h-[30px]" />
        <SectionHead title="Registration Coverage" sub="What Ward Admins have captured, aggregated nationally" />
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(178px,1fr))" }}>
          <StatCard label="Households Registered" value={HOUSEHOLDS.length.toLocaleString()}
            barColor="#DD6B20" iconBg="#FDF0E4" iconFg="#DD6B20" foot={`${poverty[0].pct}% below poverty line`} footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l9-9 9 9M5 10v10h14V10" /></svg>} />
          <StatCard label="Employment Profiles" value={scope.citizens.toLocaleString()}
            barColor="#3182CE" iconBg="#E5F0FB" iconFg="#3182CE" foot="100% coverage" footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7h-3V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v2H8a2 2 0 00-2 2v9a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2zM11 5h2v2h-2V5z" /></svg>} />
          <StatCard label="Education Records" value={EDUCATION.length.toLocaleString()}
            barColor="#805AD5" iconBg="#F1EBFD" iconFg="#805AD5" foot={`${edu.dropoutRate}% dropout rate`} footTone="down"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.42A9 9 0 0121 12v3M5 12v6c0 1 3 3 7 3s7-2 7-3v-6" /></svg>} />
          <StatCard label="Disability Profiles" value={DISABILITY.length.toLocaleString()}
            barColor="#E53E3E" iconBg="#FDEDEC" iconFg="#E53E3E" foot={`${disabilitySummary.prevalencePct}% of population`} footTone="flat"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8a3 3 0 100-6 3 3 0 000 6zm0 0v6m0 0l-4 8m4-8l4 8m-4-8l-5-2" /></svg>} />
        </div>

        {/* Quick actions */}
        <div className="h-[30px]" />
        <SectionHead title="Quick Actions" sub="Frequently used Central tools" />
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
          <QuickAction href="/central/citizen-lookup" iconBg="#EAF0FB" iconFg="#0B3067" title="Citizen Lookup"
            desc="Search masked national records by NID, citizenship no. or name."
            cta="Open Lookup →"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h9m6-1l-1.5-1.5M20 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />} />
          <QuickAction href="/central/investigation" iconBg="#FDEDEC" iconFg="#F04438" title="Investigation Requests"
            desc="Open a case to unlock a full, unmasked citizen record for law enforcement."
            cta="2 open cases →"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />} />
          <QuickAction href="#" iconBg="#FEF3E2" iconFg="#F79009" title="Flag Anomaly"
            desc="Raise a review flag on a citizen record for the responsible Local Body."
            cta="3 unresolved →"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v18M5 4h11l-1.5 3.5L16 11H5" />} />
          <QuickAction href="#" iconBg="#F1EBFD" iconFg="#7C3AED" title="Province Admins"
            desc="Manage province-level administrator accounts and access."
            cta="7 active admins →"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />} />
        </div>

        {/* Province breakdown — official administrative structure */}
        <div className="h-[30px]" />
        <SectionHead
          title="Province Breakdown — Administrative Structure"
          sub="Official district / local-body / ward counts per province, with live platform figures alongside"
          action={
            <Link href="/central/analytics" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold border border-line bg-white hover:bg-[#FAFBFC]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6m2 0h2a2 2 0 002-2v-3a2 2 0 00-2-2h-3m-14 0H3a2 2 0 00-2 2v3a2 2 0 002 2h2m0 0h2a2 2 0 002-2v-3a2 2 0 00-2-2H3z" /></svg>
              Full Comparison
            </Link>
          }
        />
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  {["Province", "Districts", "Metro", "Sub-Metro", "Municipality", "Rural Municipality", "Total Local Bodies", "Wards", "Citizens (platform)", ""].map((h) => (
                    <th key={h} className="text-right first:text-left text-[11.5px] font-bold uppercase tracking-wide text-muted2 px-4 py-2.5 border-b border-line bg-[#FAFBFC] whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {provinceRows.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-3 border-b border-linesoft text-left">
                      <div className="flex items-center gap-2.5">
                        <span className="w-[9px] h-[9px] rounded-[3px] inline-block shrink-0" style={{ background: p.color }} />
                        <b>{p.name_en}</b>
                        {!p.active && <Pill tone="gray">Phase 2</Pill>}
                      </div>
                    </td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">{p.admin.districts}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">{p.admin.metro}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">{p.admin.subMetro}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">{p.admin.municipality}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">{p.admin.ruralMunicipality}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right font-extrabold">{p.admin.totalLocalBodies}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right font-extrabold">{p.admin.wards.toLocaleString()}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right font-bold text-navy-800">{p.citizens.toLocaleString()}</td>
                    <td className="px-4 py-3 border-b border-linesoft text-right">
                      <Link href={`/central/analytics?node=${p.id}`} className="pill bg-[#F2F4F7] text-muted">View →</Link>
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#FAFBFC] font-extrabold">
                  <td className="px-4 py-3 text-left">Nepal Total</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.districts}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.metro}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.subMetro}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.municipality}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.ruralMunicipality}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.totalLocalBodies}</td>
                  <td className="px-4 py-3 text-right">{NEPAL_TOTAL.wards.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-navy-800">{national.summary.citizens.toLocaleString()}</td>
                  <td className="px-4 py-3" />
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="text-[11.5px] text-muted2 text-center py-5">
          Digital Nepal Citizen Ecosystem · Central Portal · Data refreshed every 15 minutes from municipal sync batches
        </div>
      </div>
    </>
  );
}

function QuickAction({ href, icon, iconBg, iconFg, title, desc, cta }: {
  href: string; icon: React.ReactNode; iconBg: string; iconFg: string; title: string; desc: string; cta: string;
}) {
  return (
    <Link href={href} className="bg-white border border-line rounded-lg p-4 flex flex-col gap-2.5 shadow-card hover:-translate-y-0.5 transition-transform">
      <div className="w-9 h-9 rounded-[9px] flex items-center justify-center" style={{ background: iconBg, color: iconFg }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[18px] h-[18px]">{icon}</svg>
      </div>
      <div className="font-bold text-[13.5px] text-ink">{title}</div>
      <div className="text-[11.5px] text-muted2 leading-snug">{desc}</div>
      <div className="text-[11.5px] font-bold text-action mt-auto">{cta}</div>
    </Link>
  );
}
