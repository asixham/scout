import { ArrowUpRight, Bookmark, Compass, Columns3, Github, Moon, PanelLeft, Plus, Sun } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useWorkspace } from "./workspace";
import { repositories } from "@/lib/jobs";

const tabs = [
  { id: "discover", label: "Discover", icon: Compass },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "tracker", label: "Tracker", icon: Columns3 },
];

export function Header({ view }: { view: string }) {
  const { edit, entries } = useWorkspace();
  const [compact, collapse] = useState(false);
  const [sources, showSources] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const count = Object.values(entries).filter((entry) => entry.saved).length;
  return (
    <header className={compact ? "rail compact" : "rail"}>
      <div className="rail-head">
        <Link className="brand" href="/">
          <img width={37} height={35} src="/scout.svg" alt="" />
          Scout
        </Link>
        <button
          className="square collapse-nav"
          aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => collapse(!compact)}
        >
          <PanelLeft />
        </button>
      </div>
      <nav aria-label="Workspace">
        {tabs.map(({ id, label, icon: Icon }) => (
          <Link
            key={id}
            title={label}
            aria-label={label}
            aria-current={view === id ? "page" : undefined}
            href={id === "discover" ? "/" : "?view=" + id}
          >
            <Icon />
            <span>{label}</span>
            {id === "saved" && count > 0 && <small>{count}</small>}
          </Link>
        ))}
      </nav>
      <button className="primary add" onClick={() => edit()} aria-label="Add job" title="Add job">
        <Plus />
        <span>Add job</span>
      </button>
      <div className="rail-bottom">
        <button onClick={() => showSources(true)} aria-label="Job sources" title="Job sources">
          <Github />
          <span>Job sources</span>
        </button>
        <button
          onClick={() => setTheme(dark ? "light" : "dark")}
          aria-label={dark ? "Light mode" : "Dark mode"}
          title={dark ? "Light mode" : "Dark mode"}
        >
          {dark ? <Sun /> : <Moon />}
          <span>{dark ? "Light mode" : "Dark mode"}</span>
        </button>
      </div>
      <Dialog open={sources} onOpenChange={showSources}>
        <DialogContent className="editor">
          <DialogTitle>Job sources</DialogTitle>
          <DialogDescription>
            Scout checks these GitHub lists for internships and new grad jobs every 30 minutes while in use.
          </DialogDescription>
          {Object.values(repositories).map((repo) => (
            <a
              className="source-link"
              key={repo}
              href={"https://github.com/" + repo}
              target="_blank"
              rel="noreferrer"
            >
              <Github />
              {repo}
              <ArrowUpRight />
            </a>
          ))}
        </DialogContent>
      </Dialog>
    </header>
  );
}
