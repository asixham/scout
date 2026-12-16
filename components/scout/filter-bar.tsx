import {
  ArrowDownUp,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  Laptop,
  Star,
  type LucideIcon,
} from "lucide-react";

export type UpdateFilters = (changes: Record<string, string>) => void;

function Filter({
  icon: Icon,
  label,
  options,
  value,
  change,
}: {
  icon: LucideIcon;
  label: string;
  options: Record<string, string>;
  value: string;
  change: (s: string) => void;
}) {
  return (
    <label className="filter" data-active={!!value}>
      <Icon />
      {options[value] || options[""]}
      <ChevronDown />
      <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FilterBar({ params, update }: { params: URLSearchParams; update: UpdateFilters }) {
  return (
    <div className="filters">
      <Filter
        icon={BriefcaseBusiness}
        label="Job type"
        options={{ "": "Job type", internship: "Internships", newgrad: "New grad" }}
        value={params.get("type") || ""}
        change={(type) => update({ type })}
      />
      <Filter
        icon={CalendarDays}
        label="Date posted"
        options={{ "": "Date posted", "1": "Today", "7": "Past week", "30": "Past month" }}
        value={params.get("days") || ""}
        change={(days) => update({ days })}
      />
      {(
        [
          ["remote", "Remote", Laptop],
          ["faang", "FAANG+", Star],
        ] as const
      ).map(([key, label, Icon]) => {
        const on = params.get(key) === "true";
        return (
          <button
            key={key}
            className="filter"
            data-active={on}
            aria-pressed={on}
            onClick={() => update({ [key]: on ? "" : "true" })}
          >
            {on ? <Check /> : <Icon />}
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Sort({ params, update }: { params: URLSearchParams; update: UpdateFilters }) {
  return (
    <Filter
      icon={ArrowDownUp}
      label="Sort jobs"
      options={{ "": "Newest first", oldest: "Oldest first", company: "Company A–Z" }}
      value={params.get("sort") || ""}
      change={(sort) => update({ sort })}
    />
  );
}
