import React from "react";

interface TimeAgoProps {
  utcTime?: string | null;
}

function parseTimestampMs(raw?: string | null): number {
  if (!raw) return NaN;
  const normalized = raw
    .replace(/\.\d+\s+\+\d{4}\s+UTC$/, "Z")
    .replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})/, "$1T$2");
  return Date.parse(normalized);
}

const TimeAgo: React.FC<TimeAgoProps> = ({ utcTime }) => {
  const eventMs = parseTimestampMs(utcTime);
  if (!Number.isFinite(eventMs)) return <span>N/A</span>;

  const diffSec = Math.max(0, Math.floor((Date.now() - eventMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 && days === 0) parts.push(`${minutes}m`);
  if (parts.length === 0) parts.push(`${seconds}s`);

  return <span>{parts.join(" ")} ago</span>;
};

export default TimeAgo;
