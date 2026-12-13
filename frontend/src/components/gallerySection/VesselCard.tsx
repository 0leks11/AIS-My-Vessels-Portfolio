// src/components/gallerySection/VesselCard.tsx
import React, { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Flag from "react-world-flags";
import NavigationStatus from "./NavigationalStatus";
import TimeAgo from "./TimeAgo";
import FormattedDate from "./FormattedDate";
import { ChevronDownIcon, ArrowTopRightOnSquareIcon, ArrowsRightLeftIcon } from "@heroicons/react/24/solid";
import AskAboutButton from "../guestbookSection/AskAboutButton";
import { VesselIdentityComparison } from "./VesselIdentityComparison";
import { Vessel } from "../../types/vesselTypes";
import { identityCheckedOn, photoLicense, vesselEras } from "./currentVesselIdentity";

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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [failedLinkedPhoto, setFailedLinkedPhoto] = useState<string>();
  const flipInProgress = useRef(false);
  const cardRef = useRef<HTMLElement>(null);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const detailsId = useId();

  useEffect(() => {
    if (!detailsOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) {
        setDetailsOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [detailsOpen]);

  const eras = vesselEras[vessel.imoNumber];
  const current = eras?.current;
  const currentSide = showCurrent ? current : undefined;
  const era = currentSide ?? eras?.duringService;
  const identity = era ?? vessel;
  const linkedPhoto = currentSide?.linkedPhoto?.url !== failedLinkedPhoto ? currentSide?.linkedPhoto : undefined;
  const ArchivePhoto = currentSide?.linkedPhoto?.exactOnly ? undefined : vessel.imageComponent;
  const registryPort = era ? era.registryPort ?? "Not verified" : vessel.registryPort;

  async function flipCard(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    if (flipInProgress.current) return;
    const card = cardRef.current;
    setDetailsOpen(false);
    if (!card?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShowCurrent(!showCurrent);
      return;
    }

    flipInProgress.current = true;
    const edge = showCurrent ? 90 : -90;
    const turn = (angle: number) => `perspective(1000px) rotateY(${angle}deg)`;
    const outgoing = card.animate(
      [{ transform: turn(0) }, { transform: turn(edge) }],
      { duration: 145, easing: "ease-in", fill: "forwards" },
    );
    try {
      await outgoing.finished;
      if (!card.isConnected) return;
      flushSync(() => setShowCurrent(!showCurrent));
      outgoing.cancel();
      await card.animate(
        [{ transform: turn(-edge) }, { transform: turn(0) }],
        { duration: 180, easing: "ease-out" },
      ).finished;
    } catch {
      // A removed card cancels its running animation.
    } finally {
      flipInProgress.current = false;
    }
  }

  const photoCredit = era?.photo && (
    <p>
      Photo · {era.photo.date} ·{" "}
      <a href={era.photo.source} target="_blank" rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()} className="underline">{era.photo.author}</a>
      {" · "}
      <a href={photoLicense} target="_blank" rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()} className="underline">CC BY 3.0</a>
      {" · resized"}
    </p>
  );

  const pos = vessel.position;
  const isRetired =
    vessel.lifecycleStatus === "scrapped" ||
    vessel.lifecycleStatus === "decommissioned";
  const trackCount = vessel.track?.length || 0;

  return (
    <article
      id={`vessel-${vessel.imoNumber}`}
      ref={cardRef}
      onClick={() => onSelect(vessel)}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setDetailsOpen(false);
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setDetailsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && detailsOpen) {
          event.stopPropagation();
          setDetailsOpen(false);
          detailsButtonRef.current?.focus();
        }
      }}
      className={`ask-surface relative flex min-w-0 flex-col rounded-lg border transition duration-300 cursor-pointer bg-neutral-900/95 text-slate-100 ${detailsOpen ? "z-20 rounded-b-none" : ""} ${
        isSelected
          ? "border-sky-400 ring-2 ring-sky-400/50 shadow-lg shadow-sky-900/30 -translate-y-0.5"
          : isRetired
          ? "border-rose-700/70 hover:border-rose-500"
          : "border-zinc-700 hover:border-zinc-400 hover:-translate-y-0.5"
      }`}
    >
      <div>
        <div className="flex h-[5.5rem] items-center gap-1.5 rounded-t-lg py-3 pr-2 bg-neutral-950/80 border-b border-zinc-800 sm:gap-2 sm:pr-3">
          <div className="flex min-w-0 flex-1 items-center">
            <Flag
              code={identity.flagCode}
              className="w-[2.3625rem] h-[1.575rem] mr-2.5 rounded-none object-cover shrink-0"
            />
            <div className="min-w-0">
              <h3 aria-live={current ? "polite" : undefined} className={`font-semibold text-sm sm:text-base text-white ${current ? "break-words leading-[0.945] py-[0.1525em] sm:leading-[1.045] sm:py-[0.2275em]" : "truncate"}`}>
                {identity.name}
              </h3>
              <p className="text-xs text-gray-400 truncate">{identity.flag}</p>
            </div>
          </div>

          {current && (
            <button
              type="button"
              aria-label={currentSide ? "During my service" : "Current vessel"}
              title={currentSide ? "During my service" : "Current vessel"}
              onClick={flipCard}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-zinc-600 px-1.5 text-[11px] font-medium text-slate-100 hover:border-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <ArrowsRightLeftIcon aria-hidden="true" className="h-3 w-3" />
              {currentSide ? "Then" : "Now"}
            </button>
          )}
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
          <AskAboutButton topicId={`vessel-${vessel.imoNumber}`} />
          <div
            className={`w-full h-full [&_img]:w-full [&_img]:h-full [&_img]:object-cover ${
              isRetired ? "grayscale opacity-65" : ""
            }`}
          >
            {linkedPhoto ? (
              <a href={linkedPhoto.source} target="_blank" rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="block h-full w-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400">
                <img src={linkedPhoto.url} alt={linkedPhoto.alt} referrerPolicy="no-referrer"
                  onError={() => setFailedLinkedPhoto(linkedPhoto.url)}
                  style={{ objectFit: "cover", objectPosition: "50% 48%" }} />
                {linkedPhoto.publisher === "ShipSpotting" && (
                  <span className="absolute bottom-2 left-2 rounded bg-black/90 px-2 py-1 text-[10px] text-slate-100">
                    © {linkedPhoto.author} · ShipSpotting
                  </span>
                )}
              </a>
            ) : era?.photo ? (
              <img
                key={era.photo.url}
                src={era.photo.url}
                alt={era.photo.alt}
                style={era.photo.fillFrame
                  ? { objectFit: "cover", objectPosition: "center" }
                  : { objectFit: "contain", objectPosition: "left center" }}
              />
            ) : ArchivePhoto ? <ArchivePhoto /> : (
              <p className="grid h-full place-items-center px-4 text-center text-sm text-gray-400">
                Photo unavailable
              </p>
            )}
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
      </div>

      <div className="flex-1 p-3 text-xs space-y-1.5">
        {currentSide ? currentSide.owner && (
          <div className="rounded border border-zinc-800 bg-neutral-950 px-2 py-1.5 text-[11px] text-gray-300">
            <a href={currentSide.owner.source} onClick={(e) => e.stopPropagation()}
              target="_blank" rel="noopener noreferrer" className="hover:underline">
              {currentSide.owner.name}
            </a>
          </div>
        ) : isRetired ? (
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

        {currentSide?.mediaLink && !linkedPhoto && (
          <p className="text-[10px] text-gray-400">
            <a href={currentSide.mediaLink.url} target="_blank" rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()} className="underline">
              {currentSide.mediaLink.label}
            </a>
          </p>
        )}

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
          <div className="flex min-w-0 items-center gap-2">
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
      </div>

      <button
        ref={detailsButtonRef}
        type="button"
        aria-expanded={detailsOpen}
        aria-controls={detailsId}
        onClick={(event) => {
          event.stopPropagation();
          setDetailsOpen((open) => !open);
        }}
        className={`flex w-full items-center justify-between gap-2 border-t border-zinc-800 bg-neutral-900 px-3 py-2 text-left text-sm font-medium text-gray-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400 ${detailsOpen ? "" : "rounded-b-lg"}`}
      >
        Vessel Details &amp; Career Log
        <ChevronDownIcon
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${detailsOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id={detailsId}
        hidden={!detailsOpen}
        onClick={(event) => event.stopPropagation()}
        className={`absolute inset-x-0 top-full cursor-auto rounded-b-lg border border-t-zinc-800 bg-neutral-950 px-3 py-2.5 text-xs text-gray-300 shadow-xl shadow-black/70 space-y-1.5 break-words ${isSelected ? "border-sky-400" : isRetired ? "border-rose-700/70" : "border-zinc-700"}`}
      >
        <div className="flex justify-between">
          <span className="text-gray-400">IMO / MMSI:</span>
          <span className="font-mono text-slate-100">
            {vessel.imoNumber} / {era?.mmsi ?? vessel.mmsi}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="shrink-0 text-gray-400">Port of registry:</span>
          <span className="min-w-0 text-right">{registryPort}</span>
        </div>
        {!currentSide && era?.owner && (
          <div className="flex justify-between gap-2">
            <span className="shrink-0 text-gray-400">Registered owner:</span>
            <a href={era.owner.source} target="_blank" rel="noopener noreferrer" className="text-right underline">
              {era.owner.name}
            </a>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-400">Year / DWT:</span>
          <span>
            {vessel.yearBuilt || "—"} ·{" "}
            {vessel.dwt ? `${vessel.dwt.toLocaleString()} t` : "—"}
          </span>
        </div>
        <VesselIdentityComparison imo={vessel.imoNumber} />
        {(currentSide || photoCredit) && (
          <div className="space-y-1 border-t border-zinc-800 pt-1.5">
            {currentSide && (
              <p>
                Current identity · checked {identityCheckedOn}
                {" · "}
                <a href={currentSide.source} target="_blank" rel="noopener noreferrer"
                  className="text-sky-400 underline">Source</a>
              </p>
            )}
            {!linkedPhoto && photoCredit}
            {currentSide && !currentSide.photo && !linkedPhoto && ArchivePhoto && (
              <p>Archive photo · Same image as during my service</p>
            )}
            {linkedPhoto && (
              <p>
                {linkedPhoto.publisher === "Flickr" ? "Archive photo" : "Photo"} · {linkedPhoto.date} ·{" "}
                <a href={linkedPhoto.source} target="_blank" rel="noopener noreferrer"
                  className="text-sky-400 underline">{linkedPhoto.author} on {linkedPhoto.publisher}</a>
              </p>
            )}
          </div>
        )}
        <div className="pt-1.5 border-t border-zinc-800">
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">
            Service History
          </p>
          {!currentSide && era && (
            <a href={era.source} target="_blank" rel="noopener noreferrer"
              className="mb-1.5 inline-block text-[11px] text-sky-400 underline">Service identity source</a>
          )}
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
    </article>
  );
};

export default VesselCard;
