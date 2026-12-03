// src/data/vesselList.ts
import VesselMilady from "../components/img/GalerySectionVessels/VesselMilady";
import VesselAntares from "../components/img/GalerySectionVessels/VesselAntares";
import VesselHector from "../components/img/GalerySectionVessels/VesselHector";
import VesselPatroklos from "../components/img/GalerySectionVessels/VesselPatroklos";
import VesselOrpheus from "../components/img/GalerySectionVessels/VesselOrpheus";
import VesselApolon from "../components/img/GalerySectionVessels/VesselApolon";
import VesselIolaos from "../components/img/GalerySectionVessels/VesselIolaos";
import VesselmaerskVigo from "../components/img/GalerySectionVessels/VesselmaerskVigo";
import VesselsafinPrize from "../components/img/GalerySectionVessels/VesselsafinPrize";
import VesselmaerskBenguella from "../components/img/GalerySectionVessels/VesselmaerskBenguella";
import VesselgslVioletta from "../components/img/GalerySectionVessels/VesselgslVioletta";
import { Vessel } from "../types/vesselTypes";

export const vesselList: Vessel[] = [
  {
    name: "ANTARES",
    type: "General Cargo Ship",
    flag: "Sierra Leone",
    flagCode: "SL",
    mmsi: "667022000",
    dwt: 3757,
    loa: 108.36,
    beam: 15.0,
    yearBuilt: 1988,
    registryPort: "FREETOWN",
    imoNumber: "8943404",
    imageComponent: VesselAntares,
    marinetrafficUrl: "https://www.vesselfinder.com/vessels/details/8943404",
    statusNote: "Operated by Blue Wave Shipping (BWS). Active in 2026 AIS.",
    serviceHistory: [
      {
        from: "2015-06-23",
        to: "2015-12",
        rank: "Third Engineer",
        notes:
          "Blue Wave Shipping · Exact Dec 2015 sign-off day obscured by stamp in seaman book",
      },
      {
        from: "2016-07-01",
        to: "2016-08-18",
        rank: "Third Engineer",
        notes: "Blue Wave Shipping · Confirmed in seaman book",
      },
    ],
  },
  {
    name: "HECTOR",
    type: "Bulk Carrier",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636015034",
    dwt: 75200,
    loa: 225,
    beam: 32,
    yearBuilt: 2012,
    registryPort: "MONROVIA",
    imoNumber: "9502635",
    imageComponent: VesselHector,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9502635",
    statusNote: "Laskaridis Shipping Co. Ltd.",
    serviceHistory: [
      {
        from: "2017-06-17",
        to: "2018-01-18",
        rank: "Engine Cadet",
        notes: "Record book & Crewell (seaman book sign-on 15.06.2017)",
      },
    ],
  },
  {
    name: "PATROKLOS",
    type: "Bulk Carrier",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636018051",
    dwt: 82000,
    loa: 229,
    beam: 32,
    yearBuilt: 2015,
    registryPort: "MONROVIA",
    imoNumber: "9729893",
    imageComponent: VesselPatroklos,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9729893",
    statusNote: "Laskaridis Shipping Co. Ltd.",
    serviceHistory: [
      {
        from: "2018-06-06",
        to: "2018-11-29",
        rank: "Fourth Engineer",
        notes: "Record book & Crewell (seaman book sign-on 05.06.2018)",
      },
    ],
  },
  {
    name: "ORPHEUS",
    type: "Bulk Carrier",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636017782",
    dwt: 75631,
    loa: 224.9,
    beam: 32.25,
    yearBuilt: 2017,
    registryPort: "MONROVIA",
    imoNumber: "9646675",
    imageComponent: VesselOrpheus,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9646675",
    statusNote: "Laskaridis Shipping Co. Ltd.",
    serviceHistory: [
      {
        from: "2019-04-18",
        to: "2019-10-05",
        rank: "Fourth Engineer",
        notes: "Confirmed across record book, seaman book & Crewell",
      },
    ],
  },
  {
    name: "APOLLON",
    type: "Bulk Carrier",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636017781",
    dwt: 75614,
    loa: 224.9,
    beam: 32.25,
    yearBuilt: 2017,
    registryPort: "MONROVIA",
    imoNumber: "9646663",
    imageComponent: VesselApolon,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9646663",
    statusNote: "Laskaridis Shipping Co. Ltd.",
    serviceHistory: [
      {
        from: "2020-06-13",
        to: "2020-12-24",
        rank: "Third Engineer",
        notes: "Record book & Crewell (UA seaman book sign-on 09.06.2020)",
      },
    ],
  },
  {
    name: "IOLAOS",
    type: "Bulk Carrier",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636017197",
    dwt: 63413,
    loa: 200,
    beam: 32,
    yearBuilt: 2016,
    registryPort: "MONROVIA",
    imoNumber: "9696450",
    imageComponent: VesselIolaos,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9696450",
    statusNote: "Laskaridis Shipping Co. Ltd.",
    serviceHistory: [
      {
        from: "2021-08-28",
        to: "2021-10-21",
        rank: "Third Engineer",
        notes: "Confirmed across record book, seaman book & Crewell",
      },
    ],
  },
  {
    name: "MAERSK VIGO",
    type: "Container Ship",
    flag: "India",
    flagCode: "IN",
    mmsi: "419002072",
    dwt: 23338,
    loa: 175.47,
    beam: 27.71,
    yearBuilt: 2010,
    registryPort: "MUMBAI",
    imoNumber: "9401697",
    imageComponent: VesselmaerskVigo,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9401697",
    statusNote:
      "Served under Singapore flag (MMSI 565967000); reflagged to India (MMSI 419002072) in current AIS.",
    serviceHistory: [
      {
        from: "2022-03-26",
        to: "2022-08-08",
        rank: "Third Engineer",
        notes:
          "ZEABORN · Served under Singapore flag, later reflagged to India; book sign-on 27.03.2022",
      },
    ],
  },
  {
    name: "SAFEEN PRIZE",
    type: "Container Ship",
    flag: "Marshall Islands",
    flagCode: "MH",
    mmsi: "538005057",
    dwt: 34366,
    loa: 208.9,
    beam: 29.8,
    yearBuilt: 2013,
    registryPort: "MAJURO",
    imoNumber: "9603594",
    imageComponent: VesselsafinPrize,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9603594",
    statusNote: "ZEABORN Ship Management.",
    serviceHistory: [
      {
        from: "2023-02-08",
        to: "2023-04-20",
        rank: "Third Engineer",
        notes:
          "Crewell record (contract commenced 05.02.2023; primary discharge scan pending)",
      },
    ],
  },
  {
    name: "MAERSK BENGUELA",
    type: "Container Ship",
    flag: "Hong Kong",
    flagCode: "HK",
    mmsi: "477552400",
    dwt: 43133,
    loa: 223,
    beam: 32,
    yearBuilt: 2009,
    registryPort: "HONG KONG",
    imoNumber: "9355367",
    imageComponent: VesselmaerskBenguella,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9355367",
    statusNote:
      "Served aboard as M/V SAFMARINE BENGUELA; tracked as MAERSK BENGUELA in current AIS.",
    serviceHistory: [
      {
        from: "2023-05-11",
        to: "2023-08-28",
        rank: "Third Engineer",
        notes:
          "ZEABORN · Served as SAFMARINE BENGUELA (Crewell; primary sign-off scan pending)",
      },
    ],
  },
  {
    name: "GSL VIOLETTA",
    type: "Container Ship",
    flag: "Liberia",
    flagCode: "LR",
    mmsi: "636020776",
    dwt: 67566,
    loa: 277,
    beam: 40.35,
    yearBuilt: 2000,
    registryPort: "MONROVIA",
    imoNumber: "9214202",
    imageComponent: VesselgslVioletta,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9214202",
    statusNote: "ZEABORN / Technomar Shipping Inc.",
    serviceHistory: [
      {
        from: "2024-02-01",
        to: "2024-06 (contract/flight)",
        rank: "Third Engineer",
        notes:
          "SEA dated 01.02.2024–01.06.2024 (±1m); return flight DXB→TBS 05.06.2024; primary discharge scan pending",
      },
    ],
  },
  {
    name: "BREB TIMBER",
    type: "General Cargo Ship",
    flag: "Portugal",
    flagCode: "PT",
    mmsi: "255802490",
    dwt: 3817,
    loa: 88.6,
    beam: 12.52,
    yearBuilt: 2005,
    registryPort: "MADEIRA",
    imoNumber: "9319430",
    imageComponent: VesselMilady,
    marinetrafficUrl:
      "https://www.marinetraffic.com/en/ais/details/ships/imo:9319430",
    statusNote:
      "Former name M/V MILADY (renamed BREB TIMBER in 2022 under IMO 9319430).",
    serviceHistory: [
      {
        from: "Dates pending",
        to: "Dates pending",
        rank: "Rank pending",
        notes:
          "Served under former name M/V MILADY prior to 2022 rename; primary sea-service record pending",
      },
    ],
  },
];
