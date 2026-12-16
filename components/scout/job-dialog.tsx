import { useState } from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { isWebUrl, jobId, jobTypes, today, type Job } from "@/lib/jobs";
import { CompanyLogo } from "./company-logo";
import { stages, type Entry, type Stage } from "@/lib/tracker";

type Props = {
  job?: Job;
  entry?: Entry;
  entries: Record<string, Entry>;
  close: () => void;
  remove: () => void;
  save: (entry: Entry) => void;
};

export function JobDialog({ job, entries, entry, close, remove, save }: Props) {
  const [visited, setVisited] = useState(false);
  const [stage, setStage] = useState<Stage>(entry?.stage ?? "Saved");
  const [date, setDate] = useState(entry?.applied || today());
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const manual = !job?.source;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="editor">
        <DialogTitle>{job ? "Job details" : "Add a job"}</DialogTitle>
        <DialogDescription className="sr-only">
          Edit the application stage and your personal notes.
        </DialogDescription>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const text = (name: string) => String(form.get(name) || "").trim();
            const url = text("url");
            if (manual && (!text("company") || !text("role"))) return setError("Enter a company and role.");
            if (url && !isWebUrl(url)) return setError("Use a link starting with https:// or http://.");
            const id =
              manual && job?.url !== url
                ? url
                  ? jobId(url)
                  : crypto.randomUUID()
                : (job?.id ?? crypto.randomUUID());
            if (job?.id !== id && entries[id]) return setError("This link is already on your tracker.");
            const listing: Job = manual
              ? {
                  id,
                  company: text("company"),
                  role: text("role"),
                  location: text("location"),
                  url,
                  type: text("type") as Job["type"],
                  source: "",
                  salary: "",
                  datePosted: "",
                  isFaang: false,
                  logoUrl: "",
                }
              : job;
            save({
              job: listing,
              stage,
              saved: stage === "Saved" || (entry?.saved ?? false),
              notes: text("notes"),
              applied: stage === "Saved" ? "" : date,
              updated: Date.now(),
            });
          }}
        >
          {manual ? (
            <>
              <label>
                Company
                <input required name="company" defaultValue={job?.company} placeholder="Company name" />
              </label>
              <label>
                Role
                <input required name="role" defaultValue={job?.role} placeholder="Job title" />
              </label>
              <div className="pair">
                <label>
                  Location
                  <input name="location" defaultValue={job?.location} placeholder="Optional" />
                </label>
                <label>
                  Job type
                  <select name="type" defaultValue={job?.type ?? "other"}>
                    {Object.entries(jobTypes).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Job link
                <input name="url" type="url" defaultValue={job?.url} placeholder="https://…" />
              </label>
            </>
          ) : (
            <div className="job-details">
              <CompanyLogo job={job} />
              <div>
                <strong>{job.role}</strong>
                <p>
                  {job.company} · {job.location}
                </p>
                <p>{[jobTypes[job.type], job.salary, job.datePosted].filter(Boolean).join(" · ")}</p>
                <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={() => setVisited(true)}>
                  View posting <ArrowUpRight />
                </a>
                <a href={"https://github.com/" + job.source} target="_blank" rel="noopener noreferrer">
                  Source on GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
          )}
          {visited && stage === "Saved" && (
            <div className="pair">
              Did you apply?
              <button type="button" className="plain" onClick={() => setStage("Applied")}>
                Set stage to Applied
              </button>
            </div>
          )}
          <div className="pair">
            <label>
              Stage
              <select
                aria-label="Stage"
                value={stage}
                onChange={(event) => setStage(event.target.value as Stage)}
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {stage !== "Saved" && (
              <label>
                Applied on
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  max={today()}
                />
              </label>
            )}
          </div>
          {stage === "Saved" && entry?.applied && (
            <p className="error">Moving back to Saved clears the application date.</p>
          )}
          <label>
            Notes
            <textarea
              name="notes"
              rows={4}
              placeholder="Contacts, interviews, follow-ups…"
              defaultValue={entry?.notes}
            />
          </label>
          <small>Saved in this browser on this device.</small>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            {entry && (
              <button
                type="button"
                className="danger"
                onClick={() => (confirm ? remove() : setConfirm(true))}
              >
                <Trash2 />
                {confirm ? "Confirm removal" : "Remove"}
              </button>
            )}
            <button type="button" className="plain" onClick={close}>
              Cancel
            </button>
            <button className="primary">
              {entry ? "Save changes" : stage === "Saved" ? "Save job" : "Add to tracker"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
