import React from "react";

export function AnimatedCtaLabel({ lines }: { lines: readonly string[] }) {
  return (
    <span
      data-cta-label
      className="ml-3 flex min-w-0 flex-col items-start gap-2 pb-2 font-normal text-white sm:text-xl md:text-2xl lg:text-4xl"
    >
      {lines.map((line, index) => (
        <span key={line} className="block h-[1lh] overflow-hidden">
          <span
            data-cta-slide
            className={`flex flex-col whitespace-nowrap motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-in-out motion-safe:sm:group-hover:-translate-y-1/2 [@media(pointer:coarse)]:translate-y-0 ${index === 1 ? "motion-safe:delay-150" : index === 2 ? "motion-safe:delay-200" : ""}`}
          >
            <span>{line}</span>
            <span aria-hidden="true" className="hidden motion-safe:sm:block [@media(pointer:coarse)]:hidden">
              {line}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}
