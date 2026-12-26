import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { StudioMarquee } from "@/components/MotionGraphics";
import { CuratedPicks } from "@/sections/CuratedPicks";
import { Spotlights } from "@/sections/Spotlights";
import { CatalogueIndex } from "@/sections/CatalogueIndex";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6"
      >
        <CatalogueIndex />
        <Hero />
        <StudioMarquee />
        <CuratedPicks />
        <Spotlights />
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
