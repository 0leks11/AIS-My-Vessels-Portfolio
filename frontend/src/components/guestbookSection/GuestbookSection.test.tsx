import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import GuestbookSection from "./GuestbookSection";
import AskAboutButton from "./AskAboutButton";
import { GuestComment } from "../../types/vesselTypes";

test("guests can load history and reply; only a verified owner gets the highlighted name", async () => {
  const initialFetch = global.fetch;
  const created_at = "2026-12-10T20:00:00.000Z";
  const saved: GuestComment[] = [];
  const mockFetch = jest.fn(async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    let data;
    if (init?.method === "POST") {
      const {author, message, replyTo} = JSON.parse(String(init.body));
      const comment: GuestComment = {id: replyTo ? 6 : 7, created_at, author, role: "guest",
        message, reply_to: replyTo, reply_author: replyTo ? "Visitor" : null};
      saved.push(comment);
      data = {comment};
    } else if (url.searchParams.has("before")) {
      data = {comments: [{id: 1, country: "XX", author: "Earlier visitor", message: "Historical post", created_at}], next_before: null};
    } else {
      data = {comments: [
        {id: 4, country: "us", author: "Visitor", message: "A public question", created_at},
        {id: 5, author: "Oleksii", role: "owner", message: "An existing owner message", created_at},
        ...saved,
      ], next_before: 4};
    }
    return {ok: true, json: async () => data} as Response;
  });
  global.fetch = mockFetch as typeof fetch;
  try {
    render(<><AskAboutButton topicId="vessel-9502635" /><GuestbookSection /></>);
    expect(screen.queryByRole("form", {name: "Owner sign-in"})).not.toBeInTheDocument();
    const visitorPost = (await screen.findByText("A public question")).closest("article")!;
    expect(within(visitorPost).getByText("US")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Load older messages"}));
    expect(await screen.findByText("Historical post")).toBeInTheDocument();
    expect(screen.queryByText("XX")).not.toBeInTheDocument();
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

    const ownerPost = (await screen.findByText("An existing owner message")).closest("article")!;
    expect(within(ownerPost).getByText("Oleksii")).toHaveClass("text-slate-200");
    expect(within(ownerPost).getByRole("img", {name: "Verified owner"})).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/comments$/), expect.objectContaining({
      method: "POST",
      headers: {"Content-Type": "application/json"},
    }));

    const questionField = screen.getByRole("textbox", {name: "Message"});
    fireEvent.click(screen.getByRole("button", {name: "Reply to Visitor"}));
    fireEvent.change(questionField, {target: {value: "How was life on board?"}});
    fireEvent.click(screen.getByRole("button", {name: "Ask about HECTOR"}));
    expect(screen.queryByRole("textbox", {name: "Your question"})).not.toBeInTheDocument();
    expect(questionField).toHaveFocus();
    expect(questionField).toHaveValue("How was life on board?");
    expect(questionField).toHaveAccessibleDescription("About: HECTOR");
    expect(screen.queryByText("@Visitor")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Clear topic"}));
    expect(questionField).not.toHaveAccessibleDescription();
    expect(questionField).toHaveValue("How was life on board?");
    fireEvent.click(screen.getByRole("button", {name: "Ask about HECTOR"}));
    fireEvent.click(screen.getByRole("button", {name: "Post"}));
    expect(await screen.findByText("Message posted.")).toBeInTheDocument();
    const question = within((await screen.findByText("How was life on board?")).closest("article")!);
    expect(question.getByRole("link", {name: "About: HECTOR"})).toHaveAttribute("href", "#vessel-9502635");
  } finally {
    global.fetch = initialFetch;
  }
});
