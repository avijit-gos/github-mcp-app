/** @format */
import { useState } from "react";
import { ThemeProvider, useToolContext } from "mcp-use/react";
import "./view.css";

type Filter = "all" | "ready" | "draft";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ready", label: "Ready" },
  { key: "draft", label: "Draft" },
];

function timeAgo(iso: string): string {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  const units: [string, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [name, size] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

// Falls back to the user's initial if the avatar can't load (e.g. blocked by CSP)
function Avatar({ login, src }: { login: string; src: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className='pr-avatar pr-avatar-fallback' aria-hidden='true'>
        {login.charAt(0)}
      </div>
    );
  }

  return (
    <img
      className='pr-avatar'
      src={src}
      alt=''
      width={32}
      height={32}
      onError={() => setFailed(true)}
    />
  );
}

function PullRequestsContent() {
  const view = useToolContext<"get-repository-pull-requests">();
  const [filter, setFilter] = useState<Filter>("all");

  if (view.status === "error") {
    return (
      <div className='pr-root'>
        <div className='pr-state pr-error'>
          Failed to load pull requests: {view.error.message}
        </div>
      </div>
    );
  }

  const owner = view.toolInput?.owner;
  const repo = view.toolInput?.repo;
  const repoLabel = owner && repo ? `${owner}/${repo}` : "";

  // The view mounts before the tool result arrives
  if (view.status === "pending") {
    return (
      <div className='pr-root'>
        <div className='pr-state'>
          Loading pull requests{repoLabel ? ` for ${repoLabel}` : ""}…
        </div>
      </div>
    );
  }

  const all = view.toolOutput.pull_requests;
  const visible = all.filter((pr) =>
    filter === "all" ? true : filter === "draft" ? pr.draft : !pr.draft
  );

  return (
    <div className='pr-root'>
      <header className='pr-header'>
        <h2 className='pr-heading'>
          Pull requests ({all.length})
          {repoLabel && <span className='pr-repo'>{repoLabel}</span>}
        </h2>
        <div className='pr-filters'>
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type='button'
              className='pr-filter'
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
      </header>

      {visible.length === 0 ? (
        <div className='pr-state'>No pull requests to show.</div>
      ) : (
        <ul className='pr-list'>
          {visible.map((pr) => {
            // The list-PRs API doesn't return these, so they're often null/undefined
            const hasDiffStats = pr.additions != null || pr.deletions != null;
            const stats = [
              pr.commits != null && `${pr.commits} commits`,
              pr.changed_files != null && `${pr.changed_files} files`,
              pr.comments != null && `${pr.comments} comments`,
              pr.review_comments != null &&
                `${pr.review_comments} review comments`,
            ].filter(Boolean);

            return (
              <li key={pr.id} className='pr-card'>
                <Avatar login={pr.user.login} src={pr.user.avatar_url} />
                <div className='pr-main'>
                  <div className='pr-title-row'>
                    <a
                      className='pr-title'
                      href={pr.html_url}
                      target='_blank'
                      rel='noreferrer'>
                      {pr.title}
                    </a>
                    <span
                      className={`pr-badge ${
                        pr.state === "open" ? "pr-badge-open" : ""
                      }`}>
                      {pr.merged_at ? "merged" : pr.state}
                    </span>
                    {pr.draft && (
                      <span className='pr-badge pr-badge-draft'>draft</span>
                    )}
                  </div>

                  <div className='pr-meta'>
                    <span>#{pr.number}</span>
                    <span>by {pr.user.login}</span>
                    <span>opened {timeAgo(pr.created_at)}</span>
                    <span>updated {timeAgo(pr.updated_at)}</span>
                  </div>

                  <div className='pr-meta'>
                    <code>{pr.head.ref}</code>
                    <span>→</span>
                    <code>{pr.base.ref}</code>
                  </div>

                  {pr.body && <p className='pr-body'>{pr.body}</p>}

                  {(hasDiffStats || stats.length > 0) && (
                    <div className='pr-meta'>
                      {hasDiffStats && (
                        <span>
                          <span className='pr-add'>+{pr.additions ?? 0}</span>{" "}
                          <span className='pr-del'>−{pr.deletions ?? 0}</span>
                        </span>
                      )}
                      {stats.map((s) => (
                        <span key={String(s)}>{s}</span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function PullRequestsView() {
  return (
    <ThemeProvider>
      <PullRequestsContent />
    </ThemeProvider>
  );
}
