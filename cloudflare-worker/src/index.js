const ALLOWED_ORIGINS = new Set([
  "https://oleksii-kozyrev-portfolio.ak-kozyrev01.workers.dev",
  "https://oleksii-kozyrev-portfolio.pages.dev",
  "https://oleksii-kozyrev-two.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const OPEN_WATERS_UA =
  "ais-portfolio-worker/1.0 (+https://github.com/0leks11/AIS-My-Vessels-Portfolio)";
const GITHUB_UA =
  "ais-portfolio-worker/1.0 (+https://github.com/0leks11)";
const MAX_TRACK_POINTS = 30;

function isOriginAllowed(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return (
    /^https:\/\/[a-z0-9-]+\.oleksii-kozyrev-portfolio\.pages\.dev$/.test(
      origin
    ) ||
    /^https:\/\/[a-z0-9-]+-oleksii-kozyrev-portfolio\.ak-kozyrev01\.workers\.dev$/.test(
      origin
    )
  );
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (isOriginAllowed(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (!origin) {
    headers["Access-Control-Allow-Origin"] = "*";
  }
  return headers;
}

function jsonResponse(request, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const OWNER_NAME = "Oleksii";
const PUBLIC_CHAT = "https://oleksii-kozyrev-portfolio.ak-kozyrev01.workers.dev/#public-chat";

async function notifyChatOwner(env, isReply) {
  const token = env.TELEGRAM_BOT_TOKEN || "";
  const chatId = env.TELEGRAM_OWNER_CHAT_ID || "";
  if (!/^\d+:[\w-]+$/.test(token) || !/^[1-9]\d{0,15}$/.test(chatId)) return;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        chat_id: chatId,
        text: `${isReply ? "Новый ответ" : "Новое сообщение"} в чате портфолио.
${PUBLIC_CHAT}`,
        link_preview_options: { is_disabled: true },
      }),
    });
    if (!response.ok) console.warn("Portfolio chat notification rejected", response.status);
  } catch {
    console.warn("Portfolio chat notification unavailable");
  }
}

async function isAdminAuthorized(request, env) {
  return authorizeBearer(request, env.ADMIN_STATS_TOKEN);
}

async function authorizeBearer(request, expected) {
  if (!expected) return { ok: false, status: 503, error: "Admin auth not configured" };
  const auth = request.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return { ok: false, status: 401, error: "Missing bearer token" };

  const a = await sha256Hex(match[1].trim());
  const b = await sha256Hex(expected.trim());
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  if (diff !== 0) return { ok: false, status: 401, error: "Invalid token" };
  return { ok: true };
}

function sanitizeText(raw, maxLen, allowNewlines = false) {
  if (typeof raw !== "string") return "";
  const cleaned = allowNewlines
    ? raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : raw.replace(/[\u0000-\u001F\u007F]/g, " ");
  return cleaned.trim().slice(0, maxLen);
}

