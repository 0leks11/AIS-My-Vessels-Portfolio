import React, { useEffect, useRef, useState } from "react";
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  GeoJSONSource,
  setWorkerUrl,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Vessel } from "../../types/vesselTypes";

interface VesselGlobeProps {
  vessels: Vessel[];
  selectedMmsi: string | null;
  onSelectVessel: (vessel: Vessel) => void;
}

function buildTracksGeoJson(vessels: Vessel[], selectedMmsi: string | null) {
  const features = vessels
    .filter((v) => Array.isArray(v.track) && v.track.length >= 2)
    .map((v) => ({
      type: "Feature" as const,
      properties: {
        mmsi: v.mmsi,
        name: v.name,
        selected: v.mmsi === selectedMmsi ? 1 : 0,
        retired:
          v.lifecycleStatus === "scrapped" ||
          v.lifecycleStatus === "decommissioned"
            ? 1
            : 0,
      },
      geometry: {
        type: "LineString" as const,
        coordinates: v.track!.map((pt) => [pt[0], pt[1]]),
      },
    }));

  return {
    type: "FeatureCollection" as const,
    features,
  };
}

function buildPopupHtml(vessel: Vessel): string {
  const wrapper = document.createElement("div");
  wrapper.style.color = "#0f172a";
  wrapper.style.fontSize = "12px";
  wrapper.style.lineHeight = "1.4";
  wrapper.style.maxWidth = "230px";

  const title = document.createElement("div");
  title.style.fontWeight = "700";
  title.style.fontSize = "13px";
  title.textContent = `${vessel.name} (${vessel.flag})`;
  wrapper.appendChild(title);

  const isRetired =
    vessel.lifecycleStatus === "scrapped" ||
    vessel.lifecycleStatus === "decommissioned";

  if (isRetired) {
    const badge = document.createElement("div");
    badge.style.color = "#be123c";
    badge.style.fontWeight = "600";
    badge.style.marginTop = "4px";
    badge.textContent = `Decommissioned / Scrapped — Last port: ${
      vessel.lastPort || vessel.position?.near || "Archive"
    }`;
    wrapper.appendChild(badge);
  }

  if (vessel.position) {
    const info = document.createElement("div");
    info.style.marginTop = "4px";
    const speedStr =
      typeof vessel.position.speed === "number"
        ? `${vessel.position.speed.toFixed(1)} kn`
        : "—";
    const nearStr = vessel.position.near ? ` · Near: ${vessel.position.near}` : "";
    const destStr = vessel.position.destination
      ? ` · Dest: ${vessel.position.destination}`
      : "";
    info.textContent = `Speed: ${speedStr}${nearStr}${destStr}`;
    wrapper.appendChild(info);
  }

  return wrapper.outerHTML;
}

