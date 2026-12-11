import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { decodeQuestion, encodeQuestion, getChatTopic, questionBodyLimit, questionRequested } from "../../data/chatTopics";
import { useComments } from "../../hooks/usePortfolioData";
import { GuestComment } from "../../types/vesselTypes";

const field = "h-9 min-w-0 rounded border border-zinc-700 bg-neutral-900 px-3 text-sm text-white placeholder-gray-500 focus:border-sky-500 focus:outline-none";

function ChatName({ name, owner = false }: { name: string; owner?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold">
      <span className="break-words text-slate-200">{name}</span>
      {owner && (
        <svg role="img" aria-label="Verified owner" viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
          <path fill="#0095f6" d="M12 1.8 14.7 4l3.5-.1 1 3.3 2.9 2-.8 3.4.8 3.4-2.9 2-1 3.3-3.5-.1L12 23.4l-2.7-2.2-3.5.1-1-3.3-2.9-2 .8-3.4-.8-3.4 2.9-2 1-3.3 3.5.1L12 1.8Z" />
          <path d="m7.6 12.4 2.7 2.7 6-6.1" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      )}
    </span>
  );
}

function groupThreads(comments: GuestComment[]) {
  const byId = new Map(comments.map((message) => [message.id, message]));
  const rootById = new Map<number, number>();
  const roots: GuestComment[] = [];
  const replies = new Map<number, GuestComment[]>();
  // History is sorted by ID; a parent, if loaded, always precedes its reply.
  for (const message of comments) {
    const parent = message.reply_to ? byId.get(message.reply_to) : undefined;
    const root = parent && parent.id < message.id ? (rootById.get(parent.id) ?? parent.id) : message.id;
    rootById.set(message.id, root);
    if (root === message.id) roots.push(message);
    else {
      const list = replies.get(root) ?? [];
      list.push(message);
      replies.set(root, list);
    }
  }
  return { roots, replies, rootById };
}

