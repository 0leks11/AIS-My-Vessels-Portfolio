import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import VesselCard from "./VesselCard";
import { vesselIdentityAudit } from "./vesselIdentityAudit";
import { vesselList } from "../../data/vesselList";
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

test("flips a renamed ship without selecting it or changing its IMO", () => {
  const select = jest.fn();
  const milady = { ...vessel, imoNumber: "9319430", name: "MILADY",
    flag: "Gibraltar", flagCode: "GI", registryPort: "GIBRALTAR",
    statusNote: "Briese Swallow" };
  render(<VesselCard vessel={milady} isSelected={false} onSelect={select} />);
  expect(screen.getByRole("heading", { name: "MILADY" })).toBeVisible();
  expect(screen.getByText("Briese Swallow")).toBeVisible();
  const currentVessel = screen.getByRole("button", { name: "Current vessel" });
  expect(currentVessel).toHaveTextContent("Now");
  fireEvent.click(currentVessel);
  expect(screen.getByRole("heading", { name: "BREB TIMBER" })).toBeVisible();
  expect(screen.getByText("Portugal", { selector: "p", exact: true })).toBeVisible();
  const port = screen.getByText("MADEIRA", { exact: true });
  const newerPhoto = screen.getByRole("img", { name: /Duclair/ });
  expect(newerPhoto.closest("a")).toHaveAttribute("href", "https://www.shipspotting.com/photos/3909303");
  expect(screen.getByText(/© Sky-fly 76 · ShipSpotting/)).toBeVisible();
  const credit = screen.getByText("Sky-fly 76 on ShipSpotting");
  expect(credit).not.toBeVisible();
  expect(screen.getAllByText("Port of registry:")).toHaveLength(1);
  expect(port).not.toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /vessel details/i }));
  expect(port).toBeVisible();
  expect(credit).toBeVisible();
  expect(newerPhoto).toBeVisible();
  fireEvent.error(newerPhoto);
  expect(screen.getByText("Photo unavailable")).toBeVisible();
  expect(screen.getByRole("link", { name: "Open the requested photo" })).toHaveAttribute("href", expect.stringContaining("#6976119"));
  const owner = screen.getByRole("link", { name: 'BREB Schifffahrts GmbH & Co. KG MS "Mellum"' });
  expect(owner).toBeVisible();
  expect(owner).toHaveAttribute("href", "https://admiralsatlas.com/en/ships/breb-timber-9319430/");
  expect(owner.parentElement).toHaveTextContent(/^BREB Schifffahrts GmbH & Co\. KG MS "Mellum"$/);

  expect(screen.queryByText("Briese Swallow")).not.toBeInTheDocument();
  const duringMyService = screen.getByRole("button", { name: "During my service" });
  expect(duringMyService).toHaveTextContent("Then");
  fireEvent.click(duringMyService);
  expect(screen.getByRole("heading", { name: "MILADY" })).toBeVisible();
  expect(select).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("heading", { name: "MILADY" }));
  expect(select).toHaveBeenCalledWith(milady);
});

