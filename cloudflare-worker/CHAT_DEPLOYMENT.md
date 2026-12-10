# Portfolio public chat rollout

The website and API have separate deployment paths. Roll out the database migration and API **before merging the frontend**, whose merge deploys the website automatically.

1. In an authorized Cloudflare session, from this directory run `npx wrangler d1 migrations list DB --remote` and `npx wrangler d1 migrations apply DB --remote`. This adds columns to the existing comments table without replacing or deleting messages. Fresh local databases need `schema.sql` before applying migrations; the production database already has that schema.
2. The public website has no owner sign-in screen. The legacy owner URL opens the ordinary public chat. Existing owner messages retain their verified label. Do not add an owner token to the frontend or Git.
3. Create a dedicated bot with @BotFather, then open its **private chat** as the owner and press Start. From the bot's authenticated updates, verify the owner's private chat ID and `chat.type = private`. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_OWNER_CHAT_ID` as secrets on the API Worker. Never use Monitorly's bot or any group chat ID. Do not paste secrets into issue comments, shell command arguments, or logs.
4. Deploy the API Worker with its existing configuration. Verify GET /api/comments returns existing history before merging the frontend. Once the frontend is live, verify private delivery with one clearly labeled synthetic message and remove that test message. No sends to a group.
5. Run `node --test test/chat.test.mjs` with Node 22.13+ for the API tests. Telegram messages include only the event type and the public chat link, not visitors' names or text. A Telegram outage does not affect saving a public message; failed notifications are logged without the token or payload and are not retried.