function ChatMessage({ comment, onReply }: { comment: GuestComment; onReply: (message: GuestComment) => void }) {
  const { topic, text } = decodeQuestion(comment.message);
  const country = comment.country?.trim().toUpperCase();
  return (
    <article id={`chat-message-${comment.id}`} className="min-w-0 rounded border border-zinc-800 bg-neutral-900/70 p-3">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-gray-400">
        <div className="flex min-w-0 items-center gap-2">
          <ChatName name={comment.author} owner={comment.role === "owner"} />
          {country && country !== "XX" && /^[A-Z]{2}$/.test(country) && (
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">{country}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2">
          <time dateTime={comment.created_at}>{comment.created_at.slice(0, 16).replace("T", " ")} UTC</time>
          <button type="button" onClick={() => onReply(comment)} className="rounded px-1 text-sky-300 hover:underline focus-visible:outline focus-visible:outline-sky-400" aria-label={`Reply to ${comment.author}`}>Reply</button>
        </div>
      </div>
      {topic && <a href={topic.href} className="mb-1 inline-block max-w-full break-words text-xs font-medium text-sky-300 underline">
        About: {topic.label}
      </a>}
      <p className="whitespace-pre-wrap break-words text-sm text-slate-100">{text}</p>
    </article>
  );
}

const GuestbookSection: React.FC = () => {
  const { comments, loading, loadingOlder, error, submitComment, hasMore, reload, loadOlder } = useComments();
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [reply, setReply] = useState<GuestComment | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const questionTopic = getChatTopic(topicId);
  const bodyLimit = questionBodyLimit(topicId);
  const tooLong = message.trim().length > bodyLimit;
  const [openThreads, setOpenThreads] = useState<Set<number>>(() => new Set());
  const { roots, replies, rootById } = useMemo(() => groupThreads(comments), [comments]);
  const postedReplyId = useRef<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");
  const section = useRef<HTMLElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const composer = useRef<HTMLInputElement>(null);
  const atTop = useRef(true);

  useLayoutEffect(() => {
    function openQuestion(id: string) {
      if (!getChatTopic(id)) return;
      setReply(null);
      setTopicId(id);
      setSubmitStatus("");
      composer.current?.focus({ preventScroll: true });
      form.current?.scrollIntoView?.({ block: "center" });
    }

    function handleQuestionRequest(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail === "string") openQuestion(event.detail);
    }

    window.addEventListener(questionRequested, handleQuestionRequest);
    if (window.location.hash === "#public-chat") {
      section.current?.scrollIntoView?.();
      const id = new URLSearchParams(window.location.search).get("about");
      if (id) openQuestion(id);
    }
    return () => window.removeEventListener(questionRequested, handleQuestionRequest);
  }, []);

  useLayoutEffect(() => {
    const box = messages.current;
    if (!box) return;
    if (postedReplyId.current !== null) {
      const target = document.getElementById(`chat-message-${postedReplyId.current}`);
      if (target && box.contains(target)) {
        postedReplyId.current = null;
        const rect = box.getBoundingClientRect();
        const messageRect = target.getBoundingClientRect();
        if (messageRect.top < rect.top) box.scrollTop += messageRect.top - rect.top;
        else if (messageRect.bottom > rect.bottom) box.scrollTop += messageRect.bottom - rect.bottom;
        return;
      }
    }
    if (atTop.current) box.scrollTop = 0;
  }, [comments, openThreads]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || tooLong) return;
    if (message.trim().length < 2) {
      setSubmitStatus("Please write at least 2 characters.");
      return;
    }
    setSubmitting(true);
    setSubmitStatus("");
    try {
      const posted = await submitComment({ author: author.trim() || "Guest", message: encodeQuestion(message.trim(), topicId), website, replyTo: reply?.id ?? null });
      setMessage("");
      setReply(null);
      setTopicId(null);
      if (posted && reply) {
        const root = rootById.get(reply.id) ?? reply.id;
        postedReplyId.current = posted.id;
        setOpenThreads((current) => new Set(current).add(root));
      } else if (posted && messages.current) {
        atTop.current = true;
        messages.current.scrollTop = 0;
      }
      setSubmitStatus("Message posted.");
    } catch (err) {
      setSubmitStatus(err instanceof Error ? err.message : "Failed to post message.");
    } finally {
      setSubmitting(false);
    }
  }

  function chooseReply(comment: GuestComment) {
    setTopicId(null);
    setReply(comment);
    composer.current?.focus();
  }

  function toggleThread(id: number) {
    setOpenThreads((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section ref={section} id="public-chat" aria-labelledby="chat-title" className="mx-auto w-full max-w-5xl p-6 md:p-8 bg-black text-white">
      <div className="rounded-lg border border-zinc-700 bg-neutral-950 p-5 sm:p-6 shadow-md">
        <div className="mb-4">
          <h2 id="chat-title" className="text-2xl font-bold text-white">Public Guestbook</h2>
          <p className="mt-1 text-xs text-gray-400 sm:text-sm">
            Leave feedback, a greeting, or a question in any language — all messages appear publicly below.
          </p>
        </div>

        <form ref={form} id="guestbook-composer" onSubmit={handleSubmit} className="mb-6 space-y-3">
          {reply && <div className="flex items-center gap-3 text-sm text-sky-300"><span>@{reply.author}</span><button type="button" onClick={() => setReply(null)} className="underline">Cancel reply</button></div>}
          {questionTopic && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sky-300">
            <a id="question-context" href={questionTopic.href} className="break-words underline">About: {questionTopic.label}</a>
            <button type="button" onClick={() => { setTopicId(null); composer.current?.focus(); }} className="underline">Clear topic</button>
          </div>}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />
          <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-3">
            <input aria-label="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} placeholder="Your name (optional)" className={field} />
            <div className="flex min-w-0 gap-2">
              <input aria-label="Message" aria-describedby={questionTopic ? "question-context" : undefined} ref={composer} maxLength={bodyLimit} value={message}
                onChange={(e) => setMessage(e.target.value)} placeholder={questionTopic ? "Ask a question…" : "Write anything in any language..."} className={`${field} flex-1`} />
              <button type="submit" disabled={submitting || tooLong} className="h-9 shrink-0 rounded bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-500 disabled:opacity-50">{submitting ? "Posting…" : "Post"}</button>
            </div>
          </div>
          {tooLong && <p role="alert" className="text-xs text-rose-300">Shorten the message to {bodyLimit} characters for this topic.</p>}
          {submitStatus && <p role="status" className="text-xs text-sky-400">{submitStatus}</p>}
        </form>

        <div ref={messages} tabIndex={0} aria-label="Chat history" style={{ overflowAnchor: "none" }} className="max-h-72 space-y-2.5 overflow-y-auto pr-1 focus:outline-sky-500"
          onScroll={(e) => { atTop.current = e.currentTarget.scrollTop < 45; }}>
          {loading && !comments.length && <p className="text-sm text-zinc-400">Loading chat…</p>}
          {!loading && !error && !comments.length && <p className="text-sm text-zinc-400">No messages yet. Say hello!</p>}
          {error && <div className="flex gap-3 text-sm"><span className="text-rose-300">{error}</span><button type="button" onClick={reload} className="text-sky-300 underline">Retry</button></div>}
          {[...roots].reverse().map((comment) => {
            const thread = replies.get(comment.id) ?? [];
            const expanded = openThreads.has(comment.id);
            return (
              <div key={comment.id}>
                <ChatMessage comment={comment} onReply={chooseReply} />
                {thread.length > 0 && (
                  <div className="ml-3 mt-1 sm:ml-6">
                    <button type="button" aria-expanded={expanded} aria-controls={`chat-replies-${comment.id}`}
                      onClick={() => toggleThread(comment.id)} className="px-2 py-1 text-xs font-semibold text-zinc-300 hover:text-sky-300">
                      {expanded ? "Hide replies" : `View replies (${thread.length})`}
                    </button>
                    <div id={`chat-replies-${comment.id}`} hidden={!expanded} className="space-y-2">
                      {expanded && thread.map((response) => <ChatMessage key={response.id} comment={response} onReply={chooseReply} />)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {hasMore && <button type="button" onClick={loadOlder} disabled={loadingOlder} className="w-full text-center py-2 text-sm text-sky-300">{loadingOlder ? "Loading…" : "Load older messages"}</button>}
        </div>
      </div>
    </section>
  );
};

export default GuestbookSection;
