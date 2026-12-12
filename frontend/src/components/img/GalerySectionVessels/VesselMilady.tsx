import React from "react";

const VesselMilady: React.FC = () => (
  <a
    href="https://www.flickr.com/photos/119188412@N02/16903498719/"
    target="_blank"
    rel="noreferrer"
    className="block h-full w-full"
    aria-label="MILADY photo by Andreas Spörri on Flickr"
    onClick={(event) => event.stopPropagation()}
  >
    <img
      src="https://live.staticflickr.com/8747/16903498719_90bfb8d0c1_b.jpg"
      alt="MILADY (IMO 9319430), photographed by Andreas Spörri"
      width={1024}
      height={682}
      loading="lazy"
    />
  </a>
);

export default VesselMilady;
