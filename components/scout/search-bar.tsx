import { ArrowUp, Search, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import type { UpdateFilters } from "./filter-bar";

export function SearchBar({ params, update }: { params: URLSearchParams; update: UpdateFilters }) {
  const q = params.get("q") || "";
  const place = params.get("location") || "";
  const [query, setQuery] = useState(q);
  const [location, setLocation] = useState(place);
  useEffect(() => {
    setQuery(q);
    setLocation(place);
  }, [q, place]);
  return (
    <section className="hero">
      <div className="wrap">
        <img src="/ramble.svg" className="mascot" width={110} height={72} alt="" />
        <h1>Where to next?</h1>
        <form
          className="job-search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: query.trim(), location: location.trim() });
          }}
        >
          <label>
            <Search />
            <input
              aria-label="Job title or company"
              type="search"
              placeholder="Search jobs or companies"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value && q) update({ q: "" });
              }}
            />
          </label>
          <label>
            <MapPin />
            <input
              aria-label="Location"
              type="search"
              placeholder="Location"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (!e.target.value && place) update({ location: "" });
              }}
            />
          </label>
          <button className="primary" aria-label="Search jobs" title="Search jobs">
            <ArrowUp />
          </button>
        </form>
      </div>
    </section>
  );
}
