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
    <>
      <HeroSection />
      <ProblemSolutionSection />
      <HowItWorksSection />
      <CategoriesSection />
      <ArtisanStorySection />
      <ImpactSection />
      <ClosingCtaSection />
    </>
  )
}
