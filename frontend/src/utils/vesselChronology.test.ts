import { expect, test } from "@jest/globals";
import { vesselList } from "../data/vesselList";
import { sortVesselsByFirstService } from "./vesselChronology";

test("orders the portfolio from the first voyage to the latest", () => {
  expect(sortVesselsByFirstService(vesselList).map((vessel) => vessel.name)).toEqual([
    "BREB TIMBER",
    "ANTARES",
    "HECTOR",
    "PATROKLOS",
    "ORPHEUS",
    "APOLLON",
    "IOLAOS",
    "MAERSK VIGO",
    "SAFEEN PRIZE",
    "MAERSK BENGUELA",
    "GSL VIOLETTA",
  ]);
});

test("uses the earliest start, keeps partial dates, and leaves undated records last without mutating inputs", () => {
  const vessels = [
    { name: "Undated" },
    { name: "Exact day", serviceHistory: [{ from: "2024-02-05", to: "" }] },
    { name: "Invalid date", serviceHistory: [{ from: "2024-02-30", to: "" }] },
    { name: "Month only", serviceHistory: [{ from: "2024-02", to: "" }] },
    {
      name: "Multiple contracts",
      serviceHistory: [{ from: "2026-10-02", to: "" }, { from: "2020-03-01", to: "" }],
    },
    { name: "Same exact date", serviceHistory: [{ from: "2024-02-05", to: "" }] },
  ];
  expect(sortVesselsByFirstService(vessels).map((vessel) => vessel.name)).toEqual([
    "Multiple contracts",
    "Month only",
    "Exact day",
    "Same exact date",
    "Undated",
    "Invalid date",
  ]);
  expect(vessels[0].name).toBe("Undated");
  expect(vessels[3].serviceHistory?.[0].from).toBe("2024-02");
});
