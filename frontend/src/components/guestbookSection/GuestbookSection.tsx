import React, { useLayoutEffect, useRef, useState } from "react";
import { useComments, verifyChatOwner } from "../../hooks/usePortfolioData";
import { GuestComment } from "../../types/vesselTypes";

const field = "min-w-0 rounded border border-zinc-700 bg-neutral-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none";

const GuestbookSection: React.FC = () => {
  const { comments, loading, loadingOlder, error, submitComment, hasMore, reload, loadOlder } = useComments();
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [reply, setReply] = useState<GuestComment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");
  const [ownerToken, setOwnerToken] = useState("");
  // This URL only shows the form; the API still verifies the owner token.
  const ownerEntry = new URLSearchParams(window.location.search).get("owner") === "1";
  const [loginValue, setLoginValue] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const section = useRef<HTMLElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const atBottom = useRef(true);
  const previousHeight = useRef<{ height: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (ownerEntry && window.location.hash === "#public-chat") section.current?.scrollIntoView?.();
  }, [ownerEntry]);

  useLayoutEffect(() => {
    const box = messages.current;
    if (!box) return;
    if (previousHeight.current) {
      box.scrollTop = previousHeight.current.top + box.scrollHeight - previousHeight.current.height;
      previousHeight.current = null;
    } else if (atBottom.current) {
      box.scrollTop = box.scrollHeight;
    }
  }, [comments]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!loginValue.trim() || signingIn) return;
    setSigningIn(true);
    setLoginError("");
    try {
      await verifyChatOwner(loginValue.trim());
      // In memory only. Never store an owner credential in browser storage.
      setOwnerToken(loginValue.trim());
      setLoginValue("");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || message.trim().length < 2) return;
    setSubmitting(true);
    setSubmitStatus("");
    try {
      const posted = await submitComment({ author: author.trim() || "Guest", message: message.trim(), website, replyTo: reply?.id ?? null }, ownerToken);
      setMessage("");
      setReply(null);
      if (posted && messages.current) {
        atBottom.current = true;
        messages.current.scrollTop = messages.current.scrollHeight;
      }
      setSubmitStatus("Message posted.");
    } catch (err) {
      setSubmitStatus(err instanceof Error ? err.message : "Failed to post message.");
    } finally {
      setSubmitting(false);
    }
  }

  async function older() {
    const box = messages.current;
    if (box) previousHeight.current = { height: box.scrollHeight, top: box.scrollTop };
    if (!(await loadOlder())) previousHeight.current = null;
  }

  return (
    <section ref={section} id="public-chat" aria-labelledby="chat-title" className="max-w-5xl mx-auto p-4 sm:p-6 md:p-8 bg-black text-white">
      <div className="rounded-lg border border-zinc-700 bg-neutral-950 p-4 sm:p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="chat-title" className="text-2xl font-bold">Public Chat</h2>
          {ownerToken ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-amber-300 font-semibold">Oleksii · Site owner</span>
              <button type="button" onClick={() => { setOwnerToken(""); setLoginError(""); }} className="text-zinc-300 underline">Sign out</button>
            </div>
          ) : null}
        </div>
        <p className="mt-1 mb-4 text-sm text-gray-400">Leave a message or reply to someone. Everyone can read this chat.</p>
        {ownerEntry && !ownerToken && <form onSubmit={signIn} aria-label="Owner sign-in" className="mb-4 flex flex-wrap items-center gap-2">
          <span className="basis-full text-sm font-semibold text-amber-300">Owner sign-in</span>
          <input aria-label="Owner access token" type="password" autoComplete="off" value={loginValue} onChange={(e) => setLoginValue(e.target.value)} placeholder="Owner access token" className={field} />
          <button type="submit" disabled={signingIn || !loginValue.trim()} className="rounded border border-zinc-600 px-3 py-2 text-sm disabled:opacity-50">Sign in</button>
          {loginError && <p role="alert" className="basis-full text-sm text-rose-300">{loginError}</p>}
        </form>}

        <div ref={messages} tabIndex={0} aria-label="Chat history" style={{ overflowAnchor: "none" }} className="min-h-28 max-h-[28rem] overflow-y-auto space-y-2 rounded border border-zinc-800 p-2 focus:outline-sky-500"
          onScroll={(e) => { const box = e.currentTarget; atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 45; }}>
          {hasMore && <button type="button" onClick={older} disabled={loadingOlder} className="w-full text-center py-2 text-sm text-sky-300">{loadingOlder ? "Loading…" : "Load older messages"}</button>}
          {loading && !comments.length && <p className="text-sm text-zinc-400">Loading chat…</p>}
          {!loading && !error && !comments.length && <p className="text-sm text-zinc-400">No messages yet. Say hello!</p>}
          {error && <div className="flex gap-3 text-sm"><span className="text-rose-300">{error}</span><button type="button" onClick={reload} className="text-sky-300 underline">Retry</button></div>}
          {comments.map((c) => {
            const owner = c.role === "owner";
            return (
              <article key={c.id} id={`chat-message-${c.id}`} className={`p-3 rounded border ${owner ? "border-amber-600/60 bg-amber-950/30" : "border-zinc-800 bg-neutral-900"}`}>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-semibold ${owner ? "text-amber-300" : "text-slate-200"}`}>{c.author}</span>
                    {owner && <span className="rounded border border-amber-700 px-1 text-amber-200">Site owner</span>}
                    {!owner && c.country && c.country !== "XX" && <span className="text-sky-300">{c.country}</span>}
                  </div>
                  <time dateTime={c.created_at}>{c.created_at.slice(0, 16).replace("T", " ")} UTC</time>
                </div>
                {c.reply_to && <p className="text-xs text-sky-300">Reply to {c.reply_author || "an earlier message"}</p>}
                <p className="mt-1 text-sm text-slate-100 whitespace-pre-wrap break-words">{c.message}</p>
                <button type="button" onClick={() => { setReply(c); composer.current?.focus(); }} className="mt-2 text-xs text-sky-300 hover:underline" aria-label={`Reply to ${c.author}`}>Reply</button>
              </article>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          {reply && <div className="flex items-center gap-3 text-sm text-sky-300"><span>Replying to {reply.author}</span><button type="button" onClick={() => setReply(null)} className="underline">Cancel reply</button></div>}
          {!ownerToken && <input aria-label="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} placeholder="Your name (optional)" className={field} />}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />
          <div className="flex flex-wrap items-start gap-2">
            <textarea aria-label="Message" ref={composer} rows={2} maxLength={400} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a message…" className={`flex-1 ${field}`} />
            <button type="submit" disabled={submitting || message.trim().length < 2} className="rounded bg-sky-700 px-4 py-2 text-sm text-white hover:bg-sky-600 disabled:opacity-50">{submitting ? "Posting…" : "Post"}</button>
          </div>
          <p role="status" className="text-xs text-sky-300">{submitStatus}</p>
        </form>
      </div>
    </section>
  );
};

export default GuestbookSection;
