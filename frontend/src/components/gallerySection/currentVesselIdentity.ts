import maerskBenguela from "../img/GalerySectionVessels/maersk-benguela.jpg";
import safmarineBenguela from "../img/GalerySectionVessels/safmarine-benguela.jpg";

interface DatedPhoto {
  url: string;
  alt: string;
  source: string;
  author: string;
  date: string;
  fillFrame?: true;
}

interface VesselIdentity {
  name: string;
  flag: string;
  flagCode: string;
  registryPort: string | null;
  mmsi: string;
  owner?: { name: string; source: string };
  photo?: DatedPhoto;
  mediaLink?: { label: string; url: string };
  linkedPhoto?: DatedPhoto & { publisher: "Flickr" | "ShipSpotting"; exactOnly?: true };
  source: string;
}

interface VesselEras {
  duringService: VesselIdentity;
  current: VesselIdentity;
}

export const identityCheckedOn = "12 Dec 2026";
export const photoLicense = "https://creativecommons.org/licenses/by/3.0/";

// Key by IMO, never by a name, flag or MMSI that can change.
export const vesselEras: Readonly<Partial<Record<string, VesselEras>>> = {
  "9319430": {
    duringService: {
      name: "MILADY",
      flag: "Gibraltar",
      flagCode: "GI",
      registryPort: "GIBRALTAR",
      mmsi: "236307000",
      owner: {
        name: 'Briese Schiffahrts GmbH & Co. KG MS "Nordsee"',
        source: "https://koopvaardij.blogspot.com/2014_09_23_archive.html",
      },
      source: "https://briese.de/domains/briese-group/themes/briese/pdf/download_3_168.pdf",
    },
    current: {
      name: "BREB TIMBER",
      flag: "Portugal",
      flagCode: "PT",
      registryPort: "MADEIRA",
      mmsi: "255802490",
      source: "https://breb.de/storage/app/media/Fleet/BREB%20TIMBER.pdf",
      owner: {
        name: 'BREB Schifffahrts GmbH & Co. KG MS "Mellum"',
        source: "https://admiralsatlas.com/en/ships/breb-timber-9319430/",
      },
      linkedPhoto: {
        url: "https://www.shipspotting.com/photos/middle/3/0/3/3909303.jpg",
        alt: "BREB TIMBER with its green hull on the Seine at Duclair in June 2025",
        source: "https://www.shipspotting.com/photos/3909303",
        author: "Sky-fly 76",
        date: "23 Jun 2025",
        publisher: "ShipSpotting",
        exactOnly: true,
      },
      mediaLink: {
        label: "Open the requested photo",
        url: "https://www.marinetraffic.com/en/photos/of/ships/shipid:205378/shipname:BREB%20TIMBER#6976119",
      },
    },
  },
  "9401697": {
    duringService: {
      name: "MAERSK VIGO",
      flag: "Singapore",
      flagCode: "SG",
      registryPort: "SINGAPORE",
      mmsi: "565967000",
      source: "https://www.scheepvaartwest.be/CMS/index.php/containerships/11650-maersk-vigo-imo-9401697",
      owner: {
        name: "A.P. Moller Singapore Pte. Ltd.",
        source: "https://www.sgpbusiness.com/get-pdf/egirs/76b866ea-feca-11ed-90bf-f48e38c3a128#page=21",
      },
    },
    current: {
      name: "MAERSK VIGO",
      flag: "India",
      flagCode: "IN",
      registryPort: null,
      mmsi: "419002072",
      source: "https://www.maersk.com/it-it/news/articles/2025/10/30/maersk-strengthens-its-ties-with-india",
      mediaLink: { label: "Footage · Sep 2026", url: "https://www.youtube.com/watch?v=TRMBc7AFMOU" },
      owner: {
        name: "Maersk Bharat IFSC Pvt. Ltd.",
        source: "https://shipmin.gov.in/sites/default/files/Indian%20Shipping%20Statistics%202025.pdf#page=106",
      },
    },
  },
  "9355367": {
    duringService: {
      name: "SAFMARINE BENGUELA",
      flag: "Hong Kong",
      flagCode: "HK",
      registryPort: "HONG KONG",
      mmsi: "477552400",
      source: "https://www.dco.uscg.mil/Portals/9/20230829%20Extension%20Report.pdf#page=206",
      owner: {
        name: "Maersk Shipping Hong Kong Ltd.",
        source: "https://www.dco.uscg.mil/Portals/9/DCO%20Documents/5p/5ps/Operating%20and%20Environmental%20Standards/VER4Jan2022.pdf#page=650",
      },
      photo: {
        url: safmarineBenguela,
        fillFrame: true,
        alt: "SAFMARINE BENGUELA under its former name in Hamburg",
        source: "https://commons.wikimedia.org/wiki/File:Safmarine_Benguela_IMO_9355367_C_Hamburg_20-12-2021_(2).jpg",
        author: "Wolfgang Fricke",
        date: "20 Dec 2021",
      },
    },
    current: {
      name: "MAERSK BENGUELA",
      flag: "Hong Kong",
      flagCode: "HK",
      registryPort: "HONG KONG",
      mmsi: "477552400",
      source: "https://www.euroandino.com.pe/intranet/public/tpe_calendarionaves.pdf#page=4",
      owner: {
        name: "Maersk Shipping Hong Kong Ltd.",
        source: "https://rynda.io/vessels/9355367-maersk-benguela",
      },
      photo: {
        url: maerskBenguela,
        alt: "MAERSK BENGUELA under its current name in Hamburg",
        source: "https://commons.wikimedia.org/wiki/File:Maersk_Benguela_IMO_9355367_C_Hamburg_20-06-2025_(1).jpg",
        author: "Wolfgang Fricke",
        date: "20 Jun 2025",
      },
    },
  },
  "8943404": {
    duringService: {
      name: "ANTARES",
      flag: "Sierra Leone",
      flagCode: "SL",
      registryPort: "FREETOWN",
      mmsi: "667022000",
      source: "https://rs-class.org/upload/iblock/6fd/2_050101_004_E.pdf#page=498",
      owner: {
        name: "Delta Streamline Ltd.",
        source: "https://rs-class.org/upload/iblock/6fd/2_050101_004_E.pdf#page=498",
      },
    },
    current: {
      name: "ANTARES",
      flag: "Sierra Leone",
      flagCode: "SL",
      registryPort: "FREETOWN",
      mmsi: "667022000",
      source: "https://bluewaveshipping.com/index.php/en/fleet",
      mediaLink: { label: "Operator photos", url: "https://bluewaveshipping.com/index.php/en/fleet" },
      owner: {
        name: "Blue Wave Shipping Ltd-MTA",
        source: "https://rynda.io/vessels/8943404-antares",
      },
    },
  },
  "9214202": {
    duringService: {
      name: "GSL VIOLETTA",
      flag: "Liberia",
      flagCode: "LR",
      registryPort: "MONROVIA",
      mmsi: "636020776",
      source: "https://www.sec.gov/Archives/edgar/data/1430725/000114036124035804/gsl-20240630.htm",
      owner: {
        name: "NML Violetta Inc. (leaseback owner)",
        source: "https://www.sec.gov/Archives/edgar/data/1430725/000091957422002390/exhibit414.htm",
      },
    },
    current: {
      name: "GSL VIOLETTA",
      flag: "Liberia",
      flagCode: "LR",
      registryPort: "MONROVIA",
      mmsi: "636020776",
      source: "https://www.steamshipmutual.com/gsl-violetta",
      mediaLink: { label: "Photo on Flickr", url: "https://www.flickr.com/photos/lgevans/52203170167/" },
      linkedPhoto: {
        url: "https://live.staticflickr.com/65535/52203170167_ab09e0bf3f_b.jpg",
        alt: "GSL VIOLETTA being assisted by tugs in July 2022",
        source: "https://www.flickr.com/photos/lgevans/52203170167/",
        author: "lg evans Maritime Images",
        date: "9 Jul 2022",
        publisher: "Flickr",
      },
      owner: {
        name: "GSL Violetta LLC",
        source: "https://www.steamshipmutual.com/gsl-violetta",
      },
    },
  },
};
