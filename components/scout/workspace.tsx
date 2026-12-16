"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster, toast } from "sonner";
import { type Job } from "@/lib/jobs";
import { JobDialog } from "./job-dialog";

import { moveTo, newEntry, stages, type Entry, type Stage } from "@/lib/tracker";

type Workspace = {
  entries: Record<string, Entry>;
  edit: (job?: Job) => void;
  toggle: (job: Job) => void;
  apply: (job: Job) => void;
  move: (entry: Entry, stage: Stage) => void;
  visit: (job: Job) => void;
};

const Store = createContext<Workspace | null>(null);
export function useWorkspace() {
  return useContext(Store)!;
}

const prefix = "scout:job:v1:";
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [editing, setEditing] = useState<Job | "new" | null>(null);
  const [temporary, setTemporary] = useState(false);
  const [visited, setVisited] = useState<Job | null>(null);

  useEffect(() => {
    function sync() {
      try {
        const records: Record<string, Entry> = {};
        for (const key of Object.keys(localStorage)) {
          if (!key.startsWith(prefix)) continue;
          const entry: Entry = JSON.parse(localStorage.getItem(key) || "null");
          if (entry?.job?.id && stages.includes(entry.stage)) records[entry.job.id] = entry;
        }
        setEntries(records);
      } catch {
        setTemporary(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function write(id: string, value?: Entry, previousId?: string) {
    setVisited(null);
    const key = prefix + id;
    try {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
      if (previousId && previousId !== id) localStorage.removeItem(prefix + previousId);
    } catch {
      setTemporary(true);
    }
    setEntries((prev) => {
      const copy = { ...prev };
      if (previousId) delete copy[previousId];
      if (value) copy[id] = value;
      else delete copy[id];
      return copy;
    });
  }

  function change(id: string, value: Entry | undefined, message: string) {
    const previous = entries[id];
    write(id, value);
    toast.success(message, { id, action: { label: "Undo", onClick: () => write(id, previous) } });
  }

  function toggle(job: Job) {
    const entry = entries[job.id];
    if (!entry) change(job.id, newEntry(job), "Added to Saved");
    else if (entry.stage === "Saved" && (entry.notes || !entry.job.source)) edit(job);
    else if (entry.stage === "Saved") change(job.id, undefined, "Removed from Saved");
    else
      change(
        job.id,
        { ...entry, saved: !entry.saved },
        entry.saved ? "Bookmark removed · Still in Tracker" : "Added to Saved",
      );
  }

  function apply(job: Job) {
    const existing = entries[job.id];
    if (existing?.applied) return;
    change(job.id, moveTo(existing ?? { ...newEntry(job), saved: false }, "Applied"), "Marked as applied");
  }

  function move(entry: Entry, stage: Stage) {
    if (entry.stage !== stage)
      change(
        entry.job.id,
        moveTo(entry, stage),
        stage === "Saved" ? "Moved to Saved · Application date cleared" : "Moved to " + stage,
      );
  }

  function edit(job?: Job) {
    toast.dismiss();
    setVisited(null);
    setEditing(job ?? "new");
  }

  const selected = editing === "new" || !editing ? undefined : editing;
  return (
    <Store.Provider
      value={{
        entries,
        edit,
        toggle,
        apply,
        move,
        visit: (job) => {
          toast.dismiss();
          setVisited(job);
        },
      }}
    >
      {temporary && (
        <p role="alert" className="warning">
          Browser storage is unavailable. Changes may be lost when you reload.
        </p>
      )}
      {children}
      {editing && (
        <JobDialog
          job={selected}
          entries={entries}
          entry={selected ? entries[selected.id] : undefined}
          close={() => setEditing(null)}
          save={(entry) => {
            write(entry.job.id, entry, selected?.id);
            toast.success(entry.stage === "Saved" ? "Job saved" : "Tracker updated", { id: entry.job.id });
            setEditing(null);
          }}
          remove={() => {
            if (selected) change(selected.id, undefined, "Job removed");
            setEditing(null);
          }}
        />
      )}
      {visited && !entries[visited.id]?.applied && (
        <aside className="confirmation" aria-live="polite">
          <div>
            <strong>Did you apply at {visited.company}?</strong>
            <p>{visited.role}</p>
          </div>
          <button className="primary" onClick={() => apply(visited)}>
            Mark applied
          </button>
          <button className="square" aria-label="Dismiss" onClick={() => setVisited(null)}>
            <X />
          </button>
        </aside>
      )}
      <Toaster
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        position="bottom-center"
        closeButton
        visibleToasts={1}
      />
    </Store.Provider>
  );
}
