export interface CollectiveReelEntry {
  id: string;
  /** Canonical identifier shared by duplicate screenshots of the exact same reel */
  canonicalKey: string;
  title: string;
  clientOrSubject: string;
  viewLabel: string;
  views: number;
  imageUrl: string;
  sourceAsset: string;
  period: '2024–2025';
  isDuplicateSource?: boolean;
  auditNote?: string;
}

export const COLLECTIVE_VIEWS_MIN_THRESHOLD = 9_000;

export const COLLECTIVE_VIEWS_HEADLINE = 'MILLIONS OF VIEWS. REAL CREATIVE IMPACT.';

export const COLLECTIVE_VIEWS_PARAGRAPHS: string[] = [
  'Across 2024 and 2025, Rex Media helped brands and businesses generate significant digital visibility through strategic content creation, creative direction, and execution. From content ideation and production to final delivery, our work has generated millions of views across multiple client accounts and industries.',
  'These numbers represent only the projects and results we are able to showcase. Our actual collective reach extends beyond the figures presented here.',
];

export const COLLECTIVE_VIEWS_NDA_DISCLAIMER =
  "Please note that several projects and client results have not been included in this presentation due to confidentiality obligations and Non-Disclosure Agreements (NDAs). We respect our clients' privacy and contractual commitments, which restrict us from publicly disclosing certain project details, creative work, and performance metrics.";

/**
 * Exhaustive, deduplicated inventory of every Instagram Reel screenshot with a visible,
 * verifiable view counter reviewed across all attached profile captures and screenshots.
 * Duplicates (214K & 1.9M appearing both on the Magical Most profile strip and as
 * standalone captures) share canonicalKey so each unique reel is counted strictly once.
 */
