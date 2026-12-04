// src/components/gallerySection/GallerySection.tsx
import React, { useRef, useState } from "react";
import VesselCard from "./VesselCard";
import RefreshableGallerySection from "./RefreshableGallerySection";
import VesselGlobe from "./VesselGlobe";
import { Collapsible } from "../resumeSection/Collapsible";
import { StarIcon } from "@heroicons/react/24/solid";
import { useVessels } from "../../hooks/usePortfolioData";
import { Vessel } from "../../types/vesselTypes";

const GallerySection: React.FC = () => {
  const { vessels, loading, error, reload } = useVessels();
  const [selectedMmsi, setSelectedMmsi] = useState<string | null>(null);
  const globeWrapperRef = useRef<HTMLDivElement | null>(null);

  const handleSelectVessel = (vessel: Vessel) => {
    setSelectedMmsi(vessel.mmsi);
    globeWrapperRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <section
      id="vessels-globe"
      className="gallery-section min-w-[320px] max-w-5xl mx-auto p-6 md:p-8 bg-black text-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Vessels I&apos;ve Served On — Live AIS &amp; Tracks
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            11 commercial ships from my periodic 2014–2024 marine contracts. Click any
            vessel block to spin the 3D globe to its live position and track.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <RefreshableGallerySection onRefresh={reload} isRefreshing={loading} />
        </div>
      </div>

      <div className="mb-5">
        <Collapsible
          button={
            <p className="w-full text-sm text-gray-300 hover:text-yellow-400 px-3 py-1.5 border border-zinc-800 rounded bg-neutral-950">
              How AIS live tracking &amp; vessel tracks work
            </p>
          }
          content={
            <div className="text-sm text-slate-200 bg-neutral-900 border border-zinc-800 rounded px-4 py-3 mt-1 space-y-2">
              <p>
                Every vessel where I served as a Marine Engineer broadcasts live
                Automatic Identification System (AIS) coordinates, speed, course,
                and destination via coastal &amp; satellite stations.
              </p>
              <p>
                A scheduled Cloudflare Worker pulls snapshots and track geometry
                from{" "}
                <a
                  href="https://openwaters.io/ais/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 underline"
                >
                  Open Waters AIS
                </a>{" "}
                into Cloudflare D1 (SQLite), preserving fallback positions when
                vessels cross deep ocean zones and marking scrapped/retired ships
                with their final port.
              </p>
            </div>
          }
          icon={<StarIcon className="w-4 h-4 text-yellow-400" />}
        />
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded border border-amber-700/70 bg-amber-950/40 text-amber-200 text-xs">
          Live refresh warning ({error}). Showing cached positions.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vessels.map((vessel) => (
          <VesselCard
            key={vessel.mmsi}
            vessel={vessel}
            isSelected={selectedMmsi === vessel.mmsi}
            onSelect={handleSelectVessel}
          />
        ))}
      </div>

      <div ref={globeWrapperRef}>
        <VesselGlobe
          vessels={vessels}
          selectedMmsi={selectedMmsi}
          onSelectVessel={(v) => setSelectedMmsi(v.mmsi)}
        />
      </div>
    </section>
  );
};

export default GallerySection;
