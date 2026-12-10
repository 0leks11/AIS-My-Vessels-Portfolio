import React, { useState } from "react";
import { verifyChatOwner } from "../../hooks/usePortfolioData";

export interface ChatOwnerSession {
  ownerToken: string;
  onSignOut: () => void;
}

export default function ChatOwnerGateway({ children }: { children: (session: ChatOwnerSession) => React.ReactNode }) {
  const ownerEntry = new URLSearchParams(window.location.search).get("owner") === "1";
  const [ownerToken, setOwnerToken] = useState("");
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = input.trim();
    if (!token || busy) return;
    setBusy(true);
    setError("");
    try {
      await verifyChatOwner(token);
      setOwnerToken(token);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!ownerEntry || ownerToken) return <>{children({ ownerToken, onSignOut: () => setOwnerToken("") })}</>;

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold">Owner sign-in</h1>
        <form onSubmit={signIn} aria-label="Owner sign-in" className="mt-4 space-y-3">
          <input aria-label="Owner access token" type="password" autoComplete="off" value={input}
            onChange={(event) => setInput(event.target.value)} placeholder="Access token"
            className="w-full rounded border border-zinc-700 bg-neutral-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none" />
          <button type="submit" disabled={busy || !input.trim()}
            className="rounded bg-sky-700 px-3 py-2 text-sm font-medium text-white hover:bg-sky-600 disabled:opacity-50">
            {busy ? "Signing in…" : "Sign in"}
          </button>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        </form>
        <a href="/#public-chat" className="mt-4 inline-block text-sm text-zinc-400 hover:text-sky-300">Back to the public chat</a>
      </div>
    </main>
  );
}
