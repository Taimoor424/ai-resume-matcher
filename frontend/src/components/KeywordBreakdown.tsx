import { Check, Plus } from "lucide-react";

const GROUPS = {
  missing: {
    title: "Missing from your resume",
    empty: "Nothing missing. Every key term appears in your resume.",
    Icon: Plus,
    icon: "text-gap",
    pill: "border-gap/40 bg-gap-soft",
  },
  matched: {
    title: "Found in your resume",
    empty: "None of the key terms appear in your resume yet.",
    Icon: Check,
    icon: "text-good",
    pill: "border-good/40 bg-good-soft",
  },
};

function KeywordGroup({ kind, keywords }: { kind: keyof typeof GROUPS; keywords: string[] }) {
  const { title, empty, Icon, icon, pill } = GROUPS[kind];
  return (
    <section>
      <h3 className="flex items-center gap-2 font-medium">
        <Icon size={18} className={icon} aria-hidden />
        {title}
        <span className="text-muted">{keywords.length}</span>
      </h3>
      {keywords.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <li
              key={keyword}
              className={`rounded-full border px-3 py-1 text-sm wrap-anywhere ${pill}`}
            >
              {keyword}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

export function KeywordBreakdown({ matched, missing }: { matched: string[]; missing: string[] }) {
  const total = matched.length + missing.length;
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-medium">Key term coverage</h3>
          <p className="text-sm text-muted">
            {matched.length} of {total} found
          </p>
        </div>
        <div className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {matched.length > 0 && (
            <div className="bg-good" style={{ flexGrow: matched.length }} title={`Found: ${matched.length}`} />
          )}
          {missing.length > 0 && (
            <div className="bg-gap" style={{ flexGrow: missing.length }} title={`Missing: ${missing.length}`} />
          )}
        </div>
      </div>
      <KeywordGroup kind="missing" keywords={missing} />
      <KeywordGroup kind="matched" keywords={matched} />
      <p className="text-sm text-muted">
        Each list starts with the terms that carry the most weight in the job description.
      </p>
    </div>
  );
}
