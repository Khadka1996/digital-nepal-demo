import type { ReactNode } from "react";

const PILL_STYLES: Record<string, string> = {
  green: "bg-success-dim text-success",
  red: "bg-danger-dim text-danger",
  amber: "bg-warning-dim text-warning",
  blue: "bg-accent-dim text-[#0077CC]",
  violet: "bg-violet-dim text-violet",
  gray: "bg-[#F2F4F7] text-muted",
  teal: "bg-teal-dim text-teal",
};

export function Pill({ tone = "gray", children }: { tone?: keyof typeof PILL_STYLES; children: ReactNode }) {
  return <span className={`pill ${PILL_STYLES[tone]}`}>{children}</span>;
}

const CALLOUT_STYLES: Record<string, string> = {
  blue: "bg-accent-dim border-[#BFE4FF] text-[#075E9C]",
  amber: "bg-warning-dim border-[#FBDFA8] text-[#93590A]",
  red: "bg-danger-dim border-[#F6C4C0] text-[#93231D]",
  violet: "bg-violet-dim border-[#DCCBFB] text-[#5B21B6]",
};

export function Callout({ tone = "blue", icon, children }: { tone?: keyof typeof CALLOUT_STYLES; icon: ReactNode; children: ReactNode }) {
  return (
    <div className={`flex gap-3 px-4 py-3.5 rounded-md border text-[12.5px] leading-relaxed ${CALLOUT_STYLES[tone]}`}>
      <span className="w-[18px] h-[18px] shrink-0 mt-0.5">{icon}</span>
      <div>{children}</div>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white border border-line rounded-lg shadow-card ${className}`}>{children}</div>;
}

export function SectionHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3.5 flex-wrap mb-3.5">
      <div>
        <div className="text-[17px] font-bold text-ink flex items-center gap-2">
          <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
          {title}
        </div>
        {sub && <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">{sub}</div>}
      </div>
      {action}
    </div>
  );
}

export const IconInfo = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
export const IconWarn = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
);
