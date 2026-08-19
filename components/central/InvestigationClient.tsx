"use client";

import { useState } from "react";
import { CITIZENS, HOUSEHOLDS, EMPLOYMENT, ID_CARDS, FAMILY_LINKS } from "@/lib/central/mockData";
import { Panel, Pill, Callout, IconWarn } from "./Primitives";

const CASES = [
  {
    id: "NP-INV-2026-0041",
    citizenId: "cit-001",
    authority: "Nepal Police, Jhapa District Office",
    legalBasis: "Warrant #JHA-2026-118",
    opened: "2026-08-15",
    status: "active" as const,
  },
  {
    id: "NP-INV-2026-0039",
    citizenId: "cit-002",
    authority: "Nyayik Samiti, Kummayak R.M.",
    legalBasis: "Committee referral #KMY-22",
    opened: "2026-08-10",
    status: "pending" as const,
  },
  {
    id: "NP-INV-2026-0022",
    citizenId: "cit-001",
    authority: "Nepal Police, Morang District Office",
    legalBasis: "Warrant #MOR-2026-071",
    opened: "2026-07-20",
    closed: "2026-07-28",
    status: "closed" as const,
  },
];

const STATUS_STYLE = {
  active: { pill: "red" as const, label: "Active · Unlocked", iconBg: "bg-danger-dim", iconFg: "text-danger" },
  pending: { pill: "amber" as const, label: "Pending Review", iconBg: "bg-warning-dim", iconFg: "text-warning" },
  closed: { pill: "gray" as const, label: "Closed", iconBg: "bg-[#F2F4F7]", iconFg: "text-muted" },
};

