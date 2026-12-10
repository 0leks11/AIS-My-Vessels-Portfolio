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

const CHAT_URL = `${API_BASE_URL}/api/comments`;
const OWNER_URL = `${API_BASE_URL}/api/chat/owner`;

export async function verifyChatOwner(token: string) {
  const response = await fetch(OWNER_URL, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!response.ok) throw new Error(response.status === 503 ? "Owner sign-in is not configured yet." : "Could not sign in with that access token.");
  const profile = await response.json();
  if (profile.role !== "owner") throw new Error("Could not verify the owner profile.");
}

function mergeComments(old: GuestComment[], fresh: GuestComment[]) {
  const byId = new Map(old.map((comment) => [comment.id, comment]));
  fresh.forEach((comment) => byId.set(comment.id, comment));
  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
}

export function useComments() {
  const [comments, setComments] = useState<GuestComment[]>([]);
  const [cursor, setCursor] = useState<number | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadComments = useCallback(async (before?: number, signal?: AbortSignal) => {
    if (before !== undefined) setLoadingOlder(true);
    try {
      const res = await fetch(before === undefined ? CHAT_URL : `${CHAT_URL}?before=${before}`, { signal, cache: "no-store" });
      if (!res.ok) throw new Error(`Could not load chat (HTTP ${res.status}).`);
      const data = await res.json();
      const entries = Array.isArray(data.comments) ? data.comments : [];
      setComments((old) => mergeComments(old, entries));
      if (before === undefined) setCursor((old) => old === undefined ? (data.next_before ?? null) : old);
      else setCursor(data.next_before ?? null);
      setError(null);
      return entries.length > 0;
    } catch (err) {
      if (!signal?.aborted) setError(err instanceof Error ? err.message : "Could not load chat.");
      return false;
    } finally {
      if (!signal?.aborted) {
        if (before === undefined) setLoading(false);
        else setLoadingOlder(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    const poll = async () => {
      if (busy || document.hidden) return;
      busy = true;
      try { await loadComments(undefined, controller.signal); } finally { busy = false; }
    };
    void poll();
    const timer = window.setInterval(poll, 12000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      controller.abort();
    };
  }, [loadComments]);

  const submitComment = useCallback(
    async (payload: { author: string; message: string; website: string; replyTo: number | null }, token: string) => {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(token ? OWNER_URL : CHAT_URL, {
        method: "POST", headers, body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (data.comment) setComments((prev) => mergeComments(prev, [data.comment]));
      return data.comment as GuestComment | undefined;
    }, []
  );

  return { comments, loading, loadingOlder, error, submitComment, hasMore: typeof cursor === "number",
    reload: () => loadComments(), loadOlder: () => typeof cursor === "number" ? loadComments(cursor) : Promise.resolve(false) };
}
