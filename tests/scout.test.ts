// Run with npx tsx --test tests/scout.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { jobId } from "../lib/jobs";
import { parseListings, mergeListings, sources, postingDay } from "../lib/listings";
import { moveTo, newEntry } from "../lib/tracker";

const date = "2026-01-02";
const speedy = sources.find((source) => source.file === "NEW_GRAD_USA.md")!;
const simplify = sources.find((source) => source.repo === "SimplifyJobs/New-Grad-Positions")!;
const row =
  '| <a href="https://www.example.com">Example</a> | Engineer | Austin, TX | $90k/yr | <a href="https://jobs.lever.co/example/123">Apply</a> | 0d |';

test("Salary tables keep the employer domain and posting URL", () => {
  const [posting] = parseListings(row, speedy, date);
  assert.equal(posting.salary, "$90k/yr");
  assert.equal(posting.url, "https://jobs.lever.co/example/123");
  assert.equal(posting.type, "newgrad");
  assert.equal(posting.logoUrl, "example.com");
});

test("Active categories after locked rows and repeated company names are preserved", () => {
  const table = `
 <summary>Inactive roles</summary>
 <tr><td>Example</td><td>Closed</td><td>TX</td><td>🔒</td><td>3d</td></tr>
 ## Quant
 <tr><td>Acme</td><td>Analyst</td><td>NYC</br>Remote</td><td><a href="https://acme.test/1">Apply</a></td><td>1d</td></tr>
 <tr><td>↳</td><td>Engineer</td><td>LA</td><td><a href="https://acme.test/2">Apply</a></td><td>1mo</td></tr>
 <tr><td>Evil</td><td>Analyst</td><td>LA</td><td><a href="javascript:alert(1)">Apply</a></td><td>0d</td></tr>`;
  const jobs = parseListings(table, simplify, date);
  assert.deepEqual(
    jobs.map((j) => j.company),
    ["Acme", "Acme"],
  );
  assert.equal(jobs[0].location, "NYC · Remote");
  assert.equal(jobs[1].datePosted, "2025-12-03");
  assert.equal(postingDay("Dec 30", date), "2025-12-30");
});

test("Same job has a stable ID across reorder, referral parameters and apply links", () => {
  const [a, b, other] = parseListings(
    [row, row.replace("/123", "/123/apply?utm_source=test"), row.replace("/123", "/456")].join("\n"),
    speedy,
    date,
  );
  assert.equal(a.id, b.id);
  assert.deepEqual(
    mergeListings([[other, b], [a]]).map((job) => job.id),
    [other.id, a.id],
  );
  assert.notEqual(jobId("https://example.com/?job=42"), jobId("https://example.com/?job=43"));
});

test("Application date and notes survive changes until explicitly moved back to Saved", () => {
  const [posting] = parseListings(row, speedy, date);
  const initial = newEntry(posting);
  assert.equal(initial.applied, "");
  const applied = moveTo(initial, "Applied");
  assert.ok(applied.applied);
  const interviewing = moveTo(
    { ...applied, applied: date, notes: "Call Friday", saved: false },
    "Interviewing",
  );
  assert.equal(interviewing.applied, date);
  assert.equal(interviewing.saved, false);
  assert.equal(moveTo(interviewing, "Offer").applied, date);
  const saved = moveTo(interviewing, "Saved");
  assert.equal(saved.applied, "");
  assert.equal(saved.saved, true);
  assert.equal(saved.notes, "Call Friday");
});
