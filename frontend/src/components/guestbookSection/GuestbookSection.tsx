import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { askAboutEvent, decodeQuestion, encodeQuestion, getChatTopic, questionBodyLimit } from "../../data/chatTopics";
import { useComments } from "../../hooks/usePortfolioData";
import { GuestComment } from "../../types/vesselTypes";

const field = "min-w-0 rounded border border-zinc-700 bg-neutral-900 h-11 px-2 text-base sm:px-3 text-white focus:border-sky-500 focus:outline-none";

function guestNameColor(name: string) {
  let hash = 2166136261;
  for (const char of name.trim().normalize("NFKC").toLowerCase()) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 16777619);
  }
  const hue = (hash >>> 0) % 360;
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (0.77 - 0.1656 * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `rgb(${channel(0)}, ${channel(8)}, ${channel(4)})`;
}

function ChatName({ name, owner = false }: { name: string; owner?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold">
      <span className={owner ? "text-amber-300 break-all" : "break-all"} style={owner ? undefined : { color: guestNameColor(name) }}>{name}</span>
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
  return (
    <article id={`chat-message-${comment.id}`} className="grid min-w-0 gap-y-1 px-2 py-2.5 sm:px-4">
      {topic && <a href={topic.href} className="w-fit max-w-full break-words text-xs font-medium text-sky-300 underline">
        About: {topic.label}
      </a>}
      <div className="min-w-0 text-base leading-6">
        <ChatName name={comment.author} owner={comment.role === "owner"} />
        {" "}<p className="inline whitespace-pre-wrap break-words text-slate-100">{text}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 sm:text-sm">
        <time dateTime={comment.created_at}>{comment.created_at.slice(0, 16).replace("T", " ")} UTC</time>
        {comment.role !== "owner" && comment.country && comment.country !== "XX" && <span className="text-sky-300">{comment.country}</span>}
        <button type="button" onClick={() => onReply(comment)} className="rounded px-1 py-1 text-sky-300 hover:underline focus-visible:outline focus-visible:outline-sky-400" aria-label={`Reply to ${comment.author}`}>Reply</button>
      </div>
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
  const composer = useRef<HTMLInputElement>(null);
  const atBottom = useRef(true);
  const previousHeight = useRef<{ height: number; top: number } | null>(null);

  useLayoutEffect(() => {
    function openQuestion(id: string) {
      if (!getChatTopic(id)) return;
      setReply(null);
      setTopicId(id);
      setSubmitStatus("");
      composer.current?.focus();
    }

    function onAskAbout(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail === "string") openQuestion(event.detail);
    }

    if (window.location.hash === "#public-chat") {
      section.current?.scrollIntoView?.();
      const id = new URLSearchParams(window.location.search).get("about");
      if (id) openQuestion(id);
    }
    window.addEventListener(askAboutEvent, onAskAbout);
    return () => window.removeEventListener(askAboutEvent, onAskAbout);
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
    if (previousHeight.current) {
      box.scrollTop = previousHeight.current.top + box.scrollHeight - previousHeight.current.height;
      previousHeight.current = null;
    } else if (atBottom.current) {
      box.scrollTop = box.scrollHeight;
    }
  }, [comments, openThreads]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || tooLong || message.trim().length < 2) return;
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

  async function older() {
    const box = messages.current;
    if (box) previousHeight.current = { height: box.scrollHeight, top: box.scrollTop };
    if (!(await loadOlder())) previousHeight.current = null;
  }

  return (
    <section ref={section} id="public-chat" aria-labelledby="chat-title" className="mx-auto w-full max-w-5xl p-6 md:p-8 bg-black text-white">
      <div className="rounded-lg border border-zinc-700 bg-neutral-950 p-3 sm:p-5 lg:p-7 shadow-md">
        <h2 id="chat-title" className="text-xl font-bold sm:text-2xl lg:text-3xl">Public Chat</h2>
        <p className="mt-1 mb-4 text-sm text-gray-400">Leave a message or reply to someone. Everyone can read this chat.</p>

        <div className="mx-auto w-full max-w-[43.2rem]">
          <div ref={messages} tabIndex={0} aria-label="Chat history" style={{ overflowAnchor: "none" }} className="min-h-28 max-h-[min(29svh,18rem)] overflow-y-auto rounded bg-neutral-900 p-1 sm:max-h-[min(32svh,22rem)] sm:p-2 lg:max-h-[min(36svh,28rem)] focus:outline-sky-500"
            onScroll={(e) => { const box = e.currentTarget; atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 45; }}>
            {hasMore && <button type="button" onClick={older} disabled={loadingOlder} className="w-full text-center py-2 text-sm text-sky-300">{loadingOlder ? "Loading…" : "Load older messages"}</button>}
            {loading && !comments.length && <p className="text-sm text-zinc-400">Loading chat…</p>}
            {!loading && !error && !comments.length && <p className="text-sm text-zinc-400">No messages yet. Say hello!</p>}
            {error && <div className="flex gap-3 text-sm"><span className="text-rose-300">{error}</span><button type="button" onClick={reload} className="text-sky-300 underline">Retry</button></div>}
            {roots.map((comment) => {
              const thread = replies.get(comment.id) ?? [];
              const expanded = openThreads.has(comment.id);
              return (
                <div key={comment.id}>
                  <ChatMessage comment={comment} onReply={chooseReply} />
                  {thread.length > 0 && (
                    <div className="ml-2 px-2 pb-2 sm:ml-6 sm:px-3 lg:ml-8">
                      <button type="button" aria-expanded={expanded} aria-controls={`chat-replies-${comment.id}`}
                        onClick={() => toggleThread(comment.id)} className="text-xs font-semibold text-zinc-300 hover:text-sky-300">
                        {expanded ? "Hide replies" : `View replies (${thread.length})`}
                      </button>
                      <div id={`chat-replies-${comment.id}`} hidden={!expanded}>
                        {expanded && thread.map((response) => <ChatMessage key={response.id} comment={response} onReply={chooseReply} />)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-2">
            {reply && <div className="flex items-center gap-3 text-sm text-sky-300"><span>@{reply.author}</span><button type="button" onClick={() => setReply(null)} className="underline">Cancel reply</button></div>}
            {questionTopic && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sky-300">
              <a id="question-context" href={questionTopic.href} className="break-words underline">About: {questionTopic.label}</a>
              <button type="button" onClick={() => { setTopicId(null); composer.current?.focus(); }} className="underline">Clear topic</button>
            </div>}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] items-center gap-2">
              <input aria-label="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} placeholder="Name" className={field} />
              <input aria-label="Message" aria-describedby={questionTopic ? "question-context" : undefined} ref={composer} maxLength={bodyLimit} value={message}
                onChange={(e) => setMessage(e.target.value)} placeholder={questionTopic ? "Ask a question…" : "Write a message…"} className={field} />
              <button type="submit" disabled={submitting || tooLong || message.trim().length < 2} className="h-11 rounded bg-sky-700 px-2 text-sm text-white hover:bg-sky-600 disabled:opacity-50 sm:px-4">{submitting ? "Posting…" : "Post"}</button>
            </div>
            {tooLong && <p role="alert" className="text-xs text-rose-300">Shorten the message to {bodyLimit} characters for this topic.</p>}
            <p role="status" className="text-xs text-sky-300">{submitStatus}</p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default GuestbookSection;
