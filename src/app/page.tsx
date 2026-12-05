import { GsapProvider } from "@/components/animations/GsapProvider";
import { Navbar } from "@/components/navigation/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { SignaturesSection } from "@/components/sections/SignaturesSection";
import { MenuShowcaseSection } from "@/components/sections/MenuShowcaseSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { CelebrationsSection } from "@/components/sections/CelebrationsSection";
import { WineSection } from "@/components/sections/WineSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { VisitSection } from "@/components/sections/VisitSection";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { WineBottleLoader } from "@/components/wine-bottle/WineBottleLoader";

export default function Home() {
  return (
    <GsapProvider>
      <ScrollProgress />
      <Navbar />
      <main id="main-content" className="overflow-x-clip">
        <HeroSection />
        <SignaturesSection />
        <MenuShowcaseSection />
        <ExperienceSection />
        <CelebrationsSection />
        <WineSection />
        <GallerySection />
        <ReviewsSection />
        <VisitSection />
      </main>
      <Footer />
      <WineBottleLoader />
      <ScrollToTop />
    </GsapProvider>
  );
}
