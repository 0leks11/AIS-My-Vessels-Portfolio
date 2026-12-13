// src/components/AboutSection/AboutText.tsx
import React from "react";

interface AboutTextProps {
  className?: string;
}

const AboutText: React.FC<AboutTextProps> = ({ className }) => {
  return (
    <div
      className={`text-base md:text-lg xl:text-xl font-thin leading-relaxed text-slate-50 ${className || ""}`}
    >
      <p className="mb-3">
        I build and troubleshoot systems where software meets hardware.
        My background spans marine engine-room maintenance, fleet CANbus/OEM
        diagnostics, parts and inventory standardization, and production
        TypeScript/React interfaces. Today I prototype with Rust, Embedded Linux,
        ESP32, and sensors. I design electronics enclosures and mounts in
        Fusion 360 and SolidCraft, then 3D-print them on a Bambu Lab printer.
      </p>
      <p>
        I’m looking for an engineering role in an art studio, creative technology
        R&amp;D lab, or exhibition team. I want to build interactive objects,
        kinetic mechanisms, and light installations that hold up in daily use.
      </p>
    </div>
  );
};

export default AboutText;
