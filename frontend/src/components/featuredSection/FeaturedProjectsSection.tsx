import React from "react";
import AskAboutButton from "../guestbookSection/AskAboutButton";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";

interface FeaturedCase {
  index: string;
  title: string;
  badge: string;
  badgeStyle: string;
  summary: string;
  stack: string[];
  href: string;
}

const FEATURED_CASES: FeaturedCase[] = [
  {
    index: "01",
    title: "mini-assistant / gpt-mini",
    badge: "Running on Hardware",
    badgeStyle: "bg-emerald-950 text-emerald-300 border-emerald-700/70",
    summary:
      "Autonomous Rust daemon on a Yandex Station Mini 1 (Amlogic A113X ARM32, 0% vendor code). 8-ch ALSA PDM audio, local Rustpotter wake word, Gemini Live / OpenAI Realtime WebSockets, ST VL53L0X ToF gesture radar, SN3236 RGB LED matrix, Home Assistant, 210+ tests & 22-point hardware check.",
    stack: ["Rust", "Embedded Linux", "ST VL53L0X ToF", "SN3236 LED", "ALSA"],
    href: "https://github.com/0leks11/mini-assistant",
  },
  {
    index: "02",
    title: "ESP32 Actuators & Power Specs",
    badge: "UART · Phase 1 Spec",
    badgeStyle: "bg-sky-950 text-sky-300 border-sky-700/70",
    summary:
      "ESPHome 3.3V/5V UART Midea AC climate integration & NFC POS hackerspace hardware tooling, plus Phase 1 hardware/safety architecture for esp32-dryer-controller (230V AC 40A SSR, opto-isolated relays, 150°C Klixon interlock, ESP32-WROOM ADC1 mapping; bench bringup next).",
    stack: ["ESP32 / ESPHome", "UART / Level Shift", "SSR-40DA 230V", "Fusion 360"],
    href: "https://github.com/0leks11/esp32-dryer-controller",
  },
  {
    index: "03",
    title: "Kinetic & Exhibition Lab Track",
    badge: "Active R&D · F0RTHSP4CE",
    badgeStyle: "bg-amber-950 text-amber-300 border-amber-700/70",
    summary:
      "Current R&D track at Tbilisi hackerspace F0RTHSP4CE toward art-engineering studios & museum/exhibition labs: low-noise TMC2209 stepper motion, Art-Net / DMX512 / OSC synchronization, DIN-rail industrial wiring, and 3D-printed mechanisms. Hardware demo video slot in preparation.",
    stack: ["TMC2209 Steppers", "Art-Net / DMX", "TouchDesigner / OSC", "DIN-Rail"],
    href: "https://github.com/0leks11",
  },
  {
    index: "04",
    title: "Live Maritime AIS & 3D Globe",
    badge: "Live Cloudflare D1",
    badgeStyle: "bg-cyan-950 text-cyan-300 border-cyan-700/70",
    summary:
      "Full-stack telemetry tracking the 11 commercial ships from my periodic marine contracts (2014–2024): scheduled Cloudflare Worker polling Open Waters AIS into D1 SQLite, track continuity filtering, and interactive MapLibre 3D globe.",
    stack: ["Cloudflare Workers", "D1 SQLite", "MapLibre 3D", "TypeScript"],
    href: "https://github.com/0leks11/AIS-My-Vessels-Portfolio",
  },
];

const FeaturedProjectsSection: React.FC = () => {
  return (
    <section className="min-w-[320px] max-w-5xl mx-auto p-6 md:p-8 bg-black text-white">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Featured Hardware &amp; Systems
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Physical computing, embedded firmware, and interactive R&amp;D —
            built for studio and laboratory engineering.
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded border border-zinc-700 bg-neutral-950 text-gray-300">
          Targeting: Kinetic Studios · R&amp;D Labs · Embedded Systems
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FEATURED_CASES.map((item) => (
          <article
            key={item.index}
            id={`project-${item.index}`}
            className="ask-surface group flex flex-col rounded-lg border border-zinc-700 bg-neutral-950/90 p-5 hover:border-zinc-400 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono text-gray-500">
                  CASE {item.index}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${item.badgeStyle}`}
                >
                  {item.badge}
                </span>
              </div>

              <h3 className="mb-2 text-lg sm:text-xl font-bold text-white">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-white no-underline hover:text-white hover:no-underline focus-visible:text-white focus-visible:no-underline outline-none after:absolute after:inset-0 after:z-[1] after:rounded-lg after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-sky-400"
                >
                  <FontAwesomeIcon icon={faGithub} className="mt-[6px] h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.title}</span>
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 stroke-[1] text-white motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-within:translate-x-1 motion-safe:group-focus-within:-translate-y-1"
                  />
                </a>
              </h3>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-4">
                {item.summary}
              </p>
            </div>

            <div className="mt-auto flex flex-wrap gap-1.5">
              {item.stack.map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] px-2 py-0.5 rounded bg-neutral-900 border border-zinc-800 text-gray-300 font-mono"
                >
                  {tech}
                </span>
              ))}
            </div>
            <AskAboutButton topicId={`project-${item.index}`} />
          </article>
        ))}
      </div>
    </section>
  );
};

export default FeaturedProjectsSection;
