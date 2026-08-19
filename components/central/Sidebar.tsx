"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PROVINCES } from "@/lib/central/mockData";
import { getChildren, getPath, type RegionNode } from "@/lib/central/regionTree";

type IconName = "grid" | "bars" | "map" | "userSearch" | "shield" | "users" | "flag" | "scale" | "cards" | "clock" | "chevron" | "collapse";

const ICONS: Record<IconName, JSX.Element> = {
  grid: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />,
  bars: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6m2 0h2a2 2 0 002-2v-3a2 2 0 00-2-2h-3m-14 0H3a2 2 0 00-2 2v3a2 2 0 002 2h2m0 0h2a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />,
  map: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />,
  userSearch: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h9m6-1l-1.5-1.5M20 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />,
  shield: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.5 12l1.8 1.8L14.5 10" /></>,
  users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />,
  flag: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v18M5 4h11l-1.5 3.5L16 11H5" />,
  scale: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5 5 0 006 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5 5 0 006 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />,
  cards: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2z" />,
  clock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
  chevron: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />,
  collapse: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />,
};

function Icon({ name, className = "w-[17px] h-[17px]" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={`${className} shrink-0`}>
      {ICONS[name]}
    </svg>
  );
}

interface NavItem { key: string; label: string; href: string; icon: IconName; badge?: string; }
interface NavGroup { group: string; items: NavItem[]; }

const NAV: NavGroup[] = [
  { group: "MAIN", items: [
    { key: "dashboard", label: "Dashboard", href: "/central/dashboard", icon: "grid" },
    { key: "national-map", label: "National Map", href: "/central/national-map", icon: "map" },
  ]},
  { group: "CITIZEN RECORDS", items: [
    { key: "citizen-lookup", label: "Citizen Lookup", href: "/central/citizen-lookup", icon: "userSearch" },
    { key: "investigation", label: "Investigation Requests", href: "/central/investigation", icon: "shield", badge: "2" },
  ]},
  { group: "MANAGEMENT", items: [
    { key: "province-admins", label: "Province Admins", href: "#", icon: "users" },
    { key: "flag-anomaly", label: "Flag Anomaly", href: "#", icon: "flag" },
    { key: "eligibility-rules", label: "Eligibility Rules", href: "#", icon: "scale" },
    { key: "policy-cards", label: "Policy Cards", href: "#", icon: "cards" },
  ]},
  { group: "OVERSIGHT", items: [
    { key: "audit-log", label: "Audit Log", href: "#", icon: "clock" },
  ]},
];

/* -------------------------------------------------------------------------
   Analytics drill-down tree, nested directly inside the sidebar so there's
   only ever ONE navigation surface. Province → District → Municipality →
   Ward (Kummayak only). Clicking a node navigates to
   /central/analytics?node=<id>.
   ------------------------------------------------------------------------- */
