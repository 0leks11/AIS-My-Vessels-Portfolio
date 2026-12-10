import React from "react";

export type LifecycleStatus = "active" | "scrapped" | "decommissioned";

export interface ServiceHistoryEntry {
  from: string;
  to: string;
  rank?: string;
  ports?: string[];
  notes?: string;
}

export interface VesselPosition {
  latitude: number;
  longitude: number;
  speed?: number | null;
  course?: number | null;
  heading?: number | null;
  status?: number | null;
  destination?: string | null;
  eta?: string | null;
  near?: string | null;
  utcTime?: string | null;
  source?: string | null;
}

export type TrackPoint = [
  number,
  number,
  string | null,
  number | null,
  number | null,
];

export interface Vessel {
  name: string;
  type: string;
  flag: string;
  flagCode: string;
  mmsi: string;
  dwt?: number;
  loa?: number;
  beam?: number;
  yearBuilt?: number;
  registryPort: string;
  imoNumber: string;
  imageComponent?: React.FC;
  marinetrafficUrl: string;
  lifecycleStatus?: LifecycleStatus;
  retiredDate?: string | null;
  lastPort?: string | null;
  statusNote?: string | null;
  serviceHistory?: ServiceHistoryEntry[];
  position?: VesselPosition | null;
  track?: TrackPoint[];
  updatedAt?: string;
}

export interface VesselData {
  speed?: number;
  course?: number;
  status?: number;
  destination?: string;
  eta?: string;
  atd?: string;
  previousPort?: string;
  latitude?: number;
  longitude?: number;
  utcTime: string;
}

export interface GuestComment {
  id: number;
  author: string;
  message: string;
  country?: string | null;
  role?: "guest" | "owner";
  reply_to?: number | null;
  reply_author?: string | null;
  created_at: string;
}

export interface VisitSummary {
  totalVisits: number;
  uniqueCountries: number;
  topCountries: { country: string; count: number }[];
}

export interface GithubSummary {
  login: string;
  name: string;
  avatarUrl: string;
  htmlUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  recentRepos: {
    name: string;
    description: string | null;
    url: string;
    language: string | null;
    stars: number;
    pushedAt: string;
  }[];
  recentEvents: {
    id: string;
    type: string;
    repo?: string;
    createdAt: string;
  }[];
  fetchedAt: string;
}
