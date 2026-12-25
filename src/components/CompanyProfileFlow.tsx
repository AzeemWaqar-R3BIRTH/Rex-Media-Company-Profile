import {
  ArrowDown,
  Download,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Play,
} from 'lucide-react';
import {
  CONTACT_PAGE_CONFIG,
  PAGE_3_SERVICE_PILL_ROWS,
  PAGE_7_EXTRA_BRAND_LOGOS,
  UPDATED_PDF_LINK_SLOTS,
} from '../data/rexProfile';
import type { CaseStudyRecord } from '../data/caseStudies';
import type { SlotItemState } from '../utils/pdfLinks';
import type { StationId } from '../three/introChoreography';
import { CaseStudiesView } from './CaseStudiesView';
import { CollectiveViewsShowcase } from './CollectiveViewsShowcase';

interface CompanyProfileFlowProps {
  items: SlotItemState[];
  caseStudies: CaseStudyRecord[];
  onScrollToSection: (section: StationId | 'intro') => void;
  onDownloadPdf: () => void;
}

const AGENCY_PILLARS = [
  {
    code: '01',
    title: 'Mission Statement',
    description:
      'Transforming ambitious brands through creative storytelling, high impact video production, and measurable growth strategy.',
    target: 'services' as StationId,
  },
  {
    code: '02',
    title: '360 Innovation',
    description:
      'End to end brand systems spanning creative direction, social media management, performance ads, SEO, and custom web builds.',
    target: 'craft' as StationId,
  },
  {
    code: '03',
    title: 'Personalized Strategy',
    description:
      'Tailored production roadmaps built around each client niche, audience behavior, and conversion goals.',
    target: 'case-studies' as StationId,
  },
  {
    code: '04',
    title: 'Verified Reach',
    description:
      'Over 70,344,400+ verified views generated across client productions and viral campaigns.',
    target: 'views' as StationId,
  },
];

const SECTOR_CARDS = [
  {
    id: 'automotive',
    imageUrl: '/assets/web/page-08.jpg',
    title: 'Automotive',
    note: 'High velocity rolling rigs and track cinema',
  },
  {
    id: 'modeling',
    imageUrl: '/assets/web/page-09.jpg',
    title: 'Editorial and Modeling',
    note: 'Studio lookbooks and campaign direction',
  },
  {
    id: 'watches',
    imageUrl: '/assets/web/page-10.jpg',
    title: 'Luxury Watches',
    note: 'Macro horology storytelling',
  },
  {
    id: 'fashion',
    imageUrl: '/assets/web/page-11.jpg',
    title: 'Luxury Fashion',
    note: 'Seasonal capsule and runway visuals',
  },
  {
    id: 'food-beverage',
    imageUrl: '/assets/web/page-12.jpg',
    title: 'Food and Beverage',
    note: 'Hospitality identity and table launches',
  },
  {
    id: 'full-funnel',
    imageUrl: '/assets/web/page-13.jpg',
    title: 'We Can Do It Better',
    note: 'Full funnel creative execution',
  },
];

