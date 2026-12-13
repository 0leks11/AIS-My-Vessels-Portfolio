import { render, screen, waitFor } from "@testing-library/react";

jest.mock(
  "maplibre-gl",
  () => ({
    Map: jest.fn(() => ({
      addControl: jest.fn(),
      on: jest.fn(),
      remove: jest.fn(),
    })),
    Marker: jest.fn(() => ({
      setLngLat: jest.fn().mockReturnThis(),
      addTo: jest.fn().mockReturnThis(),
      remove: jest.fn(),
    })),
    NavigationControl: jest.fn(),
    Popup: jest.fn(() => ({
      setLngLat: jest.fn().mockReturnThis(),
      setHTML: jest.fn().mockReturnThis(),
      addTo: jest.fn().mockReturnThis(),
      remove: jest.fn(),
    })),
    setWorkerUrl: jest.fn(),
  }),
  { virtual: true }
);

jest.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}), { virtual: true });

class MockObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

(global as any).IntersectionObserver = MockObserver;
(global as any).ResizeObserver = MockObserver;

beforeEach(() => {
  (global as any).fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          vessels: [],
          comments: [],
          totalVisits: 0,
          uniqueCountries: 0,
          topCountries: [],
        }),
    })
  );
});

import App from "./App";

test("renders portfolio owner heading and key sections", async () => {
  render(<App />);
  const headings = await screen.findAllByText(/Oleksii Kozyrev/i);
  expect(headings.length).toBeGreaterThanOrEqual(1);
  expect(
    screen.getByText(/Mechatronics & Embedded Systems Engineer/i)
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Featured Hardware & Systems/i)
  ).toBeInTheDocument();
  expect(screen.getAllByText(/ANTARES/i).length).toBeGreaterThanOrEqual(1);
  expect(screen.queryByText(/^EMMA$/)).not.toBeInTheDocument();
  expect(screen.getByText(/Interactive 3D Fleet Globe/i)).toBeInTheDocument();
  expect(screen.getByText(/Public Guestbook/i)).toBeInTheDocument();
  const universityLink = screen.getByRole("link", {name: "Kerch State Maritime Technological University"});
  expect(universityLink).toHaveAttribute("href", "https://esu.com.ua/article-11827");
  expect(universityLink).toHaveAttribute("target", "_blank");
  expect(universityLink).toHaveClass("after:absolute", "after:inset-0");
  expect(screen.getByText("2009–2014")).toBeInTheDocument();
  const education = universityLink.closest("#education");
  expect(education?.querySelector("button")).not.toBeNull();
  expect(universityLink.querySelector("button")).toBeNull();
  expect(screen.getByRole("heading", { name: "About" })).toHaveAttribute("id", "about");
  expect(screen.getByText("From marine engineering", { exact: true })).toBeVisible();
  expect(screen.getByText("to interactive hardware", { exact: true })).toBeVisible();
  expect(screen.getByText(/^I build and troubleshoot systems where software meets hardware/)).toBeVisible();
  const project = screen.getByRole("link", { name: "mini-assistant / gpt-mini" });
  expect(project).toHaveAttribute("href", "https://github.com/0leks11/mini-assistant");
  expect(project).toHaveClass("after:inset-0");
  expect(project.closest("article")?.querySelector("button")).not.toBeNull();
  expect(screen.getByRole("link", { name: /view full resumé/i })).toHaveAttribute("href", "/resume.html");
  await waitFor(() => expect((global as any).fetch).toHaveBeenCalled());
});

test("the old owner link opens the public chat without asking for a token", async () => {
  window.history.replaceState({}, "", "/?owner=1#public-chat");
  try {
    render(<App />);
    expect(await screen.findByText("No messages yet. Say hello!")).toBeInTheDocument();
    expect(screen.getByRole("textbox", {name: "Your name"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Owner sign-in"})).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Access token")).not.toBeInTheDocument();
  } finally {
    window.history.replaceState({}, "", "/");
  }
});
