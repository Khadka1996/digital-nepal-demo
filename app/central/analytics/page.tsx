import CentralTopbar from "@/components/central/Topbar";
import AnalyticsClient from "@/components/central/AnalyticsClient";

export default function CentralAnalyticsPage() {
  return (
    <>
      <CentralTopbar crumb="Analytics" />
      <div className="px-[30px] pt-[26px] pb-[50px] max-w-[1520px] w-full mx-auto">

        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <div className="text-action font-bold text-[12.5px] tracking-wide uppercase flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6m2 0h2a2 2 0 002-2v-3a2 2 0 00-2-2h-3m-14 0H3a2 2 0 00-2 2v3a2 2 0 002 2h2m0 0h2a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
              </svg>
              Central Administration
            </div>
            <h1 className="text-[29px] font-extrabold text-ink mt-1.5 tracking-tight">National Analytics</h1>
            <p className="text-muted text-sm mt-1.5 max-w-[720px] leading-relaxed">
              Complete demographic, economic and social data — drill from national level down to any ward.
            </p>
          </div>
          <div className="flex gap-2.5 pb-0.5">
            <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold border border-line bg-white hover:bg-[#FAFBFC]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M4 4h16v4H4V4zm0 8h16v8H4v-8z" /></svg>
              Export Report
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold bg-navy-800 text-white hover:bg-navy-900">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Refresh Data
            </button>
          </div>
        </div>

        <div className="h-5" />
        <AnalyticsClient />

        <div className="text-[11.5px] text-muted2 text-center py-5">
          All figures aggregated per RLS policy · individual citizen data available only via Citizen Lookup or an approved Investigation Request.
        </div>
      </div>
    </>
  );
}
