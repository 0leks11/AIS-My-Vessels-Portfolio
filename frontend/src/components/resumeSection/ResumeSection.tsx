// src/components/ResumeSection/ResumeSection.tsx
import React from "react";
import { ActiveButton } from "../aboutSection/ActiveButton";
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import AskAboutButton from "../guestbookSection/AskAboutButton";
import AnimatedLine from "./AnimatedLine";

type CompanyLink = { name: string; href: string };
type CompanyRow = readonly [CompanyLink, CompanyLink];

const zeabornCompanyHref = "https://www.wilhelmsen-ahrenkiel.com/company/about-us";

interface ExperienceBlock {
  topicId: string;
  from: string;
  to: string;
  role: string;
  org: string | readonly CompanyRow[];
  href: string;
  summary: string;
  skills: string[];
}

const EXPERIENCES: ExperienceBlock[] = [
  {
    topicId: "experience-embedded",
    from: "2024",
    to: "Present",
    role: "Embedded & Hardware Prototyping",
    org: "Rust, Linux & ESP32",
    href: "https://github.com/0leks11",
    summary:
      "Replaced vendor userspace software on a Yandex Station Mini 1 (ARM32 Amlogic A113X) with an open-source Rust daemon managing 8-ch ALSA PDM audio, Rustpotter wake word, Gemini Live / OpenAI Realtime WebSockets, ST VL53L0X ToF gesture radar, SN3236 RGB LED matrix, and Home Assistant (210+ unit tests). Integrated ESPHome 3.3V/5V UART climate control (Midea AC), NFC POS tooling, Fusion 360 3D-printed brackets, and Phase 1 230V AC SSR/interlock architecture for esp32-dryer-controller.",
    skills: [
      "Rust & Linux",
      "ESP32 & UART",
      "ToF & RGB Matrix",
      "3D Print & Specs",
    ],
  },
  {
    topicId: "experience-georent",
    from: "Jun 2025",
    to: "Jun 2026",
    role: "Technical Parts & Inventory Standardization",
    org: "Georent · Tbilisi",
    href: "https://www.georent.ge/en",
    summary:
      "Supported parts identification, CANbus/OEM fault diagnostics, and service workflows across a 600+ unit rental fleet (JLG/Sinoboom lifts and diesel generators), including manufacturer-guided Sinoboom control-unit flashing/calibration and telematics. Earlier (Jun–Oct 2025) standardized three shipping-container spare-parts warehouses, matching OEM references with 1C accounting records across 500+ active items.",
    skills: ["CANbus & OEM", "Sinoboom Flash", "OEM BOM / 1C", "Generators"],
  },
  {
    topicId: "experience-evercity-scalo",
    from: "Feb 2023",
    to: "Oct 2025",
    role: "Frontend / TypeScript Engineer",
    org: "Evercity & Scalo · Remote",
    href: "https://www.scalosoft.com/",
    summary:
      "Built production React & TypeScript interfaces for climate-compliance dashboards (Evercity, Feb–Oct 2023) and Swiss healthcare survey workflows (Scalo, Dec 2023–Oct 2025): Module Federation micro-frontends, WebSockets, OpenTelemetry tracing, and automated Jest/Cypress/Pact testing — foundation for hardware control UIs and live telemetry.",
    skills: ["React & TS", "WebSockets", "OpenTelemetry", "Testing & CI/CD"],
  },
  {
    topicId: "experience-marine",
    from: "Jun 2014",
    to: "Jun 2024",
    role: "Marine Engineering · Third/Fourth/Cadet",
    org: [
      [
        { name: "Briese Swallow", href: "https://briese.nl/crewing/" },
        { name: "Laskaridis", href: "https://laskaridisshipping.com/en/home" },
      ],
      [
        { name: "Blue Wave", href: "https://bluewaveshipping.com/index.php/en/fleet" },
        { name: "Zeaborn", href: zeabornCompanyHref },
      ],
    ],
    href: zeabornCompanyHref,
    summary:
      "Completed periodic contracts on general cargo ships, bulk carriers up to 82,000 DWT, and container ships. Served as Engine Cadet aboard MILADY in Jun–Dec 2014 and HECTOR in 2017–2018; as Third Engineer aboard ANTARES on two contracts in 2015–2016; as Fourth Engineer aboard PATROKLOS and ORPHEUS; and as Third Engineer aboard APOLLON, IOLAOS, MAERSK VIGO, SAFEEN PRIZE, SAFMARINE BENGUELA, and GSL VIOLETTA (Feb–Jun 2024). Maintained 750–2,500 kW diesel generators, hydraulic winches, boilers, purifiers, 30–35 bar air compressors, Danaos/AMOS PMS, and ECM/ECU fault checks.",
    skills: [
      "Diesel 750-2500 kW",
      "Winches & Hydraulics",
      "ECM/ECU & PMS",
      "Field Repair",
    ],
  },
];

