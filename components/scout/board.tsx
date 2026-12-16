import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Columns3,
  FileText,
  List,
  MapPin,
  Search,
} from "lucide-react";
import { CompanyLogo } from "./company-logo";
import { useWorkspace } from "./workspace";
import { stages, type Stage, type Entry } from "@/lib/tracker";

function TrackerCard({ entry }: { entry: Entry }) {
  const { job, stage, applied, notes } = entry;
  const { move, edit, visit, toggle } = useWorkspace();
  return (
    <article
      className="track-card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("application/x-scout", job.id);
      }}
    >
      <div className="track-top">
        <CompanyLogo job={job} />
        <strong>{job.company}</strong>
        <button
          className="square"
          aria-label={entry.saved ? "Unsave job" : "Save job"}
          aria-pressed={entry.saved}
          onClick={() => toggle(job)}
        >
          <Bookmark />
        </button>
      </div>
      <h2>
        <button onClick={() => edit(job)}>{job.role}</button>
      </h2>
      <div className="card-info">
        {job.location && (
          <p title={job.location}>
            <MapPin />
            {job.location}
          </p>
        )}
        {applied && (
          <p>
            <Check />
            Applied{" "}
            {new Date(applied + "T12:00:00").toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        )}
        {notes && (
          <p>
            <FileText />
            {notes}
          </p>
        )}
      </div>
      <div className="card-bottom">
        <label className={"stage " + stage}>
          <i />
          {stage}
          <ChevronDown />
          <select
            aria-label={"Stage for " + job.role}
            value={stage}
            onChange={(event) => move(entry, event.target.value as Stage)}
          >
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {job.url && (
          <a
            className="square"
            href={job.url}
            onClick={() => visit(job)}
            aria-label="Open job posting"
            title="Open job posting"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ArrowUpRight />
          </a>
        )}
      </div>
    </article>
  );
}

export function Board({ saved }: { saved: boolean }) {
  const { entries, move } = useWorkspace();
  const [search, setSearch] = useState("");
  const [list, setList] = useState(false);
  const [over, setOver] = useState<Stage>();
  const [filter, setFilter] = useState("All");
  const jobs = Object.values(entries).filter((entry) => !saved || entry.saved);
  const results = jobs
    .filter(
      (entry) =>
        (filter === "All" || (filter === "Applications" ? !!entry.applied : entry.stage === filter)) &&
        [entry.job.company, entry.job.role, entry.job.location, entry.notes].some((v) =>
          v.toLowerCase().includes(search.toLowerCase().trim()),
        ),
    )
    .sort((a, b) => b.updated - a.updated);
  return (
    <section className={saved ? "wrap workspace" : "wrap workspace wide"}>
      <h1>{saved ? "Saved jobs" : "Application tracker"}</h1>
      <p>
        {saved
          ? "Your bookmarks live in this browser."
          : "Track your progress, dates and notes in this browser."}
      </p>
      <div className="board-tools">
        <label className="board-search">
          <Search />
          <input
            type="search"
            aria-label="Search jobs"
            placeholder="Search jobs and notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select aria-label="Filter by stage" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All stages ({jobs.length})</option>
          <option value="Applications">All applications ({jobs.filter((j) => j.applied).length})</option>
          {stages.map((s) => (
            <option key={s} value={s}>
              {s} ({jobs.filter((j) => j.stage === s).length})
            </option>
          ))}
        </select>
        {!saved && (
          <div className="layout-toggle">
            <button aria-label="Board view" aria-pressed={!list} onClick={() => setList(false)}>
              <Columns3 />
            </button>
            <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
              <List />
            </button>
          </div>
        )}
      </div>
      {saved || list ? (
        <div className={saved ? "saved-grid" : "tracker-list"}>
          {results.map((entry) => (
            <TrackerCard key={entry.job.id} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="lanes" onDragEnd={() => setOver(undefined)}>
          {stages.map((stage) => {
            const cards = results.filter((entry) => entry.stage === stage);
            return (
              <section
                key={stage}
                className={"lane " + stage + (over === stage ? " over" : "")}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(stage);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(undefined);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const entry = entries[e.dataTransfer.getData("application/x-scout")];
                  if (entry) move(entry, stage);
                  setOver(undefined);
                }}
              >
                <h2>
                  <i />
                  {stage}
                  <span>{cards.length}</span>
                </h2>
                {cards.map((entry) => (
                  <TrackerCard key={entry.job.id} entry={entry} />
                ))}
                {!cards.length && <div className="drop-zone">No jobs</div>}
              </section>
            );
          })}
        </div>
      )}
      {!results.length && (
        <div className="empty">
          <h2>{jobs.length ? "No matching jobs" : saved ? "No saved jobs yet" : "Start tracking jobs"}</h2>
          {jobs.length ? (
            <button
              className="plain"
              onClick={() => {
                setSearch("");
                setFilter("All");
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link className="primary" href="/">
              Discover jobs
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
