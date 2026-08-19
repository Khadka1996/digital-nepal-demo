interface TopbarProps {
  crumb: string;
}

export default function CentralTopbar({ crumb }: TopbarProps) {
  return (
    <header className="h-[60px] shrink-0 bg-white border-b border-line flex items-center justify-between px-[22px] sticky top-0 z-20">
      <div className="flex items-center gap-3.5">
        <button aria-label="Toggle sidebar" className="w-[34px] h-[34px] rounded-lg border border-line flex items-center justify-center text-muted">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[17px] h-[17px]">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex flex-col gap-px">
          <div className="flex items-center gap-1.5 text-[13px]">
            <span className="text-muted2">Central Portal</span>
            <span className="text-muted2">›</span>
            <span className="text-action font-semibold">{crumb}</span>
          </div>
          <span className="text-[10.5px] text-muted2 font-semibold tracking-wide">CENTRAL_ADMIN</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button aria-label="Search" className="w-[34px] h-[34px] rounded-[9px] border border-line flex items-center justify-center text-muted bg-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
          </svg>
        </button>
        <button aria-label="Notifications" className="relative w-[34px] h-[34px] rounded-[9px] border border-line flex items-center justify-center text-muted bg-white">
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-action border-2 border-white" />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
        <div className="flex items-center gap-2.5 pl-3.5 border-l border-line">
          <div className="w-[34px] h-[34px] rounded-full text-white flex items-center justify-center font-bold text-[12.5px]"
            style={{ background: "linear-gradient(135deg,#7C3AED,#4C1D95)" }}>
            GD
          </div>
          <div>
            <div className="text-[13px] font-semibold text-ink leading-tight">Ganga Devi Sharma</div>
            <div className="text-[11px] text-muted2 font-semibold">CENTRAL_ADMIN</div>
          </div>
        </div>
      </div>
    </header>
  );
}
