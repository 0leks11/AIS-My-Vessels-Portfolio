import React, { useState } from "react";
import { useComments } from "../../hooks/usePortfolioData";

const GuestbookSection: React.FC = () => {
  const { comments, loading, error, submitComment } = useComments();
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 2) {
      setSubmitStatus("Please write at least 2 characters.");
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      await submitComment({
        author: author.trim() || "Guest",
        message: message.trim(),
        website,
      });
      setMessage("");
      setSubmitStatus("Message posted.");
    } catch (err: any) {
      setSubmitStatus(err?.message || "Failed to post message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-w-[320px] max-w-5xl mx-auto p-6 md:p-8 bg-black text-white">
      <div className="rounded-lg border border-zinc-700 bg-neutral-950 p-5 sm:p-6 shadow-md">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white">Public Guestbook</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Leave feedback, a greeting, or a question in any language — all
            messages appear publicly below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={40}
              placeholder="Your name (optional)"
              className="sm:col-span-1 px-3 py-2 rounded border border-zinc-700 bg-neutral-900 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500"
            />
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div className="sm:col-span-2 flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={400}
                placeholder="Write anything in any language..."
                className="flex-1 px-3 py-2 rounded border border-zinc-700 bg-neutral-900 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-sm font-medium text-white transition-colors shrink-0"
              >
                {submitting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>

          {submitStatus && (
            <p className="text-xs text-sky-400">{submitStatus}</p>
          )}
        </form>

        {loading && comments.length === 0 ? (
          <p className="text-sm text-gray-500">Loading comments...</p>
        ) : error && comments.length === 0 ? (
          <p className="text-sm text-rose-400">{error}</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            No guest messages yet — be the first to say hello.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {comments.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded border border-zinc-800 bg-neutral-900/70"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-gray-400 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-200">
                      {c.author}
                    </span>
                    {c.country && c.country !== "XX" && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-sky-300">
                        {c.country}
                      </span>
                    )}
                  </div>
                  <span>{c.created_at.slice(0, 16).replace("T", " ")} UTC</span>
                </div>
                <p className="text-sm text-slate-100 whitespace-pre-wrap break-words">
                  {c.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default GuestbookSection;
