import { afterEach, expect, test } from "@jest/globals";
import { renderHook, waitFor } from "@testing-library/react";
import { useVessels } from "./usePortfolioData";

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
});

test("keeps the initial gallery and the live response chronological", async () => {
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      vessels: [
        { mmsi: "667022000", name: "ANTARES refresh", statusNote: "Live note", serviceHistory: [] },
        {
          mmsi: "255802490",
          imo: "9319430",
          name: "BREB TIMBER",
          flag: "Portugal",
          flagCode: "PT",
          registryPort: "MADEIRA",
          statusNote: "Current vessel note",
          position: { latitude: 12.5, longitude: 70.2 },
        },
        {
          mmsi: "636020776",
          name: "GSL VIOLETTA refresh",
          serviceHistory: [{ from: "2024-02", to: "2024-06" }],
        },
      ],
    }),
  } as Response);

  const { result } = renderHook(() => useVessels());
  expect(result.current.vessels[0].name).toBe("MILADY");

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.vessels.map((vessel) => vessel.name)).toEqual([
    "MILADY",
    "ANTARES refresh",
    "GSL VIOLETTA refresh",
  ]);
  expect(result.current.vessels[0]).toMatchObject({
    name: "MILADY",
    flag: "Gibraltar",
    flagCode: "GI",
    registryPort: "GIBRALTAR",
    statusNote: "Briese Swallow",
    mmsi: "255802490",
    position: { latitude: 12.5, longitude: 70.2 },
  });
  expect(result.current.vessels[0].serviceHistory?.[0].from).toBe("2014-06-23");
  expect(result.current.vessels[1].statusNote).toBe("Blue Wave Shipping");
});

test("keeps the MAERSK VIGO service company and the current AIS flag", async () => {
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      vessels: [{ imo: "9401697", mmsi: "419002072", name: "MAERSK VIGO", flag: "India",
        statusNote: "Current flag note from AIS", position: { latitude: 12.5, longitude: 70.2 } }],
    }),
  } as Response);
  const { result } = renderHook(() => useVessels());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.vessels[0]).toMatchObject({
    name: "MAERSK VIGO", flag: "India", mmsi: "419002072", statusNote: "ZEABORN Ship Management.",
    position: { latitude: 12.5, longitude: 70.2 },
  });
});

test("keeps the MAERSK BENGUELA employer without overriding AIS identity", async () => {
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      vessels: [{
        imo: "9355367", mmsi: "477552400", name: "MAERSK BENGUELA",
        flag: "Hong Kong", flagCode: "HK", registryPort: "HONG KONG",
        statusNote: "Live note",
      }],
    }),
  } as Response);
  const { result } = renderHook(() => useVessels());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.vessels[0]).toMatchObject({
    name: "MAERSK BENGUELA", flag: "Hong Kong", flagCode: "HK",
    registryPort: "HONG KONG", statusNote: "ZEABORN Ship Management",
  });
});
