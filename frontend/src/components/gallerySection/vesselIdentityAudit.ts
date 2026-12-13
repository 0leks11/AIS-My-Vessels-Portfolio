import { vesselEras } from "./currentVesselIdentity";

interface Snapshot {
  name: string;
  flag: string;
  owner: string | null;
  source: string;
}

interface Entry {
  contract: Snapshot;
  current: Snapshot;
  note?: string;
  noteSource?: string;
}

export const auditCheckedOn = "12 Dec 2026";

const unchangedIdentity = (name: string, flag: string, contractOwner: string | null,
  currentOwner: string, contractSource: string, currentSource: string,
  note?: string, noteSource?: string): Entry => ({
  contract: { name, flag, owner: contractOwner, source: contractSource },
  current: { name, flag, owner: currentOwner, source: currentSource },
  note,
  noteSource,
});

const otherVessels: Readonly<Record<string, Entry | undefined>> = {
  "9502635": unchangedIdentity("HECTOR", "Liberia", "Felice Marine S.A.", "Felice Marine S.A.",
    "https://www.dco.uscg.mil/Portals/9/DCO%20Documents/5p/5ps/Operating%20and%20Environmental%20Standards/VER4Jan2022.pdf#page=344",
    "https://rynda.io/vessels/9502635-hector"),
  "9729893": unchangedIdentity("PATROKLOS", "Liberia", null, "Dove International Navigation Inc.",
    "https://north-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2023/06/21095336/EmployersLiabilityInsurance_UK.pdf#page=1322",
    "https://rynda.io/vessels/9729893-patroklos",
    "The 2018 insurer lists Laskaridis as employer, not the registered owner."),
  "9646675": unchangedIdentity("ORPHEUS", "Liberia", null, "Yangel Marine S.A.",
    "https://d3cpegos94401u.cloudfront.net/employersliabilityinsurance_dac.pdf#page=174",
    "https://rynda.io/vessels/9646675-orpheus",
    "Sources disagree on the earlier owner. The 2022 USCG report lists Spinel Marine; ownership during the 2019 contract remains unverified.",
    "https://www.dco.uscg.mil/Portals/9/DCO%20Documents/5p/5ps/Operating%20and%20Environmental%20Standards/VER4Jan2022.pdf"),
  "9646663": unchangedIdentity("APOLLON", "Liberia", "Spinel Marine Corp.", "Spinel Marine Corp.",
    "https://www.naviearmatori.net/ita/foto-256527-1.html",
    "https://rynda.io/vessels/9646663-apollon"),
  "9696450": unchangedIdentity("IOLAOS", "Liberia", "Endine Marine Inc.", "Endine Marine Inc.",
    "https://www.dco.uscg.mil/Portals/9/DCO%20Documents/5p/5ps/Operating%20and%20Environmental%20Standards/Vessel%20Extension%20Request%20Feb2021.pdf#page=141",
    "https://rynda.io/vessels/9696450-iolaos"),
  "9603594": unchangedIdentity("SAFEEN PRIZE", "Marshall Islands", null, "Safeen Feeders 2 Ltd.",
    "https://globalfishingwatch.org/platform/vessel/931619f56-67c1-6c3c-f9cf-65395ebbc41a",
    "https://rynda.io/vessels/9603594-safeen-prize",
    "The BALAO name ended before the 2023 contract. ZEABORN was the service company, not evidence of registered ownership."),
};

const eraNotes: Readonly<Record<string, Pick<Entry, "note" | "noteSource"> | undefined>> = {
  "8943404": {
    note: "Blue Wave Shipping Ltd-MTA is reported as registered owner. Blue Wave Shipping Inc. is the manager. The transfer date is not verified.",
    noteSource: "https://parismou.org/download/2024-04-detention-lists/#page=51",
  },
  "9214202": {
    note: "NML was the leaseback owner during the contract. The lease was prepaid in September 2024; the exact registry transfer date is not verified.",
    noteSource: "https://www.sec.gov/Archives/edgar/data/1430725/000114036125009158/gsl-20241231.htm",
  },
  "9401697": { note: "Maersk confirmed the Indian reflag in October 2025." },
};

export function vesselIdentityAudit(imo: string): Entry | undefined {
  const eras = vesselEras[imo];
  if (!eras) return otherVessels[imo];
  const snapshot = ({ name, flag, owner, source }: typeof eras.current): Snapshot => ({
    name, flag, owner: owner?.name ?? null, source: owner?.source ?? source,
  });
  return { contract: snapshot(eras.duringService), current: snapshot(eras.current), ...eraNotes[imo] };
}
