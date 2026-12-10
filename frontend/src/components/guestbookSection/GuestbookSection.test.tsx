import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import GuestbookSection from "./GuestbookSection";
import ChatOwnerGateway from "./ChatOwnerGateway";

test("guests can load history and reply; only a verified owner gets the highlighted name", async () => {
  const initialFetch = global.fetch;
  const created_at = "2026-12-10T20:00:00.000Z";
  const mockFetch = jest.fn(async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    let data;
    if (init?.method === "POST") {
      const {author, message, replyTo} = JSON.parse(String(init.body));
      const isOwner = url.pathname.endsWith("/owner");
      data = {comment: {id: isOwner ? 6 : 5, created_at, author: isOwner ? "Oleksii" : author, role: isOwner ? "owner" : "guest",
        message, reply_to: replyTo, reply_author: replyTo ? "Visitor" : null}};
    } else if (url.pathname.endsWith("/owner")) {
      data = {author: "Oleksii", role: "owner"};
    } else if (url.searchParams.has("before")) {
      data = {comments: [{id: 1, author: "Earlier visitor", message: "Historical post", created_at}], next_before: null};
    } else {
      data = {comments: [{id: 4, author: "Visitor", message: "A public question", created_at}], next_before: 4};
    }
    return {ok: true, json: async () => data} as Response;
  });
  global.fetch = mockFetch as typeof fetch;
  try {
    const publicPage = render(<GuestbookSection />);
    expect(screen.queryByRole("form", {name: "Owner sign-in"})).not.toBeInTheDocument();
    expect(await screen.findByText("A public question")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Load older messages"}));
    expect(await screen.findByText("Historical post")).toBeInTheDocument();
    const visitorColor = screen.getByText("Visitor", {exact: true}).style.color;
    expect(visitorColor).not.toBe("");
    expect(screen.getByText("Earlier visitor", {exact: true}).style.color).not.toBe(visitorColor);
    fireEvent.click(screen.getByRole("button", {name: "Reply to Visitor"}));
    expect(screen.getByText("@Visitor")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", {name: "Your name"}), {target: {value: "Oleksii"}});
    fireEvent.change(screen.getByRole("textbox", {name: "Message"}), {target: {value: "Guest reply"}});
    fireEvent.click(screen.getByRole("button", {name: "Post"}));
    const guestPost = within((await screen.findByText("Guest reply", {selector: "article p"})).closest("article")!);
    expect(screen.queryByText("Reply to Visitor", {exact: true})).not.toBeInTheDocument();
    expect(guestPost.getByText("Guest reply")).toBeInTheDocument();
    expect(guestPost.queryByRole("img", {name: "Verified owner"})).not.toBeInTheDocument();
    expect(screen.queryByText("Site owner", {exact: true})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Hide replies"}));
    expect(screen.queryByText("Guest reply")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "View replies (1)"}));
    expect(screen.getByText("Guest reply")).toBeInTheDocument();

    publicPage.unmount();
    window.history.replaceState({}, "", "/?owner=1#public-chat");
    render(<ChatOwnerGateway>{(session) => <GuestbookSection {...session} />}</ChatOwnerGateway>);
    expect(screen.getByRole("form", {name: "Owner sign-in"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Public Chat"})).not.toBeInTheDocument();
    expect(screen.queryByRole("button", {name: "Sign out"})).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Owner access token"), {target: {value: "private-test-token"}});
    fireEvent.click(screen.getByRole("button", {name: "Sign in"}));
    expect(await screen.findByRole("button", {name: "Sign out"})).toBeInTheDocument();
    expect(screen.queryByRole("form", {name: "Owner sign-in"})).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox", {name: "Your name"})).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", {name: "Message"}), {target: {value: "Official answer"}});
    fireEvent.click(screen.getByRole("button", {name: "Post"}));
    const ownerPost = (await screen.findByText("Official answer", {selector: "article p"})).closest("article")!;
    expect(within(ownerPost).getByText("Oleksii")).toHaveClass("text-amber-300");
    expect(within(ownerPost).getByRole("img", {name: "Verified owner"})).toBeInTheDocument();
    expect(screen.queryByText("Site owner", {exact: true})).not.toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/chat\/owner$/), expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({Authorization: "Bearer private-test-token"}),
    }));
    fireEvent.click(screen.getByRole("button", {name: "Sign out"}));
    expect(screen.getByRole("form", {name: "Owner sign-in"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Public Chat"})).not.toBeInTheDocument();
  } finally {
    window.history.replaceState({}, "", "/");
    global.fetch = initialFetch;
  }
});
