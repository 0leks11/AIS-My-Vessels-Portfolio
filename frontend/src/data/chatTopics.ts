import { vesselList } from "./vesselList";

interface ChatTopic {
  label: string;
  href: string;
}

const topics = new Map<string, ChatTopic>([
  ["experience-embedded", { label: "Embedded & Hardware Prototyping (2024–present)", href: "#experience-embedded" }],
  ["experience-georent", { label: "Georent (2025–2026)", href: "#experience-georent" }],
  ["experience-evercity-scalo", { label: "Evercity & Scalo (2023–2025)", href: "#experience-evercity-scalo" }],
  ["experience-marine", { label: "Marine Engineering (2014–2024)", href: "#experience-marine" }],
  ["education", { label: "Education & Credentials", href: "#education" }],
  ["project-01", { label: "mini-assistant / gpt-mini", href: "#project-01" }],
  ["project-02", { label: "ESP32 Actuators & Power Specs", href: "#project-02" }],
  ["project-03", { label: "Kinetic & Exhibition Lab Track", href: "#project-03" }],
  ["project-04", { label: "Live Maritime AIS & 3D Globe", href: "#project-04" }],
  ["resume", { label: "Full Resumé", href: "/resume.html" }],
  ["engineering-resume", { label: "Extended Engineering Resume", href: "/engineering-resume.html" }],
  ...vesselList.map(({ imoNumber, name }): [string, ChatTopic] => {
    const id = `vessel-${imoNumber}`;
    return [id, { label: name, href: `#${id}` }];
  }),
]);

export const questionRequested = "portfolio:question-requested";
export const chatMessageLimit = 400;
const topicPrefix = (id: string) => `[About: ${id}]\n`;

export function getChatTopic(id: string | null) {
  return id === null ? undefined : topics.get(id);
}

export function questionBodyLimit(id: string | null) {
  return chatMessageLimit - (id && getChatTopic(id) ? topicPrefix(id).length : 0);
}

export function encodeQuestion(message: string, id: string | null) {
  return id && getChatTopic(id) ? topicPrefix(id) + message : message;
}

export function decodeQuestion(message: string) {
  const match = /^\[About: ([a-z0-9-]+)\]\n/.exec(message);
  const topic = match ? getChatTopic(match[1]) : undefined;
  return match && topic ? { topic, text: message.slice(match[0].length) } : { text: message };
}