function parseJsonSafe(raw, fallback) {
  if (!raw || typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function sanitizeTrackContinuity(points) {
  if (!Array.isArray(points) || points.length <= 1) return points || [];
  const maxGapMs = 14 * 24 * 60 * 60 * 1000;
  let startIdx = 0;
  for (let i = points.length - 1; i > 0; i -= 1) {
    const tCurr = Date.parse(points[i]?.[2] || "");
    const tPrev = Date.parse(points[i - 1]?.[2] || "");
    if (Number.isFinite(tCurr) && Number.isFinite(tPrev) && Math.abs(tCurr - tPrev) > maxGapMs) {
      startIdx = i;
      break;
    }
  }
  return points.slice(startIdx);
}

function formatVesselRow(row) {
  return {
    mmsi: row.mmsi,
    imo: row.imo,
    name: row.name,
    type: row.vessel_type,
    flag: row.flag,
    flagCode: row.flag_code,
    dwt: row.dwt,
    loa: row.loa,
    beam: row.beam,
    yearBuilt: row.year_built,
    registryPort: row.registry_port,
    marinetrafficUrl: row.marinetraffic_url,
    lifecycleStatus: row.lifecycle_status || "active",
    retiredDate: row.retired_date || null,
    lastPort: row.last_port || null,
    statusNote: row.status_note || null,
    serviceHistory: parseJsonSafe(row.service_history, []),
    position:
      row.latitude !== null && row.longitude !== null
        ? {
            latitude: row.latitude,
            longitude: row.longitude,
            speed: row.speed,
            course: row.course,
            heading: row.heading,
            status: row.nav_status,
            destination: row.destination,
            eta: row.eta,
            near: row.near_location,
            utcTime: row.seen_utc,
            source: row.source,
          }
        : null,
    track: sanitizeTrackContinuity(parseJsonSafe(row.track_json, [])),
    updatedAt: row.updated_at,
  };
}

function normalizeTrackFromGeoJson(feature) {
  const geom = feature?.geometry;
  const props = feature?.properties || {};
  if (!geom) return [];

  if (geom.type === "LineString" && Array.isArray(geom.coordinates)) {
    const coords = geom.coordinates;
    const times = Array.isArray(props.times) ? props.times : [];
    const sogs = Array.isArray(props.sog) ? props.sog : [];
    const cogs = Array.isArray(props.cog) ? props.cog : [];
    const start = Math.max(0, coords.length - MAX_TRACK_POINTS);
    const out = [];
    for (let i = start; i < coords.length; i += 1) {
      const pair = coords[i];
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const [lon, lat] = pair;
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      out.push([
        Number(lon.toFixed(5)),
        Number(lat.toFixed(5)),
        times[i] || null,
        sogs[i] ?? null,
        cogs[i] ?? null,
      ]);
    }
    return out;
  }

  if (geom.type === "Point" && Array.isArray(geom.coordinates)) {
    const [lon, lat] = geom.coordinates;
    if (Number.isFinite(lon) && Number.isFinite(lat)) {
      return [
        [
          Number(lon.toFixed(5)),
          Number(lat.toFixed(5)),
          props.times?.[0] || null,
          props.sog?.[0] ?? null,
          props.cog?.[0] ?? null,
        ],
      ];
    }
  }
  return [];
}

function appendTrackPoint(existingTrack, lon, lat, ts, sog, cog) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return existingTrack;
  const point = [
    Number(lon.toFixed(5)),
    Number(lat.toFixed(5)),
    ts || null,
    sog ?? null,
    cog ?? null,
  ];
  const last = existingTrack[existingTrack.length - 1];
  if (last) {
    if (
      last[2] === point[2] &&
      Math.abs(last[0] - point[0]) < 0.0001 &&
      Math.abs(last[1] - point[1]) < 0.0001
    ) {
      return existingTrack;
    }
    const lastMs = Date.parse(last[2] || "");
    const nextMs = Date.parse(point[2] || "");
    if (
      Number.isFinite(lastMs) &&
      Number.isFinite(nextMs) &&
      Math.abs(nextMs - lastMs) > 14 * 24 * 60 * 60 * 1000
    ) {
      return [point];
    }
  }
  const merged = [...existingTrack, point];
  return merged.slice(-MAX_TRACK_POINTS);
}

async function fetchJsonWithTimeout(url, headers, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function refreshVesselsInD1(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM vessels WHERE lifecycle_status = 'active'"
  ).all();

  if (!results || results.length === 0) return { updated: 0, checked: 0 };

  const headers = { "User-Agent": OPEN_WATERS_UA, Accept: "application/json" };
  let updated = 0;
  let trackFetches = 0;
  const nowIso = new Date().toISOString();

  // Process in batches of 5 to keep subrequest concurrency bounded
  for (let i = 0; i < results.length; i += 5) {
    const batch = results.slice(i, i + 5);
    await Promise.allSettled(
      batch.map(async (row) => {
        const vesselRes = await fetchJsonWithTimeout(
          `https://ais.openwaters.io/v1/vessels/${encodeURIComponent(row.mmsi)}`,
          headers
        );
        if (!vesselRes.ok || !vesselRes.data) return;

        const feature = vesselRes.data;
        const coords = feature.geometry?.coordinates;
        const props = feature.properties || {};
        const lon = Array.isArray(coords) ? Number(coords[0]) : null;
        const lat = Array.isArray(coords) ? Number(coords[1]) : null;
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        const seenUtc = props.seen || row.seen_utc || nowIso;
        let track = parseJsonSafe(row.track_json, []);
        const needsTrack =
          track.length < 3 || (props.seen && props.seen !== row.seen_utc);

        if (needsTrack && trackFetches < 11) {
          trackFetches += 1;
          const trackRes = await fetchJsonWithTimeout(
            `https://ais.openwaters.io/v1/vessels/${encodeURIComponent(
              row.mmsi
            )}/track`,
            headers
          );
          if (trackRes.ok && trackRes.data) {
            const parsedTrack = normalizeTrackFromGeoJson(trackRes.data);
            if (parsedTrack.length > 0) {
              track = parsedTrack;
            }
          }
        }

        track = appendTrackPoint(
          track,
          lon,
          lat,
          seenUtc,
          props.sog ?? null,
          props.cog ?? null
        );

        await env.DB.prepare(
          `UPDATE vessels
           SET latitude = ?, longitude = ?, speed = ?, course = ?, heading = ?,
               nav_status = ?, destination = ?, eta = ?, near_location = ?,
               seen_utc = ?, source = ?, track_json = ?, updated_at = ?
           WHERE mmsi = ?`
        )
          .bind(
            lat,
            lon,
            props.sog ?? row.speed,
            props.cog ?? row.course,
            props.heading ?? row.heading,
            props.nav_status ?? row.nav_status,
            props.destination || row.destination,
            props.eta || row.eta,
            props.near || row.near_location,
            seenUtc,
            "openwaters",
            JSON.stringify(track),
            nowIso,
            row.mmsi
          )
          .run();

        updated += 1;
      })
    );
  }

  return { updated, checked: results.length };
}

async function getOrRefreshGithubSummary(env) {
  const cached = await env.DB.prepare(
    "SELECT payload, updated_at FROM cache WHERE cache_key = 'github_profile'"
  ).first();

  const now = Date.now();
  if (cached && cached.updated_at) {
    const ageMs = now - Date.parse(cached.updated_at);
    if (Number.isFinite(ageMs) && ageMs < 15 * 60 * 1000) {
      return parseJsonSafe(cached.payload, null);
    }
  }

  const headers = {
    "User-Agent": GITHUB_UA,
    Accept: "application/vnd.github+json",
  };

  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetchJsonWithTimeout("https://api.github.com/users/0leks11", headers),
    fetchJsonWithTimeout(
      "https://api.github.com/users/0leks11/repos?sort=pushed&per_page=6",
      headers
    ),
    fetchJsonWithTimeout(
      "https://api.github.com/users/0leks11/events/public?per_page=8",
      headers
    ),
  ]);

  if (!userRes.ok || !userRes.data) {
    return cached ? parseJsonSafe(cached.payload, null) : null;
  }

  const user = userRes.data;
  const repos = Array.isArray(reposRes.data)
    ? reposRes.data
        .filter((r) => !r.fork)
        .slice(0, 4)
        .map((r) => ({
          name: r.name,
          description: r.description,
          url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          pushedAt: r.pushed_at,
        }))
    : [];

  const events = Array.isArray(eventsRes.data)
    ? eventsRes.data.slice(0, 5).map((e) => ({
        id: e.id,
        type: e.type,
        repo: e.repo?.name,
        createdAt: e.created_at,
      }))
    : [];

  const payload = {
    login: user.login,
    name: user.name || "Oleksii Kozyrev",
    avatarUrl: user.avatar_url,
    htmlUrl: user.html_url,
    bio: user.bio,
    publicRepos: user.public_repos,
    followers: user.followers,
    recentRepos: repos,
    recentEvents: events,
    fetchedAt: new Date(now).toISOString(),
  };

  await env.DB.prepare(
    `INSERT INTO cache (cache_key, payload, updated_at)
     VALUES ('github_profile', ?, ?)
     ON CONFLICT(cache_key) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
  )
    .bind(JSON.stringify(payload), new Date(now).toISOString())
    .run();

  return payload;
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "GET" && path === "/health") {
      return jsonResponse(request, {
        ok: true,
        service: "ais-portfolio-api",
        timestamp: new Date().toISOString(),
      });
    }

    if (request.method === "GET" && path === "/api/vessels") {
      const { results } = await env.DB.prepare(
        "SELECT * FROM vessels ORDER BY name ASC"
      ).all();
      const vessels = (results || []).map(formatVesselRow);
      return jsonResponse(request, { vessels, count: vessels.length });
    }

    if (request.method === "POST" && path === "/api/vessels/refresh") {
      const auth = await isAdminAuthorized(request, env);
      if (!auth.ok) return jsonResponse(request, { error: auth.error }, auth.status);
      const summary = await refreshVesselsInD1(env);
      return jsonResponse(request, { ok: true, ...summary });
    }

    const patchMatch = path.match(/^\/api\/admin\/vessels\/(\d{9})$/);
    if (request.method === "PATCH" && patchMatch) {
      const auth = await isAdminAuthorized(request, env);
      if (!auth.ok) return jsonResponse(request, { error: auth.error }, auth.status);

      const mmsi = patchMatch[1];
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return jsonResponse(request, { error: "Invalid JSON body" }, 400);
      }

      const existing = await env.DB.prepare(
        "SELECT * FROM vessels WHERE mmsi = ?"
      )
        .bind(mmsi)
        .first();
      if (!existing) return jsonResponse(request, { error: "Vessel not found" }, 404);

      const lifecycleStatus = ["active", "scrapped", "decommissioned"].includes(
        body.lifecycleStatus
      )
        ? body.lifecycleStatus
        : existing.lifecycle_status;
      const retiredDate =
        body.retiredDate !== undefined
          ? sanitizeText(String(body.retiredDate || ""), 32) || null
          : existing.retired_date;
      const lastPort =
        body.lastPort !== undefined
          ? sanitizeText(String(body.lastPort || ""), 120) || null
          : existing.last_port;
      const statusNote =
        body.statusNote !== undefined
          ? sanitizeText(String(body.statusNote || ""), 240) || null
          : existing.status_note;
      const serviceHistory = Array.isArray(body.serviceHistory)
        ? JSON.stringify(body.serviceHistory)
        : existing.service_history;

      await env.DB.prepare(
        `UPDATE vessels
         SET lifecycle_status = ?, retired_date = ?, last_port = ?, status_note = ?, service_history = ?, updated_at = ?
         WHERE mmsi = ?`
      )
        .bind(
          lifecycleStatus,
          retiredDate,
          lastPort,
          statusNote,
          serviceHistory,
          new Date().toISOString(),
          mmsi
        )
        .run();

      const updated = await env.DB.prepare("SELECT * FROM vessels WHERE mmsi = ?")
        .bind(mmsi)
        .first();
      return jsonResponse(request, { ok: true, vessel: formatVesselRow(updated) });
    }

    if (request.method === "POST" && path === "/api/visit") {
      const body = await request.json().catch(() => ({}));
      const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
      const cf = request.cf || {};
      const country = sanitizeText(cf.country || "XX", 8);
      const city = sanitizeText(cf.city || "", 80) || null;
      const region = sanitizeText(cf.region || "", 80) || null;
      const asn = cf.asn ? String(cf.asn) : null;
      const userAgent = sanitizeText(
        request.headers.get("User-Agent") || "",
        200
      );
      const referer = sanitizeText(request.headers.get("Referer") || "", 300);
      const visitPath = sanitizeText(body?.path || "/", 120) || "/";
      const nowIso = new Date().toISOString();

      // Throttle runaway repeated beacons from a single IP (>30 per 5 min)
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS cnt FROM visits WHERE ip = ? AND visited_at >= ?"
      )
        .bind(ip, fiveMinAgo)
        .first();

      if ((recent?.cnt || 0) < 30) {
        await env.DB.prepare(
          `INSERT INTO visits (visited_at, ip, country, city, region, asn, user_agent, referer, path)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(nowIso, ip, country, city, region, asn, userAgent, referer, visitPath)
          .run();
      }

      const totals = await env.DB.prepare(
        "SELECT COUNT(*) AS totalVisits, COUNT(DISTINCT country) AS uniqueCountries FROM visits"
      ).first();

      return jsonResponse(request, {
        ok: true,
        country,
        totalVisits: totals?.totalVisits || 0,
        uniqueCountries: totals?.uniqueCountries || 0,
      });
    }

    if (request.method === "GET" && path === "/api/visits/summary") {
      const totals = await env.DB.prepare(
        "SELECT COUNT(*) AS totalVisits, COUNT(DISTINCT country) AS uniqueCountries FROM visits"
      ).first();
      const { results } = await env.DB.prepare(
        `SELECT country, COUNT(*) AS count
         FROM visits
         WHERE country IS NOT NULL AND country != ''
         GROUP BY country
         ORDER BY count DESC
         LIMIT 12`
      ).all();
      return jsonResponse(request, {
        totalVisits: totals?.totalVisits || 0,
        uniqueCountries: totals?.uniqueCountries || 0,
        topCountries: results || [],
      });
    }

    if (request.method === "GET" && path === "/api/admin/visits") {
      const auth = await isAdminAuthorized(request, env);
      if (!auth.ok) return jsonResponse(request, { error: auth.error }, auth.status);

      const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit") || 50)));
      const { results } = await env.DB.prepare(
        `SELECT id, visited_at, ip, country, city, region, asn, path, referer, user_agent
         FROM visits ORDER BY id DESC LIMIT ?`
      )
        .bind(limit)
        .all();
      return jsonResponse(request, { visits: results || [] });
    }

    if (request.method === "GET" && path === "/api/comments") {
      const before = url.searchParams.get("before");
      if (before !== null && (!/^\d+$/.test(before) || !Number.isSafeInteger(Number(before)) || Number(before) < 1)) {
        return jsonResponse(request, { error: "Invalid history cursor" }, 400);
      }
      const select = `SELECT c.id, c.author, c.message, c.country, c.created_at,
        c.role, c.reply_to, p.author AS reply_author
        FROM comments c LEFT JOIN comments p ON c.reply_to = p.id`;
      const sql = `${select} ${before === null ? "" : "WHERE c.id < ?"} ORDER BY c.id DESC LIMIT 51`;
      const statement = env.DB.prepare(sql);
      const { results = [] } = await (before === null ? statement : statement.bind(Number(before))).all();
      const comments = results.slice(0, 50);
      return jsonResponse(request, { comments, next_before: results.length > 50 ? comments.at(-1).id : null });
    }

    if (request.method === "GET" && path === "/api/chat/owner") {
      const auth = await authorizeBearer(request, env.OWNER_CHAT_TOKEN);
      return jsonResponse(request,
        auth.ok ? { author: OWNER_NAME, role: "owner" } : { error: auth.error },
        auth.ok ? 200 : auth.status, { "Cache-Control": "no-store" });
    }

    const ownerPost = path === "/api/chat/owner";
    if (request.method === "POST" && (path === "/api/comments" || ownerPost)) {
      if (ownerPost) {
        const auth = await authorizeBearer(request, env.OWNER_CHAT_TOKEN);
        if (!auth.ok) return jsonResponse(request, { error: auth.error }, auth.status);
      }
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return jsonResponse(request, { error: "Invalid request payload" }, 400);
      }

      // Silent honeypot drop for naive bots
      if (typeof body.website === "string" && body.website.trim().length > 0) {
        return jsonResponse(request, { ok: true }, 201);
      }

      if (!ownerPost && env.TURNSTILE_SECRET_KEY) {
        const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
        if (!token) {
          return jsonResponse(request, { error: "Verification required" }, 400);
        }
        const form = new URLSearchParams();
        form.set("secret", env.TURNSTILE_SECRET_KEY);
        form.set("response", token);
        const ip = request.headers.get("CF-Connecting-IP");
        if (ip) form.set("remoteip", ip);

        const verifyRes = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          { method: "POST", body: form }
        ).then((r) => r.json());
        if (!verifyRes.success) {
          return jsonResponse(request, { error: "Verification failed" }, 403);
        }
      }

      const author = ownerPost ? OWNER_NAME : sanitizeText(body.author || "Guest", 40) || "Guest";
      const message = sanitizeText(body.message || "", 400, true);
      if (message.length < 2) {
        return jsonResponse(
          request,
          { error: "Message must be at least 2 characters" },
          400
        );
      }

      const replyTo = body.replyTo ?? null;
      if (replyTo !== null && (!Number.isSafeInteger(replyTo) || replyTo < 1)) {
        return jsonResponse(request, { error: "Invalid reply target" }, 400);
      }
      const parent = replyTo === null ? null : await env.DB.prepare(
        "SELECT id, author FROM comments WHERE id = ?"
      ).bind(replyTo).first();
      if (replyTo !== null && !parent) {
        return jsonResponse(request, { error: "That message is no longer available" }, 404);
      }

      const role = ownerPost ? "owner" : "guest";
      let ipHash = "owner";
      if (!ownerPost) {
        const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
        ipHash = await sha256Hex(`${ip}:${env.IP_HASH_SALT || "default-salt"}`);
      }
      const country = ownerPost ? null : sanitizeText(request.cf?.country || "XX", 8);
      const createdAt = new Date().toISOString();
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      // Check the guest limit in the same write so simultaneous posts cannot bypass it.
      const insertSql = `INSERT INTO comments (author, message, country, ip_hash, created_at, role, reply_to)
        SELECT ?, ?, ?, ?, ?, ?, ?
        WHERE ? = 'owner' OR (SELECT COUNT(*) FROM comments WHERE ip_hash = ? AND created_at >= ?) < 3`;
      const inserted = await env.DB.prepare(insertSql).bind(
        author, message, country, ipHash, createdAt, role, replyTo, role, ipHash, hourAgo
      ).run();
      if (!inserted.meta?.changes) {
        return jsonResponse(request, { error: "Rate limit: max 3 messages per hour" }, 429);
      }
      if (!ownerPost) ctx.waitUntil(notifyChatOwner(env, replyTo !== null));

      return jsonResponse(
        request,
        {
          comment: {
            id: inserted.meta.last_row_id,
            role,
            reply_to: replyTo,
            reply_author: parent?.author ?? null,
            author,
            message,
            country,
            created_at: createdAt,
          },
        },
        201
      );
    }

    const delCommentMatch = path.match(/^\/api\/admin\/comments\/(\d+)$/);
    if (request.method === "DELETE" && delCommentMatch) {
      const auth = await isAdminAuthorized(request, env);
      if (!auth.ok) return jsonResponse(request, { error: auth.error }, auth.status);
      const id = Number(delCommentMatch[1]);
      await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
      return jsonResponse(request, { ok: true, deletedId: id });
    }

    if (request.method === "GET" && path === "/api/github") {
      const profile = await getOrRefreshGithubSummary(env);
      if (!profile) {
        return jsonResponse(request, { error: "GitHub data unavailable" }, 502);
      }
      return jsonResponse(request, profile);
    }

    return jsonResponse(request, { error: "Not found" }, 404);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      Promise.allSettled([refreshVesselsInD1(env), getOrRefreshGithubSummary(env)])
    );
  },
};