const VesselGlobe: React.FC<VesselGlobeProps> = ({
  vessels,
  selectedMmsi,
  onSelectVessel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<globalThis.Map<string, Marker>>(
    new globalThis.Map()
  );
  const popupRef = useRef<Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const selectedVessel = vessels.find((v) => v.mmsi === selectedMmsi) || null;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const markers = markersRef.current;

    try {
      if (typeof window !== "undefined") {
        setWorkerUrl(`${window.location.origin}/maplibre-gl-worker.js`);
      }

      const map = new MapLibreMap({
        container: containerRef.current,
        center: [12, 24],
        zoom: 1.55,
        pitch: 12,
        attributionControl: false,
        style: {
          version: 8,
          projection: { type: "globe" },
          sources: {
            "esri-dark": {
              type: "raster",
              tiles: [
                "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
              ],
              tileSize: 256,
              maxzoom: 16,
              attribution: "&copy; Esri, HERE, Garmin",
            },
            "esri-labels": {
              type: "raster",
              tiles: [
                "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
              ],
              tileSize: 256,
              maxzoom: 16,
            },
            seamark: {
              type: "raster",
              tiles: ["https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png"],
              tileSize: 256,
              maxzoom: 18,
            },
          },
          layers: [
            {
              id: "esri-dark-layer",
              type: "raster",
              source: "esri-dark",
              minzoom: 0,
              maxzoom: 19,
            },
            {
              id: "esri-labels-layer",
              type: "raster",
              source: "esri-labels",
              minzoom: 2,
              maxzoom: 19,
            },
            {
              id: "openseamap-layer",
              type: "raster",
              source: "seamark",
              minzoom: 4,
              maxzoom: 18,
            },
          ],
        },
      });

      map.addControl(
        new NavigationControl({ visualizePitch: true }),
        "top-right"
      );

      map.on("style.load", () => {
        try {
          map.setProjection({ type: "globe" });
          map.setSky({
            "sky-color": "#020617",
            "sky-horizon-blend": 0.4,
            "horizon-color": "#0c4a6e",
            "horizon-fog-blend": 0.5,
            "fog-color": "#020617",
            "fog-ground-blend": 0.5,
          });
        } catch {
          // Safe fallback if style projection setter throws
        }

        map.addSource("vessel-tracks", {
          type: "geojson",
          data: buildTracksGeoJson(vessels, selectedMmsi),
        });

        map.addLayer({
          id: "vessel-tracks-base",
          type: "line",
          source: "vessel-tracks",
          filter: ["==", ["get", "selected"], 0],
          paint: {
            "line-color": [
              "case",
              ["==", ["get", "retired"], 1],
              "#fb7185",
              "#0ea5e9",
            ],
            "line-width": 1.8,
            "line-opacity": 0.45,
          },
        });

        map.addLayer({
          id: "vessel-tracks-selected",
          type: "line",
          source: "vessel-tracks",
          filter: ["==", ["get", "selected"], 1],
          paint: {
            "line-color": [
              "case",
              ["==", ["get", "retired"], 1],
              "#f43f5e",
              "#38bdf8",
            ],
            "line-width": 3.5,
            "line-opacity": 0.95,
          },
        });

        setMapReady(true);
      });

      mapRef.current = map;
    } catch (err: any) {
      setMapError(err?.message || "3D WebGL globe failed to initialize");
    }

    return () => {
      markers.forEach((m) => m.remove());
      markers.clear();
      popupRef.current?.remove();
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const source = map.getSource("vessel-tracks") as
      | GeoJSONSource
      | undefined;
    if (source) {
      source.setData(buildTracksGeoJson(vessels, selectedMmsi));
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    vessels.forEach((vessel) => {
      if (!vessel.position) return;
      const { longitude, latitude, heading, course } = vessel.position;
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;

      const isSelected = vessel.mmsi === selectedMmsi;
      const isRetired =
        vessel.lifecycleStatus === "scrapped" ||
        vessel.lifecycleStatus === "decommissioned";
      const angle = heading ?? course ?? 0;

      const el = document.createElement("button");
      el.type = "button";
      el.title = vessel.name;
      el.style.width = isSelected ? "28px" : "20px";
      el.style.height = isSelected ? "28px" : "20px";
      el.style.borderRadius = "9999px";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.cursor = "pointer";
      el.style.border = isSelected
        ? "2px solid #ffffff"
        : "1.5px solid rgba(255,255,255,0.65)";
      el.style.background = isRetired
        ? "#e11d48"
        : isSelected
        ? "#0284c7"
        : "#10b981";
      el.style.boxShadow = isSelected
        ? "0 0 14px rgba(56,189,248,0.9)"
        : "0 0 6px rgba(0,0,0,0.6)";
      el.style.color = "#ffffff";
      el.style.fontSize = isSelected ? "12px" : "10px";
      el.style.fontWeight = "700";

      if (isRetired) {
        el.textContent = "✕";
      } else {
        const arrow = document.createElement("span");
        arrow.textContent = "▲";
        arrow.style.display = "inline-block";
        arrow.style.transform = `rotate(${angle}deg)`;
        el.appendChild(arrow);
      }

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectVessel(vessel);
      });

      const marker = new Marker({ element: el })
        .setLngLat([longitude, latitude])
        .addTo(map);
      markersRef.current.set(vessel.mmsi, marker);
    });
  }, [vessels, selectedMmsi, mapReady, onSelectVessel]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedVessel?.position) return;

    const { longitude, latitude } = selectedVessel.position;
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;

    map.flyTo({
      center: [longitude, latitude],
      zoom: 5.2,
      pitch: 24,
      duration: 1500,
      essential: true,
    });

    popupRef.current?.remove();
    popupRef.current = new Popup({
      offset: 18,
      closeButton: true,
      closeOnClick: false,
    })
      .setLngLat([longitude, latitude])
      .setHTML(buildPopupHtml(selectedVessel))
      .addTo(map);
  }, [selectedMmsi, selectedVessel, mapReady]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    popupRef.current?.remove();
    map.flyTo({
      center: [12, 24],
      zoom: 1.55,
      pitch: 12,
      bearing: 0,
      duration: 1200,
    });
  };

  return (
    <div className="mt-8 rounded-lg border border-zinc-700 bg-neutral-950 overflow-hidden shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-zinc-800 bg-black/70">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">
            Interactive 3D Fleet Globe
          </h3>
          <p className="text-xs text-gray-400">
            {selectedVessel
              ? `Focused on ${selectedVessel.name}${
                  selectedVessel.position?.near
                    ? ` — ${selectedVessel.position.near}`
                    : ""
                } (${selectedVessel.track?.length || 0} track pts)`
              : "Drag to rotate, scroll to zoom, or click any vessel card above to rotate the globe to its track."}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Active
          </span>
          <span className="inline-flex items-center gap-1 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
            Scrapped
          </span>
          <button
            type="button"
            onClick={handleResetView}
            className="px-2.5 py-1 rounded border border-zinc-700 bg-neutral-900 text-slate-200 hover:bg-neutral-800 transition-colors"
          >
            Reset Globe
          </button>
        </div>
      </div>

      {mapError ? (
        <div className="h-[420px] flex items-center justify-center text-sm text-rose-400 p-4">
          {mapError}
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-[460px] sm:h-[520px]" />
      )}
    </div>
  );
};

export default VesselGlobe;
