// src/components/AboutSection/AboutNameplate.tsx
import React from "react";

interface AboutNameplateProps {
  className?: string;
}

const AboutNameplate: React.FC<AboutNameplateProps> = ({ className }) => {
  return (
    <div className={`flex flex-col flex-wrap items-start ${className || ""}`}>
      <p className="text-5xl sm:text-6xl font-thin italic text-slate-50 font-custom mb-3">
        Oleksii Kozyrev
      </p>
      <p className="text-xl sm:text-2xl font-light italic text-gray-300 font-custom">
        Mechatronics &amp; Embedded Systems Engineer
      </p>
      <p className="text-sm sm:text-base font-light text-gray-400 mt-1">
        Rust · Embedded Linux · ESP32 · Sensors &amp; Interactive Hardware
      </p>
      <p className="text-lg sm:text-xl font-light italic text-gray-400 font-custom mt-1">
        Tbilisi, Georgia · EU Temporary Protection
      </p>
    </div>
  );
};

export default AboutNameplate;