test("keeps Vigo's Singapore identity and dates separate from its current Indian registration", () => {
  const vigo = { ...vessel, imoNumber: "9401697", name: "MAERSK VIGO",
    flag: "India", flagCode: "IN", registryPort: "MUMBAI",
    imageComponent: () => <img src="/vigo.jpg" alt="MAERSK VIGO archive" />,
    serviceHistory: [{ from: "2022-03-26", to: "2022-08-08", rank: "Third Engineer" }] };
  render(<VesselCard vessel={vigo} isSelected={false} onSelect={jest.fn()} />);
  expect(screen.getByText("Singapore", { exact: true, selector: "p" })).toBeVisible();
  expect(screen.queryByText(/During my service ·/)).not.toBeInTheDocument();
  const dates = screen.getByText(/2022-03-26.*2022-08-08/);
  expect(dates).not.toBeVisible();
  const details = screen.getByRole("button", { name: /Vessel Details/ });
  fireEvent.click(details);
  expect(dates).toBeVisible();
  expect(screen.getByRole("link", { name: "Service identity source" })).toBeVisible();
  fireEvent.click(details);
  fireEvent.click(screen.getByRole("button", { name: "Current vessel" }));
  expect(screen.getByText("India", { selector: "p", exact: true })).toBeVisible();
  const archiveNote = screen.getByText(/^Archive photo · Same image/);
  expect(archiveNote).not.toBeVisible();
  fireEvent.click(details);
  expect(archiveNote).toBeVisible();
  expect(screen.getByRole("img", { name: "MAERSK VIGO archive" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Footage · Sep 2026" })).toHaveAttribute(
    "href", "https://www.youtube.com/watch?v=TRMBc7AFMOU",
  );
  expect(screen.getByRole("link", { name: "Maersk Bharat IFSC Pvt. Ltd." })).toBeVisible();
  expect(screen.queryByText("MUMBAI")).not.toBeInTheDocument();
});

test("pairs each Benguela name with a different dated photograph", () => {
  render(<VesselCard vessel={{ ...vessel, imoNumber: "9355367" }} isSelected={false} onSelect={jest.fn()} />);
  expect(screen.getByRole("heading", { name: "SAFMARINE BENGUELA" })).toBeVisible();
  const earlier = screen.getByRole("img", { name: /former name/ });
  expect(earlier).toHaveStyle({ objectFit: "cover", objectPosition: "center" });
  const earlierSrc = earlier.getAttribute("src");
  const credit = screen.getByText("Wolfgang Fricke");
  expect(credit).not.toBeVisible();
  const details = screen.getByRole("button", { name: /Vessel Details/ });
  fireEvent.click(details);
  expect(credit).toBeVisible();
  fireEvent.click(details);
  fireEvent.click(screen.getByRole("button", { name: "Current vessel" }));
  expect(screen.getByRole("heading", { name: "MAERSK BENGUELA" })).toBeVisible();
  const current = screen.getByRole("img", { name: /current name/ });
  expect(current.getAttribute("src")).not.toBe(earlierSrc);
  expect(current).toHaveStyle({ objectFit: "contain" });
  const identity = screen.getByText(/^Current identity ·/);
  expect(identity).not.toBeVisible();
  fireEvent.click(details);
  expect(identity).toBeVisible();
});

test("shows the requested Flickr photo only on the current-identity face", () => {
  const violetta = { ...vessel, imoNumber: "9214202",
    imageComponent: () => <img src="/violetta.jpg" alt="GSL VIOLETTA service photo" /> };
  render(<VesselCard vessel={violetta} isSelected={false} onSelect={jest.fn()} />);
  expect(screen.getByRole("img", { name: "GSL VIOLETTA service photo" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Current vessel" }));
  const photo = screen.getByRole("img", { name: /assisted by tugs/ });
  expect(photo).toHaveAttribute("src", "https://live.staticflickr.com/65535/52203170167_ab09e0bf3f_b.jpg");
  expect(photo.closest("a")).toHaveAttribute("href", "https://www.flickr.com/photos/lgevans/52203170167/");
  const credit = screen.getByText("lg evans Maritime Images on Flickr");
  expect(credit).not.toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Vessel Details/ }));
  expect(credit).toBeVisible();
  fireEvent.error(photo);
  expect(screen.getByRole("img", { name: "GSL VIOLETTA service photo" })).toBeVisible();
  expect(screen.getByText(/^Archive photo · Same image/)).toBeVisible();
});

test("compares owners even when ship name, flag and IMO have not changed", () => {
  render(<VesselCard vessel={{ ...vessel, imoNumber: "9214202" }} isSelected={false} onSelect={jest.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /vessel details/i }));
  expect(screen.getByRole("link", { name: /NML Violetta Inc/ })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Current vessel" }));
  expect(screen.getByRole("heading", { name: "GSL VIOLETTA" })).toBeVisible();
  expect(screen.getByText("Liberia", { selector: "p", exact: true })).toBeVisible();
  const companyLink = screen.getByRole("link", { name: "GSL Violetta LLC" });
  expect(companyLink).toBeVisible();
  expect(companyLink.parentElement).toHaveTextContent(/^GSL Violetta LLC$/);
});

test("audits every vessel without turning missing contract owners into changes", () => {
  expect(vesselList).toHaveLength(11);
  for (const card of vesselList) {
    expect(vesselIdentityAudit(card.imoNumber)?.current.owner).toBeTruthy();
  }
  const patroklos = vesselIdentityAudit("9729893");
  expect(patroklos?.contract.owner).toBeNull();
  expect(patroklos?.current.owner).toMatch(/Dove/);
});

test("shows the contract versus current check only in vessel details", () => {
  render(<VesselCard vessel={{ ...vessel, imoNumber: "9502635", name: "HECTOR" }} isSelected={false} onSelect={jest.fn()} />);
  expect(screen.queryByRole("table", { name: "Contract and current vessel identity" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /vessel details/i }));
  expect(screen.getByRole("table", { name: "Contract and current vessel identity" })).toBeVisible();
  expect(screen.getAllByText("Felice Marine S.A.")).toHaveLength(2);
});
