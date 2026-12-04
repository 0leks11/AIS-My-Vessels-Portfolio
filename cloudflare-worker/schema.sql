CREATE TABLE IF NOT EXISTS vessels (
  mmsi TEXT PRIMARY KEY,
  imo TEXT NOT NULL,
  name TEXT NOT NULL,
  vessel_type TEXT NOT NULL,
  flag TEXT NOT NULL,
  flag_code TEXT NOT NULL,
  dwt INTEGER,
  loa REAL,
  beam REAL,
  year_built INTEGER,
  registry_port TEXT,
  marinetraffic_url TEXT,
  lifecycle_status TEXT NOT NULL DEFAULT 'active',
  retired_date TEXT,
  last_port TEXT,
  status_note TEXT,
  service_history TEXT NOT NULL DEFAULT '[]',
  latitude REAL,
  longitude REAL,
  speed REAL,
  course REAL,
  heading REAL,
  nav_status INTEGER,
  destination TEXT,
  eta TEXT,
  near_location TEXT,
  seen_utc TEXT,
  source TEXT,
  track_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visited_at TEXT NOT NULL,
  ip TEXT NOT NULL,
  country TEXT,
  city TEXT,
  region TEXT,
  asn TEXT,
  user_agent TEXT,
  referer TEXT,
  path TEXT
);
CREATE INDEX IF NOT EXISTS idx_visits_time ON visits(visited_at DESC);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  message TEXT NOT NULL,
  country TEXT,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_comments_time ON comments(created_at DESC);

CREATE TABLE IF NOT EXISTS cache (
  cache_key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
