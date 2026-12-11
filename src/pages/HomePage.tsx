import {
  ArtisanStorySection,
  CategoriesSection,
  ClosingCtaSection,
  HeroSection,
  HowItWorksSection,
  ImpactSection,
  ProblemSolutionSection,
} from '../components/sections/HomeSections'

export function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <ProblemSolutionSection />
      <HowItWorksSection />
      <CategoriesSection />
      <ArtisanStorySection />
      <ImpactSection />
      <ClosingCtaSection />
    </div>
  )
}
