import { FormEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { ChatBubbleLeftIcon } from "@heroicons/react/24/outline";
import { encodeQuestion, getChatTopic, questionBodyLimit } from "../../data/chatTopics";
import { postPublicComment, publicQuestionPosted } from "../../hooks/usePortfolioData";

const field = "w-full min-w-0 rounded border border-zinc-700 bg-neutral-900 px-2 py-1.5 text-base text-slate-100 placeholder-zinc-400 focus:border-sky-500 focus:outline-none";

export default function AskAboutButton({ topicId }: { topicId: string }) {
  const topic = getChatTopic(topicId);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    if (!open) return;
    if (sent) confirmation.current?.focus({ preventScroll: true });
    else input.current?.focus({ preventScroll: true });
  }, [open, sent]);

  if (!topic) return null;

  const label = `Ask about ${topic.label}`;

  function close() {
    setOpen(false);
    if (sent) setSent(false);
    button.current?.focus({ preventScroll: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || message.trim().length < 2) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await postPublicComment({
        author: author.trim() || "Guest",
        message: encodeQuestion(message.trim(), topicId),
        website,
        replyTo: null,
      });
      if (!result) throw new Error("The question was not saved.");
      setMessage("");
      setSent(true);
      window.dispatchEvent(new Event(publicQuestionPosted));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post your question.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`relative shrink-0 ${open ? "z-30" : ""}`} onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && !submitting) {
          event.stopPropagation();
          close();
        }
      }}>
      <button ref={button} type="button" title={label} aria-label={label} aria-expanded={open} aria-controls={id}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-700 text-sky-300 hover:bg-zinc-800 focus-visible:outline focus-visible:outline-sky-400"
        disabled={submitting} onClick={() => { if (open) close(); else setOpen(true); }}>
        <ChatBubbleLeftIcon aria-hidden="true" className="h-4 w-4" />
      </button>
      {open && <div id={id} className="absolute right-0 top-full z-30 mt-1 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-zinc-700 bg-neutral-950 p-3 text-sm text-slate-100 shadow-xl">
        {sent ? <div className="space-y-2">
          <p ref={confirmation} tabIndex={-1} role="status">Question posted.</p>
          <div className="flex justify-between gap-2">
            <a href="#public-chat" className="text-sky-300 underline" onClick={close}>View guestbook</a>
            <button type="button" onClick={close} className="text-zinc-300 underline">Close</button>
          </div>
        </div> : <form aria-label={label} onSubmit={submit} className="space-y-2">
          <p className="break-words font-medium">About: {topic.label}</p>
          <input aria-label="Your name" value={author} maxLength={40} placeholder="Your name (optional)" className={field}
            onChange={(event) => setAuthor(event.target.value)} />
          <input name="website" value={website} tabIndex={-1} autoComplete="off" hidden aria-hidden="true" onChange={(event) => setWebsite(event.target.value)} />
          <textarea ref={input} aria-label="Your question" value={message} rows={2} maxLength={questionBodyLimit(topicId)} placeholder="Ask Oleksii…" className={`${field} resize-y`}
            onChange={(event) => setMessage(event.target.value)} />
          <p className="text-xs text-zinc-400">Your question appears in the public guestbook.</p>
          {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
          <div className="flex items-center justify-between gap-2">
            <button type="button" disabled={submitting} onClick={close} className="text-zinc-300 underline">Cancel</button>
            <button type="submit" disabled={submitting || message.trim().length < 2} className="rounded bg-sky-600 px-3 py-1.5 font-medium text-white disabled:opacity-50">
              {submitting ? "Posting…" : "Post question"}
            </button>
          </div>
        </form>}
      </div>}
    </div>
  );
}
