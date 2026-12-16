import { ArrowUpRight, Bookmark, Check, CircleCheck } from "lucide-react";
import { jobTypes, type Job } from "@/lib/jobs";
import { CompanyLogo } from "./company-logo";
import { useWorkspace } from "./workspace";

function age(date: string, now: string) {
  if (!date) return "";
  const days = Math.round((Date.parse(now) - Date.parse(date)) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days >= 30) return Math.floor(days / 30) + "mo ago";
  return days + "d ago";
}

export function ListingCard({ job, now }: { job: Job; now: string }) {
  const { entries, edit, toggle, apply, visit } = useWorkspace();
  const entry = entries[job.id];
  const bookmark = entry?.saved ? "Unsave job" : "Save job";
  return (
    <article className="listing">
      <CompanyLogo job={job} />
      <div className="listing-info">
        <div className="byline">
          <strong>{job.company}</strong>
          <span title={job.datePosted}>{age(job.datePosted, now)}</span>
        </div>
        <h2>
          <button onClick={() => edit(job)}>{job.role}</button>
        </h2>
        <div className="metadata">
          {job.location && <span title={job.location}>{job.location}</span>}
          <span>{jobTypes[job.type]}</span>
          {job.salary && <span>{job.salary}</span>}
        </div>
      </div>
      <div className="listing-actions">
        {entry?.applied ? (
          <button className="status" title={"Applied on " + entry.applied} onClick={() => edit(job)}>
            <Check />
            {entry.stage}
          </button>
        ) : (
          <button
            className="square"
            title="Mark as applied"
            aria-label="Mark as applied"
            onClick={() => apply(job)}
          >
            <CircleCheck />
          </button>
        )}
        <button
          className="square"
          title={bookmark}
          aria-label={bookmark}
          aria-pressed={!!entry?.saved}
          onClick={() => toggle(job)}
        >
          <Bookmark />
        </button>
        <a
          className="apply"
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => visit(job)}
        >
          {entry?.applied ? "View" : "Apply"}
          <ArrowUpRight />
        </a>
      </div>
    </article>
  );
}
