import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

const src = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
const worker = (await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"))).default;
const base = await readFile(new URL("../schema.sql", import.meta.url), "utf8");
const migration = await readFile(new URL("../migrations/0001_chat_replies.sql", import.meta.url), "utf8");

test("existing history, guest replies, owner authentication and private-only alerts", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(base);
  const legacy = db.prepare("INSERT INTO comments (author, message, ip_hash, created_at) VALUES ('Legacy','Existing post','old','2020-01-01')");
  for (let i = 0; i < 52; i++) legacy.run();
  db.exec(migration);
  const env = {
    OWNER_CHAT_TOKEN: "test-owner-token",
    ADMIN_STATS_TOKEN: "test-admin-token",
    TELEGRAM_BOT_TOKEN: "123:fake-test",
    TELEGRAM_OWNER_CHAT_ID: "12345",
    DB: { prepare(sql) {
      const stmt = db.prepare(sql);
      const build = (args = []) => ({
        bind: (...args) => build(args),
        all: async () => ({ results: stmt.all(...args) }),
        first: async () => stmt.get(...args),
        run: async () => {
          const {changes, lastInsertRowid} = stmt.run(...args);
          return {meta: {changes: Number(changes), last_row_id: Number(lastInsertRowid)}};
        },
      });
      return build();
    } },
  };
  const telegram = [];
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.match(_url, /^https:\/\/api\.telegram\.org\/bot/);
    telegram.push(JSON.parse(options.body));
    return new Response("{}", {status: 200});
  });
  async function req(path = "/api/comments", payload, token) {
    const work = [];
    const res = await worker.fetch(new Request("https://api.example" + path, {
      method: payload === undefined ? "GET" : "POST",
      headers: {"Content-Type": "application/json", ...(token ? {Authorization: "Bearer " + token} : {})},
      body: payload === undefined ? undefined : JSON.stringify(payload),
    }), env, {waitUntil: (promise) => work.push(promise)});
    await Promise.all(work);
    return [res.status, await res.json()];
  }
  const [listStatus, page] = await req();
  assert.equal(listStatus, 200);
  assert.equal(page.comments.length, 50);
  assert.equal(page.comments[0].role, "guest");
  assert.deepEqual((await req("/api/comments?before=" + page.next_before))[1].comments.map(c => c.id), [2, 1]);
  assert.equal((await req("/api/comments?before=not-a-cursor"))[0], 400);
  assert.equal((await req("/api/chat/owner"))[0], 401);
  assert.equal((await req("/api/chat/owner", undefined, env.ADMIN_STATS_TOKEN))[0], 401);
  assert.equal((await req("/api/chat/owner", { message: "not an owner" }))[0], 401);
  assert.equal((await req("/api/comments", {message: "invalid", replyTo: 9999}))[0], 404);
  assert.equal((await req("/api/comments", {message: "bot", website: "honeypot"}))[0], 201);
  assert.equal(telegram.length, 0);
  const [guestStatus, guest] = await req("/api/comments", {author: "Visitor", role: "owner", replyTo: 1, message: "PUBLIC DETAIL"});
  assert.equal(guestStatus, 201);
  assert.equal(guest.comment.role, "guest");
  assert.equal(guest.comment.reply_author, "Legacy");
  assert.equal(telegram.length, 1);
  assert.equal(telegram[0].chat_id, "12345");
  assert.match(telegram[0].text, /Новый ответ/);
  assert.doesNotMatch(telegram[0].text, /PUBLIC DETAIL|Visitor/);
  assert.deepEqual(await req("/api/chat/owner", undefined, env.OWNER_CHAT_TOKEN), [200, {author: "Oleksii", role: "owner"}]);
  const [ownerStatus, owner] = await req("/api/chat/owner", {author: "Wrong", role: "guest", replyTo: guest.comment.id, message: "Owner answer"}, env.OWNER_CHAT_TOKEN);
  assert.equal(ownerStatus, 201);
  assert.equal(owner.comment.author, "Oleksii");
  assert.equal(owner.comment.role, "owner");
  assert.equal(telegram.length, 1);
  env.TELEGRAM_OWNER_CHAT_ID = "-1001234";
  assert.equal((await req("/api/comments", {message: "Do not route to group"}))[0], 201);
  assert.equal(telegram.length, 1);
  env.TELEGRAM_OWNER_CHAT_ID = "12345";
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", {status: 503}));
  assert.equal((await req("/api/comments", {message: "Persists despite Telegram failure"}))[0], 201);
  assert.equal((await req("/api/comments", {message: "Rate limited now"}))[0], 429);
  const final = (await req())[1].comments;
  assert.equal(final[0].message, "Persists despite Telegram failure");
  assert.ok(final.some(c => c.id === owner.comment.id && c.reply_to === guest.comment.id));
  assert.ok(final.every(c => !Object.hasOwn(c, "ip_hash")));
});
