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
        I build reliable systems where software meets physical hardware. My
        background spans commercial ship engine rooms (periodic marine contracts
        across 11 vessels, 2015–2024), shore-based fleet CANbus/OEM diagnostics
        and warehouse standardization, production TypeScript/React interfaces,
        and hands-on prototyping in Rust, Embedded Linux, and ESP32.
      </p>
      <p>
        I am focused on joining creative-technology R&amp;D labs, art-engineering
        studios, or robotics teams building kinetic mechanisms, light &amp;
        optical installations, and responsive physical objects.
      </p>
    </div>
  );
};

export default AboutText;
