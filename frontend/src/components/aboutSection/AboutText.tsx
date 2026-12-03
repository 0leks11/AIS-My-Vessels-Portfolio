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
        I am an engineer combining hands-on mechanics, electrical wiring, and
        embedded software. After nearly a decade maintaining marine propulsion,
        hydraulics, winches, and power generation systems at sea, I now focus on
        Junior Embedded &amp; Electro-Mechanical prototyping: ESP32 microcontrollers,
        custom Rust and Linux firmware, motors, relays, sensors, and light PCB/bench soldering.
      </p>
      <p>
        I am especially excited to collaborate with artists, kinetic studios,
        exhibitions, and galleries that build complex physical installations with
        moving mechanisms, winches, and responsive electronics. Outside the
        workshop, I enjoy traveling, instrumental music, learning from
        different cultures, and caring for animals.
      </p>
    </div>
  );
};

export default AboutText;
