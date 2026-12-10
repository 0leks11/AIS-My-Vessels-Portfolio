import { getChatTopic, questionRequested } from "../../data/chatTopics";

import "./askAbout.css";

export default function AskAboutButton({ topicId, appearance = "standard" }: { topicId: string; appearance?: "standard" | "experience" }) {
  const topic = getChatTopic(topicId);
  if (!topic) return null;

  const label = `Ask about ${topic.label}`;
  return (
    <div className="ask-float" data-appearance={appearance}>
      <button type="button" aria-label={label} aria-controls="guestbook-composer" className="ask-float__trigger"
        onClick={(event) => {
          event.stopPropagation();
          window.dispatchEvent(new CustomEvent<string>(questionRequested, { detail: topicId }));
        }}>
        <span aria-hidden="true">?</span>
      </button>
      <span aria-hidden="true" className="ask-float__hint">{label}</span>
    </div>
  );
}
