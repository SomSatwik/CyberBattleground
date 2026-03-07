import Navbar from '@/components/landing/Navbar'
import HeroSection from '@/components/landing/HeroSection'
import GameplaySection from '@/components/landing/GameplaySection'
import FeaturesSection from '@/components/landing/FeaturesSection'
import RanksSection from '@/components/landing/RanksSection'
import PricingSection from '@/components/landing/PricingSection'
import LeaderboardSection from '@/components/landing/LeaderboardSection'
import Footer from '@/components/landing/Footer'

export const metadata = {
  title: 'CYBERBATTLEGROUND — Elite Cyber Combat Arena',
  description: 'Compete in 3v3 Red vs Blue cybersecurity matches inside live sandboxed environments. Real CVEs, real flags, real glory. Join 48K+ operators.',
}

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <GameplaySection />
        <FeaturesSection />
        <RanksSection />
        <PricingSection />
        <LeaderboardSection />
      </main>
      <Footer />
    </>
  )
}
