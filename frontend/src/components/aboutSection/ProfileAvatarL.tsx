import React from "react";
import portrait from "../img/portfolio-portrait.jpeg";

const ProfileAvatarL: React.FC = () => (
  <img
    src={portrait}
    alt="Oleksii Kozyrev"
    width={1280}
    height={1280}
    className="hidden aspect-square justify-self-center md:[@media(pointer:fine)]:block rounded-full border-2 border-zinc-600 object-cover md:w-48 md:justify-self-end lg:w-56 xl:w-60"
  />
);

export default ProfileAvatarL;