function AnalyticsTree({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentNode = searchParams.get("node") || undefined;
  const onAnalytics = pathname === "/central/analytics";
  const activePath = new Set(getPath(currentNode).map((n) => n.id));

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["prov-1", "dist-panchthar", "muni-kummayak"]));

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  if (collapsed) {
    return (
      <Link href="/central/analytics" title="Analytics"
        className={`flex items-center justify-center py-2.5 rounded-[10px] mb-[3px] ${onAnalytics ? "bg-action text-white" : "text-white/[.78] hover:bg-white/[.07] hover:text-white"}`}>
        <Icon name="bars" />
      </Link>
    );
  }

  function renderNode(node: RegionNode, depth: number): JSX.Element {
    const children = getChildren(node.id);
    const isOpen = expanded.has(node.id);
    const isCurrent = currentNode === node.id;
    const isOnPath = activePath.has(node.id) && !isCurrent;
    const pad = 12 + depth * 15;

    return (
      <div key={node.id}>
        <div
          className={`flex items-center gap-1.5 py-[7px] pr-2.5 rounded-[7px] cursor-pointer text-[12.5px] ${
            depth === 0 ? "font-semibold" : depth === 1 ? "font-medium text-[12px]" : "font-medium text-[11.5px]"
          } ${isCurrent ? "bg-action text-white font-semibold" : isOnPath ? "bg-white/[.09] text-white" : "text-white/[.78] hover:bg-white/[.07] hover:text-white"}`}
          style={{ paddingLeft: pad }}
        >
          {children.length > 0 ? (
            <span onClick={() => toggle(node.id)} className="flex items-center justify-center w-3.5 h-3.5 shrink-0">
              <Icon name="chevron" className={`w-3 h-3 transition-transform ${isOpen ? "rotate-90" : ""}`} />
            </span>
          ) : <span className="w-3.5 shrink-0" />}
          <Link href={`/central/analytics?node=${node.id}`} className="flex-1 flex items-center gap-1.5 min-w-0">
            {depth === 0 && <span className="w-2 h-2 rounded-[2px] shrink-0" style={{ background: PROVINCES.find((p) => p.id === node.id)?.color || "#0099FF" }} />}
            <span className="truncate">{node.name}</span>
          </Link>
          {!node.isLive && depth === 0 && <span className="text-[9px] text-white/40 font-bold shrink-0">Phase 2</span>}
          <span className="text-[10px] text-white/40 font-bold shrink-0">{node.population.toLocaleString()}</span>
        </div>
        {children.length > 0 && isOpen && (
          <div>{children.map((c) => renderNode(c, depth + 1))}</div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-0.5">
      <Link
        href="/central/analytics"
        className={`flex items-center gap-[11px] px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium mb-[3px] ${
          onAnalytics && !currentNode ? "bg-action text-white font-semibold shadow-[0_4px_10px_rgba(229,28,68,.35)]" : "text-white/[.78] hover:bg-white/[.07] hover:text-white"
        }`}
      >
        <Icon name="bars" />
        <span>Analytics</span>
        <span className="ml-auto text-[10px] text-white/40 font-bold">National</span>
      </Link>
      <div className="max-h-[420px] overflow-y-auto pr-0.5">
        {PROVINCES.map((p) => {
          const fullNode = getChildren(null).find((n) => n.id === p.id);
          return fullNode ? renderNode(fullNode, 0) : null;
        })}
      </div>
    </div>
  );
}

export default function CentralSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${collapsed ? "w-[76px] min-w-[76px]" : "w-[280px] min-w-[280px]"} h-screen sticky top-0 flex flex-col text-white border-r border-white/[.06] transition-[width] duration-200 relative`}
      style={{ background: "linear-gradient(180deg, #0B3067 0%, #081F49 100%)" }}
    >
      <button
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-6 bg-accent text-white p-1 rounded-full shadow-md hover:bg-blue-400 z-10"
      >
        <Icon name="collapse" className={`w-3.5 h-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
      </button>

      <div className={`flex gap-3 items-start pt-5 pb-[18px] border-b border-white/[.09] ${collapsed ? "px-3 justify-center" : "px-[18px]"}`}>
        <div className="w-[38px] h-[38px] rounded-[10px] bg-white/10 border border-white/[.14] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 21h18M4 21V9l8-6 8 6v12M9 21V13h6v8M4 9l8 6 8-6" />
          </svg>
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="font-bold text-[14.5px] leading-tight">Central Administration</div>
            <div className="text-[11.5px] text-white/60 mt-0.5 leading-snug">Digital Nepal Central Portal</div>
            <div className="text-[10.5px] text-accent mt-[5px] font-semibold tracking-wide flex items-center gap-[5px]">
              <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_0_3px_rgba(0,153,255,.10)]" />
              Federal Coordination
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-4 pb-2">
        <div className={`text-[10.5px] font-bold tracking-[.09em] text-white/40 px-3 pt-0.5 pb-2 uppercase ${collapsed ? "text-center px-0" : ""}`}>
          {!collapsed && "MAIN"}
        </div>
        <NavLink item={NAV[0].items[0]} pathname={pathname} collapsed={collapsed} />
        <AnalyticsTree collapsed={collapsed} />
        <NavLink item={NAV[0].items[1]} pathname={pathname} collapsed={collapsed} />

        {NAV.slice(1).map((group) => (
          <div key={group.group}>
            <div className={`text-[10.5px] font-bold tracking-[.09em] text-white/40 px-3 pt-3.5 pb-2 uppercase ${collapsed ? "text-center px-0" : ""}`}>
              {!collapsed && group.group}
            </div>
            {group.items.map((item) => <NavLink key={item.key} item={item} pathname={pathname} collapsed={collapsed} />)}
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="px-[18px] py-[13px] border-t border-white/[.09] text-[10.5px] text-white/[.34] text-center">
          Digital Nepal E-Governance System
        </div>
      )}
    </aside>
  );
}

function NavLink({ item, pathname, collapsed }: { item: NavItem; pathname: string; collapsed: boolean }) {
  const active = pathname === item.href;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={`flex items-center gap-[11px] px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium mb-[3px] transition-colors ${collapsed ? "justify-center" : ""} ${
        active ? "bg-action text-white font-semibold shadow-[0_4px_10px_rgba(229,28,68,.35)]" : "text-white/[.78] hover:bg-white/[.07] hover:text-white"
      }`}
    >
      <Icon name={item.icon} />
      {!collapsed && <span>{item.label}</span>}
      {!collapsed && item.badge && (
        <span className={`ml-auto text-[10.5px] font-bold px-[7px] py-px rounded-full ${active ? "bg-white/[.28]" : "bg-white/[.16]"}`}>{item.badge}</span>
      )}
    </Link>
  );
}
