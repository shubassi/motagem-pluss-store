"use client";

import { useState } from "react";

export type GuideType = "clothing" | "jackets" | "pants" | "shoes";
export type Guide = {
  type: GuideType;
  columns: { key: string; he: string; ar: string }[];
  rows: { size: string; values: Record<string, string> }[];
  instructions: string;
  illustration: string | null;
};

type Labels = {
  tabs: Record<GuideType, string>;
  size: string;
  pending: string;
  howTo: string;
};

const ORDER: GuideType[] = ["clothing", "jackets", "pants", "shoes"];

/* Original line drawings with measurement guides (stroke = ink, guides = brand plus). */
function Illustration({ type }: { type: GuideType }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const };
  const guide = { stroke: "var(--plus)", strokeWidth: 1.6, strokeDasharray: "4 4" };
  if (type === "pants")
    return (
      <svg viewBox="0 0 200 240" className="h-full w-full text-ink" aria-hidden>
        <path {...common} d="M60 20h80l8 200h-36l-12-140-12 140H52z" />
        <line {...guide} x1="60" y1="32" x2="140" y2="32" />
        <line {...guide} x1="56" y1="70" x2="144" y2="70" />
        <line {...guide} x1="100" y1="84" x2="100" y2="218" />
      </svg>
    );
  if (type === "shoes")
    return (
      <svg viewBox="0 0 240 160" className="h-full w-full text-ink" aria-hidden>
        <path {...common} d="M30 110c0-30 30-40 52-46l40-26c10-6 22-2 26 8l10 26c30 6 52 14 52 32v12H30z" />
        <path {...common} d="M30 116h180" />
        <line {...guide} x1="30" y1="140" x2="210" y2="140" />
        <path stroke="var(--plus)" strokeWidth="1.6" d="M30 134v12M210 134v12" />
      </svg>
    );
  // tops / tracksuit tops and jackets
  return (
    <svg viewBox="0 0 220 220" className="h-full w-full text-ink" aria-hidden>
      <path {...common} d="M80 20c6 12 54 12 60 0l46 22 20 56-28 10-12-30v128H54V78l-12 30-28-10 20-56z" />
      {type === "jackets" && <path {...common} d="M110 30v176" />}
      <line {...guide} x1="56" y1="92" x2="164" y2="92" />
      <line {...guide} x1="44" y1="32" x2="44" y2="206" />
      <line {...guide} x1="142" y1="24" x2="196" y2="98" />
    </svg>
  );
}

export function SizeGuide({
  guides,
  labels,
  locale,
  initial = "clothing",
  compact = false,
}: {
  guides: Guide[];
  labels: Labels;
  locale: "he" | "ar";
  initial?: GuideType;
  compact?: boolean;
}) {
  const [tab, setTab] = useState<GuideType>(initial);
  const g = guides.find((x) => x.type === tab);
  const hasValues = g?.rows.some((r) => Object.values(r.values).some((v) => String(v).trim()));

  return (
    <div>
      <div role="tablist" aria-label={labels.size} className="flex flex-wrap gap-2">
        {ORDER.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`sg-tab-${t}`}
            aria-selected={tab === t}
            aria-controls="sg-panel"
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              tab === t ? "border-ink bg-ink text-paper" : "border-hairline text-graphite hover:border-ink hover:text-ink"
            }`}
          >
            {labels.tabs[t]}
          </button>
        ))}
      </div>

      <div id="sg-panel" role="tabpanel" aria-labelledby={`sg-tab-${tab}`} className={`mt-8 grid gap-8 ${compact ? "" : "lg:grid-cols-12"}`}>
        <div className={compact ? "" : "lg:col-span-8"}>
          {g && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[22rem] border-collapse text-center">
                <thead>
                  <tr className="border-b border-ink">
                    <th scope="col" className="py-3 pe-4 text-start font-semibold text-ink">
                      {labels.size}
                    </th>
                    {g.columns.map((c) => (
                      <th key={c.key} scope="col" className="px-3 py-3 text-sm font-medium text-graphite">
                        {locale === "he" ? c.he : c.ar}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((r) => (
                    <tr key={r.size} className="border-b border-hairline">
                      <th scope="row" className="py-3 pe-4 text-start font-semibold text-ink" dir="ltr">
                        {r.size}
                      </th>
                      {g.columns.map((c) => (
                        <td key={c.key} className="px-3 py-3 tabular-nums text-ink" dir="ltr">
                          {r.values[c.key] || "–"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!hasValues && <p className="mt-4 text-sm text-graphite">{labels.pending}</p>}
        </div>
        <div className={`${compact ? "grid grid-cols-[7rem_1fr] items-center gap-5" : "lg:col-span-4"}`}>
          <div className={`${compact ? "aspect-square" : "mx-auto aspect-square max-w-64"} rounded-2xl bg-surface p-5`}>
            {g?.illustration ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={g.illustration} alt="" className="size-full object-contain" />
            ) : (
              <Illustration type={tab} />
            )}
          </div>
          {g?.instructions && (
            <div className={compact ? "" : "mt-6"}>
              <h3 className="font-semibold text-ink">{labels.howTo}</h3>
              <p className="mt-1.5 whitespace-pre-line text-sm text-graphite">{g.instructions}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
