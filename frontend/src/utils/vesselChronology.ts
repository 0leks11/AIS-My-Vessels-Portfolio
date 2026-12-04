import type { ServiceHistoryEntry } from "../types/vesselTypes";

type WithServiceHistory = { serviceHistory?: ServiceHistoryEntry[] };

function serviceStart(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const date = value.trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(date)) {
    return undefined;
  }

  // A month-only value is retained as such; the 1st is used only to validate it.
  const fullDate = date.length === 7 ? `${date}-01` : date;
  const parsed = new Date(`${fullDate}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === fullDate
    ? date
    : undefined;
}

function earliestServiceStart(vessel: WithServiceHistory): string | undefined {
  return vessel.serviceHistory?.reduce<string | undefined>((earliest, entry) => {
    const start = serviceStart(entry?.from);
    return start && (!earliest || start < earliest) ? start : earliest;
  }, undefined);
}

export function sortVesselsByFirstService<T extends WithServiceHistory>(
  vessels: readonly T[],
): T[] {
  return vessels
    .map((vessel, index) => ({ vessel, index, firstService: earliestServiceStart(vessel) }))
    .sort((a, b) => {
      // ISO dates sort lexically; a month-only start leads its month bucket.
      // Undated vessels and exact ties keep their incoming order.
      if (a.firstService === b.firstService) return a.index - b.index;
      if (!a.firstService) return 1;
      if (!b.firstService) return -1;
      return a.firstService < b.firstService ? -1 : 1;
    })
    .map(({ vessel }) => vessel);
}
