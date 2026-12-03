import React from "react";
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

export const VESSEL_IMAGES_BY_MMSI: Record<string, React.FC> = {
  "255802490": VesselMilady,
  "667022000": VesselAntares,
  "636015034": VesselHector,
  "636018051": VesselPatroklos,
  "636017782": VesselOrpheus,
  "636017781": VesselApolon,
  "636017197": VesselIolaos,
  "419002072": VesselmaerskVigo,
  "565967000": VesselmaerskVigo,
  "538005057": VesselsafinPrize,
  "477552400": VesselmaerskBenguella,
  "636020776": VesselgslVioletta,
};