export function CompanyProfileFlow({
  items,
  caseStudies,
  onScrollToSection,
  onDownloadPdf,
}: CompanyProfileFlowProps) {
  const joinedReels = UPDATED_PDF_LINK_SLOTS.map((slot, idx) => ({
    slot,
    item: items[idx],
  })).filter((entry) => Boolean(entry.item));

  const page3Reels = joinedReels.filter((entry) => entry.slot.pageNumber === 3);
  const page6Reels = joinedReels.filter((entry) => entry.slot.pageNumber === 6);
  const servicesList = PAGE_3_SERVICE_PILL_ROWS.flat();

  return (
    <main
      data-testid="company-profile-flow"
      className="relative z-10 bg-[#F6F5F2] text-[#141918]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-16 px-4 py-14 sm:gap-20 sm:px-6 sm:py-20 lg:px-8">
        {/* Section 00: Overview */}
        <section
          id="overview"
          aria-labelledby="overview-heading"
          className="scroll-mt-24"
        >
          <div className="grid grid-cols-1 gap-7 rounded-2xl bg-[#004643] p-6 text-[#F0EDE5] shadow-sm sm:p-9 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B8D6D3]">
                Full Service Creative and Growth Agency
              </p>
              <h1
                id="overview-heading"
                className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
              >
                Rex Media Company Profile
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#D9EAE8] sm:text-base">
                Working with an international client roster across automotive, luxury real estate, horology, hospitality, and personal branding. Over 70,344,400+ verified views generated across client productions between 2024 and 2025.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onScrollToSection('services')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F0EDE5] px-4 py-2.5 text-xs font-semibold text-[#004643] cursor-pointer transition-colors hover:bg-white"
                >
                  <span>Watch 11 Client Reels</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onScrollToSection('case-studies')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F0EDE5]/35 px-4 py-2.5 text-xs font-semibold text-[#F0EDE5] cursor-pointer transition-colors hover:bg-[#0C5451]"
                >
                  <span>View Case Studies</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F0EDE5]/35 px-4 py-2.5 text-xs font-semibold text-[#F0EDE5] cursor-pointer transition-colors hover:bg-[#0C5451]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {AGENCY_PILLARS.map((pillar) => (
                <button
                  key={pillar.code}
                  type="button"
                  onClick={() => onScrollToSection(pillar.target)}
                  className="group flex flex-col justify-between rounded-xl border border-[#F0EDE5]/18 bg-[#032D2B] p-4 text-left cursor-pointer transition-colors hover:border-[#B8D6D3]/45 hover:bg-[#063A37]"
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B8D6D3]">
                      {pillar.code}
                    </span>
                    <h2 className="mt-1 font-display text-base font-semibold text-[#F0EDE5]">
                      {pillar.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D9EAE8]/85">
                      {pillar.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 01: Services & Clickable Reels */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="scroll-mt-24 flex flex-col gap-7"
        >
          <div className="border-b border-[#E2DFD9] pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
              Section 01 Services and Reels
            </p>
            <h2
              id="services-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141918] sm:text-3xl"
            >
              Our Services and Clickable Reel Showcase
            </h2>
          </div>

          {/* 8 Core Services */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {servicesList.map((service) => (
              <div
                key={service}
                className="rounded-xl border border-[#004643]/20 bg-[#FAF8F2] px-4 py-3.5 text-center text-sm font-semibold text-[#004643]"
              >
                {service}
              </div>
            ))}
          </div>

          {/* Featured Production Reels */}
          <div className="rounded-xl border border-[#E2DFD9] bg-[#F0EDE5] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#004643]">
                  Featured Production Reels
                </h3>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#004643]">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#004643] text-[#F0EDE5]">
                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  </span>
                  <span>Click to Play</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {page3Reels.map(({ slot, item }) => (
                <a
                  key={slot.slotIndex}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-[9/16] overflow-hidden rounded-xl border border-[#004643]/20 bg-[#042422]"
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={slot.cardLabel}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    style={{
                      objectPosition: `${item.focalX * 100}% ${item.focalY * 100}%`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#F0EDE5] bg-[#004643]/85 text-[#F0EDE5] shadow-md transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-[#004643]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#F0EDE5]">
                    <span className="truncate">{slot.cardLabel}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Data Driven Creativity Productions */}
          <div className="rounded-xl border border-[#E2DFD9] bg-[#F0EDE5] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#004643]">
                  Data Driven Creativity Productions
                </h3>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#004643]">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#004643] text-[#F0EDE5]">
                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  </span>
                  <span>Click to Play</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {page6Reels.map(({ slot, item }) => (
                <a
                  key={slot.slotIndex}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-[9/16] overflow-hidden rounded-xl border border-[#004643]/20 bg-[#042422]"
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={slot.cardLabel}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    style={{
                      objectPosition: `${item.focalX * 100}% ${item.focalY * 100}%`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F0EDE5] bg-[#004643]/85 text-[#F0EDE5] shadow-md transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-[#004643]/90 px-2 py-1.5 text-[11px] font-medium text-[#F0EDE5]">
                    <span className="truncate">{slot.cardLabel}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02: Multiple Niches */}
        <section
          id="craft"
          aria-labelledby="craft-heading"
          className="scroll-mt-24 flex flex-col gap-6"
        >
          <div className="border-b border-[#E2DFD9] pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
              Section 02 Multiple Niches
            </p>
            <h2
              id="craft-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141918] sm:text-3xl"
            >
              Production Across Multiple Niches
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SECTOR_CARDS.map((sector) => (
              <article
                key={sector.id}
                className="overflow-hidden rounded-xl border border-[#E2DFD9] bg-white shadow-xs"
              >
                <img
                  src={sector.imageUrl}
                  alt={sector.title}
                  className="aspect-[1520/967] w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold text-[#004643]">
                    {sector.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#525D5B]">{sector.note}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 03: Partner Brands */}
        <section
          id="brands"
          aria-labelledby="brands-heading"
          className="scroll-mt-24 flex flex-col gap-6"
        >
          <div className="border-b border-[#E2DFD9] pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
              Section 03 Partner Brands
            </p>
            <h2
              id="brands-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141918] sm:text-3xl"
            >
              Brands We Worked With
            </h2>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2DFD9] bg-white shadow-xs">
            <img
              src="/assets/web/page-07.jpg"
              alt="Brands We Worked With"
              className="w-full object-contain"
            />
          </div>

          <div className="rounded-xl border border-[#E2DFD9] bg-[#FAF8F2] p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
              Monochrome Brand Marks
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {PAGE_7_EXTRA_BRAND_LOGOS.map((brand) => (
                <div
                  key={brand.id}
                  className="flex flex-col items-center justify-center rounded-lg border border-[#E2DFD9] bg-white p-4 text-center"
                >
                  <img
                    src={brand.imageUrl}
                    alt={brand.label}
                    className="h-14 w-auto object-contain"
                  />
                  <span className="mt-2.5 text-xs font-medium text-[#525D5B]">
                    {brand.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 04: Verified Client Case Studies */}
        <div id="case-studies" className="scroll-mt-24">
          <CaseStudiesView studies={caseStudies} includeCollectiveViews={false} />
        </div>

        {/* Section 05: 70.3M+ Collective Views Marquee Showcase */}
        <section id="views" aria-label="Collective Reach Showcase" className="scroll-mt-24">
          <CollectiveViewsShowcase />
        </section>

        {/* Section 06: Contact */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-center"
        >
          <div className="rounded-xl bg-[#004643] p-6 text-[#F0EDE5] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B8D6D3]">
              Section 06 Connect With Us
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight"
            >
              Let Us Build Something Iconic
            </h2>
            <p className="mt-2 text-sm text-[#D9EAE8]">
              Ready to elevate your brand identity, production quality, and social growth. Reach out to the Rex Media team directly below.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={CONTACT_PAGE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-[#F0EDE5]/20 bg-[#032D2B] px-4 py-3 text-sm font-medium text-[#F0EDE5] transition-colors hover:bg-[#0C5451]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 text-[#B8D6D3]" aria-hidden="true" />
                  <span>{CONTACT_PAGE_CONFIG.handle}</span>
                </span>
                <ExternalLink className="h-4 w-4 text-[#B8D6D3]" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_PAGE_CONFIG.mailtoUrl}
                className="flex items-center justify-between rounded-xl border border-[#F0EDE5]/20 bg-[#032D2B] px-4 py-3 text-sm font-medium text-[#F0EDE5] transition-colors hover:bg-[#0C5451]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#B8D6D3]" aria-hidden="true" />
                  <span>{CONTACT_PAGE_CONFIG.email}</span>
                </span>
                <ExternalLink className="h-4 w-4 text-[#B8D6D3]" aria-hidden="true" />
              </a>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={CONTACT_PAGE_CONFIG.phoneWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#F0EDE5] px-4 py-3 text-sm font-semibold text-[#004643] transition-colors hover:bg-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={CONTACT_PAGE_CONFIG.phoneTelUrl}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#F0EDE5]/30 px-4 py-3 text-sm font-semibold text-[#F0EDE5] transition-colors hover:bg-[#0C5451]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{CONTACT_PAGE_CONFIG.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2DFD9] bg-white">
            <img
              src="/assets/pdf-pages/page-21-contact.jpg"
              alt="Rex Media Contact Card"
              className="w-full object-contain"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
