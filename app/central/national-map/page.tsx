"use client";

import dynamic from "next/dynamic";
import CentralTopbar from "@/components/central/Topbar";

const NationalMapClient = dynamic(() => import("@/components/central/NationalMapClient"), {
  ssr: false,
  loading: () => (
    <div className="h-[560px] rounded-lg border border-line bg-[#F5F7FA] flex items-center justify-center">
      <span className="text-[13px] font-semibold text-muted">Loading GIS engine…</span>
    </div>
  ),
});

export default function NationalMapPage() {
  return (
    <>
      <CentralTopbar crumb="National Map" />
      <div className="px-[30px] pt-[26px] pb-[50px] max-w-[1520px] w-full mx-auto">

        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <div className="text-action font-bold text-[12.5px] tracking-wide uppercase flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              Central Administration
            </div>
            <h1 className="text-[29px] font-extrabold text-ink mt-1.5 tracking-tight">National GIS Map</h1>
            <p className="text-muted text-sm mt-1.5 max-w-[720px] leading-relaxed">
              Density &amp; risk-zone heatmaps only — Central Admin never sees individual house-level pins or citizen locations here.
            </p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold border border-line bg-white h-fit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M4 4h16v4H4V4zm0 8h16v8H4v-8z" /></svg>
            Export Map (PDF)
          </button>
        </div>

        <div className="h-5" />
        <NationalMapClient />

        <div className="text-[11.5px] text-muted2 text-center py-5">
          Map data refreshed hourly from citizen_gis satellite records · PostGIS-backed coverage gap analysis · Ward/Local Body Admins see house-level pins for their own jurisdiction only — Central never does, regardless of zoom level
        </div>
      </div>
    </>
  );
}
