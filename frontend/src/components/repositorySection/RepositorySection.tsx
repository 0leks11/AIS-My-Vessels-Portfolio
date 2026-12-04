// src/components/repositorySection/RepositorySection.tsx
import React from "react";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { useGithubSummary } from "../../hooks/usePortfolioData";

interface RepositorySectionProps {
  className?: string;
}

function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toISOString().slice(0, 10);
}

function formatEventLabel(type: string): string {
  switch (type) {
    case "PushEvent":
      return "Pushed commits";
    case "CreateEvent":
      return "Created repo/branch";
    case "PullRequestEvent":
      return "Pull request";
    case "WatchEvent":
      return "Starred";
    default:
      return type.replace(/Event$/, "");
  }
}

const RepositorySection: React.FC<RepositorySectionProps> = ({ className }) => {
  const { profile, loading } = useGithubSummary();

  return (
    <section
      className={`min-w-[320px] max-w-5xl mx-auto p-6 md:p-8 bg-black text-white ${
        className || ""
      }`}
    >
      <div className="rounded-lg border border-zinc-700 bg-neutral-950 p-5 sm:p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-4">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="GitHub Avatar"
                className="w-14 h-14 rounded-full border border-zinc-600 object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-full border border-zinc-700 bg-neutral-900 flex items-center justify-center text-lg font-bold text-gray-400">
                OK
              </div>
            )}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Hardware &amp; Software Activity
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                @0leks11 ·{" "}
                {profile
                  ? `${profile.publicRepos} public repositories`
                  : loading
                  ? "Loading GitHub profile..."
                  : "GitHub profile"}
              </p>
            </div>
          </div>

          <a
            href={profile?.htmlUrl || "https://github.com/0leks11"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-zinc-600 bg-neutral-900 hover:bg-neutral-800 text-sm font-medium text-white transition-colors"
          >
            github.com/0leks11
            <ArrowUpRightIcon className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
          <div>
            <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-3">
              Recent Repositories
            </h3>
            {loading && !profile ? (
              <p className="text-sm text-gray-500">Loading repositories...</p>
            ) : profile?.recentRepos && profile.recentRepos.length > 0 ? (
              <div className="space-y-2.5">
                {profile.recentRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 rounded border border-zinc-800 bg-neutral-900/80 hover:border-zinc-500 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-sky-400 truncate">
                        {repo.name}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-gray-300 shrink-0">
                        {repo.language || "Code"}
                      </span>
                    </div>
                    {repo.description && (
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                        {repo.description}
                      </p>
                    )}
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Updated {formatShortDate(repo.pushedAt)}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                Repositories available on github.com/0leks11.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-3">
              Recent Public Activity
            </h3>
            {profile?.recentEvents && profile.recentEvents.length > 0 ? (
              <ul className="space-y-2">
                {profile.recentEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded border border-zinc-800/80 bg-neutral-900/50 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="text-emerald-400 font-medium">
                        {formatEventLabel(ev.type)}
                      </span>{" "}
                      <span className="text-gray-400">in</span>{" "}
                      <span className="text-slate-200 font-mono truncate">
                        {ev.repo?.replace(/^0leks11\//, "")}
                      </span>
                    </div>
                    <span className="text-zinc-500 shrink-0">
                      {formatShortDate(ev.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">
                Public firmware, ESP32, Rust, and Linux build activity is synced
                automatically every 15 minutes.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RepositorySection;
