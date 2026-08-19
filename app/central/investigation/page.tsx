import CentralTopbar from "@/components/central/Topbar";
import InvestigationClient from "@/components/central/InvestigationClient";

export default function InvestigationPage() {
  return (
    <>
      <CentralTopbar crumb="Investigation Requests" />
      <div className="px-[30px] pt-[26px] pb-[50px] max-w-[1520px] w-full mx-auto">

        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <div className="text-action font-bold text-[12.5px] tracking-wide uppercase flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" /></svg>
              Central Administration
            </div>
            <h1 className="text-[29px] font-extrabold text-ink mt-1.5 tracking-tight">Investigation Requests</h1>
            <p className="text-muted text-sm mt-1.5 max-w-[720px] leading-relaxed">
              Gated access for law-enforcement / judicial investigations. Opening a case unlocks a citizen&apos;s full, unmasked record — every view is logged with the case reference.
            </p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold bg-action text-white h-fit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Open New Case
          </button>
        </div>

        <div className="h-5" />
        <InvestigationClient />
      </div>
    </>
  );
}
