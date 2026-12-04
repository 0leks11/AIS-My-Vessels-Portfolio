import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import VesselCard from "./VesselCard";
import { Vessel } from "../../types/vesselTypes";

const vessel: Vessel = {
  name: "Test Vessel",
  type: "Container Ship",
  flag: "Panama",
  flagCode: "PA",
  mmsi: "351000000",
  registryPort: "Panama City",
  imoNumber: "0123456",
  marinetrafficUrl: "https://example.com/vessel",
  serviceHistory: [{ from: "2024-02", to: "2024-06", rank: "Third Engineer" }],
};

function renderVessel() {
  const select = jest.fn();
  render(
    <>
      <VesselCard vessel={vessel} isSelected={false} onSelect={select} />
      <button>Next ship</button>
    </>
  );
  const details = screen.getByRole("button", { name: /vessel details/i });
  const panel = document.getElementById(details.getAttribute("aria-controls")!)!;
  const next = screen.getByRole("button", { name: "Next ship" });
  return { details, panel, next, select };
}

function pointerOut(from: HTMLElement, to: HTMLElement, pointerType = "mouse") {
  const event = createEvent.pointerOut(from, { relatedTarget: to });
  Object.defineProperties(event, {
    pointerType: { value: pointerType },
    relatedTarget: { value: to },
  });
  fireEvent(from, event);
}

test("keeps details open while moving into the extension, closes on leaving the card", () => {
  const { details, panel, next, select } = renderVessel();

  expect(panel).not.toBeVisible();
  fireEvent.click(details);
  expect(details).toHaveAttribute("aria-expanded", "true");
  expect(panel).toBeVisible();
  expect(panel).toHaveClass("absolute", "top-full");

  pointerOut(details, panel);
  expect(panel).toBeVisible();
  fireEvent.click(panel);
  expect(select).not.toHaveBeenCalled();

  pointerOut(panel, next);
  expect(details).toHaveAttribute("aria-expanded", "false");
  expect(panel).not.toBeVisible();

  fireEvent.click(screen.getByRole("heading", { name: vessel.name }));
  expect(select).toHaveBeenCalledWith(vessel);
});

test("touch can toggle or dismiss details without a hover gesture", () => {
  const { details, panel, next } = renderVessel();
  fireEvent.click(details);
  pointerOut(details, next, "touch");
  expect(panel).toBeVisible();

  fireEvent.pointerDown(next);
  expect(panel).not.toBeVisible();

  fireEvent.click(details);
  expect(panel).toBeVisible();
  fireEvent.click(details);
  expect(panel).not.toBeVisible();
});

test("Escape dismisses the disclosure and returns focus to its button", () => {
  const { details, panel } = renderVessel();
  fireEvent.click(details);
  fireEvent.keyDown(details, { key: "Escape" });
  expect(panel).not.toBeVisible();
  expect(details).toHaveFocus();
});