const ResumeSection: React.FC = () => {
  return (
    <section className="resume-section-wrapper min-w-xs max-w-5xl mx-auto p-6 md:p-8 bg-black">
      <h2 className="text-white text-3xl font-bold mb-6">
        Experience &amp; Engineering
      </h2>

      {EXPERIENCES.map((exp) => {
        const hasCompanyLinks = typeof exp.org !== "string";
        const title = (
          <>
            {exp.role}
            <ArrowUpRightIcon aria-hidden="true" className={`shrink-0 stroke-[1] text-white duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 ${hasCompanyLinks ? "h-4 w-4 md:h-5 md:w-5" : "h-5 w-5"}`} />
          </>
        );
        const content = (
          <div className="w-full bg-black">
            <div className="mb-2 flex w-full items-center justify-between gap-2 text-gray-300">
              <span className="whitespace-nowrap text-lg md:text-xl">{exp.from}</span>
              <AnimatedLine className="ml-2 mr-2 h-px w-full justify-self-stretch bg-black" />
              <span className="whitespace-nowrap text-lg md:text-xl">{exp.to}</span>
            </div>

            <div className={`flex w-full flex-col font-bold text-white ${hasCompanyLinks
              ? "pointer-events-none relative z-[2] [container-type:inline-size] gap-2 md:flex-row md:items-center md:justify-between md:gap-4"
              : "gap-1 sm:flex-row sm:items-center sm:justify-between"}`}>
              {typeof exp.org === "string" ? (
                <>
                  <span className="flex min-w-0 items-center gap-1 text-2xl font-bold text-white duration-500 group-hover:underline sm:text-3xl">{title}</span>
                  <span className="text-lg font-semibold text-gray-300 sm:text-xl">{exp.org}</span>
                </>
              ) : (
                <>
                  <span className="marine-fleet-title flex min-w-0 items-center gap-1 text-[clamp(14px,4.2cqw,24px)] font-bold leading-tight text-white group-hover:underline md:whitespace-nowrap md:text-[clamp(16px,3.1cqw,30px)]">{title}</span>
                  <span className="font-semibold text-[clamp(16px,2.25cqw,20px)] text-gray-300 md:ml-auto md:max-w-[34%] md:shrink-0 md:text-right">
                    {exp.org.map(([first, second]) => (
                      <span key={first.name} className="block whitespace-nowrap">
                        {[first, second].map((company, index) => (
                          <React.Fragment key={company.name}>
                            {index > 0 && ", "}
                            <a href={company.href} target="_blank" rel="noopener noreferrer" className="pointer-events-auto rounded-sm text-inherit no-underline hover:text-sky-300 focus-visible:outline focus-visible:outline-sky-400">
                              {company.name}
                            </a>
                          </React.Fragment>
                        ))}
                      </span>
                    ))}
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 w-full text-sm font-thin leading-relaxed text-slate-20 md:text-base xl:text-lg">
              <span className="text-slate-100">{exp.summary}</span>
            </p>

            <div className={`mt-4 grid grid-cols-2 gap-3 text-sm text-gray-300 ${hasCompanyLinks
              ? "md:grid-cols-4 lg:text-base"
              : "sm:grid-cols-4 sm:text-base"}`}>
              {exp.skills.map((skill) => (
                <div key={skill} className="flex min-w-0 flex-col items-start">
                  <span className="pb-1">{skill}</span>
                  <AnimatedLine className="mt-auto h-px w-full bg-black" />
                </div>
              ))}
            </div>
          </div>
        );

        return (
          <div key={exp.topicId} id={exp.topicId} className="ask-surface ask-surface--experience group mb-10 md:px-4">
            {hasCompanyLinks && (
              <a href={exp.href} target="_blank" rel="noopener noreferrer"
                aria-label={`${exp.role}: visit Zeaborn’s company website`}
                className="peer absolute inset-0 z-[1] outline-none" />
            )}
            <div className="min-w-0 flex-1 peer-focus-visible:[&_.marine-fleet-title]:text-sky-300">
              {hasCompanyLinks ? content : <ActiveButton href={exp.href} button={content} />}
            </div>
            <AskAboutButton topicId={exp.topicId} appearance="experience" />
          </div>
        );
      })}

      <div id="education" className="ask-surface mb-8 md:mx-4 rounded-lg border border-zinc-800 bg-neutral-950 p-4 sm:p-5 text-sm text-gray-300">
        <h3 className="mb-2 text-xs uppercase tracking-wider text-gray-400">Education &amp; Credentials</h3>
        <AskAboutButton topicId="education" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-slate-100 font-semibold">
          <span>
            <a
              href="https://esu.com.ua/article-11827"
              target="_blank"
              rel="noopener noreferrer"
              className="text-inherit no-underline hover:text-inherit hover:no-underline focus-visible:text-inherit focus-visible:no-underline focus-visible:outline-none after:absolute after:inset-0 after:z-[1] after:rounded-lg after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-sky-400"
            >
              Kerch State Maritime Technological University
            </a>{" — "}Bachelor&apos;s Degree
          </span>
          <span className="font-mono text-sky-400 text-xs sm:text-sm">
            2009–2014
          </span>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          STCW III/1 Watchkeeping Engineer · Languages: English (C1), Ukrainian
          (Native), Russian (Native) · Work eligibility: EU Temporary Protection,
          Schengen Visa, USA C1/D.
        </p>
      </div>

      <div className="mb-4 md:mx-4 mt-4 space-y-3">
        <div className="flex justify-between border-2 bg-neutral-900 hover:bg-neutral-800 border-zinc-600 h-55 w-full p-4 transition-colors no-underline">
          <ActiveButton
            href="/resume.html"
            icon={
              <ArrowRightIcon className="self-end text-white stroke-[2] h-10 w-10 ml-3 transition-transform duration-500 ease-in-out group-hover:translate-x-4" />
            }
            button={
              <div className="transition-transform transform text-white items-start font-normal sm:text-xl md:text-2xl lg:text-4xl xl:text-4xl flex flex-col ml-3">
                <div className="relative overflow-hidden w-full sm:h-6 md:h-7 lg:h-10 xl:h-10">
                  <p className="duration-500 ease-in-out sm:group-hover:-translate-y-6 md:group-hover:-translate-y-7 lg:group-hover:-translate-y-10 xl:group-hover:-translate-y-10 flex flex-col">
                    <span>View</span>
                    <span>View</span>
                  </p>
                </div>
                <div className="h-2"></div>
                <div className="relative overflow-hidden w-full sm:h-6 md:h-7 lg:h-10 xl:h-10">
                  <p className="duration-500 delay-150 ease-in-out sm:group-hover:-translate-y-6 md:group-hover:-translate-y-7 lg:group-hover:-translate-y-10 xl:group-hover:-translate-y-10 flex flex-col">
                    <span>Full Resumé</span>
                    <span>Full Resumé</span>
                  </p>
                </div>
                <div className="h-2"></div>
              </div>
            }
          />
        </div>
        <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm text-gray-400 px-1">
          <span>
            Also available:{" "}
            <a
              href="/engineering-resume.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300 underline"
            >
              Extended Marine &amp; Machinery Resume ↗
            </a>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ResumeSection;
