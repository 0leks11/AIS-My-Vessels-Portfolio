import React from "react";
import tzLookup from "tz-lookup";
import moment from "moment-timezone";

interface FormattedDateProps {
  utcTime?: string | null;
  latitude?: number;
  longitude?: number;
}

function parseUtcDate(raw?: string | null): moment.Moment | null {
  if (!raw) return null;
  // Support legacy Go time strings from SQLite ("2025-01-08 03:48:20.997 +0000 UTC") and ISO-8601
  const normalized = raw
    .replace(/\.\d+\s+\+\d{4}\s+UTC$/, "Z")
    .replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})/, "$1T$2");
  const parsed = moment.utc(normalized);
  return parsed.isValid() ? parsed : null;
}

const FormattedDate: React.FC<FormattedDateProps> = ({
  utcTime,
  latitude,
  longitude,
}) => {
  const m = parseUtcDate(utcTime);
  if (!m) return <span>N/A</span>;

  let label = `${m.format("YYYY-MM-DD HH:mm")} (UTC)`;
  if (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude)
  ) {
    try {
      const tz = tzLookup(latitude, longitude);
      const local = m.clone().tz(tz);
      const offsetHours = local.utcOffset() / 60;
      const sign = offsetHours >= 0 ? `+${offsetHours}` : `${offsetHours}`;
      label = `${local.format("YYYY-MM-DD HH:mm")} (UTC${sign})`;
    } catch {
      // Fallback to UTC label on ocean/timezone lookup failure
    }
  }

  return <span>{label}</span>;
};

export default FormattedDate;
