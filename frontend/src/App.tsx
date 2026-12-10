import React, { useState, useEffect, useRef } from "react";
import ProfileAvatarL from "./components/aboutSection/ProfileAvatarL";
import AboutSection from "./components/aboutSection/AboutSection";
import FeaturedProjectsSection from "./components/featuredSection/FeaturedProjectsSection";
import ResumeSection from "./components/resumeSection/ResumeSection";
import RepositorySection from "./components/repositorySection/RepositorySection";
import GallerySection from "./components/gallerySection/GallerySection";
import GuestbookSection from "./components/guestbookSection/GuestbookSection";
import ChatOwnerGateway, { ChatOwnerSession } from "./components/guestbookSection/ChatOwnerGateway";
import Footer from "./components/footer/Footer";
import WavingGrid from "./components/aboutSection/WavingGrid";
import { useVisitTracker } from "./hooks/usePortfolioData";

const Portfolio: React.FC<ChatOwnerSession> = ({ ownerToken, onSignOut }) => {
  const footerRef = useRef<HTMLDivElement | null>(null);
  const visitSummary = useVisitTracker();

  const [windowSize, setWindowSize] = useState<{
    width: number;
    height: number;
  }>({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="relative min-h-screen bg-black flex flex-col overflow-x-hidden">
      <div className="fixed inset-0 z-10">
        <WavingGrid />
      </div>
      <div className="hidden lg:block absolute top-20 right-16 xl:right-32 z-50">
        <ProfileAvatarL />
      </div>
      <div className="relative min-h-screen flex flex-col items-center z-20">
        <div className="h-[20px] sm:h-[10px] lg:h-[30px] transition-all duration-500" />
        <div className="container mx-auto px-2 sm:px-4 space-y-6">
          <AboutSection />
          <FeaturedProjectsSection />
          <ResumeSection />
          <GallerySection />
          <RepositorySection />
          <GuestbookSection ownerToken={ownerToken} onSignOut={onSignOut} />
        </div>
        <div className="h-[20px] sm:h-[10px] lg:h-[30px] transition-all duration-500" />
        <Footer
          ref={footerRef}
          windowSize={windowSize}
          visitSummary={visitSummary}
        />
      </div>
    </div>
  );
};

const App: React.FC = () => <ChatOwnerGateway>{(session) => <Portfolio {...session} />}</ChatOwnerGateway>;

export default App;
