// src/components/Footer/Footer.tsx
import React, { forwardRef } from "react";
import { IconCard } from "./IconCard";
import { footerList } from "../../data/footerList";
import CirclesAnimation from "../aboutSection/CirclesAnimation";
import { VisitSummary } from "../../types/vesselTypes";

interface FooterProps {
  isCompact?: boolean;
  windowSize: { width: number; height: number };
  visitSummary?: VisitSummary | null;
}

const Footer = forwardRef<HTMLDivElement, FooterProps>(
  ({ visitSummary }, ref) => {
    return (
      <footer className="w-full min-h-[280px] flex flex-col md:flex-row bg-gray-950 text-white overflow-hidden border-t border-zinc-900">
        <div className="w-full md:w-1/2 h-[180px] md:h-auto flex justify-center md:justify-start overflow-hidden">
          <CirclesAnimation />
        </div>

        <div
          ref={ref}
          className="w-full md:w-1/2 flex flex-col justify-center px-6 py-6 space-y-3"
        >
          <div className="flex flex-wrap gap-4">
            {footerList.map((contact, index) => {
              return <IconCard key={index} contact={contact} />;
            })}
          </div>

          {visitSummary && (
            <div id="visit-summary" role="region" aria-label="Visits by country" className="flex flex-wrap items-center gap-2 text-xs text-gray-300 pt-1">
              <span className="px-2 py-0.5 rounded bg-neutral-900 border border-zinc-800 font-mono">
                {visitSummary.totalVisits} visits ·{" "}
                {visitSummary.uniqueCountries} countries
              </span>
              {visitSummary.topCountries.slice(0, 5).map((item) => (
                <span
                  key={item.country}
                  className="px-1.5 py-0.5 rounded bg-zinc-900 text-sky-300 font-mono"
                >
                  {item.country}: {item.count}
                </span>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Oleksii Kozyrev. All rights reserved.
          </p>
          <p className="text-xs text-gray-500">
            Visual base inspired by Eugene. Visit country/IP telemetry &amp;
            guestbook messages are stored on Cloudflare D1 for analytics and
            anti-spam protection.
          </p>
        </div>
      </footer>
    );
  }
);

export default Footer;
