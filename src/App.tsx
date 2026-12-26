import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UPDATED_PDF_FILENAME,
  UPDATED_PDF_LINK_SLOTS,
  UPDATED_PDF_URL,
} from './data/rexProfile';
import { DEFAULT_CASE_STUDIES } from './data/caseStudies';
import { createInitialSlotItems } from './utils/pdfLinks';
import {
  shouldAutoSkipIntro,
  type IntroPhase,
  type StationId,
} from './three/introChoreography';
import { ThreeProfileCanvas } from './components/ThreeProfileCanvas';
import { TopBar } from './components/TopBar';
import { ProfileDock } from './components/ProfileDock';
import { CompanyProfileFlow } from './components/CompanyProfileFlow';

const SECTION_ORDER: (StationId | 'intro')[] = [
  'intro',
  'overview',
  'services',
  'craft',
  'brands',
  'case-studies',
  'views',
  'contact',
];

export default function App() {
  const initialAutostart = useMemo(
    () =>
      typeof window !== 'undefined' &&
      shouldAutoSkipIntro(window.location.search),
    []
  );

  const [introSkipped, setIntroSkipped] = useState<boolean>(initialAutostart);
  const [introPhase, setIntroPhase] = useState<IntroPhase>(
    initialAutostart ? 'interactive' : 'walk-in'
  );
  const [activeSection, setActiveSection] = useState<StationId | 'intro'>('intro');

  const items = useMemo(
    () => createInitialSlotItems(UPDATED_PDF_LINK_SLOTS),
    []
  );

  useEffect(() => {
    const elements = SECTION_ORDER.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveSection('contact');
        return;
      }

      let current: StationId | 'intro' = 'intro';
      for (const el of elements) {
        if (el.id === 'intro') continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          current = el.id as StationId;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback(
    (section: StationId | 'intro') => {
      if (section !== 'intro' && introPhase !== 'interactive') {
        setIntroSkipped(true);
        setIntroPhase('interactive');
      }
      setActiveSection(section);

      if (section === 'intro') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [introPhase]
  );

  const handleDownloadPdf = () => {
    const link = document.createElement('a');
    link.href = UPDATED_PDF_URL;
    link.download = UPDATED_PDF_FILENAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen w-full bg-[#011A19] text-[#F0EDE5]">
      <TopBar
        activeSection={activeSection}
        onScrollToSection={scrollToSection}
        onDownloadPdf={handleDownloadPdf}
        isExporting={false}
      />

      {/* Full-viewport interactive 3D T-Rex Intro Hero */}
      <section
        id="intro"
        data-intro-phase={introPhase}
        aria-label="Rex Media Interactive 3D T-Rex Intro"
        className="relative h-[100dvh] min-h-[540px] max-h-[1080px] w-full overflow-hidden bg-[#011A19]"
      >
        <ThreeProfileCanvas
          introSkipped={introSkipped}
          introRunId={0}
          onIntroPhaseChange={setIntroPhase}
          onIntroComplete={() => setIntroPhase('interactive')}
        />

        <ProfileDock
          introPhase={introPhase}
          onEnterCompanyProfile={() => scrollToSection('overview')}
        />
      </section>

      {/* Seamless Vertically Scrollable Company Profile */}
      <CompanyProfileFlow
        items={items}
        caseStudies={DEFAULT_CASE_STUDIES}
        onScrollToSection={scrollToSection}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}
