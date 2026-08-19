/* Horizontal bar list — label | track | value */
export function BarList({
  data,
  color = "#0B3067",
  maxOverride,
}: {
  data: { label: string; value: number }[];
  color?: string;
  maxOverride?: number;
}) {
  const max = maxOverride ?? Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex flex-col gap-[13px]">
      {data.map((d) => (
        <div className="barlist-row" key={d.label}>
          <div className="text-[12.5px] font-semibold text-ink whitespace-nowrap overflow-hidden text-ellipsis">{d.label}</div>
          <div className="barlist-track">
            <div className="barlist-fill" style={{ width: `${Math.max((d.value / max) * 100, 3)}%`, background: color }} />
          </div>
          <div className="text-[12.5px] font-bold text-right text-ink">{d.value.toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}

/* Vertical mini bar chart (e.g. age distribution) */
export function VBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-3.5 h-[170px] pt-2.5">
      {data.map((d) => (
        <div className="hbar-col" key={d.label}>
          <div className="text-[11px] font-bold text-ink">{d.value}</div>
          <div className="hbar" style={{ height: `${Math.max((d.value / max) * 100, 4)}%` }} />
          <div className="text-[11px] text-muted font-semibold text-center">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/* Donut chart via stacked SVG circles (no chart library) */
export function Donut({
  data,
}: {
  data: { label: string; value: number; pct: number; color: string }[];
}) {
  let offset = 0;
  const circumference = 100; // using stroke-dasharray in percentage units
  return (
    <div className="flex items-center gap-[22px]">
      <svg width="150" height="150" viewBox="0 0 42 42" className="shrink-0">
        <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#EEF1F5" strokeWidth="6" />
        {data.map((d) => {
          const dash = d.pct;
          const circle = (
            <circle
              key={d.label}
              cx="21" cy="21" r="15.9" fill="transparent"
              stroke={d.color} strokeWidth="6"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={25 - offset}
            />
          );
          offset += dash;
          return circle;
        })}
      </svg>
      <div className="flex flex-col gap-[9px] text-[12.5px]">
        {data.map((d) => (
          <div className="flex items-center gap-4 justify-between" key={d.label}>
            <span className="flex items-center gap-2 text-ink font-semibold">
              <span className="w-[9px] h-[9px] rounded-[2px]" style={{ background: d.color }} />
              {d.label}
            </span>
            <span className="text-muted font-bold">{d.value.toLocaleString()} · {d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Compact KPI strip */
export function KpiRow({ items }: { items: { label: string; value: string; delta?: string; tone?: "up" | "down" | "flat" }[] }) {
  return (
    <div className="grid gap-px bg-line border border-line rounded-md overflow-hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((it) => (
        <div className="bg-white px-4 py-3.5" key={it.label}>
          <div className="text-[11px] text-muted2 font-semibold uppercase tracking-wide">{it.label}</div>
          <div className="text-[20px] font-extrabold text-ink mt-1">{it.value}</div>
          {it.delta && (
            <div className={`text-[11px] mt-0.5 font-semibold ${it.tone === "up" ? "text-success" : it.tone === "down" ? "text-danger" : "text-muted2"}`}>
              {it.delta}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
