import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../config/api";
import { vesselList as staticVessels } from "../data/vesselList";
import { VESSEL_IMAGES_BY_MMSI } from "../data/vesselImages";
import { sortVesselsByFirstService } from "../utils/vesselChronology";
import {
  Vessel,
  GuestComment,
  VisitSummary,
  GithubSummary,
} from "../types/vesselTypes";

function mergeWithStaticImages(apiVessels: any[]): Vessel[] {
  const staticByMmsi = new Map(staticVessels.map((v) => [v.mmsi, v]));
  const staticByImo = new Map(staticVessels.map((v) => [v.imoNumber, v]));
  return apiVessels.map((item) => {
    const base = staticByMmsi.get(item.mmsi) || staticByImo.get(item.imo);
    return {
      name: item.name || base?.name || "Unknown",
      type: item.type || base?.type || "Vessel",
      flag: item.flag || base?.flag || "",
      flagCode: item.flagCode || base?.flagCode || "",
      mmsi: item.mmsi,
      dwt: item.dwt ?? base?.dwt,
      loa: item.loa ?? base?.loa,
      beam: item.beam ?? base?.beam,
      yearBuilt: item.yearBuilt ?? base?.yearBuilt,
      registryPort: item.registryPort || base?.registryPort || "",
      imoNumber: item.imo || base?.imoNumber || "",
      imageComponent:
        VESSEL_IMAGES_BY_MMSI[item.mmsi] || base?.imageComponent,
      marinetrafficUrl:
        item.marinetrafficUrl || base?.marinetrafficUrl || "",
      lifecycleStatus: item.lifecycleStatus || "active",
      retiredDate: item.retiredDate || null,
      lastPort: item.lastPort || null,
      statusNote: item.statusNote || null,
      serviceHistory:
        Array.isArray(item.serviceHistory) && item.serviceHistory.length > 0
          ? item.serviceHistory
          : base?.serviceHistory ?? [],
      position: item.position || null,
      track: Array.isArray(item.track) ? item.track : [],
      updatedAt: item.updatedAt,
    };
  });
}

export function useVessels() {
  const [vessels, setVessels] = useState<Vessel[]>(() =>
    sortVesselsByFirstService(staticVessels),
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/vessels`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data.vessels) && data.vessels.length > 0) {
        setVessels(sortVesselsByFirstService(mergeWithStaticImages(data.vessels)));
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load live vessel data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(reload, 120000);
    return () => clearInterval(timer);
  }, [reload]);

  return { vessels, loading, error, reload };
}

export function useVisitTracker() {
  const [summary, setSummary] = useState<VisitSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    const track = async () => {
      try {
        await fetch(`${API_BASE_URL}/api/visit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: window.location.pathname || "/" }),
        });
        const res = await fetch(`${API_BASE_URL}/api/visits/summary`);
        if (res.ok && !cancelled) {
          setSummary(await res.json());
        }
      } catch {
        // Non-blocking telemetry
      }
    };
    track();
    return () => {
      cancelled = true;
    };
  }, []);

  return summary;
}

export function useGithubSummary() {
  const [profile, setProfile] = useState<GithubSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/github`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && !data.error) setProfile(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { profile, loading };
}

export function useComments() {
  const [comments, setComments] = useState<GuestComment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/comments`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setComments(Array.isArray(data.comments) ? data.comments : []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Could not load comments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const submitComment = useCallback(
    async (payload: { author: string; message: string; website: string }) => {
      const res = await fetch(`${API_BASE_URL}/api/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
      }
      return data.comment;
    },
    []
  );

  return { comments, loading, error, submitComment, reload: loadComments };
}