export default function InvestigationClient() {
  const [activeCaseId, setActiveCaseId] = useState<string | null>("NP-INV-2026-0041");
  const [formCitizenQuery, setFormCitizenQuery] = useState("Ram Bahadur Thapa (cit-001)");

  const unlockedCase = CASES.find((c) => c.id === activeCaseId);
  const unlockedCitizen = unlockedCase ? CITIZENS.find((c) => c.id === unlockedCase.citizenId) : undefined;
  const household = unlockedCitizen ? HOUSEHOLDS.find((h) => h.id === unlockedCitizen.household_id) : undefined;
  const employment = unlockedCitizen ? EMPLOYMENT.find((e) => e.citizen_id === unlockedCitizen.id) : undefined;
  const cards = unlockedCitizen ? ID_CARDS.filter((c) => c.citizen_id === unlockedCitizen.id) : [];
  const family = unlockedCitizen ? FAMILY_LINKS.filter((f) => f.citizen_id === unlockedCitizen.id) : [];

  return (
    <>
      <Callout tone="red" icon={IconWarn}>
        <b>Restricted workflow.</b> A valid legal basis (warrant / court order / referral reference) is required to open a case. All access is view-only — no edit or delete controls exist anywhere in this flow — and is reviewable by the Data Governance Board at any time.
      </Callout>

      {/* Case list */}
      <div className="h-[26px]" />
      <div className="flex items-center justify-between gap-3.5 flex-wrap mb-3.5">
        <div>
          <div className="text-[17px] font-bold text-ink flex items-center gap-2">
            <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
            Open &amp; Recent Cases
          </div>
          <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">
            {CASES.filter((c) => c.status !== "closed").length} active · {CASES.filter((c) => c.status === "closed").length} closed in the last 30 days
          </div>
        </div>
      </div>

      <Panel>
        {CASES.map((c) => {
          const citizen = CITIZENS.find((x) => x.id === c.citizenId);
          const s = STATUS_STYLE[c.status];
          return (
            <div key={c.id} className="flex items-center gap-4 px-5 py-4 border-b border-linesoft last:border-none hover:bg-[#FAFBFD]">
              <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${s.iconBg} ${s.iconFg}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[19px] h-[19px]">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="font-bold text-[13.5px]">Case #{c.id} — {citizen?.name_en}</div>
                <div className="text-[11.5px] text-muted2 mt-0.5 flex gap-3 flex-wrap">
                  <span>Requesting authority: {c.authority}</span>
                  <span>Legal basis: {c.legalBasis}</span>
                  <span>{c.closed ? `Closed: ${c.closed}` : `Opened: ${c.opened}`}</span>
                </div>
              </div>
              <Pill tone={s.pill}>{s.label}</Pill>
              <button
                onClick={() => c.status !== "closed" && setActiveCaseId(c.id)}
                className={`px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold ${c.status === "active" ? "bg-navy-800 text-white" : "border border-line bg-white"}`}
              >
                {c.status === "active" ? "View Record" : c.status === "pending" ? "View Case" : "View Log"}
              </button>
            </div>
          );
        })}
      </Panel>

      {/* New case form */}
      <div className="h-[34px]" />
      <div className="mb-3.5">
        <div className="text-[17px] font-bold text-ink flex items-center gap-2">
          <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
          Open a New Investigation Case
        </div>
        <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">All fields below are required before a record can be unlocked</div>
      </div>

      <Panel className="p-[22px]">
        <StepTrack current={2} />

        <div className="grid grid-cols-2 gap-4 max-[800px]:grid-cols-1">
          <Field label="Case / Reference Number" required>
            <input defaultValue="NP-INV-2026-0042" className="field-input" />
          </Field>
          <Field label="Requesting Authority" required>
            <select className="field-input">
              <option>Nepal Police</option>
              <option>National Investigation Department</option>
              <option>Nyayik Samiti (Judicial Committee)</option>
              <option>National Privacy Commission</option>
              <option>Other government agency</option>
            </select>
          </Field>
          <Field label="Legal Basis" required hint="A scanned copy or reference must be attached / on file with the requesting office.">
            <input placeholder="Warrant number, court order reference, or referral ID" className="field-input" />
          </Field>
          <Field label="Requesting Officer Name & Badge / ID" required>
            <input placeholder="e.g. Insp. Bikash Rana, Badge #4021" className="field-input" />
          </Field>
          <div className="col-span-2 max-[800px]:col-span-1">
            <Field label="Reason for Lookup" required>
              <textarea placeholder="Describe the investigative purpose for accessing this citizen's full record…" className="field-input min-h-[74px] resize-y" />
            </Field>
          </div>
          <div className="col-span-2 max-[800px]:col-span-1">
            <Field label="Citizen to Investigate" required hint="Full record unlocks only for this specific citizen under this case number.">
              <input value={formCitizenQuery} onChange={(e) => setFormCitizenQuery(e.target.value)} className="field-input" />
            </Field>
          </div>
        </div>

        <div className="h-1.5" />
        <Callout tone="amber" icon={IconWarn}>
          By submitting, you confirm the legal basis provided is valid. This action, your identity, and every subsequent field view will be permanently recorded in the Audit Log and reported to the Data Governance Board.
        </Callout>

        <div className="flex gap-2.5 justify-end mt-4">
          <button className="px-4 py-2.5 rounded-[9px] text-[13px] font-semibold border border-line bg-white">Cancel</button>
          <button
            onClick={() => setActiveCaseId("NP-INV-2026-0041")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold bg-action text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[15px] h-[15px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 10-8 0v4h8z" /></svg>
            Submit &amp; Unlock Record
          </button>
        </div>
      </Panel>

      {/* Unlocked record */}
      {unlockedCitizen && unlockedCase?.status === "active" && (
        <>
          <div className="h-[34px]" />
          <div className="mb-3.5">
            <div className="text-[17px] font-bold text-ink flex items-center gap-2">
              <span className="w-[7px] h-[7px] rounded-[2px] bg-action" />
              Unlocked Record — Case #{unlockedCase.id}
            </div>
            <div className="text-[12.5px] text-muted2 mt-0.5 font-medium">Full unmasked view, tied to this case only</div>
          </div>

          <div className="flex items-center gap-3.5 px-5 py-4 rounded-lg border border-[#F6C4C0]" style={{ background: "linear-gradient(90deg, #FDEDEC, #FDF3F2)" }}>
            <div className="w-[42px] h-[42px] rounded-[10px] bg-danger text-white flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-[21px] h-[21px]"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 10-8 0v4h8z" /></svg>
            </div>
            <div className="flex-1">
              <div className="font-extrabold text-[14px]">{unlockedCitizen.name_en} — {unlockedCitizen.id} — full record unmasked for this case</div>
              <div className="text-[12px] text-muted mt-0.5">Unlocked by Ganga Devi Sharma (Central Admin) · Case {unlockedCase.id} · {unlockedCase.authority} · Since {unlockedCase.opened} 14:02</div>
            </div>
            <button onClick={() => setActiveCaseId(null)} className="px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold border border-line bg-white">Close Case</button>
          </div>

          <div className="h-[18px]" />
          <Panel>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    {["Field", "Value (unmasked)", "Category"].map((h) => (
                      <th key={h} className="text-left text-[11.5px] font-bold uppercase tracking-wide text-muted2 px-5 py-2.5 border-b border-line bg-[#FAFBFC]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <Row f="NID (unmasked)" v={`0192${Math.floor(Math.random() * 900000 + 100000)}`} cat="Identity" tone="red" />
                  <Row f="Citizenship No." v={unlockedCitizen.citizenship_number} cat="Identity" tone="red" />
                  <Row f="Date of birth" v={unlockedCitizen.dob} cat="Identity" tone="red" />
                  <Row f="GPS location" v={`${unlockedCitizen.latitude.toFixed(3)}, ${unlockedCitizen.longitude.toFixed(3)} — ${unlockedCitizen.tole}`} cat="Location" tone="amber" />
                  <Row f="Household members" v={`${family.length} linked`} cat="Family" tone="blue" />
                  <Row f="Employment" v={employment ? `${employment.category.replace(/_/g, " ")} · ${employment.income_band.replace(/_/g, " ")}` : "—"} cat="Economic" tone="gray" />
                  <Row f="Poverty class" v={household?.poverty_class || "—"} cat="Economic" tone="gray" />
                  <Row f="ID cards issued" v={cards.length ? cards.map((c) => `${c.card_type} — ${c.status}`).join(", ") : "None"} cat="Records" tone="gray" />
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="text-[11.5px] text-muted2 text-center py-5">
            Every row view above is individually logged · No edit, delete, or export action exists on this page · This case auto-expires and re-locks after 30 days unless renewed
          </div>
        </>
      )}

      <style jsx global>{`
        .field-input {
          border: 1px solid #E4E7EC; border-radius: 9px; padding: 10px 12px; font-size: 13px;
          font-family: inherit; color: #101828; background: #fff; width: 100%;
        }
        .field-input:focus { outline: 2px solid #0099FF; outline-offset: 1px; border-color: #0099FF; }
      `}</style>
    </>
  );
}

function StepTrack({ current }: { current: number }) {
  const steps = ["Case Details", "Citizen Identification", "Review & Unlock"];
  return (
    <div className="flex items-center mb-[26px]">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const isCurrent = n === current;
        return (
          <div key={label} className="flex items-center gap-2.5 flex-1">
            <div className={`w-[30px] h-[30px] rounded-full flex items-center justify-center font-extrabold text-[13px] shrink-0 border-2 ${
              done ? "bg-success text-white border-success" : isCurrent ? "bg-action text-white border-action" : "bg-[#F2F4F7] text-muted2 border-line"
            }`}>
              {done ? "✓" : n}
            </div>
            <div className={`text-[12.5px] font-bold ${done || isCurrent ? "text-ink" : "text-muted"}`}>{label}</div>
            {n < steps.length && <div className={`flex-1 h-0.5 mx-1 ${done ? "bg-success" : "bg-line"}`} />}
          </div>
        );
      })}
    </div>
  );
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12.5px] font-bold text-ink">{label} {required && <span className="text-danger">*</span>}</label>
      {children}
      {hint && <span className="text-[11px] text-muted2 font-medium">{hint}</span>}
    </div>
  );
}

function Row({ f, v, cat, tone }: { f: string; v: string; cat: string; tone: "red" | "amber" | "blue" | "gray" }) {
  return (
    <tr className="hover:bg-[#FAFBFD]">
      <td className="px-5 py-3.5 border-b border-linesoft">{f}</td>
      <td className="px-5 py-3.5 border-b border-linesoft font-bold font-mono">{v}</td>
      <td className="px-5 py-3.5 border-b border-linesoft"><Pill tone={tone}>{cat}</Pill></td>
    </tr>
  );
}
