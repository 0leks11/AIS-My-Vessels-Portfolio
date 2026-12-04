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
        I build and troubleshoot systems where software meets physical hardware.
        My background combines marine engine-room maintenance, fleet CANbus/OEM
        diagnostics, parts and inventory standardization, and production
        TypeScript/React interfaces. Today I develop hands-on projects with
        Rust, Embedded Linux, ESP32, sensors, and electromechanical prototypes.
        For rapid prototyping, I model enclosures and mounts for my electronics
        in Autodesk Fusion 360 and SolidCraft, then 3D-print the parts on a
        Bambu Lab printer.
      </p>
      <p>
        I am looking for an engineering role in an art studio, creative-technology
        R&amp;D lab, or exhibition team building interactive objects, kinetic
        mechanisms, and light installations. I bring practical experience in
        prototyping, fault finding, maintenance, and reliable operation.
      </p>
    </div>
  );
};

export default AboutText;
