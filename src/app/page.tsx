import { GsapProvider } from "@/components/animations/GsapProvider";
import { Navbar } from "@/components/navigation/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { SignaturesSection } from "@/components/sections/SignaturesSection";
import { MenuShowcaseSection } from "@/components/sections/MenuShowcaseSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { CelebrationsSection } from "@/components/sections/CelebrationsSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { VisitSection } from "@/components/sections/VisitSection";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/ui/ScrollToTop";

export default function Home() {
  return (
    <GsapProvider>
      <Navbar />
      <main id="main-content" className="overflow-x-clip">
        <HeroSection />
        <SignaturesSection />
        <MenuShowcaseSection />
        <ExperienceSection />
        <CelebrationsSection />
        <GallerySection />
        <VisitSection />
      </main>
      <Footer />
      <ScrollToTop />
    </GsapProvider>
  );
}
