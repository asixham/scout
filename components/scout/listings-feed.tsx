"use client";

import { useSearchParams } from "next/navigation";
import useSWRInfinite from "swr/infinite";
import { type Job } from "@/lib/jobs";
import { SearchBar } from "./search-bar";
import { FilterBar, Sort, type UpdateFilters } from "./filter-bar";
import { ListingCard } from "./listing-card";
import { ListingSkeleton } from "./listing-skeleton";

type Page = { listings: Job[]; total: number; totalPages: number; now: string };
async function fetchPage(url: string): Promise<Page> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to load jobs");
  return response.json();
}

export function ListingsFeed() {
  const params = useSearchParams();
  const update: UpdateFilters = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
    window.history.replaceState(null, "", next.size ? "/?" + next : "/");
  };
  const api = new URLSearchParams(params);
  api.set("search", params.get("q") || "");
  api.delete("q");
  const { data, error, isLoading, isValidating, size, setSize, mutate } = useSWRInfinite<Page>(
    (index, prev) => (prev && index >= prev.totalPages ? null : `/api/listings?${api}&page=${index + 1}`),
    fetchPage,
    { revalidateOnFocus: false, revalidateFirstPage: false },
  );
  const first = data?.[0];
  const filtered = ["q", "location", "days", "type", "faang", "remote"].some((k) => params.get(k));
  const clear = () => update({ q: "", location: "", type: "", faang: "", days: "", remote: "" });
  return (
    <>
      <SearchBar params={params} update={update} />
      <section className="wrap feed">
        <div className="toolbar">
          <FilterBar params={params} update={update} />
          {filtered && (
            <button className="clear" onClick={clear}>
              Clear all
            </button>
          )}
        </div>
        <div className="summary-row">
          <h2 aria-live="polite">
            {first ? (
              <>
                {" "}
                {filtered ? "Results" : "Job feed"} <span>{first.total.toLocaleString("en-US")}</span>
              </>
            ) : (
              "Job feed"
            )}
          </h2>
          <Sort params={params} update={update} />
        </div>
        <div className="listings">
          {isLoading && Array.from({ length: 6 }, (_, i) => <ListingSkeleton key={i} />)}
          {data?.map((page) =>
            page.listings.map((job) => <ListingCard key={job.id} job={job} now={page.now} />),
          )}
        </div>
        {error ? (
          <div className="empty">
            <p>Couldn’t load jobs from GitHub.</p>
            <button className="plain" onClick={() => mutate()}>
              Try again
            </button>
          </div>
        ) : first?.total === 0 ? (
          <div className="empty">
            <h2>No jobs match your search</h2>
            <button className="plain" onClick={clear}>
              Clear filters
            </button>
          </div>
        ) : (
          first &&
          size < first.totalPages && (
            <button className="plain load" disabled={isValidating} onClick={() => setSize(size + 1)}>
              {isValidating ? "Loading…" : "Load more jobs"}
            </button>
          )
        )}
      </section>
    </>
  );
}
