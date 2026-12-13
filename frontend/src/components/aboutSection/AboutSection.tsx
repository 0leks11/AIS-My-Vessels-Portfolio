// src/components/AboutSection/AboutSection.tsx
import React from "react";
import AboutNameplate from "./AboutNameplate";
import ProfileAvatarL from "./ProfileAvatarL";
import AboutText from "./AboutText";
import { IconCard } from "../footer/IconCard";
import { footerList } from "../../data/footerList";
import { ActiveButton } from "./ActiveButton";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

interface AboutSectionProps {
  className?: string;
}

const AboutSection: React.FC<AboutSectionProps> = ({ className }) => {
  return (
    <section
      className={`bg-black text-white min-w-[320px] max-w-5xl mx-auto p-6 md:p-8 ${className || ""}`}
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
        <div className="min-w-0">
          <div className="mb-4">
            <AboutNameplate />
          </div>
          <div className="flex flex-wrap gap-6">
            {footerList.map((contact, index) => (
              <IconCard key={index} contact={contact} />
            ))}
          </div>
        </div>
        <ProfileAvatarL />
      </div>

      <div className="my-6 border-b border-gray-700" />
      <div className="item-start">
        <h2 id="about" className="sm:text-xl md:text-xl lg:text-3xl xl:text-3xl font-bold mb-4">
          About
        </h2>
      </div>
      <div className="flex flex-col md:flex-row">
        <div className="mt-3 md:w-1/2 md:pr-8 md:ml-2 mb-4 md:mb-0">
          <AboutText />
        </div>
        <div className="md:ml-3 md:w-1/2">
          <p className="mb-4 [container-type:inline-size]">
            <span className="block text-[clamp(1.12rem,7.7cqw,2.45rem)] min-[360px]:text-[clamp(1.19rem,8.61cqw,2.975rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              <span className="block">Mechatronics</span>
              <span className="block">Embedded Systems</span>
            </span>
            <span className="mt-2.5 block font-custom text-[clamp(1.17rem,6.474cqw,1.95rem)] font-light italic leading-snug text-gray-400">
              <span className="block">From marine engineering</span>
              <span className="block">to interactive hardware</span>
            </span>
          </p>
          <div className="border-2 bg-neutral-900 p-4 border-zinc-600 h-55 mt-4 md:mr-6">
            <ActiveButton
              href="mailto:oleksiiakozyrev@gmail.com"
              icon={
                <ArrowRightIcon className="self-end text-white stroke-[2] h-10 w-10 ml-3 transition-transform duration-500 ease-in-out group-hover:translate-x-4" />
              }
              button={
                <div className="transition-transform transform text-white items-start font-normal sm:text-xl md:text-2xl lg:text-4xl xl:text-4xl flex flex-col ml-3">
                  <div className="relative overflow-hidden w-full sm:h-6 md:h-7 lg:h-10 xl:h-10">
                    <p className="duration-500 ease-in-out sm:group-hover:-translate-y-6 md:group-hover:-translate-y-7 lg:group-hover:-translate-y-10 xl:group-hover:-translate-y-10 flex flex-col">
                      <span>Let&apos;s</span>
                      <span>Let&apos;s</span>
                    </p>
                  </div>
                  <div className="h-2"></div>
                  <div className="relative overflow-hidden w-full sm:h-6 md:h-7 lg:h-10 xl:h-10">
                    <p className="duration-500 delay-150 ease-in-out sm:group-hover:-translate-y-6 md:group-hover:-translate-y-7 lg:group-hover:-translate-y-10 xl:group-hover:-translate-y-10 flex flex-col">
                      <span>Build</span>
                      <span>Build</span>
                    </p>
                  </div>
                  <div className="h-2"></div>
                  <div className="relative overflow-hidden w-full sm:h-6 md:h-7 lg:h-10 xl:h-10">
                    <p className="duration-500 delay-200 ease-in-out sm:group-hover:-translate-y-6 md:group-hover:-translate-y-7 lg:group-hover:-translate-y-10 xl:group-hover:-translate-y-10 flex flex-col">
                      <span>Together</span>
                      <span>Together</span>
                    </p>
                  </div>
                  <div className="h-2"></div>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
