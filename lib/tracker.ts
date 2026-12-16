import { today, type Job } from "./jobs";
export const stages = ["Saved", "Applied", "Interviewing", "Offer", "Closed"] as const;
export type Stage = (typeof stages)[number];
export type Entry = {
  job: Job;
  saved: boolean;
  stage: Stage;
  applied: string;
  notes: string;
  updated: number;
};

export function moveTo(entry: Entry, stage: Stage): Entry {
  return {
    ...entry,
    stage,
    saved: stage === "Saved" || entry.saved,
    applied: stage === "Saved" ? "" : entry.applied || today(),
    updated: Date.now(),
  };
}

export function newEntry(job: Job): Entry {
  return { job, stage: "Saved", saved: true, notes: "", applied: "", updated: Date.now() };
}
