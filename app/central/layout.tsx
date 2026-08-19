import type { ReactNode } from "react";
import { Suspense } from "react";
import CentralSidebar from "@/components/central/Sidebar";

export default function CentralLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense fallback={<div className="w-[280px] min-w-[280px] h-screen" style={{ background: "#0B3067" }} />}>
        <CentralSidebar />
      </Suspense>
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
