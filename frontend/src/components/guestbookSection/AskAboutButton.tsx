import { ChatBubbleLeftIcon } from "@heroicons/react/24/outline";
import { askAboutEvent, getChatTopic } from "../../data/chatTopics";

export default function AskAboutButton({ topicId }: { topicId: string }) {
  const topic = getChatTopic(topicId);
  if (!topic) return null;

  const label = `Ask about ${topic.label}`;
  return (
    <button type="button" title={label} aria-label={label}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-700 text-sky-300 hover:bg-zinc-800 focus-visible:outline focus-visible:outline-sky-400"
      onClick={(event) => {
        event.stopPropagation();
        window.dispatchEvent(new CustomEvent(askAboutEvent, { detail: topicId }));
      }}>
      <ChatBubbleLeftIcon aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}
