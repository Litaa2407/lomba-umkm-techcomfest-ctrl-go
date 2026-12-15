import {
  CategoriesSection,
  ClosingCtaSection,
  FeaturedSection,
  HeroSection,
  WhySection,
} from '../components/sections/HomeSections'

export function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <CategoriesSection />
      <FeaturedSection />
      <WhySection />
      <ClosingCtaSection />
    </div>
  )
}
