import Link from "next/link";
import CentralTopbar from "@/components/central/Topbar";
import CitizenLookupClient from "@/components/central/CitizenLookupClient";

export default function CitizenLookupPage() {
  return (
    <>
      <CentralTopbar crumb="Citizen Lookup" />
      <div className="px-[30px] pt-[26px] pb-[50px] max-w-[1520px] w-full mx-auto">

        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div>
            <div className="text-action font-bold text-[12.5px] tracking-wide uppercase flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              Central Administration
            </div>
            <h1 className="text-[29px] font-extrabold text-ink mt-1.5 tracking-tight">Citizen Lookup</h1>
            <p className="text-muted text-sm mt-1.5 max-w-[720px] leading-relaxed">
              Search the national citizen registry. View-only — Central Admin cannot edit or delete any citizen record.
            </p>
          </div>
          <Link href="/central/investigation" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold border border-line bg-white hover:bg-[#FAFBFC]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" /></svg>
            Open Investigation Case
          </Link>
        </div>

        <div className="h-[22px]" />
        <CitizenLookupClient />
      </div>
    </>
  );
}
