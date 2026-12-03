// src/components/ResumeSection/ResumeSection.tsx
import React from "react";
import { ActiveButton } from "../aboutSection/ActiveButton";
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import AnimatedLine from "./AnimatedLine";

interface ExperienceBlock {
  from: string;
  to: string;
  role: string;
  org: string;
  href: string;
  summary: string;
  skills: string[];
}

const EXPERIENCES: ExperienceBlock[] = [
  {
    from: "2024",
    to: "Present",
    role: "Junior Embedded & Hardware Engineer",
    org: "Custom Firmware & Prototypes",
    href: "https://github.com/0leks11/mini-assistant",
    summary:
      "Replaced vendor firmware on a Yandex Station Mini (ARM32 Amlogic SoC) with a custom Linux + Rust daemon managing ALSA audio, ToF gesture radar, RGB LED matrix, and real-time voice/control pipelines. Built ESP32 hardware controllers with SSR and relay switching for 230V AC motors and heaters, coastal RTL-SDR AIS receivers on Raspberry Pi, and Fusion 360 3D-printed brackets.",
    skills: [
      "ESP32",
      "Rust & Linux",
      "Motors & Relays",
      "Soldering & CAD",
    ],
  },
  {
    from: "2022",
    to: "2025",
    role: "Electro-Mechanical & Field Diagnostics",
    org: "Fleet Service & Telemetry",
    href: "https://github.com/0leks11",
    summary:
      "Executed electrical, sensor, and control-system troubleshooting across a 600+ unit industrial and rental fleet (generators, scissor lifts, and boom platforms). Worked with CANbus diagnostics, ECM/ECU telemetry, OEM control-unit flashing and calibration, hydraulic/wiring repair, and spare-parts engineering.",
    skills: ["CANbus & ECU", "Generators", "Hydraulics", "Telemetry"],
  },
  {
    from: "2014",
    to: "2024",
    role: "Marine Engineer (STCW III/1)",
    org: "Commercial Fleet (11 Vessels)",
    href: "/engineering-resume.html",
    summary:
      "Engine officer across bulk carriers and container ships up to 82,000 DWT. Operated and overhauled 750–2,500 kW diesel generators, deck machinery, hydraulic winches, boilers, separators, starting-air compressors (30–35 bar), and automated engine-room control panels.",
    skills: [
      "Diesel & Power",
      "Winches & Hydraulics",
      "Automation / PMS",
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

      {EXPERIENCES.map((exp) => (
        <div key={exp.role} className="group mb-10 md:px-4">
          <ActiveButton
            href={exp.href}
            button={
              <div className="bg-black w-full">
                <div className="w-full flex justify-between items-center mb-2 gap-2 text-gray-300">
                  <span className="text-lg md:text-xl">{exp.from}</span>
                  <AnimatedLine className="h-px justify-self-stretch w-full bg-black ml-2 mr-2" />
                  <span className="text-lg md:text-xl whitespace-nowrap">
                    {exp.to}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row w-full sm:justify-between sm:items-center gap-1 text-white font-bold">
                  <span className="group-hover:underline duration-500 text-white font-bold text-2xl sm:text-3xl flex items-center gap-1">
                    {exp.role}
                    <ArrowUpRightIcon className="text-white stroke-[1] h-5 w-5 shrink-0 duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                  <span className="text-gray-300 font-semibold text-lg sm:text-xl">
                    {exp.org}
                  </span>
                </div>

                <p className="w-full mt-4 text-sm md:text-base xl:text-lg font-thin leading-relaxed text-slate-20">
                  <span className="text-slate-100">{exp.summary}</span>
                </p>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm sm:text-base text-gray-300">
                  {exp.skills.map((skill) => (
                    <div key={skill} className="flex flex-col items-start">
                      <span>{skill}</span>
                      <AnimatedLine className="w-full h-px bg-black mt-1" />
                    </div>
                  ))}
                </div>
              </div>
            }
          />
        </div>
      ))}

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
              Extended Marine &amp; Engineering Resume ↗
            </a>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ResumeSection;
