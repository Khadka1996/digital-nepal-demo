import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg: string;
  iconFg: string;
  barColor: string;
  foot?: string;
  footTone?: "up" | "down" | "flat";
}

export default function StatCard({ label, value, icon, iconBg, iconFg, barColor, foot, footTone = "flat" }: StatCardProps) {
  const footColor = footTone === "up" ? "text-success" : footTone === "down" ? "text-danger" : "text-muted2";
  return (
    <div className="relative overflow-hidden bg-white border border-line rounded-lg px-[18px] pt-[18px] pb-4 shadow-card">
      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ background: barColor }} />
      <div className="flex items-center justify-between gap-2 text-[12px] text-muted font-semibold">
        <span>{label}</span>
        <span className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center shrink-0" style={{ background: iconBg, color: iconFg }}>
          {icon}
        </span>
      </div>
      <div className="text-[27px] font-extrabold text-ink mt-2.5 tracking-tight">{value}</div>
      {foot && <div className={`text-[11.5px] mt-1.5 font-semibold ${footColor}`}>{foot}</div>}
    </div>
  );
}
