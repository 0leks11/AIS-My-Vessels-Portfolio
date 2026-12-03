// src/components/gallerySection/VesselCard.tsx
import React from "react";
import Flag from "react-world-flags";
import { Collapsible } from "../resumeSection/Collapsible";
import NavigationStatus from "./NavigationalStatus";
import TimeAgo from "./TimeAgo";
import FormattedDate from "./FormattedDate";
import { ArrowDownLeftIcon, ArrowTopRightOnSquareIcon } from "@heroicons/react/24/solid";
import { Vessel } from "../../types/vesselTypes";

interface VesselCardProps {
  vessel: Vessel;
  isSelected: boolean;
  onSelect: (vessel: Vessel) => void;
}

const VesselCard: React.FC<VesselCardProps> = ({
  vessel,
  isSelected,
  onSelect,
}) => {
  const pos = vessel.position;
  const isRetired =
    vessel.lifecycleStatus === "scrapped" ||
    vessel.lifecycleStatus === "decommissioned";
  const trackCount = vessel.track?.length || 0;

  return (
    <article
      onClick={() => onSelect(vessel)}
      className={`flex flex-col justify-between rounded-lg overflow-hidden border transition-all duration-300 cursor-pointer bg-neutral-900/95 text-slate-100 ${
        isSelected
          ? "border-sky-400 ring-2 ring-sky-400/50 shadow-lg shadow-sky-900/30 -translate-y-0.5"
          : isRetired
          ? "border-rose-700/70 hover:border-rose-500"
          : "border-zinc-700 hover:border-zinc-400 hover:-translate-y-0.5"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 p-3 bg-neutral-950/80 border-b border-zinc-800">
          <div className="flex items-center min-w-0">
            <Flag
              code={vessel.flagCode}
              className="w-9 h-6 mr-2.5 rounded-sm object-cover shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-semibold text-base text-white truncate">
                {vessel.name}
              </h3>
              <p className="text-xs text-gray-400 truncate">{vessel.flag}</p>
            </div>
          </div>

          <span
            className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded shrink-0 ${
              isRetired
                ? "bg-rose-950 text-rose-300 border border-rose-700/80"
                : pos
                ? "bg-emerald-950 text-emerald-300 border border-emerald-700/70"
                : "bg-zinc-800 text-zinc-300 border border-zinc-700"
            }`}
          >
            {isRetired
              ? vessel.lifecycleStatus === "scrapped"
                ? "Scrapped"
                : "Decommissioned"
              : pos
              ? "Live AIS"
              : "No Fix"}
          </span>
        </div>

        <div className="relative h-44 overflow-hidden bg-black">
          <div
            className={`w-full h-full [&_img]:w-full [&_img]:h-full [&_img]:object-cover ${
              isRetired ? "grayscale opacity-65" : ""
            }`}
          >
            {vessel.imageComponent && <vessel.imageComponent />}
          </div>
          <div className="absolute top-2 left-2 bg-black/80 text-slate-100 text-[11px] font-semibold py-1 px-2 rounded border border-zinc-700">
            {vessel.type}
          </div>
          {trackCount > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/80 text-sky-300 text-[11px] font-medium py-0.5 px-2 rounded border border-sky-800/70">
              Track: {trackCount} pts
            </div>
          )}
        </div>

        <div className="relative bg-neutral-900 border-y border-zinc-800">
          <Collapsible
            button={
              <p className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-gray-300 hover:text-white">
                Vessel Details &amp; Career Log
              </p>
            }
            content={
              <div className="w-full bg-neutral-950 border-t border-zinc-800 px-3 py-2.5 text-xs space-y-1.5 text-gray-300">
                <div className="flex justify-between">
                  <span className="text-gray-400">IMO / MMSI:</span>
                  <span className="font-mono text-slate-100">
                    {vessel.imoNumber} / {vessel.mmsi}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Port of registry:</span>
                  <span>{vessel.registryPort}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Year / DWT:</span>
                  <span>
                    {vessel.yearBuilt || "—"} ·{" "}
                    {vessel.dwt ? `${vessel.dwt.toLocaleString()} t` : "—"}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-zinc-800">
                  <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                    Service History
                  </p>
                  {vessel.serviceHistory && vessel.serviceHistory.length > 0 ? (
                    <ul className="space-y-1.5">
                      {vessel.serviceHistory.map((item, idx) => (
                        <li key={idx} className="text-slate-200">
                          <div>
                            <span className="text-sky-300 font-mono">
                              {item.from} – {item.to}
                            </span>
                            {item.rank ? ` · ${item.rank}` : ""}
                            {item.ports && item.ports.length > 0
                              ? ` (${item.ports.join(" → ")})`
                              : ""}
                          </div>
                          {item.notes && (
                            <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">
                              {item.notes}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-zinc-500 italic">
                      Voyage dates &amp; ports log pending update.
                    </p>
                  )}
                </div>
              </div>
            }
            icon={
              <ArrowDownLeftIcon className="w-4 h-4 text-gray-400 pointer-events-none" />
            }
          />
        </div>
      </div>

      <div className="p-3 text-xs space-y-1.5">
        {isRetired ? (
          <div className="p-2 rounded bg-rose-950/50 border border-rose-800/70 text-rose-200 space-y-1">
            <p className="font-semibold">
              No longer in service
              {vessel.retiredDate ? ` (${vessel.retiredDate})` : ""}
            </p>
            <p>
              Last port:{" "}
              <span className="text-white font-medium">
                {vessel.lastPort || pos?.near || "Recorded in archive"}
              </span>
            </p>
            {vessel.statusNote && (
              <p className="text-rose-300/90">{vessel.statusNote}</p>
            )}
          </div>
        ) : vessel.statusNote ? (
          <p className="px-2 py-1 rounded bg-neutral-950 border border-zinc-800 text-[11px] text-gray-300 leading-snug">
            {vessel.statusNote}
          </p>
        ) : null}

        <div className="flex justify-between">
          <span className="text-gray-400">Coordinates:</span>
          <span className="font-mono text-sky-400">
            {pos
              ? `${pos.latitude.toFixed(4)}, ${pos.longitude.toFixed(4)}`
              : "Signal unavailable"}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-400">Speed / Course:</span>
          <span className="text-emerald-400 font-mono">
            {pos
              ? `${typeof pos.speed === "number" ? pos.speed.toFixed(1) : "—"} kn · ${
                  typeof pos.course === "number" ? `${pos.course.toFixed(0)}°` : "—"
                }`
              : "—"}
          </span>
        </div>

        {pos?.near && (
          <div className="flex justify-between gap-2">
            <span className="text-gray-400 shrink-0">Near:</span>
            <span className="text-slate-200 truncate text-right">{pos.near}</span>
          </div>
        )}

        {pos?.destination && (
          <div className="flex justify-between gap-2">
            <span className="text-gray-400 shrink-0">Destination:</span>
            <span className="text-amber-300 font-mono truncate text-right">
              {pos.destination}
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span className="text-gray-400">Nav status:</span>
          <span className="text-amber-400 text-right">
            <NavigationStatus status={pos?.status ?? undefined} />
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-400">Vessel time:</span>
          <span className="text-cyan-400 text-right">
            <FormattedDate
              utcTime={pos?.utcTime}
              latitude={pos?.latitude}
              longitude={pos?.longitude}
            />
          </span>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-zinc-800">
          <span className="text-emerald-400">
            Updated: <TimeAgo utcTime={pos?.utcTime} />
          </span>
          <a
            href={vessel.marinetrafficUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 underline"
          >
            MarineTraffic
            <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
};

export default VesselCard;
