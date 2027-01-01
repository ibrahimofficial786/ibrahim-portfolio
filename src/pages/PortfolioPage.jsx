import AnimatedBackground from '../components/AnimatedBackground.jsx';
import Navbar from '../components/Navbar.jsx';
import HeroSection from '../components/HeroSection.jsx';
import AboutSection from '../components/AboutSection.jsx';
import SkillsSection from '../components/SkillsSection.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';
import AchievementsSection from '../components/AchievementsSection.jsx';
import CertificationsSection from '../components/CertificationsSection.jsx';
import EducationSection from '../components/EducationSection.jsx';
import ExperienceSection from '../components/ExperienceSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import Footer from '../components/Footer.jsx';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function PortfolioPage() {
  const { loading, localEditingMode } = usePortfolio();

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <AnimatedBackground />
      <Navbar />

      {localEditingMode && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-200">
          Viewing Local Browser Editing Mode changes. Start the Express backend to persist edits to SQLite across browsers.
        </div>
      )}

      {loading ? (
        <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4">
          <div className="flex flex-col items-center gap-3">
            <div
              className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
              style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
            />
            <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
              Loading portfolio...
            </p>
          </div>
        </main>
      ) : (
        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <AchievementsSection />
          <CertificationsSection />
          <EducationSection />
          <ExperienceSection />
          <ContactSection />
        </main>
      )}

      <Footer />
    </div>
  );
}
