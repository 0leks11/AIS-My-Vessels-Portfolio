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
        { mmsi: "667022000", name: "ANTARES refresh", serviceHistory: [] },
        { mmsi: "new-mmsi", imo: "9319430", name: "BREB TIMBER refresh" },
        {
          mmsi: "636020776",
          name: "GSL VIOLETTA refresh",
          serviceHistory: [{ from: "2024-02", to: "2024-06" }],
        },
      ],
    }),
  } as Response);

  const { result } = renderHook(() => useVessels());
  expect(result.current.vessels[0].name).toBe("BREB TIMBER");

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.vessels.map((vessel) => vessel.name)).toEqual([
    "BREB TIMBER refresh",
    "ANTARES refresh",
    "GSL VIOLETTA refresh",
  ]);
  expect(result.current.vessels[0].serviceHistory?.[0].from).toBe("2014-06-23");
});
