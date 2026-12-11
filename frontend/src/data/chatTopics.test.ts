import { chatMessageLimit, decodeQuestion, encodeQuestion, getChatTopic, questionBodyLimit } from "./chatTopics";

test("contextual questions fit in the existing message field and only link to known topics", () => {
  const id = "experience-georent";
  const text = "a".repeat(questionBodyLimit(id));
  const encoded = encodeQuestion(text, id);
  expect(encoded).toHaveLength(chatMessageLimit);
  expect(decodeQuestion(encoded)).toEqual({ text, topic: getChatTopic(id) });

  const plain = "[About: unknown-topic]\nA plain message";
  expect(decodeQuestion(plain)).toEqual({ text: plain });
  expect(encodeQuestion("A plain message", "unknown-topic")).toBe("A plain message");
});