export const REVIEWED_REEL_RECORDS: CollectiveReelEntry[] = [
  {
    id: 'magicalmost-22k6',
    canonicalKey: 'magicalmost-levitation-22k6',
    title: 'Levitation Illusion Reel',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '22.6K',
    views: 22_600,
    imageUrl: '/assets/collective-views/01-magicalmost-22k6.jpg',
    sourceAsset: '/assets/aistudio/magical_most_2dff4065.png',
    period: '2024–2025',
    auditNote: 'Extracted from Magical Most Reels tab (pinned slot 3).',
  },
  {
    id: 'miata-28k',
    canonicalKey: 'automotive-miata-fisheye-28k',
    title: 'Yellow Mazda Miata Fisheye Feature',
    clientOrSubject: 'Automotive Production',
    viewLabel: '28K',
    views: 28_000,
    imageUrl: '/assets/collective-views/02-miata-28k.jpg',
    sourceAsset: '/assets/aistudio/4_c459080e.png',
    period: '2024–2025',
    auditNote: 'Direct reel screenshot showing 28K views.',
  },
  {
    id: 'miata-76k2',
    canonicalKey: 'automotive-miata-rolling-76k2',
    title: 'Yellow Mazda Miata Rolling Motion',
    clientOrSubject: 'Automotive Production',
    viewLabel: '76.2K',
    views: 76_200,
    imageUrl: '/assets/collective-views/03-miata-76k2.jpg',
    sourceAsset: '/assets/aistudio/5_99a35e27.png',
    period: '2024–2025',
    auditNote: 'Direct reel screenshot showing 76.2K views.',
  },
  {
    id: 'magicalmost-98k9',
    canonicalKey: 'magicalmost-cards-98k9',
    title: 'Card Illusion Feature Reel',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '98.9K',
    views: 98_900,
    imageUrl: '/assets/collective-views/04-magicalmost-98k9.jpg',
    sourceAsset: '/assets/aistudio/magical_most_2dff4065.png',
    period: '2024–2025',
    auditNote: 'Extracted from Magical Most Reels tab (slot 5).',
  },
  {
    id: 'markii-104k',
    canonicalKey: 'automotive-markii-104k',
    title: 'Toyota Mark II Golden Hour Reel',
    clientOrSubject: 'Automotive Production',
    viewLabel: '104K',
    views: 104_000,
    imageUrl: '/assets/collective-views/05-markii-104k.jpg',
    sourceAsset: '/assets/aistudio/2_5cfb0339.png',
    period: '2024–2025',
    auditNote: 'Direct reel screenshot showing 104K views.',
  },
  {
    id: 'magicalmost-214k',
    canonicalKey: 'magicalmost-goldfish-214k',
    title: 'Goldfish Restaurant Table Illusion',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '214K',
    views: 214_000,
    imageUrl: '/assets/collective-views/06-magicalmost-214k.jpg',
    sourceAsset: '/assets/aistudio/6_3753d749.png',
    period: '2024–2025',
    auditNote: 'Canonical capture for 214K pinned reel.',
  },
  {
    id: 'magicalmost-214k-dup',
    canonicalKey: 'magicalmost-goldfish-214k',
    title: 'Goldfish Illusion (Reels Tab Copy)',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '214K',
    views: 214_000,
    imageUrl: '/assets/collective-views/06-magicalmost-214k.jpg',
    sourceAsset: '/assets/aistudio/magical_most_2dff4065.png',
    period: '2024–2025',
    isDuplicateSource: true,
    auditNote: 'Excluded from sum: duplicate of 6_3753d749.png (214K).',
  },
  {
    id: 'mclaren-521k',
    canonicalKey: 'automotive-mclaren-night-521k',
    title: 'McLaren 600LT Night Drift',
    clientOrSubject: 'Rex Media Automotive',
    viewLabel: '521K',
    views: 521_000,
    imageUrl: '/assets/collective-views/07-mclaren-521k.jpg',
    sourceAsset: '/assets/aistudio/1_5dc27723.png',
    period: '2024–2025',
    auditNote: 'Direct reel screenshot showing 521K views.',
  },
  {
    id: 'miata-corvette-772k',
    canonicalKey: 'automotive-miata-corvette-772k',
    title: 'Mazda Miata & Corvette Street Duo',
    clientOrSubject: 'Automotive Production',
    viewLabel: '772K',
    views: 772_000,
    imageUrl: '/assets/collective-views/08-miata-corvette-772k.jpg',
    sourceAsset: '/assets/aistudio/3_016052fc.png',
    period: '2024–2025',
    auditNote: 'Direct reel screenshot showing 772K views.',
  },
  {
    id: 'magicalmost-1m9',
    canonicalKey: 'magicalmost-reaction-1m9',
    title: 'Viral Dining Reaction Illusion',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '1.9M',
    views: 1_900_000,
    imageUrl: '/assets/collective-views/09-magicalmost-1m9.jpg',
    sourceAsset: '/assets/aistudio/7_95a2d145.png',
    period: '2024–2025',
    auditNote: 'Canonical capture for 1.9M pinned reel.',
  },
  {
    id: 'magicalmost-1m9-dup',
    canonicalKey: 'magicalmost-reaction-1m9',
    title: 'Viral Dining Reaction (Reels Tab Copy)',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '1.9M',
    views: 1_900_000,
    imageUrl: '/assets/collective-views/09-magicalmost-1m9.jpg',
    sourceAsset: '/assets/aistudio/magical_most_2dff4065.png',
    period: '2024–2025',
    isDuplicateSource: true,
    auditNote: 'Excluded from sum: duplicate of 7_95a2d145.png (1.9M).',
  },
  {
    id: 'magicalmost-2248-below-threshold',
    canonicalKey: 'magicalmost-stage-2248',
    title: 'Stage Illusion Clip',
    clientOrSubject: 'Magical Most (@magicalmost)',
    viewLabel: '2,248',
    views: 2_248,
    imageUrl: '',
    sourceAsset: '/assets/aistudio/magical_most_2dff4065.png',
    period: '2024–2025',
    auditNote: 'Excluded: 2,248 views is below the 9,000+ qualifying threshold.',
  },
];
